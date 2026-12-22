// 044 网格蒙太奇：黏土做的早餐。吐司、煎饼、果汁、咖啡四格按拍子一格格开张，各有各的动作节奏。
import { ray } from './ray.js';
import { seg, ease, keys, clamp, spring, lerp } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 5.6;
const IN = [0.0, 0.65, 1.3, 1.95];            // 四格出现的时刻
const CELLS = [[0, 0, 955, 535], [965, 0, 955, 535], [0, 545, 955, 535], [965, 545, 955, 535]];

const SCENE = `
uniform float CELL, A, B, C, D;               // 各格的动作量，含义见下面每个场景
uniform vec3 J;                              // 水壶、摩卡壶的位置
bool NOGLASS = false;
float clayN(vec3 p){ return (vn(p*9.)-.5)*.010 + (vn(p*23.)-.5)*.004; }
// ── 0 吐司机：A 面包高度，B 面包转角，C 拉杆下压量 ──
float toast2d(vec2 q){ float d = sdBox(vec3(q-vec2(0.,-.06),0.), vec3(.56,.42,1.))-.04; d = smin(d, length(q-vec2(-.30,.36))-.34, .08); d = smin(d, length(q-vec2(.30,.36))-.34, .08); return d; }
float slice(vec3 q){ float d = toast2d(q.xy); vec2 w = vec2(d, abs(q.z)-.085); return min(max(w.x,w.y),0.)+length(max(w,0.))-.03; }
void scene0(vec3 p, inout vec2 r){
  float body = sdRBox(p-vec3(0.,.80,0.), vec3(1.38,.80,.72), .36);
  body = max(body, -sdRBox(p-vec3(0.,1.66,.25), vec3(.90,.42,.13), .06));
  body = max(body, -sdRBox(p-vec3(0.,1.66,-.25), vec3(.90,.42,.13), .06));
  U(r, body, 2.);
  U(r, sdRBox(p-vec3(0.,.14,0.), vec3(1.44,.14,.78), .12), 3.);
  U(r, sdRBox(p-vec3(1.40,1.05-C*.55,.05), vec3(.19,.10,.16), .07), 3.);
  U(r, sdRBox(p-vec3(1.39,.78,.05), vec3(.03,.48,.04), .02), 4.);
  U(r, sdRCyl((p-vec3(-.55,.58,.74)).xzy, .19, .09, .06), 3.);
  U(r, sdRCyl((p-vec3(.0,.58,.74)).xzy, .12, .07, .04), 5.);
  vec3 q = p-vec3(0.,A,.25); q.xy = rot(B)*q.xy; U(r, slice(q), 6.);
  q = p-vec3(.06,A-.16,-.25); q.xy = rot(-B*.7)*q.xy; U(r, slice(q), 6.);
}
// ── 1 煎锅：A 饼的高度，B 饼的翻转角，C 锅的上下，D 黄油落下 ──
void scene1(vec3 p, inout vec2 r){
  vec3 q = p-vec3(-.25,C,0.); q.xy = rot(C*.28)*q.xy;
  float pan = sdRCyl(q-vec3(0.,.22,0.), 1.38, .21, .10);
  pan = max(pan, -sdRCyl(q-vec3(0.,.50,0.), 1.24, .29, .12));
  U(r, pan, 7.);
  U(r, sdCap(q, vec3(1.32,.30,0.), vec3(2.7,.52,.25), .15), 8.);
  U(r, sdTor((q-vec3(2.82,.54,.28)).xzy, .0, .19), 8.);
  vec3 k = p-vec3(-.25,A,0.); k.xy = rot(C*.28)*k.xy; k.yz = rot(B)*k.yz;
  U(r, sdRCyl(k, .98, .13, .12), 9.);
  vec3 b = p-vec3(-.25,D,0.); b.xz = rot(.5)*b.xz;
  U(r, sdRBox(b, vec3(.23,.13,.23), .07), 10.);
}
// ── 2 果汁：A 果汁高度，B 水壶倾角，C 水流开关，D 吸管落下 ──
void scene2(vec3 p, inout vec2 r){
  vec3 g = p-vec3(.35,0.,0.);
  U(r, sdRCyl(g-vec3(0.,A*.5+.14,0.), .66, max(A*.5,.01), .05), 11.);
  if(!NOGLASS){ float gl = sdRCyl(g-vec3(0.,.94,0.), .76, .94, .08); gl = max(gl, -sdRCyl(g-vec3(0.,1.14,0.), .69, 1.0, .06)); U(r, gl, 12.); }
  U(r, sdCap(g, vec3(.15,D,.0), vec3(.62,D+1.95,.0), .065), 13.);
  // 水壶
  vec3 j = p-J; j.xy = rot(B)*j.xy;
  float jug = sdRCyl(j, .60, .66, .24); jug = smin(jug, sdCap(j, vec3(.45,.55,0.), vec3(.86,.72,0.), .15), .14);
  U(r, jug, 14.);
  U(r, sdTor((j-vec3(-.66,.02,0.)).xzy, .34, .095), 14.);
  if(C>.001){
    vec3 lip = J + vec3(.93*cos(B)+.74*sin(B), -.93*sin(B)+.74*cos(B), 0.);
    vec3 end = vec3(.20, A+.14, 0.);
    vec3 mid = vec3(mix(lip.x,end.x,.72), mix(lip.y,end.y,.28), 0.);
    float wob = (vn(vec3(p.y*9.-T*22.,0.,0.))-.5)*.02;
    float s = smin(sdCap(p, lip, mid, .075*C+wob), sdCap(p, mid, end, .062*C+wob), .08);
    U(r, s, 11.);
  }
  // 切开的橙子
  vec3 o1 = p-vec3(1.75,.46,.35); float half1 = max(sdSphere(o1,.50), dot(o1, normalize(vec3(-.25,.55,.80))));
  U(r, half1, 15.);
  U(r, sdSphere(p-vec3(1.75,.40,-.65), .42), 15.);
  U(r, sdSphere(p-vec3(-1.35,.42,.45), .46), 15.);
  U(r, sdEll(p-vec3(-1.28,.90,.45), vec3(.17,.035,.09)), 16.);
}
// ── 3 咖啡：A 咖啡高度，B 壶倾角，C 水流开关，D 方糖高度 ──
void scene3(vec3 p, inout vec2 r){
  vec3 g = p-vec3(.45,0.,0.);
  U(r, sdRCyl(g-vec3(0.,.07,0.), 1.30, .07, .06), 17.);
  float cup = sdRCyl(g-vec3(0.,.70,0.), .84, .58, .26); cup = max(cup, -sdRCyl(g-vec3(0.,.98,0.), .70, .60, .14));
  U(r, cup, 17.);
  U(r, sdTor((g-vec3(.95,.72,0.)).xzy, .33, .10), 17.);
  float rip = 0.; if(D<1.2){ float d = length(g.xz-vec2(-.08,.1)); rip = .035*sin(d*24.-T*20.)*exp(-d*3.); }
  U(r, max(sdCyl(g-vec3(0.,.6,0.), .71, 1.), g.y-(A+rip)), 18.);
  // 摩卡壶
  vec3 j = p-J; j.xy = rot(B)*j.xy;
  float a = atan(j.z,j.x); float fac = cos(mod(a+.39,.785)-.39); float rr = (.50 - .13*(1.-clamp(abs(j.y)/.66,0.,1.))) / fac;
  float pot = max(length(j.xz)-rr, abs(j.y)-.66)*.8 - .04;
  pot = smin(pot, sdCap(j, vec3(.40,.42,0.), vec3(.82,.66,0.), .11), .09);
  U(r, pot, 19.);
  U(r, sdRCyl(j-vec3(0.,.74,0.), .42, .10, .08), 19.);
  U(r, sdSphere(j-vec3(0.,.94,0.), .13), 20.);
  U(r, sdRCyl(j, .40, .09, .04), 20.);
  U(r, sdCap(j, vec3(-.45,.45,0.), vec3(-.95,.30,0.), .10), 20.); U(r, sdCap(j, vec3(-.95,.30,0.), vec3(-.80,-.40,0.), .10), 20.);
  if(C>.001){
    vec3 lip = J + vec3(.86*cos(B)+.66*sin(B), -.86*sin(B)+.66*cos(B), 0.);
    vec3 end = vec3(.20, A, 0.); vec3 mid = vec3(mix(lip.x,end.x,.7), mix(lip.y,end.y,.3), 0.);
    float wob = (vn(vec3(p.y*9.-T*20.,3.,0.))-.5)*.02;
    U(r, smin(sdCap(p, lip, mid, .065*C+wob), sdCap(p, mid, end, .055*C+wob), .08), 18.);
  }
  vec3 s = p-vec3(.37,D,.1); s.xy = rot(D*3.)*s.xy; U(r, sdRBox(s, vec3(.17), .04), 21.);
  float splash = D<1.0 ? (1.0-D) : 0.;
  if(splash>0. && splash<.75){ for(int i=ZI;i<6;i++){ float an = 1.047*float(i)+.4; vec3 c = vec3(.37,A,.1)+vec3(cos(an)*splash*1.1, 2.4*splash - 3.4*splash*splash, sin(an)*splash*1.1); U(r, sdSphere(p-c,.065*(1.-splash)+.02), 18.); } }
  // 饼干
  vec3 c = p-vec3(2.15,.09,.75); U(r, sdRCyl(c,.45,.09,.08), 22.); U(r, sdRCyl(p-vec3(2.05,.27,.70),.45,.09,.08), 22.);
}
vec2 map(vec3 p){
  vec2 r = vec2(smin(p.y, p.z+4.2, 2.2), 1.);
  if(CELL<.5) scene0(p,r); else if(CELL<1.5) scene1(p,r); else if(CELL<2.5) scene2(p,r); else scene3(p,r);
  if(r.x<.05) r.x += clayN(p)*step(.5, r.y)*(r.y>11.5&&r.y<12.5?0.:1.);
  return r;
}
vec3 BG(){ return CELL<.5 ? vec3(.98,.58,.03) : CELL<1.5 ? vec3(.015,.29,.30) : CELL<2.5 ? vec3(.93,.34,.42) : vec3(.08,.34,.80); }
Mt material(float id, vec3 p, vec3 n){
  vec3 c = vec3(.5); float rough = .62, spec = .5;
  if(id<1.5){ c = BG(); rough=.9; spec=.15; }
  else if(id<2.5){ c = vec3(.34,.70,.74); rough=.45; spec=.9; }
  else if(id<3.5) c = vec3(.86,.83,.75);
  else if(id<4.5) c = vec3(.12,.13,.16);
  else if(id<5.5) c = vec3(.90,.12,.07);
  else if(id<6.5){ vec3 q = p; q.y -= A; float z = q.z>0. ? q.z-.25 : q.z+.25; q.x -= q.z>0.?0.:.06; q.y += q.z>0.?0.:.16; q.xy = rot(q.z>0.?B:-B*.7)*q.xy; float e = toast2d(q.xy);
    c = mix(vec3(.96,.66,.24), vec3(.45,.17,.03), smoothstep(-.10,-.02,e)); c = mix(c, vec3(.80,.38,.07), smoothstep(.45,.75,fbm3(p*4.))*.7*step(e,-.1)); rough=.85; spec=.2; }
  else if(id<7.5){ c = vec3(.035,.038,.048); rough=.42; spec=.9; }
  else if(id<8.5){ c = vec3(.62,.24,.07); rough=.5; }
  else if(id<9.5){ vec3 k = p-vec3(-.25,A,0.); k.yz = rot(B)*k.yz; float rr = length(k.xz); vec3 top = mix(vec3(.66,.25,.025), vec3(.87,.48,.08), smoothstep(.45,.95,rr + .5*fbm3(k*3.)-.25));
    c = abs(k.y)>.07 ? (k.y>0. ? top : top*.92) : vec3(.98,.76,.34); rough=.6; }
  else if(id<10.5){ c = vec3(1.,.83,.16); rough=.3; spec=1.; }
  else if(id<11.5){ c = vec3(1.,.40,.0); rough=.14; spec=1.2; Mt m = mt(c,rough); m.s=spec; m.e = vec3(.14,.045,0.); return m; }
  else if(id<12.5){ Mt m = mt(vec3(.80,.90,.95), .06); m.s=1.8; return m; }
  else if(id<13.5){ float k = step(.5, fract((p.y+p.x)*3.2)); c = mix(vec3(.95,.93,.9), vec3(.05,.45,.75), k); rough=.4; }
  else if(id<14.5){ c = vec3(.30,.62,.20); rough=.4; spec=.9; vec3 jl = p-J; jl.xy = rot(B)*jl.xy; if(length(jl)<.9 && abs(jl.y)<.5 && fract(jl.y*3.+.5)<.2) c = vec3(.82,.90,.55); }
  else if(id<15.5){ c = vec3(.99,.38,.0); rough=.55; vec3 o1 = p-vec3(1.75,.46,.35); vec3 ax = normalize(vec3(-.25,.55,.80));
    if(length(o1)<.52 && dot(n,ax)>.8){ vec3 q = o1-ax*dot(o1,ax); float rr = length(q); vec3 u = normalize(cross(ax,vec3(0,1,0))), v = cross(ax,u); float an = atan(dot(q,v), dot(q,u));
      c = mix(vec3(1.,.55,.02), vec3(1.,.86,.55), max(smoothstep(.40,.44,rr), smoothstep(.07,.02,abs(sin(an*4.))*rr))); rough=.25; } }
  else if(id<16.5) c = vec3(.10,.42,.05);
  else if(id<17.5){ c = vec3(.98,.70,.05); rough=.28; spec=1.1; if(p.y<.16) c = vec3(.93,.90,.84); }
  else if(id<18.5){ c = vec3(.12,.040,.012); rough=.10; spec=1.3; vec3 g = p-vec3(.45,0.,0.); if(p.y>A-.06 && D<1.) c = mix(c, vec3(.55,.30,.12), smoothstep(.55,.72,length(g.xz))*.9); }
  else if(id<19.5){ c = vec3(.78,.045,.035); rough=.25; spec=1.2; }
  else if(id<20.5){ c = vec3(.04,.04,.05); rough=.35; }
  else if(id<21.5){ c = vec3(.95,.93,.88); rough=.5; }
  else { c = mix(vec3(.72,.36,.08), vec3(.12,.04,.01), step(.72, vn(p*7.))); rough=.75; }
  c *= .93 + .14*vn(p*3.3);
  Mt m = mt(c, rough); m.s = spec; return m;
}
vec3 env(vec3 rd, vec3 p){
  vec3 c = mix(BG()*.5+.08, vec3(.92,.88,.82), smoothstep(-.1,.6,rd.y));
  c += smoothstep(.85,.96,dot(rd, normalize(vec3(-.75,.4,.5))))*vec3(2.4,2.0,1.5);
  c += smoothstep(.94,.99,dot(rd, normalize(vec3(.5,.75,.4))))*vec3(1.4);
  return c;
}
vec3 sunDir(){ return normalize(vec3(-.70,.62,.50)); }       // 清晨从左窗低角度照进来
vec3 sunCol(){ return vec3(1.42,1.20,.94); }
vec3 skyCol(){ return vec3(.40,.44,.56); }
vec3 gndCol(){ return BG()*.18 + vec3(.14,.10,.08); }
vec3 background(vec3 ro, vec3 rd){ return BG(); }
bool through(float id, vec3 p, vec3 rd, out vec3 ro2, out vec3 d2){
  if(id<11.5 || id>12.5) return false;
  NOGLASS = true; d2 = rd; ro2 = p + rd*.02; return true;
}
vec3 blend(vec3 front, vec3 behind, vec3 p, vec3 rd){
  NOGLASS = false;
  vec3 n = normalAt(p, .002); float fr = pow(1.-max(dot(n,-rd),0.),2.2);
  return mix(behind*vec3(.95,.98,1.), front, .08 + .55*fr) + fr*.10;
}`;

