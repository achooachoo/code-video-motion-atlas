// 005 错峰接力：第一滴雨落在正中，伞从中心一圈圈撑开；再一圈圈转伞甩水。俯看。
import { engine } from '/film/rm.js';
import { seg, ease, clamp, lerp, hash } from '/kit/lib.js';

const DUR = 4.0;
const T_OPEN = 0.62, T_SPIN = 2.3, STEP = 0.125;   // 每往外一格晚 0.095 秒
const SX = 1.38, RZ = 1.2;                        // 六角排布：同排间距、排距
const delay = (x, z) => (STEP * Math.hypot(x, z)) / SX;
const backOut = (x) => 1 + 2.9 * (x - 1) ** 3 + 1.9 * (x - 1) ** 2;
const openAt = (t, d) => { const x = clamp((t - T_OPEN - d) / 0.26); return x <= 0 ? 0 : backOut(x); };

const CELLS = [];
for (let j = -5; j <= 6; j++) for (let i = -7; i <= 7; i++) { const x = i * SX + (j & 1 ? SX / 2 : 0), z = j * RZ; if (Math.abs(x) < 8.6 && Math.abs(z) < 6.6) CELLS.push([x, z]); }

const scene = `
const float SX=1.38, RZ=1.2, T_OPEN=.62, T_SPIN=2.3, STEP=.125;
vec2 cellOf(vec2 p){ vec2 s=vec2(SX,2.*RZ);
  vec2 a=floor(p/s+.5)*s, b=(floor((p-vec2(SX*.5,RZ))/s+.5))*s+vec2(SX*.5,RZ);
  return dot(p-a,p-a)<dot(p-b,p-b)?a:b; }
float openK(vec2 c){ float x=clamp((T-T_OPEN-STEP*length(c)/SX)/.26,0.,1.); if(x<=0.) return 0.; float y=x-1.; return 1.+2.9*y*y*y+1.9*y*y; }
float spinX(vec2 c){ return clamp((T-T_SPIN-STEP*length(c)/SX*1.25)/.62,0.,1.); }
vec3 umbL(vec3 p,vec2 c,out float o){
  o=openK(c); float k=clamp(o,0.,1.), sp=spinX(c), h=h12(c*7.3);
  vec3 q=p-vec3(c.x,0.,c.y);
  q.xz-=(1.-k)*vec2(.23,.10);                       // 收着的伞握在身侧，撑开时移到头顶
  q.y-=mix(1.30,1.72,k)+.16*sin(3.1416*sp)+.012*sin(T*2.3+h*6.);
  q.xy=rot((h-.5)*.16*k+.13*sin(6.2832*sp)*(1.-sp))*q.xy;
  q.zy=rot((h12(c*3.1)-.5)*.14*k)*q.zy;
  float e=sp*sp*(3.-2.*sp);
  q.xz=rot(h*6.28+e*2.4)*q.xz;
  return q; }
float seg2(vec2 p,vec2 a,vec2 b){ vec2 pa=p-a, ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.)); }
vec2 umbD(vec3 p,vec2 c){
  float o; vec3 q=umbL(p,c,o); float r=length(q.xz), a=atan(q.z,q.x);
  float rib=abs(sin(a*4.));
  float R_=mix(.085,.555,o)*(1.-.055*rib*clamp(o,0.,1.));
  float H=mix(.56,.215,clamp(o,0.,1.1));
  float y=q.y+.045*rib*clamp(r/max(R_,.01),0.,1.)*clamp(o,0.,1.);
  vec2 v=vec2(r,y);
  float d=min(seg2(v,vec2(0,H*.5),vec2(R_*.62,H*.5-H*.36)), seg2(v,vec2(R_*.62,H*.5-H*.36),vec2(R_,-H*.5)))-.011;
  d=max(d,-1e3);
  vec2 m=vec2(d*.8,1.);
  m=U2(m,vec2(sdCap(q,vec3(0,H*.5,0),vec3(0,H*.5+.07,0),.016),3.));
  m=U2(m,vec2(sdCap(q,vec3(0,H*.5,0),vec3(0,-H*.5-.30,0),.012),3.));
  vec3 w=p-vec3(c.x,0.,c.y); float h=h12(c*1.7); w.xz=rot((h-.5)*1.4)*w.xz;
  m=U2(m,vec2(sdE(w-vec3(0,1.02,0),vec3(.235,.17,.15)),4.));
  m=U2(m,vec2(sdE(w-vec3(0,.55,0),vec3(.15,.48,.12)),4.));
  m=U2(m,vec2(length(w-vec3(0,1.27,.02))-.112,5.));
  return m; }
float ripples(vec2 p){
  float h=0.; vec2 g=floor(p/.62);
  for(int i=0;i<4;i++){ vec2 c=g+vec2(float(i&1),float(i>>1))-step(fract(p/.62),vec2(.5));
    float k=h12(c), ph=(T-.15)*1.5+k*7.; float n=floor(ph); ph=fract(ph);
    if(T<.15+k*.9) continue;
    vec2 o=(c+.2+.6*vec2(h12(c+n),h12(c+n+5.)))*.62; float d=length(p-o), ring=d-ph*.34;
    h+=sin(ring*85.)*exp(-ring*ring*900.)*(1.-ph)*(1.-ph); }
  // 正中第一滴
  float a=T-.52; if(a>0.){ float d=length(p-vec2(.0,.55)); for(int i=0;i<3;i++){ float ring=d-(a-float(i)*.09)*1.3; h+=2.2*sin(ring*40.)*exp(-ring*ring*260.)*exp(-a*2.2)*step(0.,a-float(i)*.09); } }
  return h; }
vec2 map(vec3 p){
  float g=p.y; if(g<.03) g-=.006*ripples(p.xz);
  vec2 m=vec2(g,20.);
  if(p.y>2.3) return vec2(min(g,p.y-2.2),20.);
  vec2 c=cellOf(p.xz);
  float bc=length(p.xz-c);
  m=U2(m,umbD(p,c));
  // 出了本格要保守一点，别跨过邻格的伞
  float edge=SX*.5+.02-bc; m.x=min(m.x,max(edge,0.)+.07);
  return m; }
vec3 env(vec3 rd,float rough){
  vec3 c=mix(vec3(.30,.34,.40),vec3(.92,.97,1.05),smoothstep(-.1,.8,rd.y));
  float n=textureLod(N,vec3(rd.xz/(abs(rd.y)+.4)*.55+.3,.4),0.).r;
  c*=.78+.5*smoothstep(.3,.7,n);
  c+=vec3(1.2,1.25,1.3)*smoothstep(.8-rough*.3,1.,dot(rd,normalize(vec3(-.5,.75,-.35))));
  return c; }
vec3 palette(float k){
  int i=int(mod(k,6.));
  if(i==0) return vec3(.78,.035,.022);
  if(i==1) return vec3(.98,.60,.006);
  if(i==2) return vec3(.93,.19,.012);
  if(i==3) return vec3(.004,.33,.34);
  if(i==4) return vec3(.012,.085,.52);
  return vec3(.86,.80,.66); }
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  vec2 c=cellOf(p.xz);
  if(id<1.5){ float o; vec3 q=umbL(p,c,o); float a=atan(q.z,q.x), r=length(q.xz);
    float ring=floor(length(c)/SX+.35);
    vec3 col=palette(ring);
    float seg_=mod(floor(a/(6.2832/8.)),2.);
    col*=mix(1.,.84,seg_);
    float seam=smoothstep(.05,.0,abs(sin(a*4.))); col=mix(col,col*.55,seam*step(.05,r));
    float R_=.555; float trim=smoothstep(.006,-.006,abs(r-R_*.82)-.014); col=mix(col,vec3(.9,.86,.75),trim*step(.5,mod(ring,2.)));
    float wet=step(.83,vn(q.xz*70.))*step(.3,T);
    Mat m=M(col,.34); m.f0=.04; if(wet>0.) m.rough=.08; m.sss=.25; return m; }
  if(id<3.5){ Mat m=M(vec3(.70,.70,.72),.2); m.metal=1.; return m; }
  if(id<4.5){ vec3 col=palette(floor(h12(c*5.1)*6.))*.22+vec3(.025,.028,.035); return M(col,.6); }
  if(id<5.5){ float h=h12(c*9.7); return M(h<.4?vec3(.015,.010,.008):h<.7?vec3(.12,.05,.018):h<.85?vec3(.32,.30,.29):vec3(.45,.24,.06),.45); }
  // 湿石板
  vec2 g=p.xz/vec2(.92,.62); float row=floor(g.y); g.x+=h12(vec2(row,3.)); vec2 f=abs(fract(g)-.5); vec2 id_=floor(g);
  float gap=max(smoothstep(.483,.495,f.x),smoothstep(.473,.492,f.y));
  float a=h12(id_), grain=vn(p.xz*38.)*.5+vn(p.xz*9.)*.5;
  vec3 col=mix(vec3(.055,.064,.078),vec3(.115,.125,.14),a*.7+grain*.45);
  float pud=smoothstep(.48,.60,n3(vec3(p.xz*.23+.4,.6)));
  Mat m=M(mix(col,vec3(.012,.014,.017),gap),mix(.30,.04,pud)); m.f0=mix(.04,.09,pud); m.refl=(1.-gap)*mix(.10,.34,pud); return m; }
vec3 atmos(vec3 c,vec3 rd,float t){ return c; }
`;

