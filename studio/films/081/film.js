// 081 跳切与压缩过程：河狸想吃树上那只苹果。机位一动不动，七次硬切删掉一整夜的啃咬。
import { gl, lens } from '/kit/gl.js';
import { seg, ease, keys, hash } from '/kit/lib.js';
import { FRAG } from '/film/scene.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6, SAMPLES = 24;
const f = (n) => n / FPS;
const EYE = [0.2, 2.0, 5.5], AT = [0.24, 1.20, 0], FOV = 28.2;
const BS = 1.15, YN = 1.02, TC = [0.78, 0, -0.1];
const TAU = Math.PI * 2;

// ---------- 每一段的天色 ----------
const n3 = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const SKY = {
  dawn: { sun: n3([-0.62, 0.48, 0.62]), sunC: [3.3, 2.3, 1.3], top: [0.10, 0.30, 0.78], hor: [1.30, 0.78, 0.36], amb: [0.24, 0.28, 0.42], fog: [0.88, 0.58, 0.34], grass: '#3d4a12' },
  late: { sun: n3([-0.30, 0.80, 0.52]), sunC: [3.0, 2.8, 2.35], top: [0.05, 0.24, 0.85], hor: [0.42, 0.70, 1.05], amb: [0.30, 0.38, 0.52], fog: [0.38, 0.60, 0.86], grass: '#3f5a10' },
  noon: { sun: n3([0.10, 0.96, 0.25]), sunC: [3.7, 3.5, 3.1], top: [0.02, 0.19, 0.90], hor: [0.30, 0.74, 1.20], amb: [0.34, 0.43, 0.57], fog: [0.34, 0.66, 1.00], grass: '#4a6612' },
  gold: { sun: n3([0.80, 0.30, 0.52]), sunC: [4.8, 2.1, 0.52], top: [0.15, 0.17, 0.45], hor: [1.45, 0.48, 0.08], amb: [0.30, 0.20, 0.25], fog: [0.86, 0.32, 0.10], grass: '#4a3408' },
  night: { sun: n3([-0.42, 0.62, 0.66]), sunC: [0.62, 0.95, 1.70], top: [0.003, 0.008, 0.040], hor: [0.026, 0.066, 0.17], amb: [0.040, 0.072, 0.17], fog: [0.026, 0.060, 0.15], night: 1, grass: '#050b18' },
  pink: { sun: n3([-0.74, 0.30, 0.60]), sunC: [3.3, 1.55, 1.10], top: [0.20, 0.20, 0.62], hor: [1.30, 0.46, 0.50], amb: [0.30, 0.24, 0.37], fog: [0.86, 0.42, 0.52], grass: '#33260f' },
  morn: { sun: n3([-0.48, 0.60, 0.64]), sunC: [3.6, 2.85, 1.8], top: [0.04, 0.24, 0.85], hor: [0.62, 0.84, 1.02], amb: [0.31, 0.37, 0.48], fog: [0.52, 0.72, 0.90], grass: '#44580f' },
};

// ---------- 镜头表（帧号）：相邻两段之间全是硬切，机位不变 ----------
const CUTS = [
  { id: 'A', a: 0, b: 26, sky: 'dawn', depth: 0 },
  { id: 'B', a: 26, b: 38, sky: 'late', depth: 0.34 },
  { id: 'C', a: 38, b: 50, sky: 'noon', depth: 0.54 },
  { id: 'D', a: 50, b: 62, sky: 'gold', depth: 0.73 },
  { id: 'E', a: 62, b: 74, sky: 'night', depth: 0.87 },
  { id: 'F', a: 74, b: 114, sky: 'pink', depth: 0.955 },
  { id: 'G', a: 114, b: 130, sky: 'morn', depth: 1 },
  { id: 'H', a: 130, b: 144, sky: 'morn', depth: 1 },
];
const cutAt = (t) => CUTS.find((c) => t < f(c.b) - 1e-6) || CUTS[CUTS.length - 1];
const TAP = f(83), GO = f(87), BOOM = f(103), CATCH = f(112), END = 1.72;

