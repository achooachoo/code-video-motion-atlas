// 小型三维渲染器：动的东西在 JS 里摆成一串基本形体（圆台胶囊、圆角盒、椭球、圆环、圆柱），
// 不动的场景写一段距离场 GLSL。2 倍超采样，自带软影、接触暗角、环境反射和不偏色的压高光。
import { gl, lens } from '/kit/gl.js';
export { lens };

export const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]), norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, p) => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p],
};
// 十六进制颜色 → 线性光
export const hex = (s) => [1, 3, 5].map((i) => (parseInt(s.slice(i, i + 2), 16) / 255) ** 2.2);
// 四元数：先绕 x，再绕 y，再绕 z（弧度）
export const qmul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qaxis = (ax, a) => { const n = V.norm(ax), s = Math.sin(a / 2); return [n[0] * s, n[1] * s, n[2] * s, Math.cos(a / 2)]; };
export const euler = (x = 0, y = 0, z = 0) => qmul(qaxis([0, 0, 1], z), qmul(qaxis([0, 1, 0], y), qaxis([1, 0, 0], x)));
export const rot = (q, v) => { const t = V.mul(V.cross(q, v), 2); return V.add(V.add(v, V.mul(t, q[3])), V.cross(q, t)); };

export function scene() {
  const P = [];
  const put = (type, a, b, r, q, col, o, c, br) => P.push({ type: type + (o.sub ? 10 : 0), a, b, r, q, col, o, c, br });
  return {
    P,
    cap(a, b, ra, rb, col, o = {}) { put(0, a, b, ra, [rb, 0, 0, 0], col, o, V.lerp(a, b, 0.5), V.len(V.sub(b, a)) / 2 + Math.max(ra, rb)); },
    sph(c, r, col, o = {}) { put(0, c, V.add(c, [0, 1e-4, 0]), r, [r, 0, 0, 0], col, o, c, r); },
    box(c, half, q, round, col, o = {}) { put(1, c, half, round, q || [0, 0, 0, 1], col, o, c, V.len(half) + round); },
    ell(c, radii, q, col, o = {}) { put(2, c, radii, 0, q || [0, 0, 0, 1], col, o, c, Math.max(...radii)); },
    tor(c, R, r, q, col, o = {}) { put(3, c, [R, r, 0], 0, q || [0, 0, 0, 1], col, o, c, R + r); },
    cyl(c, radius, halfH, round, q, col, o = {}) { put(4, c, [radius, halfH, 0], round, q || [0, 0, 0, 1], col, o, c, Math.hypot(radius, halfH) + round); },
  };
}

