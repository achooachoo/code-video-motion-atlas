// 103 动作捕捉与重定向：芥末黄影棚里，一个贴着反光点的原木人偶和一台钴蓝长臂铁皮机器人，
// 用同一组关节角做同一套动作。同一下冲拳，长胳膊敲响了铜铃，短胳膊差一大截。
import { clamp, lerp, keys, ease } from '/kit/lib.js';
import { engine, scene, lens, projector, V, hex, qaxis, qmul, euler, rot } from '/film/eng.js';

const W = 1920, H = 1080, FPS = 24, N = 144;
const D = Math.PI / 180;

// ---------- 动捕数据：只有角度（度）。两个角色读的是同一份 ----------
const E_ = ease;
const DATA = {
  shL: [[0, 20], [10, 20], [20, 6, E_.glide], [32, 42], [42, 92, E_.arrive], [46, 90], [54, 24, E_.arrive], [64, 24], [78, 90, E_.glide], [94, 90], [102, 14], [112, 158, E_.arrive], [124, 158], [136, 20, E_.glide]],
  elL: [[0, 10], [10, 10], [20, 40], [32, 30], [42, 92, E_.arrive], [46, 96], [54, 20, E_.arrive], [64, 20], [78, 4], [82, 62], [86, -18], [90, 62], [95, 4], [102, 40], [112, 14, E_.arrive], [124, 14], [136, 10]],
  shR: [[0, 20], [10, 20], [20, 6, E_.glide], [32, 95, E_.arrive], [42, 92], [46, 76, E_.glide], [54, 168, E_.arrive], [64, 168], [78, 90, E_.glide], [94, 90], [102, 14], [112, 158, E_.arrive], [124, 158], [136, 20, E_.glide]],
  elR: [[0, 10], [10, 10], [20, 40], [32, 100, E_.arrive], [42, 92], [46, 118], [54, 4, E_.arrive], [64, 4], [78, 4], [82, -18], [86, 62], [90, -18], [95, 4], [102, 40], [112, 14, E_.arrive], [124, 14], [136, 10]],
  knee: [[0, 6], [10, 6], [20, 38, E_.glide], [28, 4, E_.arrive], [44, 8], [49, 30, E_.glide], [54, 2, E_.arrive], [96, 6], [103, 40, E_.glide], [112, 0, E_.arrive], [124, 6], [136, 8]],
  yaw: [[0, 0], [62, 0], [76, 34, E_.glide], [84, 34], [96, 0, E_.glide]],
  head: [[0, 0], [30, 0], [36, 10], [44, 0], [52, -14, E_.arrive], [66, -14], [76, 0], [116, -12], [130, 0]],
};
const pose = (f) => Object.fromEntries(Object.entries(DATA).map(([k, v]) => [k, keys(f, v)]));

// ---------- 两副骨架：比例完全不同 ----------
const MAN = { x: -1.22, foot: 0.045, thigh: 0.25, shin: 0.25, torso: 0.36, shw: 0.165, hipw: 0.085, up: 0.2, fore: 0.18, hand: 0.055, neck: 0.075, headR: 0.105 };
const BOT = { x: 0.68, foot: 0.08, thigh: 0.27, shin: 0.27, torso: 0.5, shw: 0.27, hipw: 0.13, up: 0.45, fore: 0.5, hand: 0.11, neck: 0.09, headR: 0.17 };

