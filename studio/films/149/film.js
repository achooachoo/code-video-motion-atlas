// 149 重拍触发。黑鼓皮上三摊颜料，每检出一个起音：鼓棒落下，那一处炸起颜料冠、甩出液滴，并推出一个新圆环留在鼓面上。
// 起音时刻和鼓心／鼓边只读 assets/onsets.json（声音.mjs 从波形分析得到）。鼓心归左棒，鼓边归右棒。
import { gl, lens } from '/kit/gl.js';
import { seg, ease, clamp, lerp, rng } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5.5, SPAN = 3.6, TEX = 2048, MAXD = 120;
const COL = ['#f0107a', '#ffcc05', '#0a92ee'];
// 每一下打在哪里（x, z）、哪种颜色、多大
const SPOT = [[-0.3, 0.04, 0, 1.0], [0.3, -0.16, 1, 1.0], [0.66, 0.3, 2, 0.75], [-0.04, 0.36, 2, 1.05], [0.66, -0.34, 0, 0.7], [0.45, 0.6, 1, 0.75], [-0.18, -0.36, 1, 1.05], [0.02, 0.02, 0, 1.45]];

const SCENE = `
uniform vec2 R; uniform int ZI, uN; uniform vec3 cP, cX, cY, cZ; uniform float foc, uT;
uniform vec4 uC0, uC1, uC2, uK0, uK1, uK2; uniform vec3 uA0, uB0, uA1, uB1; uniform vec2 uTipC;
uniform sampler2D D, P; out vec4 o;
const vec3 LD=vec3(.5203,.7804,-.3466);
vec3 pc(float i){ return i<.5? vec3(.87,.005,.19) : i<1.5? vec3(1.0,.60,.002) : vec3(.003,.29,.85); }
float sdCap(vec3 p, vec3 a, vec3 b, float ra, float rb){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-mix(ra,rb,h); }
float box2(vec2 q, vec2 h, float r){ vec2 w=abs(q)-h+r; return length(max(w,0.))+min(max(w.x,w.y),0.)-r; }
float crown(vec3 p, vec4 c, vec4 k){
  if(k.w<.5) return 1e9;
  vec2 d=p.xz-c.xy; float r=length(d), bound=max(length(vec2(max(r-c.z-c.w*.7,0.), max(p.y-c.w*1.45,0.))), c.z*.5-r);
  if(bound>.14) return bound-.03;
  float a=atan(d.y,d.x), f=pow(abs(sin(a*5.5+k.x)),3.), g=.75+.25*sin(a*3.+k.x*2.3);
  float hh=c.w*(.42+.95*f*g);
  vec2 q=vec2(r,p.y), s=vec2(c.z,0.), e=vec2(c.z+hh*.5, hh);
  vec2 qa=q-s, ba=e-s; float u=clamp(dot(qa,ba)/dot(ba,ba),0.,1.);
  float th=k.y*mix(1.7,.75,u) + k.y*.7*f*smoothstep(.75,1.,u);
  float w=(length(qa-ba*u)-th)*.45;
  // 每个尖上挂一颗珠子
  float an=(floor((a*5.5+k.x-1.5708)/3.14159+.5)*3.14159+1.5708-k.x)/5.5, th2=c.w*(.42+.95*(.75+.25*sin(an*3.+k.x*2.3))), rr=c.z+th2*.52;
  float bd=length(p-vec3(c.x+cos(an)*rr, th2*1.03, c.y+sin(an)*rr))-k.y*1.75;
  float sm=clamp(.5+.5*(bd-w)/.03,0.,1.); return mix(bd,w,sm)-.03*sm*(1.-sm);
}
vec2 map(vec3 p){
  vec2 m=vec2(p.y+.36, 0.);
  float r=length(p.xz), a=atan(p.z,p.x), d;
  d=box2(vec2(r-.5, p.y+.19), vec2(.52,.15), .02); if(d<m.x) m=vec2(d,1.);
  d=box2(vec2(r-.5, p.y+.016), vec2(.5,.016), .006); if(d<m.x) m=vec2(d,2.);
  d=box2(vec2(r-1.04, p.y+.022), vec2(.04,.062), .022); if(d<m.x) m=vec2(d,3.);
  float sa=mod(a+.3142, .6283)-.3142; vec3 q=vec3(r*cos(sa), p.y, r*sin(sa));
  d=sdCap(q, vec3(1.085,-.03,0.), vec3(1.085,-.27,0.), .022,.022); d=min(d, length(max(abs(q-vec3(1.05,-.27,0.))-vec3(.035,.03,.035),0.))-.012); d=min(d, length(q-vec3(1.085,.035,0.))-.036); if(d<m.x) m=vec2(d,4.);
  d=sdCap(p,uA0,uB0,.022,.038); d=min(d,length(p-uA0)-.048); if(d<m.x) m=vec2(d,5.);
  d=sdCap(p,uA1,uB1,.022,.038); d=min(d,length(p-uA1)-.048); if(d<m.x) m=vec2(d,9.);
  d=crown(p,uC0,uK0); if(d<m.x) m=vec2(d,6.+uK0.z*.1);
  d=crown(p,uC1,uK1); if(d<m.x) m=vec2(d,6.+uK1.z*.1);
  d=crown(p,uC2,uK2); if(d<m.x) m=vec2(d,6.+uK2.z*.1);
  float bd=max(max(r-1.9, p.y-1.2), -p.y-.4);
  if(bd<.05){ for(int i=ZI;i<uN;i++){
      vec4 s=texelFetch(D, ivec2(i,0), 0); vec3 v=p-s.xyz; if(dot(v,v)>.09){ d=length(v)-.1; if(d<m.x) m=vec2(d,0.); continue; }
      vec4 w=texelFetch(D, ivec2(i,1), 0);
      d=sdCap(p, s.xyz, s.xyz-w.xyz, s.w, s.w*.35)*.9; if(d<m.x) m=vec2(d,6.+w.w*.1);
  } } else m.x=min(m.x, bd+.14);
  return m;
}
vec3 env(vec3 d){
  vec3 c= d.y>0. ? mix(vec3(.62,.63,.66), vec3(.42,.44,.50), d.y) : vec3(.55,.54,.53);
  c+=vec3(3.2,3.1,2.9)*smoothstep(.86,.95,dot(d,normalize(vec3(.6,.7,-.35))));
  c+=vec3(.9)*smoothstep(.90,.96,dot(d,normalize(vec3(-.75,.45,.2))));
  c+=vec3(.55)*smoothstep(.93,.99,dot(d,normalize(vec3(0.,.55,-.85))));
  return c;
}
vec4 paint(vec2 p){ return textureLod(P, p/${SPAN.toFixed(1)}+.5, 0.); }
float noise2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); vec4 h=fract(sin(vec4(dot(i,vec2(12.9,78.2)),dot(i+vec2(1,0),vec2(12.9,78.2)),dot(i+vec2(0,1),vec2(12.9,78.2)),dot(i+vec2(1,1),vec2(12.9,78.2))))*43758.5); return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y); }
float shadowF(vec3 ro){ float s=1., t=.012; for(int i=ZI;i<48;i++){ float h=map(ro+LD*t).x; s=min(s,22.*h/t); t+=clamp(h,.01,.1); if(s<.01||t>2.6) break; } return clamp(s,0.,1.); }
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/(.5*R.y); vec3 rd=normalize(cZ*foc+cX*uv.x+cY*uv.y);
  float t=1.2, m=0.; bool got=false;
  for(int i=ZI;i<220;i++){ vec3 p=cP+rd*t; vec2 h=map(p); if(h.x<.0004*t){ got=true; m=h.y; break; } t+=h.x*.9; if(t>9.) break; }
  if(!got) t=(-.36-cP.y)/rd.y;
  vec3 p=cP+rd*t; vec3 n=vec3(0);
  for(int i=ZI;i<4;i++){ vec3 e=.5773*(2.*vec3(((i+3)>>1)&1,(i>>1)&1,i&1)-1.); n+=e*map(p+e*.0012).x; }
  n=normalize(n);
  float ao=1.; for(int i=ZI;i<4;i++){ float hh=.015+.05*float(i); ao-=max(0.,hh-map(p+n*hh).x)*(1.6-.3*float(i)); } ao=clamp(ao,0.,1.);
  float sh=shadowF(p+n*.004);
  vec3 al=vec3(.8); float F0=.04, shine=.3; bool wet=false;
  if(m<.5){ al=vec3(.80,.79,.77); shine=.05;
    vec4 c=paint(p.xz); if(c.a>.02){ al=mix(al, pow(c.rgb/max(c.a,.001),vec3(2.2)), c.a); shine=mix(shine,1.,c.a); wet=c.a>.5; } }
  else if(m<1.5){ float a=atan(p.z,p.x); float g=noise2(vec2(a*5., p.y*60.+noise2(vec2(a*9.,p.y*8.))*3.)); al=mix(vec3(.30,.095,.022), vec3(.50,.19,.05), g); shine=.6; }
  else if(m<2.5){
    al=vec3(.010,.009,.011)*(.8+.5*noise2(p.xz*55.)); shine=.28;
    vec2 e=vec2(.006,0.); vec4 c=paint(p.xz);
    if(n.y>.9){ float gx=paint(p.xz+e.xy).a-paint(p.xz-e.xy).a, gz=paint(p.xz+e.yx).a-paint(p.xz-e.yx).a; n=normalize(n+vec3(-gx,0.,-gz)*.75+ (vec3(noise2(p.xz*23.),0.,noise2(p.xz*23.+7.))-vec3(.5,0.,.5))*(.05+.1*c.a)); }
    if(c.a>.02){ al=mix(al, pow(c.rgb/max(c.a,.001),vec3(2.2)), c.a); shine=mix(shine,.5,c.a); wet=c.a>.5; } }
  else if(m<3.5){ al=vec3(.56,.30,.11)*(.85+.3*noise2(vec2(atan(p.z,p.x)*40.,length(p.xz)*60.))); shine=.6; }
  else if(m<4.5){ al=vec3(.30,.32,.36); F0=.65; shine=1.; }
  else if(m<5.5 || m>8.5){ al=vec3(.83,.60,.33)*(.9+.2*noise2(p.xz*50.)); shine=.4;
    vec3 tip= m<5.5? uA0 : uA1; float ci= m<5.5? uTipC.x : uTipC.y; if(ci>-.5){ float k=smoothstep(.10,.055,length(p-tip)+.02*noise2(p.xz*90.)); al=mix(al, pc(ci), k); shine=mix(shine,1.,k); } }
  else { al=pc(floor((m-6.)*10.+.5)); shine=1.; wet=true; }
  if(wet) al*=.70;
  vec3 r=reflect(rd,n), hv=normalize(LD-rd); float ndv=max(dot(-rd,n),0.), dif=max(dot(n,LD),0.);
  vec3 amb=mix(vec3(.50,.48,.47), vec3(.80,.82,.88), .5+.5*n.y);
  vec3 c=al*(vec3(1.35,1.30,1.22)*dif*mix(.12,1.,sh) + amb*ao*.50);
  if(wet) c+=al*.16*(1.-dif);
  float F=F0+(1.-F0)*pow(1.-ndv,5.);
  c+=env(r)*F*shine*(F0>.3?al*1.4:vec3(1.))*mix(.5,1.,ao);
  c+=vec3(2.6)*pow(max(dot(n,hv),0.), wet?320.:60.)*shine*sh*(wet?1.:.25);
  if(wet) c+=vec3(.3)*smoothstep(.90,.97,dot(r,normalize(vec3(-.2,.75,-.62))));
  o=vec4(c,1.);
}`;
const POST = `uniform sampler2D A; uniform vec2 R; uniform float uT; out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){ vec2 u=gl_FragCoord.xy/R, q=u-.5, e=.375/R; vec3 c=vec3(0);
  for(int i=-1;i<2;i+=2) for(int j=-1;j<2;j+=2) c+=textureLod(A,u+e*vec2(i,j),0.).rgb; c*=.25;
  c*=1.-.10*dot(q,q);
  c=mix(c, .80+.20*(1.-exp(-(c-.80)/.20)), step(.80,c));
  c=pow(max(c,0.),vec3(1./2.2));
  o=vec4(c+(h(gl_FragCoord.xy+uT*31.)-.5)*.007,1.); }`;