const SHADER = (glsl, N) => `
uniform vec2 R; uniform vec3 cP,cX,cY,cZ; uniform float foc,T; uniform int uN;
uniform vec3 sunDir,sunCol,skyCol,gndCol,filDir,filCol,ptPos,ptCol; uniform float shK,maxT; uniform vec4 U,U2; uniform vec4 K[16];
uniform vec4 A[${N}],B[${N}],Q[${N}],C[${N}],E[${N}],F[${N}];
out vec4 o;
// 循环上限掺一个运行时才知道的 0，编译器就不会把循环摊开（否则编译要一分多钟）
#define Z min(uN,0)
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float hash21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vnoise(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  float n=dot(i,vec3(1.,57.,113.));
  vec4 a=fract(sin(vec4(n,n+1.,n+57.,n+58.))*43758.5453), b=fract(sin(vec4(n+113.,n+114.,n+170.,n+171.))*43758.5453);
  return mix(mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y), mix(mix(b.x,b.y,f.x),mix(b.z,b.w,f.x),f.y), f.z); }
float fbm(vec3 p){ return .55*vnoise(p)+.3*vnoise(p*2.07+3.1)+.15*vnoise(p*4.3+7.7); }
vec3 qinv(vec4 q,vec3 v){ vec3 u=-q.xyz; return v+2.*cross(u,cross(u,v)+q.w*v); }
float sdPrim(int i,vec3 p){
  int ty=int(A[i].w)%10; vec3 a=A[i].xyz;
  if(ty==0){ vec3 b=B[i].xyz, ba=b-a, pa=p-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-mix(B[i].w,Q[i].x,h); }
  vec3 q=qinv(Q[i],p-a), s=B[i].xyz;
  if(ty==1){ vec3 d=abs(q)-s+B[i].w; return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-B[i].w; }
  if(ty==2){ float k0=length(q/s), k1=length(q/(s*s)); return k0*(k0-1.)/max(k1,1e-5); }
  if(ty==3){ vec2 t=vec2(length(q.xz)-s.x,q.y); return length(t)-s.y; }
  vec2 d=vec2(length(q.xz),abs(q.y))-s.xy+B[i].w; return length(max(d,0.))+min(max(d.x,d.y),0.)-B[i].w; }
${glsl}
// 返回距离；id >= 0 是第几个形体，< 0 是场景里的材质号取负
float map(vec3 p,out int id){
  int wm=1; float res=world(p,wm); id=-wm;
  for(int i=0;i<uN;i++){
    float bd=length(p-F[i].xyz)-F[i].w; int ty=int(A[i].w);
    if(ty>=10){ if(bd>0.) continue; float d=-sdPrim(i,p); if(d>res){ res=d; id=i; } continue; }
    float k=E[i].w; if(bd>res+k) continue;
    float d=sdPrim(i,p);
    if(d<res) id=i;
    res = k>0. ? smin(res,d,k) : min(res,d);
  }
  return res; }
float dist(vec3 p){ int id; return map(p,id); }
vec3 nrm(vec3 p){ vec3 n=vec3(0); for(int i=Z;i<4;i++){ vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.); n+=e*dist(p+e*.0015); } return normalize(n); }
float shadow(vec3 p,vec3 l){ float t=.02, r=1.; for(int i=Z;i<48;i++){ float h=dist(p+l*t); r=min(r,shK*h/t); t+=clamp(h,.012,.25); if(r<.002||t>7.) break; } r=clamp(r,0.,1.); return r*r*(3.-2.*r); }
float ao(vec3 p,vec3 n){ float a=0.,w=1.; for(int i=1+Z;i<=5;i++){ float h=.03+.05*float(i); a+=(h-dist(p+n*h))*w; w*=.7; } return clamp(1.-a*1.7,0.,1.); }
void main(){
  vec2 u=(gl_FragCoord.xy*2.-R)/R.y; vec3 rd=normalize(cX*u.x+cY*u.y+cZ*foc), ro=cP;
  float t=.05; int id=-999; bool hit=false;
  for(int i=Z;i<180;i++){ float h=map(ro+rd*t,id); if(h<.0006*t){ hit=true; break; } t+=h*.9; if(t>maxT) break; }
  vec3 col=bg(ro,rd);
  if(hit){
    vec3 p=ro+rd*t, n=nrm(p), v=-rd;
    vec3 alb; float rough=.6, metal=0., emit=0.; int mat; vec3 q=p;
    if(id>=0){ alb=C[id].rgb; mat=int(C[id].w); rough=E[id].x; metal=E[id].y; emit=E[id].z; q=int(A[id].w)%10==0 ? p-A[id].xyz : qinv(Q[id],p-A[id].xyz); }
    else { mat=-id; alb=vec3(.5); }
    surf(mat,p,q,n,alb,rough,metal,emit);
    float sh=dot(n,sunDir)>0.? shadow(p+n*.003,sunDir):0., occ=ao(p,n);
    float ndl=max(dot(n,sunDir),0.);
    vec3 dif=sunCol*ndl*sh + skyCol*(.5+.5*n.y)*occ + gndCol*(.5-.5*n.y)*occ + filCol*max(dot(n,filDir),0.)*occ;
    vec3 pl=ptPos-p; float d2=dot(pl,pl); dif+=ptCol*max(dot(n,pl)/sqrt(d2),0.)/(.35+d2)*(.4+.6*occ);
    vec3 F0=mix(vec3(.04),alb,metal);
    vec3 fr=F0+(1.-F0)*pow(1.-max(dot(n,v),0.),5.)*(1.-rough*.7);
    float s=exp2(10.*(1.-rough)+1.);
    vec3 spec=sunCol*sh*F0*pow(max(dot(n,normalize(sunDir+v)),0.),s)*(s+2.)*.04;
    spec+=sunCol*sh*F0*0.;
    spec+=ptCol*F0*pow(max(dot(reflect(rd,n),normalize(pl)),0.),s*.3)*2./(.5+d2);
    vec3 refl=env(reflect(rd,n),rough)*fr*(1.-rough*.75)*mix(.35,1.,occ);
    col=alb*dif*(1.-metal) + spec + refl + alb*emit + alb*metal*dif*.25;
    finish(mat,p,rd,n,col);
  }
  o=vec4(col,1.); }`;