// 正向运动学：给一副骨长套上角度，得到各关节的世界坐标
function solve(S, p) {
  const k = p.knee * D, yaw = p.yaw * D, q = qaxis([0, 1, 0], yaw);
  const hipY = S.foot + (S.thigh + S.shin) * Math.cos(k); // 脚钉在地上，胯按自己的腿长下沉
  const at = (v) => V.add(rot(q, v), [S.x, 0, 0]);
  const J = { q, yaw };
  J.pelvis = at([0, hipY, 0]);
  J.chest = at([0, hipY + S.torso, 0]);
  J.head = at([0, hipY + S.torso + S.neck + S.headR, 0]);
  for (const [n, s, sh, el] of [['L', -1, p.shL, p.elL], ['R', 1, p.shR, p.elR]]) {
    const a = sh * D, b = a + el * D;
    const shoulder = [s * S.shw, hipY + S.torso - 0.035, 0];
    const elbow = V.add(shoulder, [s * Math.sin(a) * S.up, -Math.cos(a) * S.up, 0.03]);
    const wrist = V.add(elbow, [s * Math.sin(b) * S.fore, -Math.cos(b) * S.fore, 0.03]);
    const tip = V.add(wrist, [s * Math.sin(b) * S.hand, -Math.cos(b) * S.hand, 0]);
    J['sh' + n] = at(shoulder); J['el' + n] = at(elbow); J['wr' + n] = at(wrist); J['tip' + n] = at(tip);
    const hip = [s * S.hipw, hipY, 0];
    const knee = V.add(hip, [s * 0.015, -Math.cos(k) * S.thigh, Math.sin(k) * S.thigh]);
    const ankle = [s * (S.hipw + 0.03), S.foot, 0];
    J['hip' + n] = at(hip); J['kn' + n] = at(knee); J['an' + n] = at(ankle);
  }
  return J;
}

// 铜铃：挂在长臂够得着的高度，两只一样高
const HIT = 54;
const PEAK = solve(BOT, pose(HIT + 2));
const BELL_Y = PEAK.tipR[1] + 0.02;           // 铃口下沿
const PEAKM = solve(MAN, pose(HIT + 2));
const BELLS = [{ x: PEAKM.tipR[0] + 0.02, hits: [] }, { x: PEAK.tipR[0] + 0.05, hits: [[HIT, 1], [111, 0.8]] }];
const RAIL = BELL_Y + 1.2; // 吊点在画外

// ---------- 场景 ----------
const GLSL = `
float world(vec3 p, out int m){
  m=20;
  // 无缝纸：地面用四分之一圆弧接到背墙
  vec2 c=vec2(p.z+1.25, p.y-.9);
  float d = (c.x<0.&&c.y<0.) ? .9-length(c) : min(p.y, p.z+2.15);
  return d; }
vec3 bg(vec3 ro, vec3 rd){ return vec3(.7,.4,.04); }
vec3 env(vec3 d, float rough){
  vec3 c=mix(vec3(.62,.36,.05), vec3(.78,.50,.11), clamp(d.y*1.5+.3,0.,1.));
  c=mix(c, vec3(.95,.92,.86), smoothstep(.6,.95,d.y)*.7);
  // 左边的大柔光箱
  float box=smoothstep(.55,.7,dot(d,normalize(vec3(-.75,.3,.55))));
  c=mix(c, vec3(2.4,2.35,2.25), box*(1.-rough*.6));
  c*=1.-.5*smoothstep(.55,.95,d.x);
  return c; }
void surf(int mat, vec3 p, vec3 q, inout vec3 n, inout vec3 alb, inout float rough, inout float metal, inout float emit){
  if(mat==20){ alb=vec3(.70,.39,.028);
    alb*=1.+.12*exp(-dot(p.xy-vec2(-.9,1.6),p.xy-vec2(-.9,1.6))*.35) - .16*smoothstep(.4,2.6,p.x);
    alb*=.985+.03*vnoise(p*260.); rough=.92; }
  else if(mat==1){ // 原木：顺着肢体的年轮纹
    float g=vnoise(vec3(q.x*52.,q.y*9.,q.z*52.))+.5*vnoise(vec3(q.x*120.,q.y*16.,q.z*120.));
    alb=mix(vec3(.58,.30,.11), vec3(.30,.12,.035), smoothstep(.62,1.02,g)); rough=.38; }
  else if(mat==2){ float w=fbm(p*17.);
    alb=vec3(.012,.085,.46)*(.88+.24*fbm(p*5.));
    alb=mix(alb, vec3(.42,.43,.45), smoothstep(.735,.76,w)); rough=.24; }
  else if(mat==3){ rough=.22; n=normalize(n+(vec3(vnoise(p*90.),vnoise(p*90.+3.),vnoise(p*90.+9.))-.5)*.05); }
}
void finish(int mat, vec3 p, vec3 rd, vec3 n, inout vec3 col){}`;

