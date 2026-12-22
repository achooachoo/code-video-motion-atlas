// 小型光线步进渲染器：每条片子只写场景（map）、材质（material）和背景（background）。
// 场景函数整个着色器只在一处调用，显卡编译才快。
import { gl, lens } from '/kit/gl.js';

const HEAD = `
uniform vec2 R, jit, lensJ;
uniform vec3 cP, cX, cY, cZ; uniform float foc, focD, weight, tw;
uniform vec3 sunD, sunC, skyC, gndC; uniform int ZI; uniform float farT;
out vec4 o;
float h11(float p){ p = fract(p*.1031); p *= p+33.33; p *= p+p; return fract(p); }
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float h31(vec3 p){ p = fract(p*.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+1.), f.x), f.y); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(h31(i), h31(i+vec3(1,0,0)), f.x), mix(h31(i+vec3(0,1,0)), h31(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i+vec3(0,0,1)), h31(i+vec3(1,0,1)), f.x), mix(h31(i+vec3(0,1,1)), h31(i+vec3(1,1,1)), f.x), f.y), f.z); }
float fbm2(vec2 p){ float a = 0., s = .5; for(int i=0;i<4;i++){ a += s*n2(p); p = mat2(1.6,1.2,-1.2,1.6)*p + 7.1; s *= .5; } return a; }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float smin(float a, float b, float k){ float h = clamp(.5+.5*(b-a)/k, 0., 1.); return mix(b, a, h) - k*h*(1.-h); }
float smax(float a, float b, float k){ return -smin(-a, -b, k); }
float ell(vec3 p, vec3 r){ float k0 = length(p/r), k1 = length(p/(r*r)); return k0*(k0-1.)/max(k1, 1e-4); }
float cap(vec3 p, vec3 a, vec3 b, float ra, float rb){ vec3 pa = p-a, ba = b-a; float h = clamp(dot(pa,ba)/dot(ba,ba), 0., 1.); return length(pa-ba*h) - mix(ra, rb, h); }
float rbox(vec3 p, vec3 b, float r){ vec3 q = abs(p)-b+r; return length(max(q,0.)) + min(max(q.x, max(q.y,q.z)), 0.) - r; }
float cyl(vec3 p, float r, float h, float e){ vec2 d = vec2(length(p.xz)-r+e, abs(p.y)-h+e); return min(max(d.x,d.y),0.) + length(max(d,0.)) - e; }
float torus(vec3 p, float a, float b){ return length(vec2(length(p.xz)-a, p.y)) - b; }
struct Hit { float d; float m; };
void put(inout Hit h, float d, float m){ if(d < h.d){ h.d = d; h.m = m; } }
struct Mat { vec3 col; float rough; float spec; float refl; float glass; float sss; vec3 emis; float ior; };
Mat mat0(vec3 c){ return Mat(c, .8, .2, 0., 0., 0., vec3(0.), 1.15); }
bool gNoGlass = false;
int gBounce = 0;
`;

const MAIN = `
void main(){
  vec2 u = ((gl_FragCoord.xy + jit)*2. - R)/R.y;
  vec3 rd0 = normalize(cX*u.x + cY*u.y + cZ*foc);
  vec3 focus = cP + rd0*(focD/dot(rd0, cZ));
  vec3 ro = cP + cX*lensJ.x + cY*lensJ.y;
  vec3 rd = normalize(focus - ro);
  vec3 acc = vec3(0.), thr = vec3(1.);
  for(int b=ZI;b<2+ZI;b++){
    gBounce = b;
    int st = 0, k = 0; float t = .02, m = -1.;
    vec3 p = vec3(0.), n = vec3(0.), q;
    float ao = 1., occ = 0., ow = 1., res = 1., ts = .025;
    for(int i=ZI;i<260+ZI;i++){
      vec3 e = .5773*(2.*vec3((((k+3)>>1)&1), ((k>>1)&1), (k&1))-1.);
      if(st == 0) q = ro + rd*t; else if(st == 1) q = p + e*.0015; else if(st == 2) q = p + n*(.04*float(k+1)); else q = p + n*.012 + sunD*ts;
      Hit h = map(q);
      if(st == 0){
        if(abs(h.d) < .00025*t + .0003){ m = h.m; p = q + rd*h.d; st = 1; k = 0; continue; }
        t += h.d; k++;
        if(t > farT || k >= 180) break;
      } else if(st == 1){
        n += e*h.d; k++;
        if(k == 4){ n = normalize(n); st = 2; k = 0; }
      } else if(st == 2){
        occ += ow*max(0., .04*float(k+1) - h.d); ow *= .72; k++;
        if(k == 5){ ao = clamp(1. - 2.6*occ, 0., 1.); if(dot(n, sunD) <= -.25){ res = 0.; break; } st = 3; k = 0; }
      } else {
        res = min(res, 10.*h.d/ts); ts += clamp(h.d, .02, .25); k++;
        if(res < .002 || ts > 9. || k >= 56) break;
      }
    }
    if(m < 0.){ acc += thr*background(ro, rd); break; }
    res = clamp(res, 0., 1.); res = res*res*(3.-2.*res);
    Mat M = material(p, m, n, rd);
    float nd = dot(n, sunD), ndv = clamp(dot(n, -rd), 0., 1.);
    float sl = sunLight(p);
    vec3 sun = sunC*sl;
    vec3 c = M.col*sun*max(nd, 0.)*res;
    c += M.col*mix(gndC, skyC, n.y*.5+.5)*ao;
    c += M.col*sunC*.07*ao*max(dot(n, normalize(vec3(-sunD.x, .15, .3))), 0.);
    c += M.col*sun*M.sss*.25*res*clamp(.6 + .4*nd, 0., 1.) + M.col*M.col*sunC*M.sss*.08*ao;
    c += sun*M.spec*res*pow(max(dot(n, normalize(sunD - rd)), 0.), mix(300., 8., M.rough))*mix(3., .25, M.rough);
    c += skyC*pow(1. - ndv, 4.)*(1. - M.rough)*ao*.8;
    c += M.emis;
    float kk = 0.;
    if(b == 0){
      if(M.glass > 0.) kk = M.glass*(1. - .25*pow(1. - ndv, 3.));
      else if(M.refl > 0.) kk = M.refl*(.25 + .75*pow(1. - ndv, 3.));
    }
    c = fogIt(c, p);
    acc += thr*c*(1. - kk);
    if(kk <= 0.) break;
    if(M.glass > 0.){ thr *= kk*mix(vec3(1.), M.col, .55); rd = refract(rd, n, 1./M.ior); ro = p + rd*.012; gNoGlass = true; }
    else { thr *= kk*mix(vec3(1.), M.col*1.4, .4); rd = reflect(rd, n); ro = p + n*.012; }
  }
  o = vec4(min(acc, vec3(20.))*weight, 1.);
}`;

