// 本组共用：一个按“多次采样累加”出图的光线步进器。抗锯齿、景深、运动模糊都靠累加。
// 场景代码要给出：vec2 map(vec3 p)（距离, 材质号）、Surf surface(vec3 p, int id, vec3 n)、vec3 sky(vec3 rd)、
// void camRay(vec2 px, out vec3 ro, out vec3 rd)（px 是自上而下的像素坐标），以及常量 SUN SUNC SKYC GNDC。
import { gl } from '/kit/gl.js';

export const HELP = `
uniform vec2 R, jit, lensUV; uniform float weight; uniform int Z; out vec4 o;
struct Surf { vec3 al; float rough; float metal; vec3 emi; float refl; };
Surf S(vec3 al,float rough){return Surf(al,rough,0.,vec3(0),0.);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
uint hu(uint x){x^=x>>16u;x*=0x7feb352du;x^=x>>15u;x*=0x846ca68bu;x^=x>>16u;return x;}
float h1(float n){return float(hu(uint(int(floor(n*16.))+40000000)))/4294967295.;}
float h2(vec2 p){uvec2 q=uvec2(ivec2(floor(p*16.))+40000000);return float(hu(q.x+hu(q.y)))/4294967295.;}
float h3(vec3 p){uvec3 q=uvec3(ivec3(floor(p*16.))+40000000);return float(hu(q.x+hu(q.y+hu(q.z))))/4294967295.;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float sdSphere(vec3 p,float r){return length(p)-r;}
float sdBox(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float sdRBox(vec3 p,vec3 b,float r){return sdBox(p,b-r)-r;}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/max(k1,1e-4);}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
float cyl(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float torus(vec3 p,vec2 t){return length(vec2(length(p.xz)-t.x,p.y))-t.y;}
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 ba=b-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il2=1./l2;vec3 pa=p-a;float y=dot(pa,ba),z=y-l2;vec3 q=pa*l2-ba*y;float x2=dot(q,q),y2=y*y*l2,z2=z*z*l2;float k=sign(rr)*rr*rr*x2;
  if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il2-r2; if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il2-r1; return (sqrt(x2*a2*il2)+y*rr)*il2-r1;}
void add(inout vec2 r,float d,float id){if(d<r.x)r=vec2(d,id);}
// 针孔相机：eye 看向 at，fov 是竖直视角（度）。ap 是光圈半径，foc 是合焦距离
void pinhole(vec2 px,vec3 eye,vec3 at,float fov,float ap,float foc,out vec3 ro,out vec3 rd){
  vec3 z=normalize(at-eye),x=normalize(cross(z,vec3(0,1,0))),y=cross(x,z);
  vec2 q=vec2(px.x-.5*R.x,.5*R.y-px.y)/(.5*R.y)*tan(radians(fov)*.5);
  vec3 d=normalize(z+x*q.x+y*q.y);
  vec3 fp=eye+d*(foc/max(dot(d,z),.01)); ro=eye+(x*lensUV.x+y*lensUV.y)*ap; rd=normalize(fp-ro);}
`;

const CORE = `
#ifndef NEAR
#define NEAR .1
#endif
#ifndef STEPS
#define STEPS 180
#endif
#ifndef STEPK
#define STEPK .85
#endif
#ifndef FAR
#define FAR 120.
#endif
#ifndef SHK
#define SHK 14.
#endif
#ifndef SHFAR
#define SHFAR 30.
#endif
#ifndef AOS
#define AOS 1.
#endif
#ifndef EPS
#define EPS .0006
#endif
#ifndef SHOFF
#define SHOFF (.005*AOS)
#endif
float march(vec3 ro,vec3 rd,float t0,float tmax,out int id){
  float t=t0; id=-1;
  for(int i=Z;i<STEPS;i++){vec2 m=map(ro+rd*t); if(abs(m.x)<EPS*t){id=int(m.y);return t;} t+=m.x*STEPK; if(t>tmax)return t;}
  return t;
}
vec3 nrm(vec3 p,float t){float e=max(.0006*t,.0015);vec3 n=vec3(0);for(int i=Z;i<4;i++){vec3 k=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);n+=k*map(p+k*e).x;}return normalize(n);}
float shadow(vec3 p,vec3 l,float tmax){float r=1.,t=.02*AOS+.01;for(int i=Z;i<56;i++){float d=map(p+l*t).x;r=min(r,SHK*d/t);if(r<.005||t>tmax)break;t+=clamp(d,.02*AOS,1.2*AOS);}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float ao(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1+Z;i<6;i++){float h=.09*AOS*float(i);s+=(h-map(p+n*h).x)*w/AOS;w*=.72;}return clamp(1.-1.1*s,0.,1.);}
vec3 lightIt(Surf s,vec3 p,vec3 n,vec3 rd,bool full){
  vec3 L=normalize(SUN); float nl=max(dot(n,L),0.);
  float sh=nl>0.?shadow(p+n*SHOFF+L*SHOFF,L,SHFAR):0.;
  float oc=full?ao(p,n):1.;
  vec3 amb=mix(GNDC,SKYC,n.y*.5+.5);
  vec3 diff=s.al*(1.-s.metal);
  vec3 c=diff*(SUNC*nl*sh+amb*oc);
  vec3 H=normalize(L-rd); float gp=exp2(10.*(1.-s.rough)+1.);
  float fr=pow(1.-max(dot(n,-rd),0.),5.);
  vec3 F0=mix(vec3(.04),s.al,s.metal);
  vec3 F=F0+(1.-F0)*fr;
  c+=F*SUNC*sh*nl*pow(max(dot(n,H),0.),gp)*(gp+2.)*.06;
  vec3 rf=reflect(rd,n);
  c+=F*sky(rf)*mix(1.,.15,s.rough)*oc*(s.metal>.5?1.:.6*(1.-s.rough));
  c+=s.metal*s.al*amb*.35*oc*s.rough;
  return c+s.emi;
}
`;
const MAIN = `
vec3 shade(vec3 ro,vec3 rd,vec2 px){
  int id; float t=march(ro,rd,NEAR,FAR,id);
  vec3 col;
  if(id<0){ col=sky(rd); t=FAR; }
  else{
    vec3 p=ro+rd*t,n=nrm(p,t); Surf s=surface(p,id,n);
    col=lightIt(s,p,n,rd,true);
    #ifdef REFLECT
    if(s.refl>0.){ vec3 rf=reflect(rd,n); int id2; float t2=march(p+n*.01*AOS,rf,.02*AOS,FAR*.5,id2); vec3 rc;
      if(id2<0) rc=sky(rf); else { vec3 p2=p+n*.01*AOS+rf*t2,n2=nrm(p2,t2); rc=lightIt(surface(p2,id2,n2),p2,n2,rf,false); }
      float fr=s.refl+(1.-s.refl)*pow(1.-max(dot(n,-rd),0.),5.); col=mix(col,rc*mix(vec3(1),s.al,s.metal),fr); }
#endif
  }
  return atmos(col,ro,rd,t,px);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)+jit;
  vec3 ro,rd; camRay(px,ro,rd);
  o=vec4(max(shade(ro,rd,px),0.)*weight,1);
}`;