function mannequin(S, J) {
  const wood = hex('#c08a52'), dark = hex('#8d5a30'), dot = [0.86, 0.9, 0.92];
  const W_ = { mat: 1, rough: 0.38 };
  const limb = (a, b, r1, r2) => { // 两头收细的木梭子
    const d = V.sub(b, a); S.cap(V.add(a, V.mul(d, 0.1)), V.add(a, V.mul(d, 0.42)), r1 * 0.62, r1, wood, { ...W_, k: 0.014 }); S.cap(V.add(a, V.mul(d, 0.42)), V.add(a, V.mul(d, 0.9)), r1, r2 * 0.66, wood, { ...W_, k: 0.014 });
  };
  const ball = (p, r) => S.sph(p, r, dark, W_);
  const mid = V.lerp(J.pelvis, J.chest, 0.42);
  S.ell(V.add(J.chest, [0, -0.085, 0]), [0.135, 0.125, 0.082], J.q, wood, W_);
  S.sph(mid, 0.05, dark, W_);
  S.ell(V.add(J.pelvis, [0, 0.025, 0]), [0.1, 0.072, 0.072], J.q, wood, W_);
  S.cap(J.chest, V.lerp(J.chest, J.head, 0.55), 0.026, 0.026, dark, W_);
  S.ell(J.head, [0.088, 0.115, 0.095], J.q, wood, W_);
  for (const n of ['L', 'R']) {
    ball(J['sh' + n], 0.043); limb(J['sh' + n], J['el' + n], 0.038, 0.03); ball(J['el' + n], 0.03); limb(J['el' + n], J['wr' + n], 0.032, 0.022); ball(J['wr' + n], 0.02);
    S.cap(V.lerp(J['wr' + n], J['tip' + n], 0.35), J['tip' + n], 0.03, 0.018, wood, W_);
    ball(J['hip' + n], 0.038); limb(J['hip' + n], J['kn' + n], 0.05, 0.036); ball(J['kn' + n], 0.034); limb(J['kn' + n], J['an' + n], 0.04, 0.028); ball(J['an' + n], 0.024);
    S.box(V.add(J['an' + n], rot(J.q, [0, -0.02, 0.035])), [0.036, 0.024, 0.068], J.q, 0.022, wood, W_);
  }
  // 动捕反光点
  const fwd = rot(J.q, [0, 0, 1]);
  for (const [j, r] of [['shL', 0.045], ['shR', 0.045], ['elL', 0.033], ['elR', 0.033], ['wrL', 0.024], ['wrR', 0.024], ['knL', 0.037], ['knR', 0.037]])
    S.sph(V.add(J[j], V.mul(fwd, r)), 0.019, dot, { emit: 0.25, rough: 0.2 });
  S.sph(V.add(J.head, V.add([0, 0.085, 0], V.mul(fwd, 0.07))), 0.019, dot, { emit: 0.25, rough: 0.2 });
}

