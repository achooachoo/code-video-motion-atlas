// 160 折射焦散光纹：午后斜阳穿过一杯柠檬水，在亚麻桌布上聚成金色光斑；两颗冰块落进去，光纹跟着水波抖开再收拢
import { gl } from '/kit/gl.js';
import { seg, ease, keys, clamp, lerp } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 6.2, N = 1448, MAP = 1024;
const DROPS = [{ at: 0.75, x: -0.3, z: 0.15, amp: 0.095 }, { at: 3.05, x: 0.28, z: -0.25, amp: 0.085 }];
const SUN = (() => { const v = [-0.76, 0.52, -0.3], l = Math.hypot(...v); return v.map((a) => a / l); })();

// 水面：微风纹 + 每颗冰块落点的扩散波和杯壁弹回来的波
const WATER = `
uniform float t; uniform vec4 D0, D1; uniform vec3 L;
const float H0=1.72, RI=.9, RO=1.0, BASE=.24, TOP=2.45;
float drop(vec2 p, vec4 d){ float a=t-d.z; if(a<0.) return 0.; float r=length(p-d.xy), rr=length(p+d.xy*.6);
  float w=sin(15.*(r-1.3*a))*exp(-pow((r-1.3*a)/.42,2.)) + .7*sin(13.*(1.9-r-1.3*a))*exp(-pow((1.9-r-1.3*a)/.5,2.))*step(0.,a-.45) + .55*sin(9.*rr-12.*a)*smoothstep(.2,1.,a);
  return d.w*w*exp(-a*.95)*smoothstep(0.,.08,a) - d.w*1.4*cos(16.*a)*exp(-a*5.)*exp(-r*r*14.); }
// 整杯水还在打着转晃：两组绕圈走的缓波
float slosh(vec2 p){ float r2=dot(p,p)/(RI*RI), a=atan(p.y,p.x); return r2*(.03*cos(2.*a-5.4*t) + .014*cos(3.*a+7.7*t)) + .012*cos(7.*sqrt(r2)-6.*t)*(1.-r2); }
float hgt(vec2 p){ return H0 + .011*sin(5.3*p.x+2.1*p.y+2.4*t)*sin(4.1*p.y-1.7*t) + .006*sin(9.*(p.x-p.y)-3.3*t) + drop(p,D0) + drop(p,D1) + slosh(p); }
vec3 wn(vec2 p){ float e=.006; return normalize(vec3(hgt(p-vec2(e,0))-hgt(p+vec2(e,0)), 2.*e, hgt(p-vec2(0,e))-hgt(p+vec2(0,e)))); }
vec2 cyl(vec3 o, vec3 d, float r){ float a=dot(d.xz,d.xz), b=dot(o.xz,d.xz), c=dot(o.xz,o.xz)-r*r, q=b*b-a*c; if(q<0.||a<1e-8) return vec2(-1.); q=sqrt(q); return vec2((-b-q)/a,(-b+q)/a); }
`;

