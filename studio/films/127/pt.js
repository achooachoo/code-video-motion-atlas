// 小型路径追踪：场景用距离场写在 film.js 里，这里管相机、太阳、点光源、景深、运动模糊和收尾。
// 场景代码要给出：vec2 map(vec3 p) → (距离, 材质号)；Mat material(int id, vec3 p, vec3 n)；vec3 sky(vec3 rd)
// setup() 每个采样开头调一次，在那里按 S 取当前时刻的位置。
// 每个采样有一个 S（0..1，快门里的时刻），会动的东西写成 mix(起点, 终点, S) 就有运动模糊。
import { gl } from '/kit/gl.js';

const HEAD = `
uniform vec2 R; uniform int uS, uN, uFrame;
uniform vec3 uEye, uAt; uniform float uFov, uAper, uFocus;
uniform vec3 uSunDir, uSunCol; uniform float uSunSize;
uniform vec4 uLP[6]; uniform vec3 uLC[6]; uniform int uNL, uZero;
out vec4 o;
float S;
int gBounce;
// 薄玻璃：material() 里给 gThin 赋壁厚，光线按菲涅耳反射或直接穿过；gShadow 为真时 map() 应跳过玻璃
float gThin;
bool gShadow;
void setup();
uint seed;
float rnd(){ seed=seed*747796405u+2891336453u; uint w=((seed>>((seed>>28u)+4u))^seed)*277803737u; return float((w>>22u)^w)/4294967295.; }
struct Mat{ vec3 alb; float rough; float metal; float f0; vec3 emit; };
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
float hash21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+1.),f.x),f.y); }
float hash31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float noise3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash31(i),hash31(i+vec3(1,0,0)),f.x),mix(hash31(i+vec3(0,1,0)),hash31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash31(i+vec3(0,0,1)),hash31(i+vec3(1,0,1)),f.x),mix(hash31(i+vec3(0,1,1)),hash31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float sdBox(vec3 p,vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
float sdCap(vec3 p,vec3 a,vec3 b,float r){ vec3 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
float sdEll(vec3 p,vec3 r){ float k0=length(p/r), k1=length(p/(r*r)); return k0*(k0-1.)/k1; }
float sdTorus(vec3 p,vec2 t){ return length(vec2(length(p.xz)-t.x,p.y))-t.y; }
float sdCyl(vec3 p,float r,float h){ vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
`;

