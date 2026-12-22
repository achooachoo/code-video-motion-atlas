// 小型光线步进引擎：场景写在 GLSL 里，这里管相机、抗锯齿、景深、运动模糊、软影、遮蔽、反射、透射和调色。
// 场景要提供：vec2 map(vec3 p)；vec3 sky(vec3 rd)；void material(int m, vec3 p, vec3 n, inout Mat M)
// 可选：#define HAS_VOLUME 后写 vec4 volume(vec3 ro, vec3 rd, float tmax, float seed)（rgb 是加上去的光，a 是透过率）
//       #define HAS_EXTRA 后写 vec3 extra(vec3 p, vec3 n, vec3 rd, float t, int m, vec3 col)
import { gl, lens } from '/kit/gl.js';

const HEAD = `
uniform int uZero; uniform float uT; uniform vec3 uSun, uSunC, uSkyC, uGndC; uniform float uSoft, uFog;
struct Mat{ vec3 alb; float spec, pw, refl, metal; vec3 emit; float trans, ior; vec3 absorb; float wrap; };
const float PI=3.14159265;
float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float vn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float rbx(vec3 p,vec3 b,float r){return bx(p,b-r)-r;}
float cy(vec3 p,float r,float h){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float cap2(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float tor(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float extr(float d,float z,float h,float r){vec2 w=vec2(d+r,abs(z)-h+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
bool gShadow=false;
#define U(dd,mm) {float _d=dd; if(_d<res.x) res=vec2(_d,mm);}
`;

const MAIN = `
uniform vec3 cP,cX,cY,cZ; uniform float foc,uAper,uFocus,uN,uFar; uniform vec2 uJit,uLensJ,R;
out vec4 o;
float trace(vec3 ro,vec3 rd,float tmax,int steps,float side,out float mat){
 float t=.02;mat=0.;
 for(int i=uZero;i<220;i++){if(i>=steps)break;vec2 h=map(ro+rd*t);float d=h.x*side;if(d<.0004*t){mat=h.y;return t;}t+=d*.9;if(t>tmax)break;}
 return -1.;}
vec3 calcNormal(vec3 p){vec3 n=vec3(0);for(int i=uZero;i<4;i++){vec3 e=.5773*(2.*vec3(((i+3)>>1)&1,(i>>1)&1,i&1)-1.);n+=e*map(p+e*.0022).x;}return normalize(n);}
float shadow(vec3 ro,vec3 rd){float r=1.,t=.03;gShadow=true;for(int i=uZero;i<100;i++){float h=map(ro+rd*t).x;r=min(r,uSoft*h/t);if(r<.003){r=0.;break;}t+=clamp(h,.012,1.2);if(t>60.)break;}gShadow=false;r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float ao(vec3 p,vec3 n){float s=0.,w=1.;for(int i=uZero+1;i<=5;i++){float h=.03+.13*float(i);s+=(h-min(map(p+n*h).x,h))*w;w*=.7;}return clamp(1.-.9*s,0.,1.);}
vec3 lightAt(vec3 p,vec3 n,vec3 rd,Mat M,bool full){
 float sh=1.,oc=1.;
 float ndl=dot(n,uSun);
 float nl=max((ndl+M.wrap)/(1.+M.wrap),0.);
 if(nl>0.) sh=shadow(p+n*.012+uSun*.01,uSun);
 if(full) oc=ao(p,n);
 vec3 lig=uSunC*nl*sh+uSkyC*(.6+.4*n.y)*oc+uGndC*clamp(.5-.55*n.y,0.,1.)*oc;
 vec3 col=M.alb*lig*(1.-M.metal*.7)+M.emit;
 vec3 hv=normalize(uSun-rd);
 col+=uSunC*sh*pow(max(dot(n,hv),0.),M.pw)*M.spec*(M.pw+8.)/80.*step(0.,ndl);
 return col;}
vec3 surfaces(vec3 ro,vec3 rd,float seed,out float tFirst){
 vec3 acc=vec3(0),thr=vec3(1);tFirst=-1.;
 for(int b=uZero;b<4;b++){
   float mf;float t=trace(ro,rd,uFar,b==0?220:120,1.,mf);int m=int(mf);
   if(t<0.){acc+=thr*sky(rd);break;}
   if(b==0)tFirst=t;
   vec3 p=ro+rd*t,n=calcNormal(p);
   Mat M=Mat(vec3(.5),.05,20.,0.,0.,vec3(0),0.,1.33,vec3(0),0.);
   material(m,p,n,M);
   vec3 col=lightAt(p,n,rd,M,b<2);
#ifdef HAS_EXTRA
   if(b==0) col=extra(p,n,rd,t,m,col);
#endif
   float fr=pow(1.-clamp(dot(-rd,n),0.,1.),5.);
   if(M.trans>0.&&b<2){
     float F=.04+.96*fr;
     acc+=thr*(col*(1.-M.trans)+sky(reflect(rd,n))*F*M.trans+uSunC*pow(max(dot(reflect(rd,n),uSun),0.),300.)*2.*M.trans);
     vec3 r1=refract(rd,n,1./M.ior);vec3 q=p-n*.006;
     float mm;float ti=trace(q,r1,12.,90,-1.,mm);if(ti<0.)ti=.1;
     vec3 pe=q+r1*ti,ne=calcNormal(pe);vec3 r2=refract(r1,-ne,M.ior);if(dot(r2,r2)<.1)r2=reflect(r1,-ne);
     thr*=M.trans*(1.-F)*exp(-M.absorb*ti);
     ro=pe+ne*.008;rd=r2;continue;}
   float k=M.metal>0.?M.refl:clamp(M.refl+(1.-M.refl)*fr*.6*step(.001,M.refl),0.,1.);
   if(k>0.&&b<2){
     acc+=thr*col*(M.metal>0.?1.:1.-k);thr*=k*mix(vec3(1),M.alb*1.3,M.metal);ro=p+n*.01;rd=reflect(rd,n);continue;}
   acc+=thr*col;break;
 }
 return acc;}
void main(){
 vec2 fc=gl_FragCoord.xy+uJit;
 vec2 uv=(2.*fc-R)/R.y;
 vec3 rd=normalize(uv.x*cX+uv.y*cY+foc*cZ);
 vec3 fp=cP+rd*(uFocus/dot(rd,cZ));
 vec2 dj=fract(uLensJ+vec2(hh(floor(gl_FragCoord.xy)),hh(floor(gl_FragCoord.xy).yx+9.)));
 vec2 disk=sqrt(dj.x)*vec2(cos(6.2831853*dj.y),sin(6.2831853*dj.y))*uAper;
 vec3 ro=cP+cX*disk.x+cY*disk.y; rd=normalize(fp-ro);
 float seed=fract(hh(gl_FragCoord.xy)+uLensJ.x*7.31);
 float t;vec3 col=surfaces(ro,rd,seed,t);
 if(uFog>0.&&t>0.) col=mix(col,sky(normalize(vec3(rd.x,.03,rd.z))),1.-exp(-max(t-12.,0.)*uFog));
#ifdef HAS_VOLUME
 vec4 v=volume(ro,rd,t>0.?t:uFar,seed);col=col*v.a+v.rgb;
#endif
 o=vec4(min(col,vec3(60.))/uN,1./uN);
}`;