// 光子：从桌面格点逆着阳光退回去，再顺着光走一遍，落在哪儿就把哪儿点亮
const PHOTON = `#version 300 es
precision highp float; uniform int chan; uniform float n2; ${WATER}
out vec3 c;
float fres(float cs, float a, float b){ float r=pow((a-b)/(a+b),2.); return r+(1.-r)*pow(1.-clamp(cs,0.,1.),5.); }
void main(){
  int i=gl_VertexID%${N}, j=gl_VertexID/${N};
  vec2 p=vec2(-3.,-2.6)+(vec2(i,j)+.5)/${N}.*8.;
  vec3 d=-L, o=vec3(p.x,0,p.y)+L*9.; float w=1., len=0.; vec2 land=p; bool inW=false;
  vec3 q=o+d*((H0-o.y)/d.y);
  vec3 nn=vec3(0);
  if(length(q.xz)<RI){ q=o+d*((hgt(q.xz)-o.y)/d.y); nn=wn(q.xz); inW=true; }
  else { vec2 k=cyl(o,d,RI); vec3 s=o+d*k.x; if(k.x>0.&&s.y>BASE&&s.y<hgt(s.xz)){ q=s; nn=vec3(s.x,0,s.z)/RI; inW=true; } }
  if(inW){
    w*=1.-fres(dot(-d,nn),1.,n2); d=refract(d,nn,1./n2); o=q;
    bool done=false;
    for(int b=0;b<4;b++){
      vec2 k=cyl(o,d,RI); float ts=k.y>1e-3?k.y:1e5, tb=d.y<0.?(BASE-o.y)/d.y:1e5, tt=d.y>0.?(H0-o.y)/d.y:1e5;
      float m=min(ts,min(tb,tt)); o+=d*m; len+=m;
      if(m==tb){ vec3 g=refract(d,vec3(0,1,0),n2/1.5); if(dot(g,g)<.01){ d.y=-d.y; continue; } land=(o+g*(BASE/-g.y)).xz; w*=.9; done=true; break; }
      if(m==tt){ vec3 up=refract(d,-wn(o.xz),n2); if(dot(up,up)<.01){ d=reflect(d,-wn(o.xz)); continue; } w=0.; done=true; break; }
      vec3 nw=vec3(o.x,0,o.z)/RI; vec3 x=refract(d,-nw,n2);
      if(dot(x,x)<.01){ d=reflect(d,-nw); w*=.96; continue; }
      if(x.y>=-.02){ w=0.; done=true; break; }
      w*=1.-fres(dot(x,nw),1.,n2); land=(o+x*(o.y/-x.y)).xz; done=true; break;
    }
    if(!done) w=0.;
  } else {
    vec2 k=cyl(o,d,RO); if(k.x>0.){ vec3 s=o+d*k.x, s2=o+d*k.y; if(s.y>0.&&s.y<TOP) w*=.9; if(s2.y>0.&&s2.y<TOP) w*=.9; if(s2.y>0.&&s2.y<BASE) w*=.55; }
  }
  vec3 tint=exp(-len*vec3(.02,.07,.34));
  c=vec3(chan==0,chan==1,chan==2)*tint*w*${((MAP * MAP) / (N * N)).toFixed(5)}*.25;
  gl_Position=vec4((land-vec2(-3.,-2.6))/8.*2.-1.,0,1); gl_PointSize=2.;
}`;
const DOTS = `in vec3 c; out vec4 o; void main(){ o=vec4(c,1.); }`;
const SOFT = `uniform sampler2D A; uniform vec2 R; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy/R, e=1./R; vec3 s=vec3(0); float n=0.; for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){ float w=exp(-float(i*i+j*j)/1.6); s+=textureLod(A,u+vec2(i,j)*e,0.).rgb*w; n+=w; } o=vec4(s/n,1.); }`;