const TRACE = `
void basis(vec3 n,out vec3 a,out vec3 b){ a=normalize(abs(n.y)<.99?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))); b=cross(n,a); }
vec3 brdfLight(Mat m, vec3 n, vec3 v, vec3 l, vec3 F0){
  float nl=max(dot(n,l),0.), nv=max(dot(n,v),1e-3); if(nl<=0.) return vec3(0);
  vec3 h=normalize(v+l); float nh=max(dot(n,h),0.), vh=max(dot(v,h),0.);
  float a=max(m.rough*m.rough,.003), a2=a*a, d=nh*nh*(a2-1.)+1., D=a2/(d*d);
  float k=a*.5, G=.25/((nl*(1.-k)+k)*(nv*(1.-k)+k));
  vec3 F=F0+(1.-F0)*pow(1.-vh,5.);
  return nl*(m.alb*(1.-m.metal)*(1.-F) + min(D*G,400.)*F);
}
// 整条光路写成一个状态机：map() 全程只有一处调用，着色器几秒就能编完
vec3 radiance(vec3 ro, vec3 rd){
  vec3 col=vec3(0), thr=vec3(1), P=vec3(0), N=vec3(0), V=vec3(0), F0=vec3(0), g=vec3(0), sL=vec3(0), sC=vec3(0);
  Mat m=Mat(vec3(0),1.,0.,0.,vec3(0));
  float t=0., reach=0., hid=0., off=EPS*2.5; int mode=0, steps=0, nk=0, li=0, bounce=0;
  for(int it=uZero;it<MAXIT;it++){
    vec3 q; vec3 k=.5773*(2.*vec3(((nk+3)>>1)&1,(nk>>1)&1,nk&1)-1.);
    if(mode==0) q=ro+rd*t; else if(mode==1) q=P+N*off+sL*t; else q=P+k*EPS*.8;
    gShadow=mode==1;
    vec2 h=map(q);
    bool nextLight=false;
    if(mode==0){
      if(abs(h.x)<EPS*(bounce==0?1.+t*.4:1.)){ P=q; hid=h.y; mode=2; nk=0; g=vec3(0); off=EPS*(2.5+(bounce==0?t*.9:0.)); }
      else { t+=h.x*STEPK; steps++; if(t>FAR||steps>=STEPS){ col+=thr*(bounce==0?backdrop(rd):sky(rd)); break; } }
    } else if(mode==2){
      g+=k*h.x; nk++;
      if(nk==4){ N=normalize(g); gBounce=bounce; gThin=0.; m=material(int(hid+.5),P,N); col+=thr*m.emit; V=-rd; F0=mix(vec3(m.f0),m.alb,m.metal);
        if(gThin>0.){ vec3 nf=dot(N,rd)<0.?N:-N; float nv=abs(dot(N,rd)); float F=.045+.955*pow(1.-nv,5.);
          if(rnd()<F){ rd=reflect(rd,nf); ro=P+nf*EPS*3.; } else { ro=P+rd*(gThin*2./max(nv,.25)+EPS*3.); thr*=m.alb; }
          t=0.; steps=0; mode=0; }
        else { li=-1; nextLight=true; } }
    } else {
      if(h.x<EPS*.7){ li++; nextLight=true; }
      else { t+=max(h.x*STEPK,EPS); steps++; if(t>reach||steps>=SHADOWSTEPS){ col+=thr*sC; li++; nextLight=true; } }
    }
    if(nextLight){
      bool found=false;
      // 太阳（在一个小圆盘里随机取方向，影子边自然变软）和点光源走同一个循环
      for(;li<uNL;li++){
        vec3 E; reach=FAR;
        if(li<0){ if(dot(uSunCol,vec3(1))<=0.) continue;
          vec3 a,c; basis(uSunDir,a,c); float r=sqrt(rnd())*uSunSize, an=rnd()*6.2832;
          sL=normalize(uSunDir+a*r*cos(an)+c*r*sin(an)); E=uSunCol; }
        else { vec3 jit=vec3(rnd(),rnd(),rnd())*2.-1.; vec3 lp=uLP[li].xyz+jit*uLP[li].w; vec3 d=lp-P; float d2=dot(d,d), dl=sqrt(d2); sL=d/dl; E=uLC[li]/(d2+LSOFT); reach=max(dl-uLP[li].w*2.-off-EPS*2.,0.); }
        if(dot(N,sL)<=0.) continue;
        sC=brdfLight(m,N,V,sL,F0)*E;
        if(max(sC.r,max(sC.g,sC.b))>.002){ found=true; break; }
      }
      if(found){ mode=1; t=EPS*3.; steps=0; }
      else {
        bounce++; if(bounce>=BOUNCES) break;
        float nv=max(dot(N,V),1e-3); vec3 F=F0+(1.-F0)*pow(1.-nv,5.)*(1.-m.rough*.7);
        float ps=m.metal>.5?1.:clamp(max(F.r,max(F.g,F.b)),.06,.9);
        vec3 tu,tv; basis(N,tu,tv);
        if(rnd()<ps){
          float a=max(m.rough*m.rough,.001), u1=rnd(), u2=rnd()*6.2832; float ct=sqrt((1.-u1)/(1.+(a*a-1.)*u1)), st=sqrt(max(0.,1.-ct*ct));
          vec3 hv=normalize(tu*st*cos(u2)+tv*st*sin(u2)+N*ct); vec3 l=reflect(-V,hv); if(dot(l,N)<=0.) break;
          rd=l; thr*=F/ps;
        } else {
          float u1=rnd(), u2=rnd()*6.2832; float r=sqrt(u1);
          rd=normalize(tu*r*cos(u2)+tv*r*sin(u2)+N*sqrt(1.-u1));
          thr*=m.alb*(1.-m.metal)*(1.-F)/(1.-ps);
        }
        ro=P+N*off; t=0.; steps=0; mode=0;
        if(max(thr.r,max(thr.g,thr.b))<.01) break;
      }
    }
  }
  return col;
}
void main(){
  uvec2 px=uvec2(gl_FragCoord.xy);
  seed=px.x*1973u+px.y*9277u+uint(uS)*26699u+uint(uFrame)*104729u; rnd(); rnd();
  // 快门时刻分层抽样
  S=fract((float(uS)+rnd())/float(uN)+hash21(vec2(px)*.37));
  setup();
  vec2 j=vec2(rnd(),rnd())-.5;
  vec2 uv=(gl_FragCoord.xy+j-R*.5)/(R.y*.5);
  vec3 eye=uEye, at=uAt;
  vec3 ww=normalize(at-eye), uu=normalize(cross(ww,vec3(0,1,0))), vv=cross(uu,ww);
  float foc=1./tan(uFov*.00872665);
  vec3 rd=normalize(uu*uv.x+vv*uv.y+ww*foc);
  vec3 fp=eye+rd*(uFocus/dot(rd,ww));
  float ar=sqrt(rnd())*uAper, aa=rnd()*6.2832;
  vec3 ro=eye+(uu*cos(aa)+vv*sin(aa))*ar;
  rd=normalize(fp-ro);
  vec3 c=radiance(ro,rd);
  if(any(isnan(c))||any(isinf(c))) c=vec3(0);
  float mx=max(c.r,max(c.g,c.b)); if(mx>24.) c*=24./mx;
  o=vec4(c/float(uN),1./float(uN));
}`;