let R;
const hop = (t, t0, dur, h) => (t > t0 && t < t0 + dur ? h * 4 * ((t - t0) / dur) * (1 - (t - t0) / dur) : 0);
const land = (t, t0, a) => (t > t0 ? a * Math.exp(-(t - t0) * 11) * Math.sin((t - t0) * 34) : 0);

function state(i, t) {
  if (i === 0) {                                             // 拉杆按下 → 面包弹飞 → 落回卡在缝里
    let up = 1.32, tilt = 0, lever = keys(t, [[0, 0], [0.12, 0], [0.34, 1, ease.move], [0.82, 1], [0.9, 0, ease.arrive], [3.3, 0], [3.55, 1, ease.move], [4.0, 1], [4.08, 0, ease.arrive]]);
    for (const [t0, h] of [[0.86, 0.9], [4.04, 0.7]]) {
      if (t > t0 - 0.6 && t < t0) up = 1.32 - 0.22 * seg(t, t0 - 0.55, t0 - 0.1);
      if (t >= t0) up = 1.86 + hop(t, t0, 0.72, h) - 0.54 * (1 - seg(t, t0, t0 + 0.14, ease.arrive)) + land(t, t0 + 0.72, -0.07);
      tilt += hop(t, t0, 0.72, 0.22);
    }
    if (t > 3.3 && t < 4.04) up = 1.86 - 0.76 * seg(t, 3.3, 3.55);
    return { A: up, B: tilt, C: lever, D: 0 };
  }
  if (i === 1) {                                             // 锅先往下一沉，再一挑
    let pan = 0, y = 0.36, rot = 0;
    for (const [t0, h] of [[1.22, 2.0], [3.02, 1.55]]) {
      pan += keys(t, [[t0 - 0.3, 0], [t0 - 0.08, -0.14, ease.move], [t0 + 0.08, 0.34, ease.arrive], [t0 + 0.42, 0, ease.move]]);
      y += hop(t, t0, 0.8, h); rot += Math.PI * 2 * seg(t, t0 + 0.02, t0 + 0.78, ease.glide);
      pan += land(t, t0 + 0.8, -0.09);
    }
    const flying = y > 0.37;
    const butter = t < 4.2 ? 6 : Math.max(0.6, 4.2 - 16 * (t - 4.2) ** 2) + land(t, 4.67, 0.05);
    return { A: flying ? y + pan * 0.3 : 0.36 + pan, B: rot, C: pan, D: butter };
  }
  if (i === 2) {
    const tilt = keys(t, [[1.45, 0], [1.9, 0.95, ease.move], [3.45, 1.2, ease.linear], [3.95, 0, ease.move]]);
    const flow = seg(t, 1.85, 2.0) * (1 - seg(t, 3.4, 3.58));
    const level = 0.1 + 1.42 * seg(t, 1.95, 3.55, ease.linear);
    const straw = t < 3.95 ? 7 : Math.max(0.22, 3.6 - 22 * (t - 3.95) ** 2) + Math.abs(land(t, 4.34, 0.14));
    const up = seg(t, 1.35, 1.8, ease.move) * (1 - seg(t, 3.65, 4.15, ease.move));   // 从桌上提起，倒完放回桌上
    const J = [lerp(-2.0, -1.55, up), lerp(0.66, 2.55, up) + Math.abs(land(t, 4.15, 0.07)), lerp(-0.55, 0, up)];
    return { A: level, B: tilt, C: flow, D: straw, J };
  }
  const tilt = keys(t, [[2.05, 0], [2.5, 0.98, ease.move], [3.9, 1.18, ease.linear], [4.35, 0, ease.move]]);
  const flow = seg(t, 2.45, 2.6) * (1 - seg(t, 3.85, 4.0));
  const level = 0.55 + 0.58 * seg(t, 2.55, 3.95, ease.linear);
  const sugar = t < 4.6 ? 7 : Math.max(0.2, 4.4 - 20 * (t - 4.6) ** 2 - 0);
  const up = seg(t, 1.98, 2.45, ease.move) * (1 - seg(t, 4.05, 4.55, ease.move));
  const J = [lerp(-1.8, -1.45, up), lerp(0.66, 2.45, up) + Math.abs(land(t, 4.55, 0.07)), lerp(-0.5, 0, up)];
  return { A: level, B: tilt, C: flow, D: sugar, J };
}
const CAM = [
  { RO: [0.6, 3.4, 7.8], TA: [0.05, 1.66, 0], FOV: 28 },
  { RO: [0.0, 5.2, 7.0], TA: [0.3, 1.3, 0], FOV: 29 },
  { RO: [0.3, 3.5, 8.6], TA: [0.02, 1.62, 0], FOV: 26.5 },
  { RO: [0.2, 4.6, 8.0], TA: [0.22, 1.42, 0], FOV: 27.5 },
];

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '四格', from: 0, to: DUR, what: '四个早餐动作按拍子一格格开张，最后同时在场', view: '全场', hero: '四格黏土早餐，铺满画面', cam: '慢推', why: '格子不动，动的是格里的东西' }],
  events: IN.map((t, i) => ({ t: t + 0.1, what: ['吐司格出现', '煎饼格出现', '果汁格出现', '咖啡格出现'][i] })).concat([{ t: 4.6, what: '方糖落下' }]),
  async load() { R = ray(W, H, SCENE, { steps: 110, stepk: 0.8, far: 26, shsteps: 34, shk: 8, shfar: 7, aor: 0.4, through: true }); },
  shutter: () => 8,
  draw(ctx, t) {
    CELLS.forEach((rect, i) => {
      if (t < IN[i]) return;
      const c = CAM[i], push = 1 - 0.05 * seg(t, IN[i], DUR, ease.linear);
      const ro = c.RO.map((v, n) => c.TA[n] + (v - c.TA[n]) * push);
      R.view(rect, { ...c, RO: ro, T: t + i * 3.17, CELL: i, J: [0, 0, 0], ...state(i, t) });
    });
    ctx.fillStyle = '#fbf7ef'; ctx.fillRect(0, 0, W, H);
    CELLS.forEach(([x, y, w, h], i) => {
      if (t < IN[i]) return;
      const k = spring(t - IN[i] + 0.02, 2.6, 0.68), s = Math.min(1.0, 0.25 + 0.75 * k);
      const cw = w * s, ch = h * s, cx = x + w / 2, cy = y + h / 2;
      ctx.save(); ctx.beginPath(); ctx.roundRect(cx - cw / 2, cy - ch / 2, cw, ch, 80 * Math.max(0, 1 - k)); ctx.clip();
      const over = Math.max(1, k);                              // 弹过头时画面跟着鼓一下
      ctx.translate(cx, cy); ctx.scale(over, over);
      ctx.drawImage(R.canvas, x, y, w, h, -w / 2, -h / 2, w, h);
      ctx.restore();
    });
  },
};