// 画面：逐像素追光线，穿过玻璃、水、冰
const SCENE = `
uniform sampler2D C; uniform vec2 R; uniform vec3 eye, cX, cY, cZ; uniform float foc;
uniform vec4 I0, I1, I2, I3, A0, A1, A2, A3; out vec4 o;
${WATER}
const vec3 SUNC=vec3(2.25,1.85,1.3);
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 env(vec3 d){
  float u=atan(d.x,-d.z), v=d.y;
  vec3 c=mix(vec3(.3,.19,.12), vec3(.62,.47,.33), smoothstep(-.1,.5,v));
  float win=smoothstep(.34,.24,abs(u+.42))*smoothstep(-.3,-.2,v)*smoothstep(.95,.7,v); c=mix(c,vec3(2.3,2.0,1.55)*(1.-.6*smoothstep(.02,.008,abs(u+.42)))*(1.-.5*smoothstep(.016,.006,abs(v+.1))),win);
  float leaf=vn(vec2(u*16.,v*22.))*.6+vn(vec2(u*37.,v*49.))*.4; float bush=smoothstep(.5,.22,length(vec2((u-.42)*1.4,v+.14)))*smoothstep(.1,.9,leaf); c=mix(c,vec3(.07,.18,.05)+vec3(.1,.2,.04)*vn(vec2(u*11.,v*13.)),bush*.85);
  c+=vec3(.9,.8,.6)*smoothstep(.45,.0,length(vec2(u-.1,v-.7)*vec2(.6,1.)));
  // 远处虚掉的架子和瓶罐
  if(v<-.05){ float shelf=smoothstep(.012,.004,abs(v+.175)); float jar=smoothstep(.055,.03,abs(fract(u*5.)-.5)*.2)*step(u,.24)*step(-.06,u)*smoothstep(-.17,-.16,v)*smoothstep(-.07,-.09,v); c=mix(c,vec3(.22,.12,.06),shelf); c=mix(c,mix(vec3(.6,.18,.08),vec3(.75,.5,.1),h2(vec2(floor(u*5.),3.))),jar); }
  return c; }
mat3 rot(vec3 a){ vec3 c=cos(a), s=sin(a); return mat3(c.y,0,-s.y, 0,1,0, s.y,0,c.y)*mat3(1,0,0, 0,c.x,s.x, 0,-s.x,c.x)*mat3(c.z,s.z,0, -s.z,c.z,0, 0,0,1); }
// 冰块：圆角立方体（超椭球近似用盒子求交）
float boxHit(vec3 o0, vec3 d, vec4 I, vec4 A, out vec3 n){ mat3 m=rot(A.xyz); vec3 o=(o0-I.xyz)*m, v=d*m; vec3 inv=1./v, t0=(-vec3(A.w)-o)*inv, t1=(vec3(A.w)-o)*inv, mn=min(t0,t1), mx=max(t0,t1); float a=max(mn.x,max(mn.y,mn.z)), b=min(mx.x,min(mx.y,mx.z)); if(a>b||b<1e-4) return 1e5; float tt=a>1e-4?a:b; vec3 p=(o+v*tt)/A.w; vec3 q=pow(abs(p),vec3(7.))*sign(p); n=normalize(m*q); return tt; }
float inBox(vec3 p, vec4 I, vec4 A){ vec3 q=abs((p-I.xyz)*rot(A.xyz)); return step(max(q.x,max(q.y,q.z)),A.w); }
float ell(vec3 o, vec3 d, vec3 c, vec3 r){ vec3 q=(o-c)/r, v=d/r; float a=dot(v,v), b=dot(q,v), k=dot(q,q)-1., h=b*b-a*k; if(h<0.) return 1e5; float tt=(-b-sqrt(h))/a; return tt>1e-4?tt:1e5; }
const vec3 SA=vec3(.45,.3,.25), SB=vec3(-.95,3.55,-.55);
float straw(vec3 ro, vec3 rd, out vec3 n, out float along){ vec3 ba=SB-SA, oc=ro-SA; float baba=dot(ba,ba), bard=dot(ba,rd), baoc=dot(ba,oc); float a=baba-bard*bard, b=baba*dot(oc,rd)-baoc*bard, c=baba*dot(oc,oc)-baoc*baoc-.0058*baba, h=b*b-a*c; if(h<0.) return 1e5; float tt=(-b-sqrt(h))/a, y=baoc+tt*bard; if(tt<1e-4||y<0.||y>baba) return 1e5; along=y/baba; n=(oc+tt*rd-ba*y/baba)/.076; return tt; }
const vec3 SLC=vec3(.8,2.5,.5), SLN=vec3(-.53,0.,.848);
float slice(vec3 ro, vec3 rd, out vec3 q){ float den=dot(rd,SLN); if(abs(den)<1e-5) return 1e5; float tt=dot(SLC-ro,SLN)/den; if(tt<1e-4) return 1e5; q=ro+rd*tt-SLC; return length(q)<.46?tt:1e5; }
vec3 citrus(vec2 q, float r){ float a=atan(q.y,q.x), k=length(q)/r; vec3 c=vec3(.98,.7,.06); if(k<.88) c=vec3(.93,.88,.62); if(k<.8){ c=mix(vec3(.98,.74,.1), vec3(1.,.86,.34), vn(vec2(a*22.,k*14.))); if(abs(fract(a/6.28318*9.)-.5)>.46-.02/max(k,.08)||k<.1) c=vec3(.97,.92,.7); } return c; }
const vec3 LM=vec3(-2.15,.4,.35), LR=vec3(.6,.4,.42), HL=vec3(-1.55,.0,1.75), HR=vec3(.52,.4,.52);
float shade(vec3 p){ vec3 n; float al; float s=1.; if(ell(p,L,LM,LR)<1e4) s=0.; if(ell(p,L,HL,HR)<1e4) s=0.; if(straw(p,L,n,al)<1e4) s*=.3; vec3 q; if(slice(p,L,q)<1e4) s*=.35; return s; }
vec3 light(vec3 p, vec3 n, vec3 alb){ float nl=max(dot(n,L),0.); return alb*(SUNC*nl*shade(p+n*.002) + mix(vec3(.2,.15,.11), vec3(.42,.44,.52), n.y*.5+.5)); }
vec3 table(vec3 p){
  if(p.z<-4.6) return env(normalize(p-eye));
  vec2 w=p.xz*46.; float weave=.9+.09*vn(w*vec2(1.,.18))+.09*vn(w*vec2(.18,1.))+.05*h2(floor(p.xz*300.));
  vec3 alb=vec3(.66,.6,.5)*weave;
  float sx=p.x+p.z*.06;
  for(int k=0;k<2;k++){ float c=k==0?3.35:-2.75; float a=abs(sx-c); if(a<.2) alb=mix(alb,vec3(.03,.1,.3)*weave*1.4,step(a,.2)*(1.-step(abs(a-.1),.028))); if(abs(a-.29)<.016) alb=vec3(.5,.05,.03)*weave; }
  float a=abs(p.z-2.35); if(a<.14) alb=mix(alb,vec3(.03,.1,.3)*1.4*weave,.82*(1.-step(abs(a-.07),.022)));
  vec3 caus=texture(C,(p.xz-vec2(-3.,-2.6))/8.).rgb; vec2 e=abs((p.xz-vec2(1.,1.4))/4.); caus=mix(caus,vec3(1.),smoothstep(.9,1.,max(e.x,e.y)));
  float r=length(p.xz); float ao=1.-.45*exp(-max(r-RO,0.)*7.); ao*=1.-.5*exp(-max(length((p-LM).xz/LR.xz)-.8,0.)*5.)*.8; ao*=1.-.5*exp(-max(length((p-HL).xz/HR.xz)-.9,0.)*6.)*.8;
  if(r<RO) caus*=.8; caus+=max(caus-1.,vec3(0))*.7;
  vec3 c=alb*(SUNC*L.y*caus*shade(p+vec3(0,.002,0))+vec3(.3,.31,.36)*ao);
  return mix(c, env(normalize(p-eye)), smoothstep(-3.6,-4.6,p.z)); }
float ior(vec3 p){
  float r=length(p.xz);
  if(inBox(p,I0,A0)+inBox(p,I1,A1)+inBox(p,I2,A2)+inBox(p,I3,A3)>0.) return 1.31;
  if(p.y<0.||p.y>TOP) return 1.; if(r<RI){ if(p.y<BASE) return 1.5; return p.y<hgt(p.xz)?1.333:1.; } return r<RO?1.5:1.; }
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;
  vec3 ro=eye, d=normalize(cX*uv.x+cY*uv.y+cZ*foc), col=vec3(0), thr=vec3(1);
  for(int step_=0;step_<16;step_++){
    float best=1e5; int id=0; vec3 n=vec3(0,1,0), nb;
    if(d.y<-1e-4){ float tt=-ro.y/d.y; if(tt>1e-4){ best=tt; id=1; } }
    for(int k=0;k<2;k++){ float rad=k==0?RO:RI; vec2 h=cyl(ro,d,rad); for(int m=0;m<2;m++){ float tt=m==0?h.x:h.y; if(tt>2e-4&&tt<best){ vec3 p=ro+d*tt; if(p.y>(k==0?0.:BASE)&&p.y<TOP){ best=tt; id=2+k; n=vec3(p.x,0,p.z)/rad; } } } }
    if(abs(d.y)>1e-4){
      float tt=(BASE-ro.y)/d.y; if(tt>2e-4&&tt<best&&length((ro+d*tt).xz)<RI){ best=tt; id=4; n=vec3(0,1,0); }
      tt=(TOP-ro.y)/d.y; if(tt>2e-4&&tt<best){ float r=length((ro+d*tt).xz); if(r<RO&&r>RI){ best=tt; id=5; n=vec3(0,1,0); } }
      tt=(H0-ro.y)/d.y; for(int k=0;k<3;k++){ vec3 p=ro+d*tt; tt+=(hgt(p.xz)-p.y)/d.y; } if(tt>2e-4&&tt<best){ vec3 p=ro+d*tt; if(length(p.xz)<RI&&abs(p.y-hgt(p.xz))<.01){ best=tt; id=6; n=wn(p.xz); } }
    }
    { float tt; tt=boxHit(ro,d,I0,A0,nb); if(tt<best){best=tt;id=7;n=nb;} tt=boxHit(ro,d,I1,A1,nb); if(tt<best){best=tt;id=7;n=nb;} tt=boxHit(ro,d,I2,A2,nb); if(tt<best){best=tt;id=7;n=nb;} tt=boxHit(ro,d,I3,A3,nb); if(tt<best){best=tt;id=7;n=nb;} }
    float al=0.; vec3 q;
    { float tt=straw(ro,d,nb,al); if(tt<best){best=tt;id=11;n=nb;} tt=slice(ro,d,q); if(tt<best){best=tt;id=12;n=SLN;} tt=ell(ro,d,LM,LR); if(tt<best){best=tt;id=13;} tt=ell(ro,d,HL,HR); if(tt<best){best=tt;id=14;} }
    if(id==0){ col+=thr*env(d); break; }
    vec3 p=ro+d*best;
    // 这一段路走在哪种东西里
    vec3 mid=ro+d*best*.5; float nm=ior(mid);
    if(abs(nm-1.333)<.001) thr*=exp(-best*vec3(.02,.07,.34)*.8);
    if(abs(nm-1.31)<.001){ float s=1.-exp(-best*1.1); col+=thr*s*vec3(.55,.62,.68)*.55; thr*=1.-s*.35; }
    if(id==1){ col+=thr*table(p); break; }
    if(id==11){ vec3 alb=step(.5,fract(al*11.+atan(n.z,n.x)/6.28318))>.5?vec3(.75,.03,.03):vec3(.85,.82,.76); col+=thr*(light(p,normalize(n),alb)+.25*pow(max(dot(reflect(d,n),L),0.),30.)); break; }
    if(id==12){ vec3 t1=vec3(.848,0,.53); vec3 cc=citrus(vec2(dot(p-SLC,t1),p.y-SLC.y),.46); vec3 nf=dot(n,d)<0.?n:-n; col+=thr*(light(p,nf,cc*.8)+cc*max(dot(-nf,L),0.)*.7); break; }
    if(id==13||id==14){ vec3 c0=id==13?LM:HL, r0=id==13?LR:HR; vec3 nn=normalize((p-c0)/(r0*r0)); vec3 alb=vec3(.93,.64,.015);
      if(id==14){ float cut=.17; if(p.y>cut){ float tt=(cut-ro.y)/d.y; vec3 f=ro+d*tt; if(tt>0.&&length((f.xz-HL.xz)/(HR.xz*.905))<1.){ col+=thr*light(f,vec3(0,1,0),citrus((f.xz-HL.xz)/(HR.xz*.905),1.)*.85); break; } col+=thr*table(ro+d*(-ro.y/d.y)); break; } }
      nn=normalize(nn+.16*(vec3(vn(p.xy*34.),vn(p.yz*34.),vn(p.zx*34.))-.5)); col+=thr*(light(p,nn,alb)+.3*pow(max(dot(reflect(d,nn),L),0.),24.)); break; }
    // 透明界面
    float n1=ior(p-d*.0016), n2=ior(p+d*.0016);
    vec3 nf=dot(n,d)<0.?n:-n;
    if(abs(n1-n2)>.012){
      float cs=clamp(-dot(d,nf),0.,1.), f0=pow((n1-n2)/(n1+n2),2.), F=f0+(1.-f0)*pow(1.-cs,5.);
      vec3 rf=refract(d,nf,n1/n2);
      if(dot(rf,rf)<.01) rf=reflect(d,nf); else { col+=thr*F*env(reflect(d,nf)); thr*=1.-F; }
      if(id==7){ col+=thr*vec3(.5,.56,.62)*pow(1.-cs,2.)*.5; }
      d=normalize(rf);
    }
    if(id==5) col+=thr*vec3(.5,.52,.55)*.35;
    ro=p+d*.0017;
  }
  o=vec4(col,1.);
}`;

