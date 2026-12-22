// 本组公用的光线追踪底座（出片时拷进各条的文件夹）。画面内容全由各条自己写的几段 GLSL 决定。
// 各条要提供：decl（uniform 声明和辅助函数）、scene(ro,rd) 里调 hit()、material(p) 返回 Mat、env(d)、gobo(p)。
import { gl, lens } from '/kit/gl.js';
export { lens };

// Windows 上 Chrome 用 D3D 编译着色器：vec3(0,1,0) 这种整数写法会编译失败且只出黑屏，这里统一补成小数
export function floatify(src) {
  const ins = new Set();
  for (const m of src.matchAll(/\b[vi]?vec[234]\(/g)) {
    if (m[0][0] === 'i') continue;
    let i = m.index + m[0].length, depth = 1, start = i; const args = [];
    while (depth && i < src.length) { const c = src[i]; if (c === '(' || c === '[') depth++; else if (c === ')' || c === ']') depth--; if ((c === ',' && depth === 1) || depth === 0) { args.push([start, i]); start = i + 1; } i++; }
    for (const [a, b] of args) { const s = src.slice(a, b), t = s.trim(); if (/^-?\d+$/.test(t)) ins.add(a + s.lastIndexOf(t) + t.length); }
  }
  let out = src; for (const k of [...ins].sort((a, b) => b - a)) out = out.slice(0, k) + '.' + out.slice(k);
  return out;
}

const COMMON = `
uniform vec2 R; uniform vec3 cP,cX,cY,cZ; uniform float foc,focD,apert,sunR,T;
uniform vec3 L,SUN; uniform int s0,ONE,SPP;
out vec4 o;
#define N(x) ((x)*ONE)
uint rs;
float rnd(){ rs=rs*747796405u+2891336453u; uint w=((rs>>((rs>>28u)+4u))^rs)*277803737u; return float((w>>22u)^w)/4294967295.; }
vec3 jit(){ return vec3(rnd(),rnd(),rnd())*2.-1.; }
float h11(float n){ return fract(sin(n*91.3458)*47453.5453); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=0.,s=.5; for(int k=0;k<N(5);k++){ a+=s*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+17.1; s*=.5; } return a; }
float vn3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 a=i.xy+i.z*vec2(37.,17.); return mix(mix(mix(h21(a),h21(a+vec2(1,0)),f.x),mix(h21(a+vec2(0,1)),h21(a+vec2(1,1)),f.x),f.y), mix(mix(h21(a+vec2(37,17)),h21(a+vec2(38,17)),f.x),mix(h21(a+vec2(37,18)),h21(a+vec2(38,18)),f.x),f.y), f.z); }
mat3 rotX(float a){ float c=cos(a),s=sin(a); return mat3(1,0,0, 0,c,s, 0,-s,c); }
mat3 rotY(float a){ float c=cos(a),s=sin(a); return mat3(c,0,-s, 0,1,0, s,0,c); }
mat3 rotZ(float a){ float c=cos(a),s=sin(a); return mat3(c,s,0, -s,c,0, 0,0,1); }

bool SH; float HT; vec3 HN; int HM; vec4 HU;
void hit(float t,vec3 n,int m,vec4 u){ HT=t; HN=n; HM=m; HU=u; }
struct Mat{ vec3 alb; float spec, rough, metal, trans; vec3 emit; };
Mat mat0(vec3 a){ return Mat(a,0.,.3,0.,0.,vec3(0.)); }

bool slab(vec3 ro,vec3 rd,vec3 lo,vec3 hi,out float a,out float b){ vec3 i=1./rd,t0=(lo-ro)*i,t1=(hi-ro)*i,n=min(t0,t1),f=max(t0,t1); a=max(max(n.x,n.y),n.z); b=min(min(f.x,f.y),f.z); return b>max(a,0.)&&a<HT; }
void box(vec3 ro,vec3 rd,vec3 c,vec3 h,int m,vec4 u){ float a,b; if(!slab(ro,rd,c-h,c+h,a,b)||a<.001) return; vec3 p=(ro+rd*a-c)/h, q=abs(p); vec3 n= q.x>q.y&&q.x>q.z?vec3(sign(p.x),0,0):q.y>q.z?vec3(0,sign(p.y),0):vec3(0,0,sign(p.z)); hit(a,n,m,u); }
// 转过的盒子：M 的三列是盒子自己的 x、y、z 轴
void obox(vec3 ro,vec3 rd,vec3 c,mat3 M,vec3 h,int m,float w){ vec3 o1=(ro-c)*M, d=rd*M; float a,b; if(!slab(o1,d,-h,h,a,b)||a<.001) return; vec3 p=o1+d*a, q=abs(p)/h; vec3 n= q.x>q.y&&q.x>q.z?vec3(sign(p.x),0,0):q.y>q.z?vec3(0,sign(p.y),0):vec3(0,0,sign(p.z)); hit(a,M*n,m,vec4(p,w)); }
void sphere(vec3 ro,vec3 rd,vec3 c,float r,int m,float w){ vec3 oc=ro-c; float b=dot(oc,rd), h=b*b-dot(oc,oc)+r*r; if(h<0.) return; float t=-b-sqrt(h); if(t<.001||t>HT) return; hit(t,(oc+rd*t)/r,m,vec4(ro+rd*t,w)); }
void ellipsoid(vec3 ro,vec3 rd,vec3 c,vec3 r,int m,float w){ vec3 o1=(ro-c)/r,d=rd/r; float A=dot(d,d),B=dot(o1,d),C=dot(o1,o1)-1.,h=B*B-A*C; if(h<0.) return; float t=(-B-sqrt(h))/A; if(t<.001||t>HT) return; hit(t,normalize((o1+d*t)/r),m,vec4(ro+rd*t,w)); }
void capsule(vec3 ro,vec3 rd,vec3 pa,vec3 pb,float r,int m,float w){
  vec3 ba=pb-pa,oa=ro-pa; float baba=dot(ba,ba),bard=dot(ba,rd),baoa=dot(ba,oa),rdoa=dot(rd,oa),oaoa=dot(oa,oa);
  float A=baba-bard*bard,B=baba*rdoa-baoa*bard,C=baba*oaoa-baoa*baoa-r*r*baba,h=B*B-A*C; if(h<0.) return;
  float t=(-B-sqrt(h))/A,y=baoa+t*bard;
  if(!(y>0.&&y<baba)){ vec3 oc=y<=0.?oa:ro-pb; float b2=dot(rd,oc),c2=dot(oc,oc)-r*r,h2=b2*b2-c2; if(h2<0.) return; t=-b2-sqrt(h2); y=y<=0.?0.:baba; }
  if(t<.001||t>HT) return; hit(t,(oa+t*rd-ba*clamp(y/baba,0.,1.))/r,m,vec4(ro+rd*t,w));
}
// 两端封口的圆柱，轴从 pa 到 pb
void cyl(vec3 ro,vec3 rd,vec3 pa,vec3 pb,float r,int m,float w){
  vec3 ba=pb-pa,oc=ro-pa; float baba=dot(ba,ba),bard=dot(ba,rd),baoc=dot(ba,oc);
  float k2=baba-bard*bard,k1=baba*dot(oc,rd)-baoc*bard,k0=baba*dot(oc,oc)-baoc*baoc-r*r*baba,h=k1*k1-k2*k0; if(h<0.) return; h=sqrt(h);
  float t=(-k1-h)/k2,y=baoc+t*bard; if(y>0.&&y<baba){ if(t>.001&&t<HT) hit(t,(oc+t*rd-ba*y/baba)/r,m,vec4(ro+rd*t,w)); return; }
  t=((y<0.?0.:baba)-baoc)/bard; if(abs(k1+k2*t)<h&&t>.001&&t<HT) hit(t,normalize(ba*sign(y)),m,vec4(ro+rd*t,w));
}
void tri(vec3 ro,vec3 rd,vec3 a,vec3 b,vec3 c,int m,float w){
  vec3 e1=b-a,e2=c-a,pv=cross(rd,e2); float det=dot(e1,pv); if(abs(det)<1e-9) return; float inv=1./det; vec3 tv=ro-a; float u=dot(tv,pv)*inv; if(u<0.||u>1.) return;
  vec3 qv=cross(tv,e1); float v=dot(rd,qv)*inv; if(v<0.||u+v>1.) return; float t=dot(e2,qv)*inv; if(t<.001||t>HT) return; vec3 n=normalize(cross(e1,e2)); hit(t,n,m,vec4(u,v,det>0.?1.:-1.,w));
}
`;

const TRACE = `
vec3 cosHemi(vec3 n){ float a=6.28318*rnd(),z=rnd()*2.-1.; return normalize(n+vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z)); }
// 六步共用一个 scene 调用：0 主光线 1 它的日影 2 一次反弹 3 反弹点日影 4 反射 5 反射点日影
vec3 trace(vec3 ro,vec3 rd){
  vec3 p=vec3(0),n=vec3(0,1,0),q=vec3(0),p2=vec3(0),n2=vec3(0,1,0),p4=vec3(0),n4=vec3(0,1,0),bd=vec3(0,1,0),r=vec3(0,1,0),t0=vec3(0);
  Mat m=mat0(vec3(0)),m2=m,m4=m; float vis=0.,v2=0.,v4=0.; bool h2=false,h4=false,needR=false;
  for(int st=0;st<N(6);st++){
    vec3 O=ro,D=rd;
    if(st==1){ if(!(dot(n,L)>0.||m.trans>0.)) continue; O=m.trans>0.&&dot(n,L)<0.?p-n*.02:q; }
    else if(st==2){ bd=cosHemi(n); O=q; D=bd; }
    else if(st==3){ if(!h2||dot(n2,L)<=0.) continue; O=p2+n2*.01; }
    else if(st==4){ if(!needR) continue; O=q; D=r; }
    else if(st==5){ if(!h4||dot(n4,L)<=0.) continue; O=p4+n4*.01; }
    bool sh=st==1||st==3||st==5; if(sh) D=normalize(L+sunR*jit());
    HT=sh?SHFAR:FAR; SH=sh; HM=0; scene(O,D);
    if(sh){ float v=HM==0?1.:0.; if(st==1) vis=v; else if(st==3) v2=v; else v4=v; continue; }
    if(HM==0){ if(st==0) return env(D); continue; }
    vec3 hp=O+D*HT; Mat mt=material(hp); vec3 hn=HN; if(dot(hn,D)>0.) hn=-hn;
    if(st==0){ p=hp; n=hn; m=mt; q=p+n*.008; t0=p; needR=m.spec>0.||m.metal>.5; r=normalize(reflect(rd,n)+m.rough*jit()); }
    else if(st==2){ h2=true; p2=hp; n2=hn; m2=mt; }
    else { h4=true; p4=hp; n4=hn; m4=mt; }
  }
  float g=gobo(p), nl=dot(n,L); vis*=g;
  vec3 direct=SUN*(max(nl,0.)+m.trans*max(-nl,0.))*vis;
  vec3 ind = h2 ? m2.alb*(SUN*max(dot(n2,L),0.)*v2*gobo(p2)+env(n2)*.25)+m2.emit : env(bd)*.85;
  vec3 rc=vec3(0);
  if(needR){ if(h4){ rc=m4.alb*(SUN*max(dot(n4,L),0.)*v4*gobo(p4)+env(n4)*.55)+m4.emit; if(m4.metal>.5) rc=m4.alb*(env(reflect(r,n4))*.6+.05); } else rc=env(r); }
  float k=clamp(m.rough*3.,0.,1.);
  if(m.metal>.5) return rc*m.alb + m.alb*SUN*pow(max(dot(r,L),0.),mix(300.,20.,k))*vis*1.2 + m.alb*ind*.12 + m.emit;
  vec3 c=m.alb*(direct+ind)+m.emit;
  if(m.spec>0.){ float f=m.spec+(1.-m.spec)*pow(1.-clamp(dot(-rd,n),0.,1.),5.)*.45;
    c=c*(1.-f*.5)+rc*f + SUN*pow(max(dot(reflect(rd,n),L),0.),mix(900.,30.,k))*vis*f*mix(9.,1.2,k); }
  return c;
}
void main(){
  uvec2 px=uvec2(gl_FragCoord.xy); vec3 sum=vec3(0);
  for(int s=0;s<SPP;s++){
    rs=px.x*1973u+px.y*9277u+uint(s0+s)*26699u+1u; rnd(); rnd();
    vec2 j=fract(vec2(.7548777,.5698403)*float(s0+s+1)+vec2(h21(vec2(px)),h21(vec2(px.yx)+7.)))-.5; vec2 u=((gl_FragCoord.xy+j)*2.-R)/R.y;
    vec3 rd=normalize(cX*u.x+cY*u.y+cZ*foc); vec3 fp=cP+rd*(focD/dot(rd,cZ));
    float an=6.28318*rnd(), ra=sqrt(rnd())*apert; vec3 ro=cP+(cX*cos(an)+cY*sin(an))*ra; rd=normalize(fp-ro);
    sum+=min(trace(ro,rd),vec3(9.));
  }
  o=vec4(sum,1.);
}`;

const POST = `uniform sampler2D A; uniform vec2 R; uniform float N,ex,T,vg,gr,fade,sat,con; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
vec3 tm(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec2 u=gl_FragCoord.xy/R,q=u-.5; vec3 c=texture(A,u).rgb/N*ex;
  vec3 halo=vec3(0); for(int i=0;i<24;i++){ float a=float(i)*2.39996,r=sqrt(float(i)+.5)*4.2; halo+=max(texture(A,u+vec2(cos(a),sin(a))*r/R).rgb/N*ex-1.7,0.); } c+=halo/24.*.25;
  c*=1.-vg*dot(q,q);
  float m=max(c.r,max(c.g,c.b)); vec3 keep=c*(tm(vec3(m)).r/max(m,1e-4)); c=mix(tm(c),keep,.45);
  c=pow(c,vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),con); float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,sat);
  o=vec4((c+(h(gl_FragCoord.xy+fract(T)*913.)-.5)*gr)*fade,1.); }`;

// 建一台渲染器。q = { passes, spp }；textures 在第一帧之前放进 tex
export function tracer(W, H, { decl = '', scene, material, env, gobo = 'float gobo(vec3 p){ return 1.; }', far = '200.', shfar = '80.', shutter = 0.35, fps = 24 }) {
  const G = gl(W, H), buf = G.target(W, H), g = G.g;
  let P;
  const frag = floatify([COMMON, decl, `#define FAR ${far}\n#define SHFAR ${shfar}`, scene, material, env, gobo, TRACE].join('\n'));
  return {
    G,
    // state(时刻) 返回这一时刻的全部 uniform（含相机 cP cX cY cZ foc focD apert 和光 L SUN sunR）
    draw(ctx, t, state, { passes, spp }, post = {}, textures = {}) {
      P ||= { rt: G.program(frag), post: G.program(POST) };   // 编译要十几秒，放到第一帧，免得打开页面超时
      g.bindFramebuffer(g.FRAMEBUFFER, buf.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      for (let k = 0; k < passes; k++) {
        const ts = Math.max(0, t + ((k + 0.5) / passes - 0.5) * (shutter / fps));
        g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
        G.pass(P.rt, buf, { ...state(ts), ...textures, ONE: 1, SPP: spp, s0: k * spp, T: ts });
        if (k % 4 === 3) g.flush();
      }
      g.disable(g.BLEND);
      G.pass(P.post, null, { A: buf, N: passes * spp, ex: 1, vg: 0.6, gr: 0.016, fade: 1, sat: 1, con: 0.14, T: t, ...post });
      ctx.drawImage(G.canvas, 0, 0);
    },
  };
}
export const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const sub = (a, b) => a.map((v, i) => v - b[i]);
export const add = (a, b) => a.map((v, i) => v + b[i]);
export const mul = (a, k) => a.map((v) => v * k);
export const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// 过每个关键点的光滑曲线，K = [[秒, 值数组], ...]
export function spline(K, t) {
  if (t <= K[0][0]) return K[0][1];
  if (t >= K.at(-1)[0]) return K.at(-1)[1];
  let i = 0; while (t > K[i + 1][0]) i++;
  const [t0, p0] = K[i], [t1, p1] = K[i + 1], h = t1 - t0, u = (t - t0) / h;
  const m = (j) => (j <= 0 || j >= K.length - 1 ? p0.map(() => 0) : mul(sub(K[j + 1][1], K[j - 1][1]), 1 / (K[j + 1][0] - K[j - 1][0])));
  const m0 = m(i), m1 = m(i + 1), u2 = u * u, u3 = u2 * u;
  return p0.map((v, k) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m0[k] + (-2 * u3 + 3 * u2) * p1[k] + (u3 - u2) * h * m1[k]);
}
// 绕 at 的机位：方位角 yaw（0 在 +z 正前）、俯角 pitch、画面在焦点处的高 h
export function orbit(at, yaw, pitch, h, fov = 24) {
  const D = h / (2 * Math.tan((fov * Math.PI) / 360));
  const eye = [at[0] + D * Math.sin(yaw) * Math.cos(pitch), at[1] + D * Math.sin(pitch), at[2] + D * Math.cos(yaw) * Math.cos(pitch)];
  return { ...lens(eye, at, fov), D };
}
