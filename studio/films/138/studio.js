// 小摄影棚：光线步进画实体，每帧多次采样叠出抗锯齿、景深和运动模糊；后处理自己写。
// 片子里给出 map(p)、material(id,p,n)、sky(rd)、LDIR()、SUNC()、AMBC() 几个函数就能用。
import { gl, lens } from '/kit/gl.js';

const COMMON = `
uniform vec2 R, jit, ap; uniform vec3 cP,cX,cY,cZ; uniform float foc, focus, wgt, T, NSTEP, NSH, NB, NQ, FAR, GBUF, AOS, SOFT, EPS;
out vec4 o;
float h21(vec2 p){ uvec2 q=uvec2(ivec2(floor(p))+32768); uint h=q.x*374761393u+q.y*668265263u; h=(h^(h>>13u))*1274126177u; return float(h^(h>>16u))/4294967295.; }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float fb(vec2 p){ return vn(p)*.55+vn(p*2.03+3.1)*.3+vn(p*4.1+7.7)*.15; }
float sdBox(vec3 p, vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
float sdRBox(vec3 p, vec3 b, float r){ return sdBox(p,b-r)-r; }
float sdCyl(vec3 p, float r, float h){ vec2 d=vec2(length(p.xz)-r, abs(p.y)-h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float sdTorus(vec3 p, float a, float b){ return length(vec2(length(p.xz)-a,p.y))-b; }
float sdCap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
float sdEll(vec3 p, vec3 r){ float k0=length(p/r), k1=length(p/(r*r)); return k0*(k0-1.)/k1; }
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
vec2 U(vec2 a, vec2 b){ return a.x<b.x?a:b; }
struct Mat { vec3 alb; float rough; float metal; vec3 emit; };
`;

const MAIN = `
vec3 normalAt(vec3 p){ vec3 n=vec3(0); for(int i=0;i<int(NQ);i++){ vec3 e=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.); n+=e*map(p+e*EPS*2.).x; } return normalize(n); }
vec2 march(vec3 ro, vec3 rd){
  float t=0.;
  for(int i=0;i<int(NSTEP);i++){ vec2 d=map(ro+rd*t); if(d.x<EPS*(1.+t*.12)) return vec2(t,d.y); t+=d.x*.9; if(t>FAR) break; }
  return vec2(-1.,-1.);
}
float shadow(vec3 p, vec3 L){
  float res=1., t=EPS*12.;
  for(int i=0;i<int(NSH);i++){ float h=map(p+L*t).x; res=min(res, SOFT*h/t); t+=clamp(h, EPS*6., AOS*2.5); if(res<.004||t>FAR*.6) break; }
  res=clamp(res,0.,1.); return res*res*(3.-2.*res);
}
float occl(vec3 p, vec3 n){
  float occ=0., s=1.;
  for(int i=0;i<int(NQ)+1;i++){ float h=AOS*(.06+.22*float(i)); float d=map(p+n*h).x; occ+=(h-d)*s/AOS; s*=.72; }
  return clamp(1.-1.3*occ,0.,1.);
}
vec3 render(vec3 ro, vec3 rd){
  vec3 col=vec3(0), thr=vec3(1);
  for(int b=0;b<int(NB);b++){
    vec2 h=march(ro,rd);
    if(h.x<0.){ col+=thr*sky(rd); break; }
    vec3 p=ro+rd*h.x, n=normalAt(p), ng=n;
    Mat m=material(h.y,p,n);
    vec3 L=LDIR();
    float ndl=max(dot(n,L),0.), sh=ndl>0.?shadow(p+ng*EPS*4.,L):0., ao=occl(p,ng), ndv=max(dot(n,-rd),.001);
    vec3 F0=mix(vec3(.04),m.alb,m.metal);
    vec3 F=F0+(max(vec3(1.-m.rough),F0)-F0)*pow(1.-ndv,5.);
    vec3 H=normalize(L-rd); float a=max(m.rough*m.rough,.008), nh=max(dot(n,H),0.), dd=nh*nh*(a*a-1.)+1., D=a*a/(3.14159*dd*dd);
    vec3 dif=m.alb*(1.-m.metal)*(SUNC()*ndl*sh + AMBC()*(.62+.38*n.y)*ao + BOUNCE()*max(-n.y*.6+.4,0.)*ao);
    vec3 spec=SUNC()*ndl*sh*min(D,60.)*F*.25;
    vec3 rr=reflect(rd,n);
    col+=thr*(dif+spec+m.emit);
    if(m.metal>.5 && m.rough<.22 && b<int(NB)-1){ thr*=F*mix(.55,1.,ao); ro=p+ng*EPS*6.; rd=rr; continue; }
    vec3 env=mix(sky(rr), AMBC()*1.1+sky(n)*.25, clamp(m.rough*1.25,0.,1.));
    col+=thr*env*F*ao*(1.-m.rough*.55);
    break;
  }
  return col;
}
void main(){
  vec2 u=((gl_FragCoord.xy+jit)*2.-R)/R.y;
  vec3 rd=normalize(cX*u.x+cY*u.y+cZ*foc);
  vec3 Fp=cP+rd*(focus/dot(rd,cZ));
  vec3 ro=cP+cX*ap.x+cY*ap.y; rd=normalize(Fp-ro);
  if(GBUF>.5){
    vec2 h=march(ro,rd);
    if(GBUF>1.5){ o=vec4(h.y, h.x<0.?FAR:h.x, 0, 1); return; }
    vec3 n=h.x<0.?vec3(0):normalAt(ro+rd*h.x);
    o=vec4(n, h.x<0.?FAR:h.x); return;
  }
  o=vec4(min(render(ro,rd),vec3(30.))*wgt,1.);
}`;

