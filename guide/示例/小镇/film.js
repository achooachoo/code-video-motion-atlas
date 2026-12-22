// 示例：微缩沙盘。一个场景、三个机位、一个总开关（天色 day：0 清晨，1 黄昏，2 夜）。
// 看它怎么组织：先摆场景，再定机位，最后才是时间。题材、形状、配色都换成你自己的。
import { hash, noise, seg, ease, keys } from '/kit/lib.js';
import { stage, daylight } from '/kit/stage.js';
const W = 1920, H = 1080, DUR = 9, R0 = 42;
const C = { wall: ['#efe3cf', '#d98f5c', '#e7c567', '#7fa6a0', '#c9584a'], roof: ['#8c4136', '#4b5a66', '#a5663f'], grass: '#8aa550', soil: '#7a5438', rock: '#77726c', road: '#58565a', side: '#c4bbac', water: '#3f93a3', leaf: ['#5b8a43', '#76a04a', '#d08f3c'], trunk: '#5d4330', glass: '#39434d', rail: '#9aa0a5', train: '#d6473a', white: '#f4f1ea' };

// ---- 场景单：岛半径 42，路宽 5，楼高 6 到 13，人和车不画人只画车；一格 1 米的玩具比例 ----
const river = (x, z) => Math.abs(x - 14 - Math.sin(z * 0.09) * 6) < 4.2, inside = (x, z) => Math.hypot(x, z) < R0 - 5 + noise(x * 0.09, z * 0.09, 5) * 7;
const road = (x, z) => Math.abs(z - 6) < 2.6 || Math.abs(x + 12) < 2.6, walk = (x, z) => Math.abs(z - 6) < 4.1 || Math.abs(x + 12) < 4.1;
const rail = (u) => { const a = u * 6.28318; return [Math.cos(a) * 30 + Math.cos(a * 3) * 1.5, Math.sin(a) * 26]; }, face = (p, q) => Math.atan2(-(q[1] - p[1]), q[0] - p[0]); // 让长边（x 方向）朝着走的方向

