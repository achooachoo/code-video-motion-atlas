// 165 闪粉与微片高光：影棚里一顶蒙灰的糖果红金属漆头盔，抛光轮一擦，灯一扫，闪片成片亮起来
import { gl } from '/kit/gl.js';
import { seg, ease, keys, lerp, clamp } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.0;
const RAD = [1.0, 0.96, 1.1];
const nrm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const onShell = (d) => { const n = nrm(d), s = 1 / Math.hypot(n[0] / RAD[0], n[1] / RAD[1], n[2] / RAD[2]); return n.map((v) => v * s); };
// 抛光轮走过的地方（头盔自身坐标里的方向）
const PATH = [[0.9, [-0.5, 0.78, 0.3]], [1.22, [0.05, 0.9, 0.44]], [1.55, [-0.82, 0.55, 0.05]], [1.82, [-0.45, 0.62, 0.66]],
  [2.12, [-0.98, 0.14, 0.22]], [2.42, [-0.72, 0.3, -0.5]], [2.7, [-0.9, -0.3, -0.05]], [2.98, [-0.82, -0.36, 0.5]], [3.18, [-0.45, -0.52, 0.76]], [3.4, [0.12, -0.5, 0.9]], [3.6, [0.48, -0.42, 0.77]], [3.82, [0.24, 0.52, 0.82]], [4.0, [0.14, 0.76, 0.63]]];
function padAt(t) {
  if (t <= PATH[0][0]) return { d: PATH[0][1], lift: 1.9 * (1 - ease.arrive(clamp((t - 0.35) / (PATH[0][0] - 0.35), 0, 1))) };
  const last = PATH[PATH.length - 1];
  if (t >= last[0]) return { d: last[1], lift: 2.4 * ease.leave(clamp((t - last[0]) / 0.55, 0, 1)) };
  let i = 0; while (t > PATH[i + 1][0]) i++;
  const u = (t - PATH[i][0]) / (PATH[i + 1][0] - PATH[i][0]), e = u * u * (3 - 2 * u), m = lerp(u, e, 0.5);
  return { d: nrm(PATH[i][1]).map((v, k) => lerp(v, nrm(PATH[i + 1][1])[k], m)), lift: 0 };
}

