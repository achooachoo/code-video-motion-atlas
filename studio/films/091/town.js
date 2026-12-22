// 城墙这边的街，和墙那边的河、桥、屋、塔
import { hash } from '/kit/lib.js';
import { add, mul, norm, rod, put, orient } from './geo.js';

export const WATER = -1.2;
const H = (i, k = 0) => hash(i, k + 31);
const pick = (list, i, k = 3) => list[Math.floor(H(i, k) * list.length) % list.length];

function lantern(a, x, y, z, s, glow = 1.7) {   // 红灯笼：鼓身、金顶金底、穗子
  put(a, 'ball', [x, y, z], 0.62 * s, 0.52 * s, 0.62 * s, '#ff3b1f', { glow });
  for (const d of [-1, 1]) put(a, 'tube', [x, y + d * 0.27 * s, z], 0.3 * s, 0.07 * s, 0.3 * s, '#ffc23a', { glow: 0.7 });
  put(a, 'tube', [x, y - 0.44 * s, z], 0.05 * s, 0.28 * s, 0.05 * s, '#ffb020', { glow: 1.2 });
}

function street(a) {
  for (let x = -24; x < 30; x += 1.05) for (let k = 0; k < 24; k++) {
    const z = -4.2 + k * 0.82, i = Math.round(x * 13) + k * 101;
    a.box(x + (k % 2) * 0.5, -0.3, z, 1.0, 0.3 + H(i) * 0.02, 0.77, pick(['#4a4652', '#57505a', '#403f4e', '#5a5058'], i), { round: 0.08, gloss: 0.22, vary: 0.1 });
  }
  a.box(3, -1.3, 5, 70, 1, 22, '#171520');
}

function wall(a) {
  const Z = -5;
  for (let r = 0; r < 12; r++) for (let x = -26 + (r % 2) * 0.52; x < 34; x += 1.04) {
    const i = r * 97 + Math.round(x * 7);
    a.box(x, r * 0.38, Z, 1.0, 0.35, 1.4 + H(i) * 0.07, pick(['#6a6674', '#77707a', '#5c5b6c', '#716670'], i), { round: 0.07, vary: 0.12 });
  }
  a.box(4, -2.4, Z, 62, 2.4, 1.3, '#3a3844');
  a.box(4, 4.55, Z, 62, 0.22, 1.72, '#8d8590', { round: 0.08 });
  for (let x = -26; x < 34; x += 1.5) { a.box(x, 4.77, Z + 0.55, 0.9, 0.55, 0.45, '#7d7582', { round: 0.08 }); a.box(x, 5.32, Z + 0.55, 1.02, 0.14, 0.6, '#9a919c', { round: 0.05 }); }
  let n = 0;
  for (let x = -20.4; x < 30; x += 3.4) {
    lantern(a, x, 3.45, -3.95, 1.15); rod(a, [x, 3.9, -3.95], [x, 4.55, -4.2], 0.04, '#20161a');
    if (n++ % 1 === 0 && x > -14 && x < 24) a.lamp(x, 3.2, -3.5, '#ff9a4a', 0.75);
  }
  for (let x = -18.7; x < 30; x += 6.8) {   // 红绸幌子
    a.box(x, 1.35, -4.24, 0.85, 2.6, 0.05, '#a3141a', { round: 0.02, glow: 0.05 });
    a.box(x, 3.95, -4.22, 1.05, 0.12, 0.1, '#d7a23c', { glow: 0.2 });
    a.box(x, 1.25, -4.22, 0.95, 0.1, 0.08, '#d7a23c', { glow: 0.2 });
    for (const e of [-1, 1]) a.box(x + e * 0.34, 1.45, -4.2, 0.05, 2.4, 0.03, '#d7a23c', { glow: 0.2, round: 0.01 });
    for (const [w, c, g] of [[0.5, '#e8b545', 0.3], [0.36, '#a3141a', 0.05], [0.18, '#e8b545', 0.35]]) a.box(x, 2.75 - w / 2, -4.19 + (0.5 - w) * 0.08, w, w, 0.02, c, { tilt: [0, 0.785], round: 0.01, glow: g });
    for (const y of [2.22, 1.88]) a.box(x, y, -4.19, 0.16, 0.16, 0.02, '#e8b545', { tilt: [0, 0.785], round: 0.01, glow: 0.25 });
    for (let k = -3; k <= 3; k++) a.box(x + k * 0.11, 0.98, -4.19, 0.035, 0.3, 0.03, '#ffc23a', { glow: 0.25, round: 0.01 });
  }
}