function robot(S, J, p, f) {
  const blue = hex('#2455c8'), chrome = hex('#c9ced6'), black = hex('#15161a'), red = hex('#d6402a'), lamp = hex('#ffd56a');
  const tin = { mat: 2, rough: 0.24 }, ch = { mat: 3, metal: 1, rough: 0.22 };
  const q = J.q, fwd = rot(q, [0, 0, 1]), right = rot(q, [1, 0, 0]);
  const tc = V.lerp(J.pelvis, J.chest, 0.55);
  S.box(tc, [0.215, 0.215, 0.13], q, 0.05, blue, tin);
  S.box(V.add(J.pelvis, [0, 0.01, 0]), [0.17, 0.06, 0.1], q, 0.035, chrome, ch);
  // 胸口表盘
  const dial = V.add(tc, V.add(V.mul(fwd, 0.135), [0, 0.04, 0]));
  const fq = qmul(q, qaxis([1, 0, 0], Math.PI / 2));
  S.cyl(dial, 0.092, 0.012, 0.006, fq, chrome, ch);
  S.cyl(V.add(dial, V.mul(fwd, 0.008)), 0.074, 0.008, 0.002, fq, hex('#f3ead2'), { rough: 0.15 });
  const na = (-60 + (p.shR / 180) * 120) * D;
  S.cap(V.add(dial, V.mul(fwd, 0.022)), V.add(V.add(dial, V.mul(fwd, 0.022)), V.add(V.mul(right, Math.sin(na) * 0.06), [0, Math.cos(na) * 0.06, 0])), 0.007, 0.004, red);
  for (const [dx, c] of [[-0.09, red], [0, lamp], [0.09, hex('#3bb07a')]]) S.sph(V.add(tc, V.add(V.mul(fwd, 0.135), V.add(V.mul(right, dx), [0, -0.12, 0]))), 0.024, c, { rough: 0.15, emit: c === lamp ? 0.35 : 0.05 });
  // 脖子和头
  S.cyl(V.add(J.chest, [0, 0.045, 0]), 0.055, 0.055, 0.008, q, chrome, ch);
  S.tor(V.add(J.chest, [0, 0.045, 0]), 0.06, 0.014, q, chrome, ch);
  const hq = qmul(q, euler((p.head * D) * 0.9, 0, 0));
  const hc = V.add(J.head, [0, 0, 0]);
  const H_ = (v) => V.add(hc, rot(hq, v));
  S.box(hc, [0.17, 0.14, 0.13], hq, 0.055, blue, tin);
  const blink = 1 - 0.85 * Math.max(0, 1 - Math.abs(f - 68) / 2) - 0.85 * Math.max(0, 1 - Math.abs(f - 130) / 2);
  for (const s of [-1, 1]) {
    S.cyl(H_([s * 0.072, 0.015, 0.132]), 0.052, 0.012, 0.005, qmul(hq, qaxis([1, 0, 0], Math.PI / 2)), chrome, ch);
    S.ell(H_([s * 0.072, 0.015, 0.146]), [0.034, 0.034 * blink, 0.012], hq, lamp, { emit: 0.75, rough: 0.15 });
    S.cyl(H_([s * 0.185, 0, 0]), 0.045, 0.024, 0.008, qmul(hq, qaxis([0, 0, 1], Math.PI / 2)), chrome, ch);
  }
  S.box(H_([0, -0.075, 0.132]), [0.07, 0.012, 0.006], hq, 0.005, black);
  S.cap(H_([0, 0.14, 0]), H_([0.015 * Math.sin(f * 0.5), 0.23, 0]), 0.009, 0.007, chrome, ch);
  S.sph(H_([0.015 * Math.sin(f * 0.5), 0.25, 0]), 0.03, red, { rough: 0.15, emit: 0.1 });
  for (const n of ['L', 'R']) {
    const sh = J['sh' + n], el = J['el' + n], wr = J['wr' + n], tip = J['tip' + n];
    S.sph(sh, 0.072, chrome, ch);
    S.cap(sh, el, 0.038, 0.038, chrome, ch);
    S.cap(V.lerp(sh, el, 0.2), V.lerp(sh, el, 0.82), 0.056, 0.05, blue, tin);
    S.sph(el, 0.064, chrome, ch);
    S.cap(el, wr, 0.034, 0.034, chrome, ch);
    S.cap(V.lerp(el, wr, 0.22), V.lerp(el, wr, 0.88), 0.052, 0.066, blue, tin);
    S.sph(wr, 0.045, chrome, ch);
    // 夹钳手
    const d = V.norm(V.sub(tip, wr)), side = V.norm(V.cross(d, fwd));
    for (const s of [-1, 1]) {
      const a = V.add(wr, V.add(V.mul(d, 0.045), V.mul(side, s * 0.055))), b = V.add(wr, V.add(V.mul(d, 0.12), V.mul(side, s * 0.032)));
      S.cap(wr, a, 0.022, 0.02, black); S.cap(a, b, 0.02, 0.014, black);
    }
    S.sph(J['hip' + n], 0.06, black);
    S.cap(J['hip' + n], J['kn' + n], 0.048, 0.042, chrome, ch);
    S.sph(J['kn' + n], 0.058, blue, tin);
    S.cap(J['kn' + n], J['an' + n], 0.04, 0.036, chrome, ch);
    S.box(V.add(J['an' + n], rot(q, [0, -0.035, 0.045])), [0.078, 0.042, 0.125], q, 0.035, blue, tin);
  }
}