// 收尾：保色的柔和高光（0.75 以下不动颜色）＋暗角＋颗粒＋小范围辉光
const POST = `
uniform sampler2D A; uniform vec2 R; uniform float ex,vg,gr,T,bloom,cut,sat,fade; out vec4 o;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){ vec2 u=gl_FragCoord.xy/R; vec3 c=textureLod(A,u,0.).rgb;
  if(bloom>0.){ vec3 b=vec3(0); float ws=0.;
    for(int i=0;i<64;i++){ float fi=float(i)+.5, r=sqrt(fi/64.), a=fi*2.39996; vec2 d=vec2(cos(a),sin(a))*r;
      float w=exp(-r*r*3.);
      b+=max(textureLod(A,u+d*vec2(14.)/R,2.).rgb-cut,0.)*w; b+=max(textureLod(A,u+d*vec2(70.)/R,4.).rgb-cut,0.)*w*.8; ws+=w; }
    c+=b/ws*bloom; }
  c*=ex;
  vec2 q=u-.5; c*=1.-vg*dot(q,q);
  float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,sat),0.);
  vec3 k=vec3(.75); c=mix(c,k+(1.-k)*(1.-exp(-(c-k)/(1.-k))),step(k,c));
  c=pow(c,vec3(1./2.2));
  o=vec4((c+(h2(gl_FragCoord.xy+fract(T)*91.7)-.5)*gr)*fade,1); }`;

export function renderer(W, H) {
  const G = gl(W, H), g = G.g;
  const levels = Math.floor(Math.log2(Math.max(W, H))) + 1;
  const tex = g.createTexture(), fb = g.createFramebuffer();
  g.bindTexture(g.TEXTURE_2D, tex); g.texStorage2D(g.TEXTURE_2D, levels, g.RGBA16F, W, H);
  for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
  g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tex, 0);
  const buf = { tex, fb, w: W, h: H, kind: g.TEXTURE_2D };
  const post = G.program(POST);
  const compile = (scene) => G.program(HELP + scene.pre + scene.body + CORE + MAIN);
  // vars(ts) 按采样时刻返回场景变量
  function shoot(ctx, t, prog, vars, { samples = 16, shutter = 0.5, fps = 24, exposure = 1, vignette = 0.25, grain = 0.014, bloom = 0, cut = 1, sat = 1, fade = 1 } = {}) {
    g.bindVertexArray(G.empty);
    g.bindFramebuffer(g.FRAMEBUFFER, fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    for (let i = 0; i < samples; i++) {
      const a = (0.5 + i * 0.7548776662) % 1, b = (0.5 + i * 0.5698402909) % 1, c = (i + 0.5) / samples;
      const rad = Math.sqrt(((i + 0.5) / samples)), ang = i * 2.399963;
      const ts = t + ((c - 0.5) * shutter) / fps;
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
      const v = vars(ts);
      if (v.arrays) { g.useProgram(prog.p); for (const [name, data] of Object.entries(v.arrays)) g.uniform4fv(g.getUniformLocation(prog.p, name + '[0]'), data); }
      G.pass(prog, buf, { jit: [a - 0.5, b - 0.5], lensUV: [rad * Math.cos(ang), rad * Math.sin(ang)], weight: 1 / samples, ...v });
      g.disable(g.BLEND);
      if (i % 4 === 3) g.flush();
    }
    g.bindTexture(g.TEXTURE_2D, tex); g.generateMipmap(g.TEXTURE_2D);
    G.pass(post, null, { A: buf, ex: exposure, vg: vignette, gr: grain, T: t, bloom, cut, sat, fade });
    ctx.drawImage(G.canvas, 0, 0);
  }
  return { G, compile, shoot };
}