function water(a) {
  a.box(5, WATER - 1, -29.5, 160, 1, 47.6, '#07142e', { gloss: -1, round: 0.001 });
  a.box(5, -2.2, -6.2, 70, 1.25, 0.9, '#4c4854', { round: 0.1 });
}

function bridge(a) {   // 一座石拱桥，倒影合起来是个圆
  const cx = 1.5, z = -33, half = 10, top = 3.6, y = (x) => WATER + 0.25 + top * (1 - ((x - cx) / half) ** 2);
  for (let i = 0; i < 60; i++) {
    const x0 = cx - half + (i * half) / 30, x1 = x0 + half / 30, m = (x0 + x1) / 2, ang = Math.atan2(y(x1) - y(x0), x1 - x0);
    orient(a, 'box', [m, y(m), z], 0.44, 0.95, 2.8, pick(['#9a8a86', '#8a7d80', '#a5918a'], i), [Math.cos(ang), Math.sin(ang), 0], [-Math.sin(ang), Math.cos(ang), 0], { round: 0.05 });
    orient(a, 'box', [m, y(m) - 0.5, z + 1.42], 0.4, 0.14, 0.1, '#ffcf7a', [Math.cos(ang), Math.sin(ang), 0], [-Math.sin(ang), Math.cos(ang), 0], { glow: 1.6 });
    if (i % 4 === 1) {
      a.box(m, y(m) + 0.3, z + 1.2, 0.2, 0.9, 0.2, '#b7a49c');
      lantern(a, m, y(m) + 1.55, z + 1.2, 0.9, 2.6);
    }
    orient(a, 'box', [m, y(m) + 1.0, z + 1.2], 0.45, 0.13, 0.16, '#b7a49c', [Math.cos(ang), Math.sin(ang), 0], [-Math.sin(ang), Math.cos(ang), 0]);
  }
  for (const s of [-1, 1]) a.box(cx + s * (half + 1.5), WATER, z, 3.4, 1.1, 3.2, '#6d6370', { round: 0.15 });
}

// 一间屋：墙、挑檐、瓦顶、脊、窗、檐下灯
function house(a, x, y, z, w, h, d, i) {
  a.box(x, y, z, w, h, d, pick(['#4a3038', '#543a34', '#38314a', '#5c3c32'], i), { round: 0.08 });
  const roof = pick(['#233354', '#2b3a5c', '#1f2c46', '#33304e'], i, 5);
  a.box(x, y + h, z, w + 1.1, 0.22, d + 1.2, roof, { round: 0.06 });
  a.box(x, y + h + 0.22, z, w + 0.7, 1.05 + H(i, 8) * 0.5, d + 0.8, roof, { top: [0.78, 0.04], round: 0.05, gloss: 0.25 });
  a.box(x, y + h + 1.25 + H(i, 8) * 0.5, z, w * 0.82, 0.16, 0.2, '#8a96b8', { round: 0.04 });
  for (const s of [-1, 1]) rod(a, [x + s * (w / 2 + 0.45), y + h + 0.15, z + d / 2 + 0.55], [x + s * (w / 2 + 0.95), y + h + 0.6, z + d / 2 + 0.75], 0.22, roof, { top: 0 });
  const n = Math.max(2, Math.floor(w / 1.3));
  for (let k = 0; k < n; k++) {
    const wx = x - w / 2 + (w * (k + 0.5)) / n, on = H(i * 7 + k, 11);
    if (on > 0.28) {
      a.box(wx, y + h * 0.22, z + d / 2 + 0.02, (w / n) * 0.62, h * 0.52, 0.08, on > 0.72 ? '#ffd27a' : '#ff9d3f', { glow: 1.0 + on, round: 0.01 });
      a.box(wx, y + h * 0.22, z + d / 2 + 0.07, 0.07, h * 0.52, 0.04, '#3a1c18');
      a.box(wx, y + h * 0.47, z + d / 2 + 0.07, (w / n) * 0.62, 0.07, 0.04, '#3a1c18');
    } else a.box(wx, y + h * 0.22, z + d / 2 + 0.02, (w / n) * 0.62, h * 0.52, 0.08, '#14111c', { gloss: 0.5 });
  }
  if (H(i, 13) > 0.4) for (const s of [-1, 1]) lantern(a, x + s * (w / 2), y + h - 0.45, z + d / 2 + 0.6, 1.0, 2.4);
}
function tree(a, x, y, z, i, blossom) {
  a.tube(x, y, z, 0.35, 1.6, 0.35, '#2a1c22');
  for (let k = 0; k < 9; k++) {
    const s = 1.1 + H(i, k) * 1.2;
    put(a, 'ball', [x + (H(i, k + 20) - 0.5) * 2.4, y + 1.6 + H(i, k + 40) * 1.6, z + (H(i, k + 60) - 0.5) * 2], s, s * 0.85, s, blossom ? (k % 2 ? '#ff86ab' : '#e85d93') : (k % 2 ? '#173a4a' : '#1e4a52'), blossom ? { glow: 0.3, vary: 0.2 } : { vary: 0.2 });
  }
}