// 铃被敲中后的摆动角
const swing = (b, f) => b.hits.reduce((a, [h, k]) => (f < h ? a : a + k * 0.42 * Math.exp(-(f - h) / 26) * Math.sin((f - h) * 0.42)), 0);
function bells(S, f) {
  const brass = hex('#d9a640'), steel = hex('#2b2c30');
  const br = { metal: 1, rough: 0.26 };
  for (const b of BELLS) {
    const a = swing(b, f), q = qaxis([0, 0, 1], a), top = [b.x, RAIL, 0];
    const P = (dy) => V.add(top, rot(q, [0, -dy, 0]));
    const L = RAIL - BELL_Y; // 吊点到铃口
    S.cap(top, P(L - 0.17), 0.007, 0.007, steel);
    S.sph(P(L - 0.165), 0.026, brass, br);
    S.ell(P(L - 0.11), [0.075, 0.075, 0.075], q, brass, { ...br, k: 0.02 });
    S.cap(P(L - 0.1), P(L - 0.025), 0.066, 0.104, brass, { ...br, k: 0.035 });
    S.tor(P(L - 0.012), 0.104, 0.016, q, brass, br);
    S.sph(P(L + 0.012), 0.024, steel, { metal: 1, rough: 0.3 });
  }
}

// ---------- 画面上层：手的轨迹、关节角读数、铃声 ----------
const TAGS = [['动捕来源', MAN, '#d23a1c'], ['重定向结果', BOT, '#1c43a8']];
function overlay(ctx, f, pr) {
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 右手（出拳那只）过去一秒走过的路
  for (const [sk, color] of [[MAN, '214,52,22'], [BOT, '28,62,168']]) {
    const pts = [];
    for (let k = 26; k >= 0; k -= 0.5) pts.push(pr(solve(sk, pose(Math.max(0, f - k))).tipR));
    for (let i = 1; i < pts.length; i++) {
      const u = i / (pts.length - 1);
      ctx.strokeStyle = `rgba(${color},${(0.08 + 0.9 * u ** 1.4).toFixed(3)})`; ctx.lineWidth = 2 + 11 * u ** 1.6;
      ctx.beginPath(); ctx.moveTo(pts[i - 1][0], pts[i - 1][1]); ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke();
    }
  }
  // 两块读数牌：数字是同一份数据
  const p = pose(f);
  for (const [title, sk, color] of TAGS) {
    const x = pr([sk.x, 0, 0.1])[0], w = 670, y = 986;
    ctx.fillStyle = 'rgba(255,251,240,0.94)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, 76, 16); ctx.fill();
    ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x - w / 2, y, 14, 76, [16, 0, 0, 16]); ctx.fill();
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.font = '600 38px "Noto Sans SC", "Microsoft YaHei"'; ctx.fillStyle = color; ctx.fillText(title, x - w / 2 + 34, y + 39);
    ctx.font = '700 40px "Noto Sans SC", "Microsoft YaHei"'; ctx.fillStyle = '#1a1612'; ctx.textAlign = 'right';
    ctx.fillText(`右肩 ${String(Math.round(p.shR)).padStart(3, ' ')}°  右肘 ${String(Math.round(p.elR)).padStart(3, ' ')}°`, x + w / 2 - 22, y + 39);
  }
  // 出拳到顶时：量一下人偶的手离铃还差多远
  if (f >= HIT + 3 && f < 68) {
    const tip = solve(MAN, p).tipR, a = pr([BELLS[0].x, tip[1] + 0.03, 0]), b = pr([BELLS[0].x, BELL_Y - 0.03, 0]);
    const k = ease.arrive(clamp((f - HIT - 3) / 6, 0, 1)), y = lerp(a[1], b[1], k);
    ctx.strokeStyle = 'rgba(70,32,4,0.9)'; ctx.lineWidth = 5; ctx.setLineDash([16, 14]);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0], y); ctx.stroke(); ctx.setLineDash([]);
    for (const yy of [a[1], y]) { ctx.beginPath(); ctx.moveTo(a[0] - 26, yy); ctx.lineTo(a[0] + 26, yy); ctx.stroke(); }
    ctx.font = '700 46px "Noto Sans SC", "Microsoft YaHei"'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = `rgba(70,32,4,${k.toFixed(2)})`;
    ctx.fillText(`差 ${(BELL_Y - tip[1]).toFixed(2)} 米`, a[0] + 44, (a[1] + b[1]) / 2);
  }
  // 敲铃：声波弧和“叮”
  const b = BELLS[1];
  for (const [h, k] of b.hits) {
    const t = f - h; if (t < 0 || t > 26) continue;
    const c = pr([b.x, BELL_Y + 0.09, 0]), a = (1 - t / 26) * k;
    ctx.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`; ctx.lineWidth = 7;
    for (let i = 0; i < 3; i++) {
      const r = 80 + i * 34 + t * 3.2;
      for (const s of [0, Math.PI]) { ctx.beginPath(); ctx.arc(c[0], c[1], r, s - 0.55, s + 0.55); ctx.stroke(); }
    }
    ctx.font = `900 ${Math.round(76 * (1 + 0.25 * Math.exp(-t / 3)))}px "Noto Sans SC", "Microsoft YaHei"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = `rgba(60,30,0,${Math.min(1, a * 2).toFixed(3)})`; ctx.fillText('叮！', c[0] + 225, c[1] + 130);
  }
  ctx.restore();
}