const BRIGHT = `uniform sampler2D A; uniform vec2 R; uniform float cut; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy/R,e=1./R; vec3 c=vec3(0); for(int i=-1;i<2;i+=2)for(int j=-1;j<2;j+=2)c+=min(textureLod(A,u+e*vec2(i,j),0.).rgb,vec3(10.)); c*=.25; float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(cut,cut*2.2,l),1.); }`;
const BLUR = `uniform sampler2D A; uniform vec2 R,D; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy/R; vec3 c=vec3(0); float s=0.; for(int i=-12;i<=12;i++){ float w=exp(-float(i*i)/50.); c+=textureLod(A,u+D*float(i)/R,0.).rgb*w; s+=w; } o=vec4(c/s,1.); }`;
const POST = `
uniform sampler2D A,B,C; uniform vec2 R; uniform float fr, ex, bl, vg, gr, sat; uniform vec3 tint; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 u=gl_FragCoord.xy/R, q=u-.5;
  vec3 c=textureLod(A,u,0.).rgb + (textureLod(B,u,0.).rgb*.45 + textureLod(C,u,0.).rgb*.55)*bl;
  c*=ex*tint*(1.-vg*dot(q,q));
  float m=max(c.r,max(c.g,c.b));
  float mm = m<.66 ? m : .66+.34*(1.-exp(-(m-.66)/.60));
  c*=mm/max(m,1e-4);
  c=mix(c,vec3(mm),smoothstep(1.3,5.,m)*.8);
  float lu=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(lu),c,sat);
  c=pow(max(c,0.),vec3(1./2.2));
  c+=(h(gl_FragCoord.xy+fr*17.)-.5)*gr;
  o=vec4(c,1.);
}`;

export function tracer(W, H, scene, { bounces = 3, steps = 140, shadowSteps = 70, eps = 0.001, stepK = 1.0, far = 60, lsoft = 0.01 } = {}) {
  const G = gl(W, H), g = G.g;
  const defs = `#define BOUNCES ${bounces}\n#define STEPS ${steps}\n#define SHADOWSTEPS ${shadowSteps}\n#define EPS ${eps.toFixed(5)}\n#define STEPK ${stepK.toFixed(3)}\n#define FAR ${far.toFixed(1)}\n#define LSOFT ${lsoft.toFixed(4)}\n#define MAXIT ${bounces * (steps + 4 + 2 * shadowSteps)}\n`;
  const prog = G.program(defs + HEAD + scene + TRACE);
  const bright = G.program(BRIGHT), blur = G.program(BLUR), post = G.program(POST);
  const buf = { hdr: G.target(), a: G.target(W >> 2, H >> 2), b: G.target(W >> 2, H >> 2), c: G.target(W >> 4, H >> 4), d: G.target(W >> 4, H >> 4) };
  const loc = (n) => g.getUniformLocation(prog.p, n);
  const uLP = loc('uLP'), uLC = loc('uLC');
  const px = new Float32Array(4);
  function draw(ctx, { t = 0, spp = 64, eye, at, fov = 35, aper = 0, focus, sunDir = [0, 1, 0], sunCol = [0, 0, 0], sunSize = 0.02, lights = [], vars = {}, exposure = 1, bloom = 0.15, cut = 1.2, vignette = 0.45, grain = 0.014, sat = 1, tint = [1, 1, 1] }) {
    const n = Math.hypot(...sunDir), frame = Math.round(t * 24);
    g.bindVertexArray(G.empty);
    g.bindFramebuffer(g.FRAMEBUFFER, buf.hdr.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    g.useProgram(prog.p);
    const L = new Float32Array(24), C = new Float32Array(18);
    lights.forEach((l, i) => { L.set([...l.pos, l.size ?? 0.02], i * 4); C.set(l.col, i * 3); });
    g.uniform4fv(uLP, L); g.uniform3fv(uLC, C);
    const f = focus ?? Math.hypot(at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]);
    for (let s = 0; s < spp; s++) {
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
      G.pass(prog, buf.hdr, { uS: s, uN: spp, uFrame: frame, uEye: eye, uAt: at, uFov: fov, uAper: aper, uFocus: f, uSunDir: sunDir.map((v) => v / n), uSunCol: sunCol, uSunSize: sunSize, uNL: lights.length, uZero: 0, ...vars });
      if (s % 4 === 3) { g.bindFramebuffer(g.FRAMEBUFFER, buf.hdr.fb); g.readPixels(0, 0, 1, 1, g.RGBA, g.FLOAT, px); }
    }
    g.disable(g.BLEND);
    G.pass(bright, buf.a, { A: buf.hdr, cut });
    G.pass(blur, buf.b, { A: buf.a, D: [1, 0] }); G.pass(blur, buf.a, { A: buf.b, D: [0, 1] });
    G.pass(blur, buf.d, { A: buf.a, D: [1, 0] }); G.pass(blur, buf.c, { A: buf.d, D: [0, 1] });
    G.pass(post, null, { A: buf.hdr, B: buf.a, C: buf.c, fr: frame, ex: exposure, bl: bloom, vg: vignette, gr: grain, sat, tint });
    ctx.drawImage(G.canvas, 0, 0);
  }
  return { draw, G };
}