function house(a, x, z, w, d, h, k) {
  a.box(x, 0, z, w + 0.4, 0.5, d + 0.4, C.side); a.box(x, 0.5, z, w, h, d, C.wall[k % 5], { round: 0.12 });
  a.box(x, h + 0.5, z, w + 1.4, w * 0.62, d + 1.2, C.roof[k % 3], { top: [0, 1], round: 0.1 }); // 顶面 x 方向缩成 0，就是人字屋顶
  a.box(x + w * 0.28, h + w * 0.25, z - d * 0.2, 0.9, w * 0.5, 0.9, C.side);
  for (let y = 1.6; y < h - 0.6; y += 2.7) for (const s of [-1, 1]) {
    const on = (i) => (hash(k * 31 + i * 7 + y * 3 + s, 9) > 0.4 ? 1 : 0);
    for (let i = -w / 2 + 1.3; i < w / 2 - 0.8; i += 1.9) a.box(x + i, y, z + (s * d) / 2, 1, 1.4, 0.2, C.glass, { gloss: 0.5, lit: on(i) });
    for (let i = -d / 2 + 1.3; i < d / 2 - 0.8; i += 1.9) a.box(x + (s * w) / 2, y, z + i, 0.2, 1.4, 1, C.glass, { gloss: 0.5, lit: on(i + 40) });
  }
}
function tree(a, x, z, k) {
  const h = 2.4 + (k % 3) * 0.8, c = C.leaf[k % 7 === 0 ? 2 : k % 2]; a.tube(x, 0, z, 0.6, h, 0.6, C.trunk);
  for (let i = 0; i < 6; i++) { const s = 2 + hash(k, i) * 1.4; a.ball(x + (hash(k, i + 20) - 0.5) * 2, h - 0.8 + (i % 3) * 0.9, z + (hash(k, i + 40) - 0.5) * 2, s, s * 0.9, s, c, { vary: 0.14 }); }
}
function build(a) {
  for (let x = -R0; x <= R0; x++) for (let z = -R0; z <= R0; z++) { // 地面一格一块，岛底往下收
    if (!inside(x, z)) continue; const rv = river(x, z), bridge = rv && Math.abs(z - 6) < 4.1, r = Math.hypot(x, z) / R0, low = 4 + (1 - r * r) * 20 * (0.6 + noise(x * 0.12, z * 0.12, 8) * 0.8);
    if (!rv || bridge) { a.box(x, -1, z, 1, 1, 1, road(x, z) ? C.road : walk(x, z) ? C.side : C.grass, { round: 0.05, vary: 0.07 }); if (!bridge) a.box(x, -3.4, z, 1, 2.4, 1, C.soil, { vary: 0.12 }); } else a.box(x, -3.4, z, 1, 0.6, 1, '#cdbb8c', { vary: 0.08 });
    a.box(x, -3.4 - low, z, 1, low, 1, C.rock, { vary: 0.12 });
  }
  for (let s = -34; s <= 34; s += 4) { if (inside(s, 6) && Math.abs(s + 12) > 4) a.box(s, 0, 6, 1.8, 0.05, 0.3, C.white); if (inside(-12, s) && Math.abs(s - 6) > 4) a.box(-12, 0, s, 0.3, 0.05, 1.8, C.white); }
  const taken = []; let k = 0;
  for (const z of [-28, -17, -5, 16, 28]) for (const x of [-31, -21, -3, 4, 26, 34]) { const w = 6 + (k % 2), d = 6 + (k % 3); let ok = true; for (let i = -w / 2 - 1; i <= w / 2 + 1; i++) for (let j = -d / 2 - 1; j <= d / 2 + 1; j++) if (!inside(x + i, z + j) || river(x + i, z + j) || walk(x + i, z + j)) ok = false; if (ok) { house(a, x, z, w, d, 6 + Math.floor(hash(k, 2) * 3) * 2.7, k + 1); taken.push([x, z, 6.5]); } k++; }
  for (let i = 0; i < 420; i++) { const x = (hash(i, 21) - 0.5) * 80, z = (hash(i, 22) - 0.5) * 80; if (!inside(x * 1.06, z * 1.06) || [[-2, 0], [2, 0], [0, 2], [0, -2]].some(([p, q]) => walk(x + p, z + q) || river(x + p, z + q)) || taken.some((q) => Math.hypot(q[0] - x, q[1] - z) < q[2])) continue; tree(a, x, z, i); taken.push([x, z, 3.4]); }
  for (let s = -34; s <= 34; s += 9) for (const [x, z] of [[s, 2.6], [s + 4, 9.4], [-15.4, s], [-8.6, s + 4]]) if (inside(x, z) && !road(x, z) && !river(x, z)) { a.tube(x, 0, z, 0.3, 4.6, 0.3, C.glass); a.ball(x, 4.5, z, 0.9, 0.9, 0.9, '#ffe3b8', { lit: 1.6 }); a.lamp(x, 5, z, '#ffc98a', 1.1); }
  for (let i = 0; i < 180; i++) { const p = rail(i / 180), q = rail((i + 1) / 180); a.box((p[0] + q[0]) / 2, 10.4, (p[1] + q[1]) / 2, Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.1, 0.6, 1.5, C.rail, { turn: face(p, q) }); if (i % 10 === 0) a.box(p[0], river(...p) ? -3 : 0, p[1], 0.9, river(...p) ? 13.4 : 10.4, 0.9, C.side); }
}
// ---- 会动的：位置只由 t 算出 ----
function movers(t, a) {
  for (let i = 0; i < 4; i++) { // 四节车厢
    const u = t * 0.045 - i * 0.047, p = rail(u - 0.02), q = rail(u + 0.02), x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2, turn = face(p, q), dx = Math.cos(turn), dz = -Math.sin(turn);
    a.box(x, 11, z, 7.4, 3, 2.6, C.train, { turn, round: 0.5 }); a.box(x, 12.3, z, 7.45, 0.9, 2.66, C.glass, { turn, gloss: 0.6, lit: 0.9 }); a.box(x, 13.6, z, 7, 0.6, 2.3, C.white, { turn, round: 0.25 });
    if (!i) for (const s of [-0.8, 0.8]) a.ball(x + dx * 3.6 - dz * s, 11.4, z + dz * 3.6 + dx * s, 0.6, 0.6, 0.6, '#fff1d0', { lit: 3 });
  }
  for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, x = ((((hash(i, 5) * 74 + t * (5 + hash(i, 3) * 3) * s) % 74) + 74) % 74) - 37, z = 6 + s * 1.3; if (!inside(x, z)) continue; a.box(x, 0.25, z, 3.2, 0.9, 1.5, C.wall[(i + 1) % 5], { round: 0.25 }); a.box(x - s * 0.2, 1.1, z, 1.7, 0.75, 1.3, C.glass, { round: 0.2, top: [0.75, 0.9], gloss: 0.6 }); for (const w of [-1, 1]) { a.tube(x + w, 0, z, 0.7, 0.35, 1.6, '#2c2c30'); a.ball(x + s * 1.6, 0.5, z + w * 0.5, 0.3, 0.3, 0.3, '#fff1d0', { lit: 3 }); } }
  for (let x = 4; x < 25; x++) for (let z = -R0; z <= R0; z++) if (river(x, z) && inside(x, z)) a.box(x, -2.6 + Math.sin(x * 0.9 + t * 2.2) * 0.1 + Math.sin(z * 0.7 - t * 1.7) * 0.1, z, 1.02, 1.6, 1.02, C.water, { gloss: 0.8, round: 0.02 });
  for (let k = 0; k < 5; k++) { const x = ((hash(k, 41) * 120 + t * 1.6) % 120) - 60, z = (hash(k, 42) - 0.5) * 74; for (let i = 0; i < 6; i++) { const s = 5 + hash(k, i) * 4; a.ball(x + (i - 2.5) * 2.6, 32 + k * 2 - s * 0.2, z + (hash(k, i + 9) - 0.5) * 4, s, s * 0.6, s * 0.8, C.white); } }
}
// ---- 机位：每个都是 t 的函数。blur 是镜头光圈，越大虚化越重，微缩感就靠它 ----
const CAMS = {
  街面: (t) => ({ eye: [-35 + t * 2.2, 2.6, 6.4], at: [0, 6, 5], fov: 46, blur: 0.07 }),
  跟车: (t) => { const p = rail(t * 0.045 - 0.27), q = rail(t * 0.045 - 0.07); return { eye: [p[0] * 1.36, 21, p[1] * 1.36], at: [q[0], 11, q[1]], fov: 42, blur: 0.35 }; },
  全景: (t, k = 1) => ({ eye: [74 * k, 58 * k, 86 * k], at: [0, 0, 2], fov: 33, blur: 1.2 * k }),
};
let S;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '街面', from: 0, to: 2.6, what: '车从镜头边开过，小火车从头顶过', cam: '慢推', why: '先贴地看，像真的街', hero: '街道，占满' }, { id: '跟车', from: 2.6, to: 5.4, what: '跟着火车绕城，太阳落下去', cam: '跟随', why: '带观众认路', hero: '火车，占画面宽四成', carry: '同一列火车' }, { id: '全景', from: 5.4, to: DUR, what: '拉远，才看见是一座浮岛；灯一片片亮', cam: '拉远', why: '揭晓', hero: '整座岛，占画面高七成', carry: '同一座城' }],
  events: [{ t: 1.2, what: '火车从头顶过' }, { t: 3.9, what: '太阳落下去，墙变橙' }, { t: 6.6, what: '窗和路灯一片片亮' }],
  views: { cams: Object.keys(CAMS), states: ['清晨', '黄昏', '夜'], draw: (ctx, c, s) => S.shoot(ctx, 5.2, { cam: () => CAMS[c](c === '街面' ? 1 : 5.2), light: () => daylight(['清晨', '黄昏', '夜'].indexOf(s)), moving: movers }) },
  async load() { S = stage(W, H, { radius: 56, center: [0, 2, 0], fps: 24 }); S.fixed(build); console.log('摆了', S.count(), '个件'); },
  draw(ctx, t) {
    const day = (t) => keys(t, [[0, 0.15], [2.6, 0.55, ease.linear], [5.4, 1.15, ease.linear], [7.6, 2, ease.glide]]), light = (t) => daylight(day(t)), late = (t, a) => movers(t + 3, a);
    const cam = t < 2.6 ? CAMS.街面 : t < 5.4 ? (t) => CAMS.跟车(t + 3) : (t) => CAMS.全景(t, 0.42 + 0.58 * seg(t, 5.4, 8.4, ease.glide));
    S.shoot(ctx, t, { cam, light, moving: late });
  },
};