const fallAng = (t) => {
  if (t < f(84)) return 0;
  if (t < GO) return 0.045 * seg(t, f(84), GO, ease.arrive);
  if (t < BOOM) return 0.045 + (END - 0.045) * Math.pow((t - GO) / (BOOM - GO), 2.5);
  const a = t - BOOM; return END - 0.09 * Math.abs(Math.sin(a * 13)) * Math.exp(-a * 7);
};

// ---------- 河狸的坐标换算 ----------
const PIV = [0, 0.32, 0];
const toWorld = (P, l) => {
  const x = l[0] - PIV[0], y = l[1] - PIV[1], cp = Math.cos(P.pitch), sp = Math.sin(P.pitch);
  const q = [x * cp - y * sp + PIV[0], x * sp + y * cp + PIV[1], l[2]], c = Math.cos(P.yaw), s = Math.sin(P.yaw);
  return [P.pos[0] + BS * (q[0] * c - q[2] * s), P.pos[1] + BS * q[1], P.pos[2] + BS * (q[0] * s + q[2] * c)];
};
const toLocal = (P, w) => {
  const d = w.map((v, i) => (v - P.pos[i]) / BS), c = Math.cos(P.yaw), s = Math.sin(P.yaw);
  const q = [c * d[0] + s * d[2], d[1], -s * d[0] + c * d[2]], cp = Math.cos(P.pitch), sp = Math.sin(P.pitch), x = q[0] - PIV[0], y = q[1] - PIV[1];
  return [cp * x + sp * y + PIV[0], -sp * x + cp * y + PIV[1], q[2]];
};
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const biteX = (depth) => TC[0] - (0.39 - depth * 0.355);

// 啃：一秒六口
const chompW = (tau) => Math.pow(Math.max(0, Math.sin(tau * TAU * 5)), 0.6);

// 树干离开树桩以后整根往下掉，砸到地面和水面上
const dropAt = (a) => 0.55 * Math.pow(Math.min(1, a / END), 3);
const TIP = [TC[0] - 1.10, YN + 1.36, 0.27], HANG = 0.19;
const REST_APPLE = [TIP[0], TIP[1] - HANG, TIP[2]];
// 苹果挂在枝头下面：树倒的时候枝头走，苹果仍往下垂
const hanging = (a) => { const m = fallPoint(TIP, a); m[1] -= HANG; return m; };
const fallPoint = (p, a) => {
  const h = [TC[0] + 0.03, YN, TC[2]], k = n3([-0.6, 0, -0.8]), v = p.map((x, i) => x - h[i]), c = Math.cos(a), s = Math.sin(a);
  const cr = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]], d = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
  return v.map((x, i) => x * c + cr[i] * s + k[i] * d * (1 - c) + h[i] - (i === 1 ? dropAt(a) : 0));
};