function pagoda(a, x, y, z) {
  a.box(x, y - 1, z, 12, 1.6, 10, '#5a5260', { round: 0.15 });
  let h = y + 0.6;
  for (let k = 0; k < 6; k++) {
    const w = 7.2 - k * 0.72, bh = 2.45 - k * 0.1;
    a.box(x, h, z, w, bh, w * 0.8, '#7c2420', { round: 0.08, glow: 0.04 });
    for (let j = 0; j < 4; j++) { const wx = x - w / 2 + (w * (j + 0.5)) / 4; a.box(wx, h + 0.35, z + w * 0.4, (w / 4) * 0.56, bh * 0.62, 0.1, '#ffc45e', { glow: 1.7, round: 0.01 }); a.box(wx - (w / 8) * 0.95, h, z + w * 0.4 + 0.05, 0.16, bh, 0.12, '#c23a26', { glow: 0.15 }); }
    h += bh;
    a.box(x, h, z, w + 2.8, 0.2, w * 0.8 + 2.6, '#2a4468', { round: 0.06 });
    a.box(x, h + 0.2, z, w + 2.4, 0.7, w * 0.8 + 2.2, '#24385a', { top: [0.62, 0.55], round: 0.05, gloss: 0.3 });
    for (let j = 0; j <= 16; j++) put(a, 'ball', [x - (w + 2.8) / 2 + ((w + 2.8) * j) / 16, h + 0.02, z + (w * 0.8 + 2.6) / 2 + 0.08], 0.17, 0.17, 0.17, '#ffdc8a', { glow: 4 });
    for (const s of [-1, 1]) { rod(a, [x + s * (w / 2 + 1.25), h + 0.15, z + w * 0.4 + 1.2], [x + s * (w / 2 + 2.05), h + 0.95, z + w * 0.4 + 1.4], 0.3, '#2a4468', { top: 0 }); lantern(a, x + s * (w / 2 + 1.35), h - 0.55, z + w * 0.4 + 1.2, 1.0, 2.6); }
    h += 0.65;
  }
  rod(a, [x, h, z], [x, h + 3.2, z], 0.5, '#ffc23a', { top: 0, glow: 0.8, gloss: 0.8 });
  for (let j = 0; j < 4; j++) put(a, 'ball', [x, h + 0.5 + j * 0.5, z], 0.75 - j * 0.13, 0.3, 0.75 - j * 0.13, '#ffc23a', { glow: 1.0, gloss: 0.8 });
}

function city(a) {
  const rows = [[-55, -0.5], [-63, 1.0], [-72, 2.8], [-82, 4.8], [-93, 6.8], [-106, 8.6]];
  rows.forEach(([z, y], r) => {
    a.box(5, WATER - 1, z - 2.5, 170, y - WATER + 1, 9.6, r % 2 ? '#1d1a2e' : '#242038', { round: 0.2 });
    for (let i = 0, x = -62 + r * 1.7; x < 74; i++) {
      const id = r * 100 + i, w = 3.4 + H(id, 2) * 2.6;
      if (!(Math.abs(x + w / 2 + 9) < 8 && r < 4)) house(a, x + w / 2, y, z - H(id, 4) * 1.6, w, 1.9 + H(id, 6) * 1.5 + (H(id, 9) > 0.86 ? 1.6 : 0), 3.2, id);
      x += w + 1.5 + H(id, 7) * 1.4;
    }
  });
  pagoda(a, -9, 0.6, -64);
  for (let i = 0; i < 70; i++) { const x = -56 + H(i, 41) * 124, r = Math.floor(H(i, 42) * 4), [z, y] = rows[r]; if (Math.abs(x + 9) > 7) tree(a, x, y, z + 3.2, i, H(i, 43) > 0.62); }
  // 岸边石阶和一排岸灯
  a.box(5, WATER - 0.5, -50.6, 150, 0.9, 2.2, '#5d5566', { round: 0.1 });
  for (let x = -60; x < 70; x += 4.3) { a.box(x, WATER + 0.4, -50, 0.22, 1.0, 0.22, '#3a3040'); lantern(a, x, WATER + 1.7, -49.9, 0.95, 2.8); }
  for (let i = 0; i < 26; i++) {   // 远山
    const x = -150 + i * 12 + H(i, 51) * 8, far = i % 2, h = (far ? 26 : 19) + H(i, 52) * 13;
    const k = h * (Math.abs(x + 45) < 24 ? 0.55 : 1), w = 30 + H(i, 53) * 22, z = far ? -168 : -142, col = far ? '#18264e' : '#101a38';
    put(a, 'ball', [x, -3, z], w, k * 1.75, 10, col, { vary: 0.1 });
    put(a, 'ball', [x + (H(i, 54) - 0.5) * w * 0.5, -3, z + 1], w * 0.55, k * (1.3 + H(i, 55) * 0.9), 9, col, { vary: 0.1 });
  }
}