let G, P;
function cubes(t) {
  const bob = (ph) => Math.sin(t * 2.1 + ph) * 0.015;
  const kick = (x, z) => DROPS.reduce((s, d) => { const a = t - d.at - Math.hypot(x - d.x, z - d.z) / 1.3; return a > 0 ? s + Math.sin(a * 11) * Math.exp(-a * 2.6) * 0.09 : s; }, 0);
  const push = (x, z) => DROPS.reduce((s, d) => { const u = seg(t, d.at, d.at + 1.2, ease.arrive), dx = x - d.x, dz = z - d.z, l = Math.hypot(dx, dz); return [s[0] + (dx / l) * 0.09 * u, s[1] + (dz / l) * 0.09 * u]; }, [x, z]);
  const float = (x, z, ph, half) => { const [px, pz] = push(x, z); return { I: [px + Math.sin(t * 0.5 + ph) * 0.03, 1.66 + bob(ph) + kick(x, z), pz, 0], A: [0.3 + Math.sin(t * 1.3 + ph) * 0.07 + kick(x, z), ph + t * 0.14, 0.18 + Math.sin(t * 1.7 + ph) * 0.06, half] }; };
  const falling = (d, ph, half) => {
    const u = t - d.at;
    if (u < -0.6) return { I: [0, 20, 0, 0], A: [0, 0, 0, half] };
    if (u < 0) return { I: [d.x, 1.75 - u * 3.2 + u * u * 3.4, d.z, 0], A: [ph + u * 5, ph * 2 + u * 3, u * 4, half] };
    const y = 1.6 - 0.62 * Math.sin(Math.min(Math.PI, u * 4.2)) * Math.exp(-u * 1.4) + 0.06 * Math.sin(u * 9) * Math.exp(-u * 2);
    return { I: [d.x * (1 + 0.5 * seg(u, 0, 1.5)), y, d.z * (1 + 0.5 * seg(u, 0, 1.5)), 0], A: [ph + 0.8 * (1 - Math.exp(-u * 3)), ph * 2 + u * 0.3, 0.25, half] };
  };
  return [float(0.5, 0.28, 0.6, 0.21), float(-0.42, -0.36, 2.4, 0.2), falling(DROPS[0], 1.1, 0.22), falling(DROPS[1], 2.7, 0.21)];
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '一镜', from: 0, to: DUR, what: '阳光穿杯在桌布上聚成光斑，冰块两次落水，光纹抖开再收拢', view: '全场', hero: '玻璃杯加光斑占画面八成', cam: '缓慢推近', why: '光纹和杯子要同时看见' }],
  events: DROPS.map((d) => ({ t: d.at, what: '冰块落水' })),
  load() {
    G = gl(W, H);
    P = { photon: G.program(DOTS, PHOTON), soft: G.program(SOFT), scene: G.program(SCENE), caus: G.target(MAP, MAP), causB: G.target(MAP, MAP), hdr: G.target(W * 2, H * 2) };
  },
  draw(ctx, t) {
    const g = G.g, D = DROPS.map((d) => [d.x, d.z, d.at, d.amp]), U = { t, D0: D[0], D1: D[1], L: SUN };
    g.bindVertexArray(G.empty);
    g.bindFramebuffer(g.FRAMEBUFFER, P.caus.fb); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
    [1.322, 1.333, 1.346].forEach((n2, chan) => G.pass(P.photon, P.caus, { ...U, chan, n2 }, () => g.drawArrays(g.POINTS, 0, N * N)));
    g.disable(g.BLEND);
    G.pass(P.soft, P.causB, { A: P.caus });
    const k = keys(t, [[0, 0], [DUR, 1, ease.glide]]), a = lerp(-0.08, 0.06, k), r = lerp(6.1, 5.35, k);
    const eye = [1.75 + Math.sin(a) * r, lerp(4.55, 4.0, k), 0.3 + Math.cos(a) * r], at = [0.85, 0.78, 0.5];
    const nz = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, cr = (x, y) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    const cZ = nz(at.map((v, i) => v - eye[i])), cX = nz(cr(cZ, [0, 1, 0])), cY = cr(cX, cZ);
    const c = cubes(t);
    G.pass(P.scene, P.hdr, { ...U, C: P.causB, eye, cX, cY, cZ, foc: 1 / Math.tan((36 * Math.PI) / 360), I0: c[0].I, I1: c[1].I, I2: c[2].I, I3: c[3].I, A0: c[0].A, A1: c[1].A, A2: c[2].A, A3: c[3].A });
    G.finish(P.hdr, { t, exposure: 0.92, bloom: 0.18, cut: 1.5, vignette: 0.45, grain: 0.012 });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