// Khronos 的中性色调映射：亮部压缩但颜色不发灰
const POST = `uniform sampler2D A,B; uniform vec2 R; uniform float T,ex,vg,gr,sat,bl; out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 neutral(vec3 c){const float s=.76,d0=.15;float x=min(c.r,min(c.g,c.b));float off=x<.08?x-6.25*x*x:.04;c-=off;float pk=max(c.r,max(c.g,c.b));if(pk<s)return c;float d=1.-s;float np=1.-d*d/(pk+d-s);c*=np/pk;float g=1.-1./(d0*(pk-np)+1.);return mix(c,vec3(np),g);}
void main(){vec2 u=gl_FragCoord.xy/R,q=u-.5;vec3 c=texture(A,u).rgb;
 if(bl>0.){vec3 s=vec3(0);float w=0.;for(int i=0;i<40;i++){float fi=float(i);float r=sqrt((fi+.5)/40.);float a=fi*2.39996;vec2 d=vec2(cos(a),sin(a))*r;
   vec3 x=max(textureLod(B,u+d*vec2(36.,36.)/R,3.).rgb-vec3(1.),0.);vec3 y=max(textureLod(B,u+d*vec2(120.,120.)/R,5.).rgb-vec3(1.),0.);float k=exp(-r*r*2.);s+=(x+y*.8)*k;w+=k;}c+=s/w*bl;}
 c*=ex*(1.-vg*dot(q,q));
 float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,sat),0.);
 c=clamp(neutral(c),0.,1.);
 c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
 o=vec4(c+(h(gl_FragCoord.xy+fract(T)*917.)-.5)*gr,1.);}`;

const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