export function town(a) { street(a); wall(a); water(a); bridge(a); city(a); foreground(a); }

// 近景：这边街上的灯杆和看热闹的人
function person(a, x, z, i, h = 1) {
  const near = z > 3, c = pick(near ? ['#4a2e58', '#2c3d6e', '#6a3036', '#2a5054', '#584430'] : ['#3d2a48', '#27345c', '#5a2a30', '#2d4448', '#4a3a2c'], i);
  a.tube(x, 0, z, 0.5 * h, 1.05 * h, 0.36 * h, c, { top: 1.15 });
  put(a, 'ball', [x, 1.14 * h, z], 0.52 * h, 0.34 * h, 0.4 * h, c);
  put(a, 'ball', [x, 1.45 * h, z], 0.31 * h, 0.33 * h, 0.3 * h, near ? '#96583e' : '#b97c5c');
  if (near) put(a, 'ball', [x, 1.19 * h, z + 0.02], 0.5 * h, 0.2 * h, 0.36 * h, '#8a5040', { glow: 0.05 });   // 肩头上一层灯笼的暖光
  put(a, 'ball', [x, 1.53 * h, z - 0.02], 0.34 * h, 0.26 * h, 0.34 * h, '#1c1218');
  if (H(i, 61) > 0.62) { rod(a, [x + 0.22 * h, 1.1 * h, z], [x + 0.42 * h, 1.72 * h, z - 0.1], 0.08, c); lantern(a, x + 0.48 * h, 1.66 * h, z - 0.1, 0.5 * h, 2.2); }
}
function foreground(a) {
  for (let i = 0; i < 90; i++) {
    const x = -22 + i * 0.58 + (H(i, 62) - 0.5) * 0.3, z = 4.1 + H(i, 63) * 1.7;
    if (H(i, 64) > 0.3) person(a, x, z, i, 0.78 + H(i, 65) * 0.2);
  }
  for (let i = 0; i < 58; i++) {
    const x = -18 + i * 0.8 + H(i, 66) * 0.7, z = -3.65 + H(i, 67) * 0.55, h = 0.62 + H(i, 68) * 0.34;
    person(a, x, z, i + 500, h);
    if (H(i, 69) > 0.55) for (const e of [-1, 1]) rod(a, [x + e * 0.22 * h, 1.1 * h, z + 0.05], [x + e * (0.34 + H(i, 70) * 0.2) * h, (1.55 + H(i, 76) * 0.25) * h, z + 0.12], 0.08 * h, pick(['#5a2a50', '#2f4a7a', '#7a3030', '#2d5a58'], i, 7));
  }
  let n = 0;
  for (let x = -17.5; x < 26; x += 5.6) {
    a.tube(x, 0, 4.9, 0.13, 2.2, 0.13, '#3a1614', { gloss: 0.3 }); a.box(x + 0.25, 2.12, 4.9, 0.65, 0.08, 0.1, '#3a1614');
    lantern(a, x + 0.48, 1.73, 4.9, 0.72, 1.5);
    if (x > -13 && x < 21) a.lamp(x + 0.48, 1.9, 4.55, '#ff9a4a', 0.62);
  }
}