// 每一段里河狸怎么摆
function pose(t, C) {
  const tau = t - f(C.a);
  const P = { pos: [0, 0, -0.15], yaw: 0.42, pitch: 0, hPit: 0, hYaw: 0, lid: 0, tail: 0.02, puff: 0, pawL: [0.42, 0.62, -0.17], pawR: [0.42, 0.62, 0.17], apple: null, appleState: 0, appleSpin: 0, tongue: 0 };
  const gnaw = (depth, extra = {}) => {
    const c = chompW(tau + 0.02);
    Object.assign(P, extra);
    P.pos[0] = biteX(depth) - BS * 0.56 * Math.cos(P.yaw) - 0.05 + 0.055 * c;
    P.hPit = (extra.hPit || 0) + 0.05 + 0.13 * c; P.pitch = (extra.pitch || 0) - 0.045 * c;
    const hold = (z) => toLocal(P, [biteX(depth) - 0.06, extra.paw || 0.70, z]);
    P.pawL = hold(-0.34); P.pawR = hold(0.20); P.tail = 0.05 + 0.22 * chompW(tau + 0.1);
  };
  if (C.id === 'A') {
    P.pos = [-0.55, 0, -0.05]; P.yaw = 0.55;
    const reach = keys(t, [[0, 0.75], [0.22, 1, ease.move], [0.55, 1], [0.70, 0, ease.leave]]);
    const hop = Math.max(0, Math.sin(seg(t, 0.20, 0.50) * Math.PI));
    P.pos[1] = 0.17 * hop; P.pitch = 0.05 + 0.10 * reach; P.hPit = -0.55 * reach; P.hYaw = 0.05 + 0.35 * (1 - reach);
    P.pawR = mix([0.40, 0.66, 0.20], [0.20, 1.70 + 0.05 * Math.sin(t * 26), 0.55], reach);
    P.pawL = mix([0.40, 0.66, -0.20], [0.42, 1.38, -0.30], reach);
    P.tail = -0.02 + 0.30 * hop;
    const turn = seg(t, 0.62, 0.80, ease.move);
    if (turn > 0) {
      const back = Math.sin(seg(t, 0.64, 0.86) * Math.PI), lunge = seg(t, 0.84, 0.92, ease.leave), c = t > 0.9 ? chompW(t - 0.9) : lunge;
      const near = biteX(0) - BS * 0.56 * Math.cos(P.yaw) - 0.05;
      P.pos[0] = -0.55 + (near + 0.55) * lunge - 0.14 * back; P.hPit = -0.55 * reach - 0.28 * back + 0.22 * c;
      P.pawL = mix(P.pawL, toLocal(P, [biteX(0) - 0.08, 0.7, -0.34]), lunge); P.pawR = mix(P.pawR, toLocal(P, [biteX(0) - 0.08, 0.7, 0.2]), lunge);
    }
  } else if (C.id === 'B') {
    gnaw(C.depth, { yaw: 0.40 });
  } else if (C.id === 'C') {
    // 累瘫：四脚朝天躺在木屑堆上喘
    P.pos = [-0.42, 0.06, 0.62]; P.yaw = 0.12; P.pitch = 1.50; P.hPit = 0.55; P.hYaw = 1.05; P.lid = 1; P.tail = -1.35; P.tongue = 1;
    P.puff = Math.sin(tau * 17) * 1.0 + 0.5;
    P.pawL = [0.12, 0.72, -0.74]; P.pawR = [0.16, 0.34, 0.76];
  } else if (C.id === 'D') {
    gnaw(C.depth, { yaw: 0.14, pitch: -0.10, hPit: 0.02, paw: 0.82 });
  } else if (C.id === 'E') {
    gnaw(C.depth, { yaw: 0.74, hYaw: 0.12, paw: 0.62 });
  } else if (C.id === 'F') {
    P.yaw = 0.50; P.pos = [biteX(0.955) - 1.05, 0, 0.0];
    const tap = Math.sin(seg(t, f(79), f(87)) * Math.PI);
    const watch = seg(t, f(88), f(96), ease.move), up = seg(t, f(104), CATCH, ease.arrive);
    P.pawR = mix([0.36, 0.62, 0.22], toLocal(P, [biteX(0.955) - 0.05, YN - 0.02, 0.18]), tap);
    P.pawL = [0.34, 0.60, -0.20];
    P.hYaw = 0.55 * (1 - seg(t, f(78), f(82))) + 0.1 * watch * (1 - up);
    P.hPit = 0.14 * tap - 0.12 * watch;
    // 树砸下那一下，河狸跟着弹起来
    const jolt = Math.sin(seg(t, BOOM, BOOM + 0.22) * Math.PI);
    P.pos[1] = 0.20 * jolt; P.tail = 0.02 + 0.55 * jolt;
    P.hPit -= 0.45 * up; P.hYaw *= 1 - up; P.pitch = 0.08 * up;
    P.pawL = mix(P.pawL, [0.50, 1.46, -0.16], up); P.pawR = mix(P.pawR, [0.50, 1.46, 0.16], up);
  } else {
    // 成果：背靠树桩坐着，抱着苹果
    P.yaw = 1.33; P.pos = [-0.10, 0.12, 0.55]; P.pitch = 0.10;
    const bite = (x) => Math.sin(seg(t, x, x + 0.2) * Math.PI);
    if (C.id === 'G') {
      const b = bite(f(116)) + bite(f(123));
      P.hPit = 0.02 + 0.30 * b; P.pawL = [0.54, 0.80 + 0.05 * b, -0.14]; P.pawR = [0.54, 0.80 + 0.05 * b, 0.14];
      P.appleState = t < f(118) ? 0 : 1; P.lid = t > f(123) ? 1 : 0; P.tail = 0.02 + 0.3 * bite(f(126));
    } else {
      const pat = Math.sin(seg(t, f(132), f(141)) * TAU * 2);
      P.pitch = 0.22; P.lid = 1; P.appleState = 2; P.puff = 2.4 + 0.7 * Math.sin(seg(t, f(131), f(143)) * TAU);
      P.hPit = -0.10 - 0.08 * bite(f(136)); P.hYaw = 0.08 + 0.22 * Math.sin(seg(t, f(132), f(143)) * TAU); 
      P.pawL = [0.54, 0.76, -0.30]; P.pawR = [0.45 - 0.02 * pat, 0.54 + 0.055 * Math.abs(pat), 0.08];
      P.tail = 0.02 + 0.35 * bite(f(137));
    }
  }
  // 苹果在哪
  const ang = fallAng(t);
  if (C.id === 'G') { const m = toWorld(P, [0.66, 0.84, 0]); P.apple = [...m, 0.145]; P.appleSpin = 0.15; }
  else if (C.id === 'H') { const m = toWorld(P, [0.64, 0.86, -0.30]); P.apple = [...m, 0.165]; P.appleSpin = 0.35; }
  else if (t < BOOM) { const m = hanging(ang); P.apple = [...m, 0.14]; P.appleSpin = 0.06 * Math.sin(t * 4); }
  else {
    // 树一落地，苹果脱枝弹起，划一道弧落进怀里
    const from = hanging(END), to = toWorld(P, [0.56, 1.56, 0]), u = seg(t, BOOM, CATCH);
    P.apple = [...mix(from, to, u), 0.14]; P.apple[1] += Math.sin(u * Math.PI) * 0.55; P.appleSpin = u * 7;
  }
  return P;
}