const FRAG = `
uniform vec2 R, jit; uniform float T, wt, yaw, az, spin, padOn; uniform vec3 cP, cX, cY, cZ; uniform float foc;
uniform vec3 padC, padN; uniform vec3 path[64]; uniform int npath;
out vec4 o;
float h11(float n){return fract(sin(n)*43758.5453);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 float n=dot(i,vec3(1,57,113));return mix(mix(mix(h11(n),h11(n+1.),f.x),mix(h11(n+57.),h11(n+58.),f.x),f.y),mix(mix(h11(n+113.),h11(n+114.),f.x),mix(h11(n+170.),h11(n+171.),f.x),f.y),f.z);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float sdEll(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
vec3 toL(vec3 p){p.xz=rot(-yaw)*p.xz;return p;}
vec3 toW(vec3 p){p.xz=rot(yaw)*p.xz;return p;}
// 面罩开口：返回到边界的有向距离（正 = 在面罩里）
float visorF(vec3 p){float a=atan(p.x,p.z);float lo=-.20+.085*a*a,hi=.34-.05*a*a;
 return min(min(p.y-lo,hi-p.y),(1.22-abs(a))*.75);}
float helmet(vec3 p){
 float d=sdEll(p,vec3(${RAD}));
 d=smin(d,sdEll(p-vec3(0,-.42,.34),vec3(.80,.48,.90)),.22);
 d=smax(d,-(p.y+.74-.13*p.z),.05);
 float v=visorF(p);
 d+=.022*smoothstep(.028,0.,abs(v))*step(.2,p.z+.4)-.014*smoothstep(0.,.06,v);
 vec3 q=vec3(abs(p.x)-.955,p.y-.07,p.z-.24);
 d=min(d,max(length(q.yz)-.115,abs(q.x)-.045)-.012);
 // 下巴进气槽
 vec3 g=vec3(abs(p.x)-.17,p.y+.46,p.z-1.2);d=max(d,-(length(vec3(max(abs(g.x)-.08,0.),g.yz))-.03));
 return d;}
// 抛光轮：羊毛盘、电机座、手柄
float padSDF(vec3 p,out int part){
 part=0;if(padOn<.5)return 1e3;
 vec3 n=padN,t=normalize(cross(n,vec3(.21,.93,.3))),b=cross(n,t);
 vec3 q=p-padC;vec3 l=vec3(dot(q,t),dot(q,n),dot(q,b));
 vec3 s=l;s.xz=rot(spin)*s.xz;
 float fuzz=(vn(s*34.)-.5)*.045+(vn(s*75.)-.5)*.022;
 float r=length(l.xz);
 float wool=length(vec2(max(r-.245,0.),l.y-.085))-.075-fuzz;
 float base=max(r-.235,abs(l.y-.185)-.038)-.012;
 float motor=max(r-.15,abs(l.y-.30)-.09)-.035;
 vec3 gw=normalize(vec3(-1.,.9,.45));vec3 hd=vec3(dot(gw,t),dot(gw,n),dot(gw,b));vec3 a=vec3(0,.34,0),ab=hd*2.6;
 vec3 pa=l-a;float h=clamp(dot(pa,ab)/dot(ab,ab),0.,1.);float grip=length(pa-ab*h)-.085;
 float m=min(motor,grip);
 float d=min(min(wool,base),m);
 part=d==wool?1:d==base?2:(d==motor?3:4);
 return d*.8;}
// 影棚环境：浅天蓝的无缝背景、顶上一片白、一只移动的大柔光箱
vec3 lampDir(){return normalize(vec3(sin(az),.62,cos(az)));}
float box(vec3 r,vec3 L,vec2 half_,float soft){vec3 U=normalize(cross(vec3(0,1,0),L)),V=cross(L,U);float k=dot(r,L);if(k<=0.)return 0.;
 vec2 q=vec2(dot(r,U),dot(r,V))/k;return (1.-smoothstep(half_.x-soft,half_.x+soft,abs(q.x)))*(1.-smoothstep(half_.y-soft,half_.y+soft,abs(q.y)));}
vec3 env(vec3 r){
 vec3 c=mix(vec3(.40,.68,.98),vec3(.68,.86,1.04),smoothstep(-.05,.45,r.y));
 c=mix(c,vec3(1.02,1.02,1.0),smoothstep(.55,.95,r.y));
 c=mix(c,vec3(.42,.52,.66),smoothstep(.0,-.55,r.y));
 c*=1.-.45*smoothstep(.55,1.,abs(r.x))*(1.-smoothstep(.4,.8,r.y));
 c+=vec3(3.6,3.45,3.2)*box(r,lampDir(),vec2(.24,.36),.05);
 c+=vec3(1.3,1.4,1.55)*box(r,normalize(vec3(-.95,.15,-.2)),vec2(.07,.7),.04);
 return c;}
float wiped(vec3 p){float m=1e3;for(int i=0;i<npath-1;i++){vec3 a=path[i],ab=path[i+1]-a,pa=p-a;float h=clamp(dot(pa,ab)/max(dot(ab,ab),1e-5),0.,1.);m=min(m,length(pa-ab*h));}
 return m;}
// 微片：三维蜂窝格，每格一个固定朝向
void flake(vec3 p,float sc,out vec3 rnd,out float edge){vec3 g=p/sc,i=floor(g),f=g-i;float d1=9.,d2=9.;vec3 id=vec3(0);
 for(int k=0;k<8;k++){vec3 o2=vec3(k&1,(k>>1)&1,k>>2)-step(f,vec3(.5));vec3 c=o2+h33(i+o2)*.8+.1-f;float d=dot(c,c);if(d<d1){d2=d1;d1=d;id=i+o2;}else if(d<d2)d2=d;}
 rnd=h33(id+17.3);edge=sqrt(d2)-sqrt(d1);}
vec3 shadeHelmet(vec3 p,vec3 n,vec3 rd){
 vec3 q=toL(p),nl=toL(n);vec3 L=lampDir();
 vec3 rf=reflect(rd,n);float fr=.045+.955*pow(1.-clamp(dot(n,-rd),0.,1.),5.);
 float ndl=max(dot(n,L),0.),fill=.55+.45*n.y;
 float v=visorF(q);
 if(v>.012&&q.z>-.2){ // 深色面罩
  vec3 c=vec3(.008,.012,.022)+env(rf)*(fr*.9+.085);
  c*=1.+.25*smoothstep(.1,.3,q.y);return c;}
 float trim=smoothstep(.016,.010,abs(v-.0))*step(-.2,q.z);
 float rim=smoothstep(.085,.07,q.y+.74-.13*q.z);
 float pivot=step(length(vec2(q.y-.07,q.z-.24)),.128)*step(.9,abs(q.x));
 float slot=step(length(vec2(max(abs(abs(q.x)-.17)-.08,0.),q.y+.46)),.036)*step(1.0,q.z);
 if(rim>.5)return vec3(.012,.014,.018)*(1.+ndl*2.)+env(rf)*fr*.5+vec3(.04)*pow(max(dot(rf,L),0.),8.);
 if(slot>.5)return vec3(.004);
 if(pivot>.5||trim>.5){float ring=pivot>.5?.75+.25*sin(length(vec2(q.y-.07,q.z-.24))*190.):1.;
  return env(rf)*vec3(.86,.88,.92)*.82*ring+vec3(1.2)*pow(max(dot(rf,L),0.),30.);}
 // 白色赛车条
 float ax=abs(q.x);float top=step(.36,q.y)+step(q.z,-.55);
 float stripe=clamp(top,0.,1.)*max(smoothstep(.105,.097,ax),smoothstep(.008,.004,abs(ax-.145)));
 vec3 rnd;float edge;flake(q,.0175,rnd,edge);
 vec3 rnd2;float edge2;flake(q+3.1,.042,rnd2,edge2);
 vec3 tilt=(rnd-.5)*2.;vec3 fn=normalize(nl+tilt*.36);vec3 fnW=toW(fn);
 vec3 tilt2=(rnd2-.5)*2.;vec3 fn2=toW(normalize(nl+tilt2*.3));
 vec3 hv=normalize(L-rd);
 vec3 red=vec3(.52,.006,.018);
 vec3 c=red*(.10+.42*ndl+.17*fill);
 // 漆面下的金属片：宽高光决定明暗颗粒，窄高光是一颗颗闪
 float broad=pow(max(dot(fnW,hv),0.),14.);
 c+=vec3(1.0,.055,.04)*broad*1.05;
 c+=vec3(.55,.01,.03)*pow(max(dot(fnW,normalize(vec3(0,1,0)-rd)),0.),10.)*.5;
 c*=.82+.36*rnd.z;
 float g1=pow(max(dot(fnW,hv),0.),700.)*step(.30,rnd.y)*smoothstep(.02,.14,edge);
 float g2=pow(max(dot(fn2,hv),0.),1100.)*step(.62,rnd2.y)*smoothstep(.04,.3,edge2);
 float g3=pow(max(dot(fnW,normalize(normalize(vec3(-.7,.5,.5))-rd)),0.),800.)*step(.55,rnd.y)*smoothstep(.02,.14,edge);
 vec3 glint=vec3(1.0,.72,.45)*g1*15.+vec3(1.0,.90,.78)*g2*30.+vec3(1.0,.45,.6)*g3*5.;
 c=mix(c,vec3(.80,.81,.84)*(.18+.62*ndl+.26*fill),stripe);
 glint*=1.-.7*stripe;
 c+=glint;
 // 清漆层
 c+=env(rf)*fr*.85+vec3(1.)*pow(max(dot(rf,L),0.),260.)*.6;
 // 接缝
 c*=1.-.45*smoothstep(.006,.002,abs(q.y+.30-.05*q.z))*step(q.z,.2);
 // 灰尘：没擦到的地方蒙一层哑光灰
 float w=wiped(q)+(vn(q*13.)-.5)*.14+(vn(q*41.)-.5)*.05;
 float dust=smoothstep(.38,.47,w);
 vec3 dc=vec3(.36,.31,.29)*(.30+.55*ndl+.34*fill)*(.86+.2*vn(q*60.)+.14*vn(q*7.));
 dc+=step(.985,h33(floor(q*90.)).x)*vec3(.3);
 c=mix(c,dc+(c-glint)*.10+glint*.02,dust);
 return c;}
vec3 shadePad(vec3 p,vec3 n,vec3 rd,int part){
 vec3 L=lampDir();float ndl=max(dot(n,L),0.),fill=.55+.45*n.y;vec3 rf=reflect(rd,n);
 vec3 t=normalize(cross(padN,vec3(.21,.93,.3))),b=cross(padN,t);vec3 q=p-padC;vec2 l=rot(spin)*vec2(dot(q,t),dot(q,b));
 if(part==1){vec3 s=vec3(l.x,dot(q,padN),l.y);float tuft=vn(s*42.)*.6+vn(s*95.)*.4;
  return vec3(.93,.88,.76)*(.62+.6*tuft)*(.32*fill+.14+.72*ndl);}
 if(part==2)return vec3(.03,.035,.05)*(1.+ndl*3.)+env(rf)*.05;
 if(part==3){float band=step(.5,fract(atan(l.y,l.x)*3./6.2832));
  return mix(vec3(.95,.58,.02),vec3(.98,.66,.05),band)*(.25*fill+.2+.65*ndl)+vec3(.6)*pow(max(dot(rf,L),0.),30.)+env(rf)*.04;}
 return vec3(.05,.07,.09)*(.6+2.*ndl+fill)+env(rf)*.06+vec3(.25)*pow(max(dot(rf,L),0.),20.);}
// 台面和背景
float occl(vec3 p,vec3 d){ // 从地面朝 d 看，被头盔挡住多少
 vec3 o=toL(p)-vec3(0,-.02,.05),l=toL(d);vec3 r=vec3(1.0,.86,1.14);o/=r;l=normalize(l/r);float b=dot(o,l);if(b>0.)return 0.;float m=length(o-l*b);return smoothstep(1.35,.55,m);}
vec3 backdrop(vec3 ro,vec3 rd){
 float tf=rd.y<0.?(-.80-ro.y)/rd.y:1e9;vec3 p=ro+rd*tf;
 vec3 wall=mix(vec3(.34,.68,1.04),vec3(.62,.90,1.18),smoothstep(-.35,.25,rd.y));
 vec3 L=lampDir();
 if(tf<60.){
  vec3 fl=vec3(.46,.75,1.05)*(.93+.14*max(L.x*p.x*.18,0.));
  float ao=smoothstep(.0,1.5,length((toL(p).xz-vec2(0,.12))*vec2(1.15,.95)));
  float sh=occl(p,L);
  fl*=(.50+.50*ao)*(1.-.36*sh);
  fl+=vec3(.06,.0,.0)*(1.-ao);
  fl+=vec3(.20,.17,.12)*smoothstep(2.6,.4,length(p.xz+L.xz*1.2))*.55;
  wall=mix(fl,wall,smoothstep(5.5,13.,tf));}
 wall*=1.+.12*smoothstep(.55,-.2,length((rd.xy-vec2(sin(az)*.22,.02))*vec2(.8,1.5)));
 return wall;}
void main(){
 vec2 uv=(gl_FragCoord.xy+jit-.5*R)/(.5*R.y);
 vec3 ro=cP,rd=normalize(cX*uv.x+cY*uv.y+cZ*foc);
 vec3 col=backdrop(ro,rd);
 float best=1e9;int hit=-1,part=0;
 // 头盔
 {float b=dot(ro,rd),c=dot(ro,ro)-1.45*1.45,d=b*b-c;
  if(d>0.){float t=-b-sqrt(d),t1=-b+sqrt(d);for(int i=0;i<90;i++){if(t>t1)break;float s=helmet(toL(ro+rd*t));if(s<.0006){best=t;hit=0;break;}t+=s*.8;}}}
 if(padOn>.5){float t=1.5;int pt;for(int i=0;i<90;i++){if(t>min(best,9.))break;float s=padSDF(ro+rd*t,pt);if(s<.0012){best=t;hit=1;part=pt;break;}t+=max(s,.002);}}
 if(hit>=0){vec3 p=ro+rd*best;vec2 e=vec2(.0016,-.0016);vec3 n=vec3(0);
  for(int i=0;i<4;i++){vec3 k=i==0?e.xyy:i==1?e.yyx:i==2?e.yxy:e.xxx;int pt;float s=hit==0?helmet(toL(p+k)):padSDF(p+k,pt);n+=k*s;}
  n=normalize(n);
  if(hit==0){col=shadeHelmet(p,n,rd);
   int pt;float ao=1.-.45*smoothstep(.25,.0,padSDF(p+n*.06,pt));col*=ao;
   col*=.72+.28*smoothstep(-.82,-.35,p.y);}
  else col=shadePad(p,n,rd,part);}
 o=vec4(col*wt,wt);}
`;