const eng = engine({
  scene, samples: 24,
  light: { LD: [-0.45, 0.82, -0.3], KEY: [1.25, 1.28, 1.32], SKYC: [0.78, 0.86, 1.0], GNDC: [0.16, 0.17, 0.2], FILLD: [0.6, 0.4, 0.7], FILLC: [0.18, 0.18, 0.2], maxT: 30, stepK: 0.8, aoR: 0.28, shK: 3.5 },
  finish: { exposure: 1.02, bloom: 0.08, cut: 2.0, vignette: 0.3 },
  params(t) {
    const k = seg(t, 0.3, 2.3, ease.glide), j = seg(t, 2.0, DUR, ease.glide);
    const h = lerp(10.6, 12.8, k) + 0.6 * j, a = lerp(-0.10, 0.10, seg(t, 0, DUR, ease.glide));
    const at = [0, 0.95, 0.30], eye = [Math.sin(a) * h * 0.6, h * 0.82, 0.30 + Math.cos(a) * h * 0.60];
    return { eye, at, fov: 32, ap: 0.02, U: [] };
  },
  particles(t) {
    const out = [];
    // 雨丝
    const amount = seg(t, 0.15, 1.0, ease.move);
    for (let i = 0; i < 700; i++) {
      const h = (j) => hash(i, j, 3); if (h(9) > amount) continue;
      const span = 4.4, y = span - ((h(1) * span + t * 8.5) % span), x = (h(2) - 0.5) * 15 + (span - y) * 0.12, z = (h(3) - 0.5) * 10;
      out.push({ p: [x, y, z], q: [x - 0.028, y + 0.24, z], size: 0.006, a: 0.34, c: [1.1, 1.2, 1.35] });
    }
    // 正中第一滴
    if (t > 0.18 && t < 0.52) { const y = 4.6 - (t - 0.18) * 13.5; out.push({ p: [0, y, 0.55], q: [0, y + 0.5, 0.55], size: 0.035, a: 0.95, c: [1.6, 1.8, 2.1] }); }
    CELLS.forEach(([x, z], n) => {
      const d = delay(x, z);
      // 伞面上的小水花
      if (openAt(t, d) > 0.8) for (let i = 0; i < 9; i++) {
        const h = (j) => hash(n, i, j, 5), period = 0.45, ph = (t + h(1) * period) % period, born = t - ph, k = Math.floor(born / period + 1000);
        const a = hash(n, i, k) * 6.283, r = 0.46 * Math.sqrt(hash(i, k, n)), at = (u) => [x + Math.cos(a) * (r + u * 0.55), 1.86 - 0.7 * r * r + 1.0 * u - 4.9 * u * u, z + Math.sin(a) * (r + u * 0.55)];
        if (ph < 0.18) out.push({ p: at(ph), q: at(Math.max(0, ph - 0.016)), size: 0.010, a: 0.7 * (1 - ph / 0.18), c: [1.3, 1.45, 1.6] });
      }
      // 转伞甩出的一圈水
      const born = T_SPIN + d * 1.25 + 0.2, a = t - born;
      if (a > 0 && a < 0.6) for (let i = 0; i < 34; i++) {
        const th = (i / 34) * 6.283 + hash(n, i) * 0.22, sp = 1.0 + 0.7 * hash(i, n, 2);
        const at = (u) => { const r = 0.55 + sp * (1 - Math.exp(-3 * u)) / 3 * 1.6; return [x + Math.cos(th + u * 1.6) * r, 1.72 + 0.9 * u - 4.2 * u * u, z + Math.sin(th + u * 1.6) * r]; };
        out.push({ p: at(a), q: at(Math.max(0, a - 0.022)), size: 0.006 + 0.008 * hash(n, i, 4), a: 0.7 * (1 - (a / 0.6) ** 2), c: [1.35, 1.5, 1.7] });
      }
    });
    return out;
  },
});

export default {
  w: 1920, h: 1080, fps: 24, dur: DUR,
  shots: [{ id: '广场', from: 0, to: DUR, what: '雨滴落在正中，伞从中心一圈圈撑开，再一圈圈转伞甩水', hero: '一片彩色雨伞', cam: '俯看拉高', why: '俯看时每圈一个颜色，扩散方向一眼可读' }],
  events: [{ t: 0.52, what: '第一滴雨' }, { t: T_OPEN, what: '中心伞撑开' }, { t: T_SPIN, what: '转伞甩水' }],
  load: eng.load, draw: eng.draw,
};