// ---------- 木屑 ----------
const PILE = [0.12, 0, 0.42];
function chipList(t, C, P) {
  const out = [], g = Math.sqrt(C.depth), n = Math.round(C.depth * 84);
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt(hash(i, 1)) * 1.12, a = hash(i, 2) * TAU;
    const x = PILE[0] + Math.cos(a) * r * 1.15 * g, z = PILE[2] + Math.sin(a) * r * 0.75 * g;
    const y = 0.25 * g * Math.sqrt(Math.max(0, 1 - (r / 1.08) ** 2)) + 0.02 + 0.03 * hash(i, 3);
    out.push([x, y, z, hash(i, 4) * TAU, (hash(i, 5) - 0.5) * 1.1, 0.65 + 0.55 * hash(i, 6)]);
  }
  // 正在啃的时候飞出来的
  const gnawing = ['B', 'D', 'E'].includes(C.id), from = C.id === 'A' ? 0.92 : f(C.a) - 0.12;
  if (gnawing || C.id === 'A') {
    for (let k = 0; k < 28; k++) {
      const born = from + k * 0.028, age = t - born; if (age < 0) continue;
      const s = k + C.a * 7, vx = -(0.25 + 1.5 * hash(s, 11)), vy = 0.5 + 1.9 * hash(s, 12), vz = -0.2 + 1.5 * hash(s, 13);
      const x0 = biteX(C.depth) - 0.02, y = YN - 0.02 + vy * age - 4.9 * age * age;
      if (y < 0.04) continue;
      out.push([x0 + vx * age, y, TC[2] + 0.28 + vz * age, age * (9 + 9 * hash(s, 14)), age * (8 + 10 * hash(s, 15)), 0.34 + 0.34 * hash(s, 16)]);
    }
  }
  const A = new Float32Array(480), B = new Float32Array(480);
  out.slice(0, 120).forEach((c, i) => { A.set(c.slice(0, 4), i * 4); B.set([c[4], c[5], 0, 0], i * 4); });
  return { A, B, n: Math.min(120, out.length), g: C.depth > 0 ? 0.92 * g : 0 };
}