let G, prog, A;
function scene(t, jit, wt) {
  const az = keys(t, [[0, -1.25], [1.1, -0.85], [3.3, -0.45], [4.15, -1.2], [5.7, 1.05, ease.move], [DUR, 1.12]]);
  const yaw = keys(t, [[0, -0.86], [3.6, -0.62], [DUR, -0.44]]);
  const push = seg(t, 0, DUR);
  const eye = [0, lerp(0.95, 0.82, push), lerp(5.55, 5.1, push)], look = [0.02, -0.02, 0];
  const x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const cZ = nrm(look.map((v, i) => v - eye[i])), cX = nrm(x(cZ, [0, 1, 0])), cY = x(cX, cZ);
  const rotW = (p) => [Math.cos(yaw) * p[0] - Math.sin(yaw) * p[2], p[1], Math.sin(yaw) * p[0] + Math.cos(yaw) * p[2]];
  const pd = padAt(t), c = onShell(pd.d), n = nrm(c.map((v, i) => v / (RAD[i] * RAD[i])));
  const nW = rotW(n), pos = rotW(c).map((v, i) => v + nW[i] * (0.0 + pd.lift * 0.25) + [-1, 0.8, 0.2][i] * pd.lift);
  // 已经擦过的路径
  const pts = [];
  const tEnd = Math.min(t, PATH[PATH.length - 1][0]);
  if (tEnd > PATH[0][0]) for (let s = PATH[0][0]; ; s += 0.052) { pts.push(onShell(padAt(Math.min(s, tEnd)).d)); if (s >= tEnd || pts.length >= 64) break; }
  const path = new Float32Array(192); pts.forEach((p, i) => path.set(p, i * 3));
  const vars = { T: t, wt, jit, yaw, az, spin: t * 19, padOn: t > 0.36 && t < PATH[PATH.length - 1][0] + 0.55 ? 1 : 0, padC: pos, padN: nW, cP: eye, cX, cY, cZ, foc: 1 / Math.tan((29 * Math.PI) / 360), npath: pts.length };
  return { vars, path };
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '影棚产品',
  shots: [{ t: 0, name: '擦亮一顶金属漆头盔' }],
  events: [{ t: 0.9, name: '抛光轮落下' }, { t: 4.0, name: '擦完抬起' }, { t: 4.15, name: '柔光箱扫过，闪片成片亮起' }],
  async load() { G = gl(W, H); prog = G.program(FRAG); A = G.target(); },
  draw(ctx, t) {
    const g = G.g;
    g.bindFramebuffer(g.FRAMEBUFFER, A.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    const sub = [[-0.15, [-0.25, -0.25]], [-0.05, [0.25, -0.25]], [0.05, [-0.25, 0.25]], [0.15, [0.25, 0.25]]];
    for (const [dt, jit] of sub) {
      const { vars, path } = scene(t + dt / FPS, jit, 0.25);
      G.pass(prog, A, vars, (g) => { g.uniform3fv(prog.u['path[0]'].at, path); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.BLEND); });
    }
    G.finish(A, { t, exposure: 1.30, bloom: 0.34, cut: 1.25, vignette: 0.22, grain: 0.01 });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