// 会动的：河灯、游船、孔明灯、烟花
export function festival(t, a) {
  for (let i = 0; i < 190; i++) {
    const x = -40 + H(i, 71) * 92 + t * (0.12 + H(i, 72) * 0.15), z = -12 - Math.pow(H(i, 73), 0.9) * 36, y = WATER + 0.06, s = 0.7 + H(i, 74) * 0.5, c = H(i, 75) > 0.7 ? '#ff6f91' : H(i, 75) > 0.35 ? '#ffb347' : '#ffd86b';
    put(a, 'tube', [x, y + 0.06, z], 0.62 * s, 0.12, 0.62 * s, c, { glow: 0.55, top: 1.3 });
    put(a, 'ball', [x, y + 0.24 * s, z], 0.24 * s, 0.34 * s, 0.24 * s, '#ffcf6a', { glow: 6.5 });
  }
  [[-6, -20, 1], [20, -26, -1], [-22, -38, 1], [33, -18, -1], [2, -44, 1]].forEach(([x0, z, s], i) => {
    const x = x0 + s * t * 0.5, y = WATER;
    a.box(x, y, z, 4.6, 0.55, 1.5, '#3a2220', { round: 0.25 });
    for (const e of [-1, 1]) rod(a, [x + e * 2.1, y + 0.4, z], [x + e * 3.1, y + 1.05, z], 0.55, '#4a2a22', { top: 0 });
    a.box(x, y + 0.55, z, 2.4, 0.9, 1.2, '#ffb45a', { glow: 0.9 });
    for (let k = -2; k <= 2; k++) a.box(x + k * 0.58, y + 0.55, z + 0.61, 0.09, 0.9, 0.05, '#4a2018');
    a.box(x, y + 1.45, z, 3.2, 0.55, 1.9, '#2b3a5c', { top: [0.7, 0.1], round: 0.06 });
    for (const k of [-1.5, 1.5]) lantern(a, x + k, y + 1.1, z + 0.85, 0.75, 2.6);
  });
  for (let i = 0; i < 80; i++) {   // 孔明灯
    const z = -30 - H(i, 81) * 90, x = -55 + H(i, 82) * 120 + Math.sin(t * 0.5 + i) * 0.5, y = 5 + H(i, 83) * 24 + t * (0.45 + H(i, 84) * 0.5), s = 0.55 + H(i, 85) * 0.5;
    a.box(x, y, z, s, s * 1.25, s, '#ff8a2a', { glow: 2.2, top: 1.35, round: 0.22 });
    put(a, 'ball', [x, y + 0.05, z + s * 0.3], s * 0.4, s * 0.3, s * 0.4, '#ffe08a', { glow: 5 });
  }
}

export const BURSTS = [
  { t: 4.35, c: [19, 19.5, -92], col: ['#ff4d6d', '#ffd166'], n: 260, v: 17 },
  { t: 4.95, c: [-25, 22, -105], col: ['#57e0d0', '#e9fffb'], n: 220, v: 15 },
  { t: 5.5, c: [3, 24.5, -110], col: ['#ffd166', '#fff3c4'], n: 320, v: 21 },
  { t: 6.05, c: [33, 17, -86], col: ['#c28bff', '#ff8fd0'], n: 200, v: 14 },
];
export function fireworks(t, a) {
  BURSTS.forEach((b, j) => {
    const rise = t - (b.t - 0.7);
    if (rise > 0 && rise < 0.7) for (let k = 0; k < 14; k++) { const u = Math.max(0, rise - k * 0.022) / 0.7, y = 3 + (b.c[1] - 3) * (1 - (1 - u) ** 2); put(a, 'ball', [b.c[0], y, b.c[2]], 0.24 * (1 - k / 16), 0.6, 0.24 * (1 - k / 16), '#ffdc9a', { glow: 7 * (1 - k / 14) }); }
    const age = t - b.t; if (age < 0 || age > 2.4) return;
    const fade = Math.max(0, 1 - age / 2.4);
    for (let i = 0; i < b.n; i++) {
      const u = H(i + j * 997, 91) * 2 - 1, f = H(i + j * 997, 92) * 6.2832, r = Math.sqrt(1 - u * u), dir = [r * Math.cos(f), u, r * Math.sin(f)];
      const sp = b.v * (i % 4 ? 0.86 + H(i, 93) * 0.14 : 0.3 + H(i, 93) * 0.3), k = 2.1, e = Math.exp(-k * age);
      const p = add(b.c, mul(dir, (sp * (1 - e)) / k)); p[1] -= 1.3 * age * age;
      const vel = mul(dir, sp * e); vel[1] -= 2.6 * age;
      const L = Math.min(2.6, 0.25 + Math.hypot(...vel) * 0.14), th = 0.3 * (0.35 + 0.65 * fade);
      const V = norm(vel), tail = add(p, mul(V, -L));
      rod(a, tail, p, th, b.col[i % 4 ? 0 : 1], { glow: 9 * fade * fade * (0.75 + 0.25 * Math.sin(age * 30 + i)) + 0.3 }, 'ball');
    }
  });
}