// ---------- 相机与投影 ----------
function camera(t) {
  const a = t - BOOM, k = a > 0 && t < f(114) ? Math.exp(-a * 9) * 0.06 : 0;
  const dy = k * Math.sin(a * 62), dx = k * 0.6 * Math.sin(a * 47 + 1);
  return lens([EYE[0] + dx, EYE[1] + dy, EYE[2]], [AT[0] + dx, AT[1] + dy, AT[2]], FOV);
}
const project = (L, p) => {
  const d = p.map((v, i) => v - L.cP[i]), dot = (a) => d[0] * a[0] + d[1] * a[1] + d[2] * a[2], z = dot(L.cZ);
  return [W / 2 + (dot(L.cX) / z) * L.foc * H / 2, H / 2 - (dot(L.cY) / z) * L.foc * H / 2, (L.foc * H / 2) / z];
};

let G, P0, ACC;
const blades = {};
function makeGrass(color, lit) {
  const c = document.createElement('canvas'); c.width = W; c.height = 420;
  const g = c.getContext('2d'); g.filter = 'blur(9px)'; g.lineCap = 'round';
  const tuft = (cx, n, hgt, spread, seed) => {
    for (let i = 0; i < n; i++) {
      const x = cx + (hash(i, seed) - 0.5) * spread, hh = hgt * (0.4 + 0.6 * hash(i, seed + 1)), lean = (hash(i, seed + 2) - 0.5) * 190, w = 9 + 13 * hash(i, seed + 3);
      g.beginPath(); g.moveTo(x - w, 440); g.quadraticCurveTo(x + lean * 0.3 - w * 0.4, 440 - hh * 0.65, x + lean, 440 - hh); g.quadraticCurveTo(x + lean * 0.3 + w * 0.5, 440 - hh * 0.55, x + w, 440);
      g.fillStyle = i % 3 ? color : lit; g.fill();
    }
  };
  tuft(30, 34, 390, 300, 5); tuft(300, 12, 150, 260, 9); tuft(1900, 30, 330, 300, 13); tuft(1600, 10, 130, 240, 17);
  return c;
}
const LIT = { dawn: '#8a8a26', late: '#7f9a24', noon: '#93ae28', gold: '#a8741a', night: '#10203a', pink: '#8a5a34', morn: '#8c9c26' };