let G, P, PO, hdr, DT, PT, ON, HITS, DROPS, cv, cg;

function build(onsets) {
  const R = rng(11);
  HITS = onsets.map((o, i) => ({ t: o.t, low: o.low, x: SPOT[i % 8][0], z: SPOT[i % 8][1], c: SPOT[i % 8][2], s: SPOT[i % 8][3], seed: R() * 6.28 }));
  DROPS = [];
  HITS.forEach((h, k) => {
    const n = Math.round(14 + 10 * h.s);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + R() * 0.4, vr = (0.45 + R() * 1.0) * (0.5 + 0.5 * h.s), vy = (0.9 + R() * 1.7) * (0.45 + 0.55 * h.s), r = (0.013 + R() * R() * 0.036) * (0.7 + 0.3 * h.s);
      const t0 = h.t + 0.025 + R() * 0.06, g = 8.5, x0 = h.x + Math.cos(a) * 0.11, z0 = h.z + Math.sin(a) * 0.11;
      const vx = Math.cos(a) * vr, vz = Math.sin(a) * vr;
      let T = (vy + Math.sqrt(vy * vy + 2 * g * 0.08)) / g, onSkin = Math.hypot(x0 + vx * T, z0 + vz * T) < 1.0;
      if (!onSkin) T = (vy + Math.sqrt(vy * vy + 2 * g * 0.44)) / g;
      const c = k === HITS.length - 1 ? i % 3 : h.c;
      DROPS.push({ t0, T, x0, z0, vx, vy, vz, r, c, g });
    }
  });
}
function blob(g, x, z, r, color, seed, rough = 0.18) {
  const k = TEX / SPAN, cx = (x / SPAN + 0.5) * TEX, cy = (z / SPAN + 0.5) * TEX;
  g.fillStyle = color; g.beginPath();
  for (let i = 0; i <= 72; i++) { const a = (i / 72) * 6.2832, rr = r * (1 + rough * (0.55 * Math.sin(a * 3 + seed) + 0.3 * Math.sin(a * 7 + seed * 2.1) + 0.15 * Math.sin(a * 13 + seed * 3.3))); const px = cx + Math.cos(a) * rr * k, py = cy + Math.sin(a) * rr * k; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.fill();
}
function paintAt(t) {
  const g = cg, k = TEX / SPAN, P2 = (x, z) => [(x / SPAN + 0.5) * TEX, (z / SPAN + 0.5) * TEX];
  g.clearRect(0, 0, TEX, TEX);
  g.filter = 'blur(2.5px)';
  // 事件按时间叠上去：后打的盖在先打的上面
  HITS.forEach((h) => { if (t < h.t) blob(g, h.x, h.z, 0.12 * (0.6 + 0.4 * h.s), COL[h.c], h.seed); });
  const ev = [];
  HITS.forEach((h) => { if (t >= h.t) ev.push([h.t, () => {
    const a = t - h.t, grow = 1 - Math.exp(-a / 0.17), r = 0.11 + (0.14 + 0.17 * h.s) * grow, width = lerp(0.085, 0.034, grow) * (0.7 + 0.3 * h.s);
    g.save(); g.beginPath(); g.arc(...P2(0, 0), 0.985 * k, 0, 7); g.clip();
    blob(g, h.x, h.z, 0.085 * h.s * (1 - 0.3 * grow), COL[h.c], h.seed + 1, 0.3);
    g.strokeStyle = COL[h.c]; g.lineWidth = width * k; g.lineJoin = 'round'; g.beginPath();
    for (let i = 0; i <= 120; i++) { const an = (i / 120) * 6.2832, rr = r * (1 + 0.012 * Math.sin(an * 9 + h.seed) + 0.007 * Math.sin(an * 19 + h.seed * 2)); const p = P2(h.x + Math.cos(an) * rr, h.z + Math.sin(an) * rr); i ? g.lineTo(...p) : g.moveTo(...p); }
    g.stroke();
    for (let i = 0; i < 11; i++) { const an = (i / 11) * 6.2832 - h.seed / 5.5; blob(g, h.x + Math.cos(an) * (r + 0.02), h.z + Math.sin(an) * (r + 0.02), width * (0.3 + 0.3 * Math.sin(i * 4.1 + h.seed) ** 2), COL[h.c], i); }
    g.restore();
  }]); });
  for (const d of DROPS) if (t >= d.t0 + d.T) ev.push([d.t0 + d.T, () => {
    const x = d.x0 + d.vx * d.T, z = d.z0 + d.vz * d.T, sp = Math.hypot(d.vx, d.vz) || 1, grow = seg(t, d.t0 + d.T, d.t0 + d.T + 0.06);
    blob(g, x, z, d.r * (0.8 + 0.5 * grow), COL[d.c], d.x0 * 40, 0.25); blob(g, x + (d.vx / sp) * d.r * 2.4 * grow, z + (d.vz / sp) * d.r * 2.4 * grow, d.r * 0.55, COL[d.c], 2);
  }]);
  ev.sort((a, b) => a[0] - b[0]).forEach((e) => e[1]());
  g.filter = 'none';
}
// 鼓棒尖的位置：抬起、砸下、弹回，再挪向下一个落点
function stick(low, t) {
  const list = HITS.filter((h) => h.low === low), rest = low ? [-0.55, 0.42, 0.35] : [0.75, 0.42, 0.35];
  let i = list.findIndex((h) => h.t >= t); const prev = i < 0 ? list[list.length - 1] : list[i - 1], next = i < 0 ? null : list[i];
  const from = prev ? [prev.x, 0.3, prev.z] : rest, to = next ? [next.x, 0.05, next.z] : [prev.x * 1.1 + (low ? -0.25 : 0.2), 0.4, prev.z + 0.2];
  let p;
  if (next) {
    const gap = next.t - (prev ? prev.t : 0), lift = Math.min(0.3, gap * 0.55), up = [next.x, 0.62, next.z];
    if (t < next.t - lift) { let q = from; if (prev) { const b = seg(t, prev.t, prev.t + 0.1, ease.arrive); q = [prev.x, lerp(0.05, 0.34, b), prev.z]; } const u = seg(t, (prev ? prev.t + 0.1 : 0), next.t - lift, ease.move); p = q.map((v, j) => lerp(v, up[j] * (j === 1 ? 0.72 : 1), u)); }
    else { const u = (t - (next.t - lift)) / lift; const y = u < 0.55 ? lerp(0.45, 0.66, Math.sin((u / 0.55) * 1.5708)) : lerp(0.66, 0.05, ((u - 0.55) / 0.45) ** 2); p = [next.x, y, next.z]; }
  } else { const b = seg(t, prev.t, prev.t + 0.45, ease.arrive); p = [lerp(prev.x, to[0], b), lerp(0.05, to[1], b), lerp(prev.z, to[2], b)]; }
  const dir = low ? [-0.82, 0.3 + p[1] * 0.55, 0.62] : [0.86, 0.3 + p[1] * 0.55, 0.5], l = Math.hypot(...dir);
  const b = p.map((v, j) => v + (dir[j] / l) * 1.45);
  const last = list.filter((h) => h.t <= t).pop();
  return { a: p, b, c: last ? last.c : -1 };
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '鼓面', from: 0, to: DUR, what: '八个起音八次砸出颜料冠和圆环', view: '高机位斜俯', hero: '鼓占画高九成', cam: '极慢推近', why: '一个机位能把落点和圆环数清' }],
  events: [{ t: 0.5, what: '第一下' }, { t: 4.34, what: '最重的一下' }],
  audio: { voice: 'assets/drum.wav' },
  async load() {
    G = gl(W, H); P = G.program(SCENE); PO = G.program(POST); hdr = G.target(2880, 1620);
    ON = await (await fetch(new URL('./assets/onsets.json', import.meta.url))).json(); build(ON);
    cv = new OffscreenCanvas(TEX, TEX); cg = cv.getContext('2d');
    const g = G.g, make = (w, h, fmt, filter) => { const tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex); g.texStorage2D(g.TEXTURE_2D, 1, fmt, w, h); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, filter], [g.TEXTURE_MAG_FILTER, filter], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return { tex, kind: g.TEXTURE_2D }; };
    DT = make(MAXD, 2, g.RGBA32F, g.NEAREST); PT = make(TEX, TEX, g.RGBA8, g.LINEAR);
  },
  draw(ctx, t) {
    const g = G.g;
    paintAt(t);
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, PT.tex); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, cv); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    const data = new Float32Array(MAXD * 2 * 4); let n = 0;
    for (const d of DROPS) {
      const a = t - d.t0; if (a < 0 || a >= d.T || n >= MAXD) continue;
      const vy = d.vy - d.g * a;
      data.set([d.x0 + d.vx * a, 0.08 + d.vy * a - 0.5 * d.g * a * a, d.z0 + d.vz * a, d.r], n * 4);
      data.set([d.vx * 0.018, vy * 0.018, d.vz * 0.018, d.c], (MAXD + n) * 4); n++;
    }
    g.bindTexture(g.TEXTURE_2D, DT.tex); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, MAXD, 2, g.RGBA, g.FLOAT, data);
    const act = HITS.filter((h) => t >= h.t && t < h.t + 0.46).slice(-3), U = {};
    for (let i = 0; i < 3; i++) {
      const h = act[i];
      if (!h) { U['uC' + i] = [0, 0, 0, 0]; U['uK' + i] = [0, 0, 0, 0]; continue; }
      const a = t - h.t, u = clamp(a / 0.46);
      U['uC' + i] = [h.x, h.z, 0.07 + 0.2 * h.s * (1 - Math.exp(-a / 0.1)), 0.30 * h.s * Math.sin(Math.PI * Math.pow(u, 0.6)) + 0.001];
      U['uK' + i] = [h.seed, 0.026 * h.s * (1 - 0.6 * u), h.c, 1];
    }
    const s0 = stick(true, t), s1 = stick(false, t), push = seg(t, 0, DUR, ease.glide);
    const pitch = 0.93, dist = 3.78 - 0.14 * push, at = [0, 0, 0.06];
    const L = lens([0, at[1] + dist * Math.sin(pitch), at[2] + dist * Math.cos(pitch)], at, 30);
    G.pass(P, hdr, { ...L, uT: t, uN: n, D: DT, P: PT, ...U, uA0: s0.a, uB0: s0.b, uA1: s1.a, uB1: s1.b, uTipC: [s0.c, s1.c], ZI: 0 });
    g.flush();
    G.pass(PO, null, { A: hdr, uT: t });
    if (g.isContextLost()) throw Error('显卡上下文丢了');
    ctx.drawImage(G.canvas, 0, 0);
    // 节拍点：检出一个亮一个
    HITS.forEach((h, i) => {
      const y = 232 + i * 88, on = t >= h.t, pop = on ? Math.exp(-(t - h.t) / 0.12) : 0;
      ctx.beginPath(); ctx.arc(112, y, (h.low ? 27 : 19) * (1 + 0.55 * pop), 0, 7);
      if (on) { ctx.fillStyle = COL[h.c]; ctx.fill(); } else { ctx.strokeStyle = 'rgba(40,40,48,0.35)'; ctx.lineWidth = 5; ctx.stroke(); }
    });
  },
};