// 默认钩子：需要别的就在场景里 #define 掉
const DEFAULTS = `
#ifndef HAS_SUNLIGHT
float sunLight(vec3 p){ return 1.; }
#endif
#ifndef HAS_FOG
vec3 fogIt(vec3 c, vec3 p){ return c; }
#endif
`;

const POST = `uniform sampler2D A; uniform vec2 R; uniform float ex, vg, gr, T, sat; uniform vec3 lift; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
vec3 shoulder(vec3 x){ return mix(x, .62 + .38*(1. - exp(-(x - .62)/.38)), step(.62, x)); }
void main(){
  vec2 u = gl_FragCoord.xy/R, q = u - .5;
  vec3 c = textureLod(A, u, 0.).rgb*ex*(1. - vg*dot(q,q));
  float l = dot(c, vec3(.299,.587,.114));
  c = max(mix(vec3(l), c, sat), 0.);
  c = shoulder(c);
  c = pow(c, vec3(1./2.2));
  c += lift*(1. - c);
  o = vec4(c + (h(gl_FragCoord.xy + fract(T)*917.) - .5)*gr, 1.);
}`;

export function engine(W, H, scene, { fps = 24, defines = '' } = {}) {
  const G = gl(W, H), g = G.g;
  const src = defines + HEAD + scene + DEFAULTS + MAIN;
  const P = G.program(src), Q = G.program(POST), ACC = G.target();
  // 一张画面分成横条交给显卡，每条单独提交。显卡被别的程序占满时，整幅一次画会超时掉线
  const strips = (g) => {
    g.enable(g.SCISSOR_TEST);
    for (let k = 0; k < 8; k++) { const y = Math.floor((k * H) / 8); g.scissor(0, y, W, Math.floor(((k + 1) * H) / 8) - y); g.drawArrays(g.TRIANGLES, 0, 3); g.finish(); }
    g.disable(g.SCISSOR_TEST);
  };
  function shoot(ctx, t, at, { n = 16, lo = 0, hi = 1e9, shutter = 0.5, ex = 1, vg = 0.3, grain = 0.012, sat = 1.06, lift = [0, 0, 0] } = {}) {
    g.bindFramebuffer(g.FRAMEBUFFER, ACC.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
    for (let i = 0; i < n; i++) {
      const ts = Math.min(hi, Math.max(lo, t + ((((i * 0.6180339887) + 0.5 / n) % 1) - 0.5) * shutter / fps));
      const S = at(ts), L = lens(S.eye, S.at, S.fov);
      const f = S.focus ?? S.at, d = f.map((v, k) => v - S.eye[k]), focD = d[0] * L.cZ[0] + d[1] * L.cZ[1] + d[2] * L.cZ[2];
      const r = (S.aperture || 0) * Math.sqrt((i + 0.5) / n), a = i * 2.39996;
      g.useProgram(P.p);
      for (const [name, data] of Object.entries(S.arrays || {})) { const u = P.u[name + '[0]']; if (u) g.uniform4fv(u.at, data); }
      G.pass(P, ACC, { jit: [((i * 0.7548776662 + 0.5) % 1) - 0.5, ((i * 0.5698402909 + 0.5) % 1) - 0.5], lensJ: [r * Math.cos(a), r * Math.sin(a)], ...L, focD, weight: 1 / n, tw: ts, ZI: 0, farT: 60, ...S.vars }, strips);
    }
    g.disable(g.BLEND);
    G.pass(Q, null, { A: ACC, ex, vg, gr: grain, T: t, sat, lift });
    ctx.drawImage(G.canvas, 0, 0);
  }
  return { G, shoot };
}

// 世界坐标投到屏幕上，给叠在上面的画用
export function project(W, H, S, p) {
  const L = lens(S.eye, S.at, S.fov), d = p.map((v, i) => v - L.cP[i]), dot = (a) => d[0] * a[0] + d[1] * a[1] + d[2] * a[2], z = dot(L.cZ);
  return [W / 2 + (dot(L.cX) / z) * L.foc * H / 2, H / 2 - (dot(L.cY) / z) * L.foc * H / 2, (L.foc * H / 2) / z];
}