export function engine(W, H, scene, { fps = 24 } = {}) {
  const G = gl(W, H), g = G.g;
  const P = G.program(HEAD + scene + MAIN);
  const POSTP = G.program(POST);
  const ACC = G.target(W, H);
  // 带 mipmap 的一张，给辉光取样
  let MIP;
  const mip = () => {
    if (MIP) return MIP;
    const tex = g.createTexture(), fb = g.createFramebuffer(), levels = 7;
    g.bindTexture(g.TEXTURE_2D, tex); g.texStorage2D(g.TEXTURE_2D, levels, g.RGBA16F, W, H);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tex, 0);
    return (MIP = { tex, fb, w: W, h: H, kind: g.TEXTURE_2D });
  };
  const run = (prog, to, vars) => {
    const plain = {};
    g.useProgram(prog.p);
    for (const [k, v] of Object.entries(vars)) {
      if (v && v.list) { const loc = g.getUniformLocation(prog.p, k + '[0]'); if (loc) g['uniform' + v.n + 'fv'](loc, new Float32Array(v.list)); } else plain[k] = v;
    }
    G.pass(prog, to, plain, (g) => {                       // 分块画：显卡被别人占着时，整屏一次画太久会被系统掐掉
      g.enable(g.SCISSOR_TEST);
      const nx = 4, ny = 4, w = Math.ceil(W / nx), h = Math.ceil(H / ny);
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { g.scissor(x * w, y * h, w, h); g.drawArrays(g.TRIANGLES, 0, 3); g.flush(); }
      g.disable(g.SCISSOR_TEST);
    });
  };
  return {
    G,
    canvas: G.canvas,
    // cam(t) → {eye, at, fov, aper, focus}；vars(t) → 场景自己的量；look 是整条不变或按帧变的光和调色
    render(t, { cam, vars = () => ({}), samples = 16, shutter = 0.5, look }) {
      g.bindFramebuffer(g.FRAMEBUFFER, ACC.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
      for (let k = 0; k < samples; k++) {
        const ts = t + ((k + 0.5) / samples - 0.5) * (shutter / fps);
        const c = cam(ts), L = lens(c.eye, c.at, c.fov);
        const len = Math.hypot(...look.sun);
        run(P, ACC, {
          uT: ts, uSun: look.sun.map((v) => v / len), uSunC: look.sunC, uSkyC: look.skyC, uGndC: look.gndC, uSoft: look.soft ?? 14, uFog: look.fog ?? 0, uFar: look.far ?? 120,
          cP: L.cP, cX: L.cX, cY: L.cY, cZ: L.cZ, foc: L.foc, uN: samples,
          uAper: c.aper ?? 0, uFocus: c.focus ?? Math.hypot(...c.eye.map((v, i) => v - c.at[i])),
          uJit: [halton(k + 1, 2) - 0.5, halton(k + 1, 3) - 0.5], uLensJ: [halton(k + 1, 5), halton(k + 1, 7)],
          ...vars(ts),
        });
        if (k % 4 === 3) g.readPixels(0, 0, 1, 1, g.RGBA, g.FLOAT, new Float32Array(4));   // 等显卡做完，别积一长串
      }
      if (g.isContextLost()) throw Error('显卡上下文丢了，这一帧没画出来');
      g.disable(g.BLEND);
      if (look.bloom > 0) {
        const m = mip();
        g.bindFramebuffer(g.READ_FRAMEBUFFER, ACC.fb); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, m.fb);
        g.blitFramebuffer(0, 0, W, H, 0, 0, W, H, g.COLOR_BUFFER_BIT, g.NEAREST);
        g.bindTexture(g.TEXTURE_2D, m.tex); g.generateMipmap(g.TEXTURE_2D);
      }
      G.pass(POSTP, null, { A: ACC, B: look.bloom > 0 ? MIP : ACC, T: t, ex: look.exposure ?? 1, vg: look.vignette ?? 0.3, gr: look.grain ?? 0.012, sat: look.sat ?? 1, bl: look.bloom ?? 0 });
      return G.canvas;
    },
  };
}

// 和着色器同一套投影：把三维点落到画面像素上
export function project(c, p, W = 1920, H = 1080) {
  const L = lens(c.eye, c.at, c.fov);
  const d = [p[0] - L.cP[0], p[1] - L.cP[1], p[2] - L.cP[2]];
  const dot = (a) => d[0] * a[0] + d[1] * a[1] + d[2] * a[2];
  const z = dot(L.cZ);
  if (z < 0.05) return null;
  return [W / 2 + (dot(L.cX) / z) * L.foc * (H / 2), H / 2 - (dot(L.cY) / z) * L.foc * (H / 2), z];
}