let E;
export default {
  w: W, h: H, fps: FPS, dur: N / FPS, kind: 'film',
  shots: [{ id: 's1', from: 0, to: N / FPS, what: '原木人偶与长臂机器人做同一套动作', hero: '两个角色的手臂和轨迹', cam: '固定正面', why: '并排同机位，比例差异造成的轨迹差别才看得准' }],
  events: [
    { t: 0.4, what: '两个基准姿势停 8 帧以上' }, { t: 44 / FPS, what: '同时屈臂亮相' }, { t: HIT / FPS, what: '长臂敲响铜铃，短臂差一大截' },
    { t: 82 / FPS, what: '转身挥臂' }, { t: 112 / FPS, what: '双臂高举，铃再响' },
  ],
  async load() { E = engine(W, H, { glsl: GLSL, max: 150 }); },
  draw(ctx, t) {
    const f = t * FPS, p = pose(f);
    const S = scene();
    const Jm = solve(MAN, p), Jb = solve(BOT, p);
    mannequin(S, Jm); robot(S, Jb, p, f); bells(S, f);
    const top = BELL_Y + 0.27, bottom = -0.3, dist = 7;
    const cy = (top + bottom) / 2, fov = (2 * Math.atan((top - bottom) / 2 / dist)) / D;
    const cam = lens([-0.12, cy + 0.35, dist], [-0.12, cy, 0], fov);
    E.draw(ctx, S, cam, {
      sunDir: [-0.42, 0.8, 0.5], sunCol: [1.45, 1.4, 1.32], skyCol: [0.6, 0.58, 0.56], gndCol: [0.42, 0.27, 0.08], filDir: [0.8, 0.25, 0.5], filCol: [0.2, 0.2, 0.24],
      shK: 4, vignette: 0.2, grain: 0.01,
    }, f);
    overlay(ctx, f, projector(cam, W, H));
  },
};