const POST = `uniform sampler2D S; uniform vec2 R; uniform float ex,vig,gr,T; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
vec3 tone(vec3 x){ vec3 k=vec3(.72); vec3 hi=k+(1.-k)*(1.-exp(-max(x-k,0.)/(1.-k))); return mix(x,hi,step(k,x)); }
void main(){ vec2 u=gl_FragCoord.xy/R, q=u-.5; vec3 c=textureLod(S,u,0.).rgb*ex*(1.-vig*dot(q,q));
  float m=max(c.r,max(c.g,c.b)); c=mix(c,vec3(m),clamp((m-1.)*.35,0.,.8));
  c=pow(max(tone(c),0.),vec3(1./2.2)); o=vec4(c+(h(gl_FragCoord.xy+fract(T)*917.)-.5)*gr,1.); }`;

export function engine(W, H, { glsl, max = 80, ss = 2 } = {}) {
  const G = gl(W, H), prog = G.program(SHADER(glsl, max)), post = G.program(POST), big = G.target(W * ss, H * ss), g = G.g;
  const loc = Object.fromEntries(['A', 'B', 'Q', 'C', 'E', 'F'].map((k) => [k, g.getUniformLocation(prog.p, k + '[0]')]));
  return {
    G,
    draw(ctx, S, cam, L = {}, t = 0) {
      const n = S.P.length; if (n > max) throw Error(`形体超过上限：${n} > ${max}`);
      const buf = Object.fromEntries(Object.keys(loc).map((k) => [k, new Float32Array(max * 4)]));
      S.P.forEach((p, i) => {
        const o = p.o;
        buf.A.set([...p.a, p.type], i * 4); buf.B.set([...p.b, p.r], i * 4); buf.Q.set(p.q, i * 4);
        buf.C.set([...p.col, o.mat ?? 0], i * 4); buf.E.set([o.rough ?? 0.55, o.metal ?? 0, o.emit ?? 0, o.k ?? 0], i * 4); buf.F.set([...p.c, p.br + 0.001], i * 4);
      });
      g.useProgram(prog.p);
      for (const k of Object.keys(loc)) if (loc[k]) g.uniform4fv(loc[k], buf[k]);
      if (L.K) { const kl = g.getUniformLocation(prog.p, 'K[0]'); if (kl) { const f = new Float32Array(64); L.K.forEach((v, i) => f.set(v, i * 4)); g.uniform4fv(kl, f); } }
      G.pass(prog, big, {
        cP: cam.cP, cX: cam.cX, cY: cam.cY, cZ: cam.cZ, foc: cam.foc, T: t, uN: n,
        sunDir: V.norm(L.sunDir || [-0.5, 0.7, 0.5]), sunCol: L.sunCol || [2.2, 2.1, 1.9], skyCol: L.skyCol || [0.5, 0.55, 0.65], gndCol: L.gndCol || [0.3, 0.26, 0.2],
        filDir: V.norm(L.filDir || [0.6, 0.2, 0.7]), filCol: L.filCol || [0.15, 0.15, 0.18], ptPos: L.ptPos || [0, 9, 0], ptCol: L.ptCol || [0, 0, 0], shK: L.shK ?? 12, maxT: L.maxT ?? 40, U: L.U || [0, 0, 0, 0], U2: L.U2 || [0, 0, 0, 0],
      });
      g.bindFramebuffer(g.FRAMEBUFFER, null);
      G.pass(post, null, { S: big, ex: L.exposure ?? 1, vig: L.vignette ?? 0.3, gr: L.grain ?? 0.012, T: t });
      ctx.drawImage(G.canvas, 0, 0);
    },
  };
}
// 世界坐标 → 画面坐标：返回 [x, y, 深度, 每米多少像素]
export function projector(C, W = 1920, H = 1080) {
  return (p) => { const d = V.sub(p, C.cP), z = V.dot(d, C.cZ); return [W / 2 + (V.dot(d, C.cX) / z) * C.foc * (H / 2), H / 2 - (V.dot(d, C.cY) / z) * C.foc * (H / 2), z, (C.foc * (H / 2)) / z]; };
}