export const POST = `
uniform vec2 R; uniform sampler2D A; uniform float T; out vec4 o;
float ph(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);vec3 v=a*x;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(b*v,0.,1.);}
vec3 tone(vec3 c){ return pow(aces(c), vec3(1./2.2)); }
`;

export function studio(W, H, body) {
  const G = gl(W, H), g = G.g;
  const P = G.program(COMMON + body + MAIN);
  const acc = G.target(), gb = G.target(), locs = {};
  const loc = (prog, k) => (locs[k] ??= g.getUniformLocation(prog.p, k));
  const feed = (arrays) => (gg) => { for (const [k, v] of Object.entries(arrays || {})) gg.uniform4fv(loc(P, k), v); gg.drawArrays(gg.TRIANGLES, 0, 3); };
  const base = (cam) => {
    const L = lens(cam.eye, cam.at, cam.fov);
    return { cP: L.cP, cX: L.cX, cY: L.cY, cZ: L.cZ, foc: L.foc, focus: cam.focus ?? Math.hypot(...cam.eye.map((v, i) => v - cam.at[i])), NSTEP: 160, NSH: 48, NB: 2, NQ: 4, FAR: 100, AOS: 1, SOFT: 12, EPS: 0.0015, GBUF: 0 };
  };
  // frame(ts) 返回 { cam: {eye, at, fov, ap}, u: {自定义变量}, arrays: {名字: Float32Array} }
  const render = (samples, t, fps, frame) => {
    g.bindFramebuffer(g.FRAMEBUFFER, acc.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    for (let s = 0; s < samples; s++) {
      const ts = t + (((s * 0.6180339 + 0.5 / samples) % 1) - 0.5) * (0.5 / fps), f = frame(ts), an = s * 2.39996, rr = (f.cam.ap || 0) * Math.sqrt((s + 0.5) / samples);
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
      G.pass(P, acc, { ...base(f.cam), T: ts, wgt: 1 / samples, jit: [((s * 0.7548776 + 0.5) % 1) - 0.5, ((s * 0.5698402 + 0.5) % 1) - 0.5], ap: [Math.cos(an) * rr, Math.sin(an) * rr], ...f.u }, feed(f.arrays));
      g.disable(g.BLEND);
      if (s % 6 === 5) g.finish();
    }
    return acc;
  };
  // mode 1：法线＋深度；mode 2：材质编号＋深度
  const gbuffer = (t, frame, mode = 1) => {
    const f = frame(t);
    const to = mode === 1 ? gb : (gb2 ||= G.target());
    G.pass(P, to, { ...base(f.cam), T: t, wgt: 1, jit: [0, 0], ap: [0, 0], ...f.u, GBUF: mode }, feed(f.arrays));
    return to;
  };
  let gb2;
  const texs = {};
  const texture = (name, src) => {
    let x = texs[name];
    if (!x) { x = texs[name] = { tex: g.createTexture(), kind: g.TEXTURE_2D }; g.bindTexture(g.TEXTURE_2D, x.tex); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); }
    g.bindTexture(g.TEXTURE_2D, x.tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    return x;
  };
  const post = (frag) => G.program(POST + frag);
  const show = (prog, vars) => { g.disable(g.BLEND); G.pass(prog, null, vars); return G.canvas; };
  return { G, acc, gb, render, gbuffer, texture, post, show };
}