function scene3d(t) {
  const C = cutAt(t), lo = f(C.a), hi = f(C.b) - 1e-4, g = G.g;
  g.bindFramebuffer(g.FRAMEBUFFER, ACC.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
  const S = SKY[C.sky];
  for (let i = 0; i < SAMPLES; i++) {
    // 快门开半帧，但绝不跨过切点，硬切才是硬的
    const ts = Math.min(hi, Math.max(lo, t + ((i + 0.5) / SAMPLES - 0.5) * (C.id === 'F' ? 0.5 : 0.28) / FPS));
    const P = pose(ts, C), L = camera(ts), chips = chipList(ts, C, P);
    const head = toWorld(P, [0.45, 1.15, 0]), d = head.map((v, k) => v - L.cP[k]), focD = d[0] * L.cZ[0] + d[1] * L.cZ[1] + d[2] * L.cZ[2];
    const r = 0.028 * Math.sqrt((i + 0.5) / SAMPLES), a = i * 2.39996;
    const ang = C.id === 'G' || C.id === 'H' ? END : C.id === 'F' ? fallAng(ts) : 0;
    g.useProgram(P0.p);
    g.uniform4fv(P0.u['chipA[0]'].at, chips.A); g.uniform4fv(P0.u['chipB[0]'].at, chips.B);
    G.pass(P0, ACC, {
      jit: [((i * 0.7548776662) % 1) - 0.5, ((i * 0.5698402909) % 1) - 0.5], lensJ: [r * Math.cos(a), r * Math.sin(a)], ...L, focD, weight: 1 / SAMPLES, tw: ts,
      sunD: S.sun, sunC: S.sunC, skyTop: S.top, skyHor: S.hor, amb: S.amb, fogC: S.fog, night: S.night || 0, lampAmt: 0,
      depth: C.depth, fall: ang, drop: dropAt(ang), shakeLeaf: C.id === 'F' && ts > BOOM ? Math.exp(-(ts - BOOM) * 5) : 0,
      bPos: P.pos, bYaw: [Math.cos(P.yaw), Math.sin(P.yaw)], bPit: [Math.cos(P.pitch), Math.sin(P.pitch)], hPit: P.hPit, hYaw: P.hYaw, lid: P.lid, tailA: P.tail, puff: P.puff,
      pawL: P.pawL, pawR: P.pawR, nChip: chips.n, ZI: 0, tongue: P.tongue, pileC: PILE, pileG: chips.g, apple: P.apple, appleState: P.appleState, appleSpin: P.appleSpin,
    });
  }
  g.disable(g.BLEND);
  G.finish(ACC, { t, exposure: C.sky === 'night' ? 1.45 : 1.0, bloom: 0.16, cut: 1.35, vignette: 0.55, grain: 0.012 });
}

function glowDot(ctx, x, y, r, color, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${color},${a})`); g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// 画在三维画面上面的：萤火虫、浮尘、落叶、水花、尘土、近处虚掉的草
function overlay(ctx, t, C) {
  const L = camera(t), tau = t - f(C.a);
  if (C.id === 'E') {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 22; i++) {
      const p = [-2.2 + 4.6 * hash(i, 31) + 0.15 * Math.sin(t * 3 + i), 0.3 + 1.7 * hash(i, 32) + 0.12 * Math.sin(t * 4 + i * 2), -1.4 + 2.4 * hash(i, 33)];
      const [x, y, s] = project(L, p), a = 0.45 + 0.55 * Math.sin(t * 9 + i * 1.7) ** 2;
      glowDot(ctx, x, y, s * 0.07, '190,255,90', 0.45 * a); glowDot(ctx, x, y, s * 0.016, '250,255,200', a);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  if (C.id === 'A' || C.id === 'F' || C.id === 'G' || C.id === 'H') {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 40; i++) {
      const p = [-2.4 + 4.8 * hash(i, 41) + 0.05 * t * (1 + hash(i, 44)), 0.2 + 2.2 * hash(i, 42) - 0.03 * t, -0.8 + 2.2 * hash(i, 43)];
      const [x, y, s] = project(L, p);
      glowDot(ctx, x, y, s * 0.012 * (0.5 + hash(i, 45)), '255,225,160', 0.35);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  // 树砸进河里
  const a = t - BOOM;
  if (C.id === 'F' && a >= 0) {
    // 水面上推开的一摊白沫
    for (let i = 0; i < 3; i++) {
      const base = fallPoint([TC[0] + 0.03, YN + 2.3 + 0.5 * i, TC[2]], END);
      const [x, y, s] = project(L, [base[0], -0.12, base[2]]);
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.2);
      glowDot(ctx, 0, 0, s * (0.25 + 1.0 * a), '240,232,248', 0.5 * (1 - seg(a, 0.1, 0.65)) * seg(a, 0, 0.05)); ctx.restore();
    }
    const rise = Math.sin(seg(a, 0, 0.62) * Math.PI);
    for (let i = 0; i < 46; i++) {
      const base = fallPoint([TC[0] + 0.03, YN + 2.3 + 1.1 * hash(i, 91), TC[2]], END), h = hash(i, 92);
      const [x, y, s] = project(L, [base[0] + (hash(i, 93) - 0.5) * (0.3 + a), -0.1 + 1.25 * h * rise, base[2] + 0.2]);
      glowDot(ctx, x, y, s * (0.07 + 0.13 * (1 - h)), '238,238,250', 0.5 * rise * (1 - 0.5 * h));
    }
    ctx.lineCap = 'round';
    for (let i = 0; i < 300; i++) {
      const u = hash(i, 51), base = fallPoint([TC[0] + 0.03, YN + (i % 4 ? 2.0 + 1.3 * u : 1.0 + 1.6 * u), TC[2]], END);
      const water = base[2] < -1.4, age = a - 0.06 * hash(i, 57); if (age < 0) continue;
      const out = hash(i, 58) < 0.5 ? -1 : 1;
      const v = [(hash(i, 52) - 0.5) * 1.6 + out * 0.3, (water ? 1.8 + 4.6 * hash(i, 53) ** 1.4 : 0.5 + 1.2 * hash(i, 53)), (hash(i, 54) - 0.3) * 1.3];
      const at = (q) => [base[0] + v[0] * q, Math.max(-0.12, v[1] * q - 4.9 * q * q), base[2] + 0.15 + v[2] * q];
      if (age > 0.04 && at(age)[1] <= -0.11) continue;
      const [x, y, s] = project(L, at(age)), [x0, y0] = project(L, at(Math.max(0, age - 0.026)));
      const big = hash(i, 55);
      ctx.strokeStyle = water ? `rgba(226,236,255,${(0.35 + 0.5 * big) * (1 - seg(age, 0.3, 0.6))})` : `rgba(150,104,72,${0.7 * (1 - seg(age, 0.1, 0.5))})`;
      ctx.lineWidth = s * (0.008 + 0.030 * big * big);
      if (water) { ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.ellipse(x, y, s * (0.010 + 0.026 * big * big) + Math.hypot(x - x0, y - y0) * 0.3, s * (0.010 + 0.022 * big * big), Math.atan2(y - y0, x - x0), 0, TAU); ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke(); }
    }
    for (let i = 0; i < 18; i++) {
      const base = fallPoint([TC[0] + 0.03, YN + 1.6 + 2.6 * hash(i, 81), TC[2]], END); if (base[2] > -1.4) continue;
      const [x, y, s] = project(L, [base[0] + (hash(i, 82) - 0.5) * 0.5, -0.05 + 0.5 * hash(i, 83) * Math.sin(seg(a, 0, 0.55) * Math.PI), base[2] + 0.2]);
      glowDot(ctx, x, y, s * (0.14 + 0.25 * a), '232,226,244', 0.42 * (1 - seg(a, 0.15, 0.55)) * seg(a, 0, 0.04));
    }
    for (let i = 0; i < 26; i++) {
      const base = fallPoint([TC[0] + 0.03, YN + 0.5 + 3.6 * hash(i, 61), TC[2]], END);
      const p = [base[0] + (hash(i, 62) - 0.5) * 0.8 * (1 + a * 2), 0.05 + 0.25 * hash(i, 63) + a * 0.5 * hash(i, 64), base[2] + 0.2];
      const [x, y, s] = project(L, p);
      glowDot(ctx, x, y, s * (0.16 + a * 0.5), '222,178,160', 0.30 * (1 - seg(a, 0.05, 0.75)) * seg(a, 0, 0.05));
    }
    // 震飞的叶子，慢慢飘下来
    for (let i = 0; i < 46; i++) {
      const base = fallPoint([TC[0] - 0.3 + 0.6 * hash(i, 71), YN + 1.2 + 3.0 * hash(i, 72), TC[2]], END);
      const vx = (hash(i, 73) - 0.62) * 2.4, vy = 0.9 + 2.2 * hash(i, 74);
      const p = [base[0] + vx * a + 0.12 * Math.sin(a * 9 + i), base[1] + vy * a - 1.9 * a * a, base[2] + (hash(i, 75) - 0.3) * a * 1.6];
      const [x, y, s] = project(L, p);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a * 7 * (hash(i, 76) - 0.5) * 2 + i); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(a * 8 + i)));
      ctx.fillStyle = i % 2 ? '#6f8c1c' : '#a3a832'; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.05, s * 0.024, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
  }
  // 第一段：苹果闪一下，告诉人河狸盯的是它
  if (C.id === 'A') {
    const k = Math.sin(seg(t, 0.12, 0.62) * Math.PI);
    if (k > 0) {
      const [x, y, s] = project(L, [REST_APPLE[0] - 0.05, REST_APPLE[1] + 0.06, REST_APPLE[2] + 0.14]);
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.5); ctx.fillStyle = `rgba(255,248,225,${k})`;
      for (let j = 0; j < 4; j++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, -s * 0.11 * k); ctx.lineTo(s * 0.012, 0); ctx.lineTo(-s * 0.012, 0); ctx.fill(); }
      ctx.restore();
    }
  }
  const sway = Math.sin(t * 2.2) * 0.012;
  ctx.save(); ctx.translate(0, H + 40); ctx.transform(1, 0, sway, 1, 0, 0); ctx.drawImage(blades[C.sky], 0, -360); ctx.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一镜固定机位，硬切跳时间',
  shots: [
    { id: 'A', from: 0, to: f(26), what: '河狸够不着苹果，回身一口咬上树干', view: '全场', hero: '河狸，占画面高 60%', cam: '停', why: '立起机位和目标' },
    { id: 'B', from: f(26), to: f(38), what: '缺口啃出三分之一', view: '全场', hero: '河狸和树', cam: '停', why: '跳过开头', carry: '同一棵树' },
    { id: 'C', from: f(38), to: f(50), what: '累瘫在木屑上', view: '全场', hero: '河狸', cam: '停', why: '跳过休息', carry: '同一棵树' },
    { id: 'D', from: f(50), to: f(62), what: '黄昏接着啃', view: '全场', hero: '河狸和树', cam: '停', why: '跳过下午', carry: '同一棵树' },
    { id: 'E', from: f(62), to: f(74), what: '月下接着啃', view: '全场', hero: '河狸和树', cam: '停', why: '跳过夜里', carry: '同一棵树' },
    { id: 'F', from: f(74), to: f(114), what: '轻轻一推，树倒进河里，苹果弹回怀里', view: '全场', hero: '树和河狸', cam: '停', why: '只有这一下完整地演', carry: '同一棵树' },
    { id: 'G', from: f(114), to: f(130), what: '抱着苹果啃', view: '全场', hero: '河狸', cam: '停', why: '跳过走回去坐下', carry: '苹果' },
    { id: 'H', from: f(130), to: 6, what: '只剩果核，拍肚皮', view: '全场', hero: '河狸', cam: '停', why: '跳过吃掉它', carry: '果核' },
  ],
  events: [{ t: 0.3, what: '跳起来够' }, { t: 0.92, what: '第一口' }, { t: f(26), what: '切' }, { t: f(38), what: '切' }, { t: f(50), what: '切' }, { t: f(62), what: '切' }, { t: f(74), what: '切' }, { t: BOOM, what: '树落地' }, { t: f(114), what: '切' }, { t: f(130), what: '切' }],
  audio: null,
  async load() {
    G = gl(W, H); P0 = G.program(FRAG); ACC = G.target();
    for (const k of Object.keys(SKY)) blades[k] = makeGrass(SKY[k].grass, LIT[k]);
  },
  draw(ctx, t) {
    const C = cutAt(t);
    scene3d(t);
    ctx.drawImage(G.canvas, 0, 0);
    overlay(ctx, t, C);
  },
};
