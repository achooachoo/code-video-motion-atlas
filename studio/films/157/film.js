// 157 砸地冲击环与命中反馈：清晨厨房，面团摔上案板，面粉环一圈圈推出去，推到谁谁才晃
import { seg, ease, keys, clamp, lerp, hash, noise, layer } from '/kit/lib.js';
import { R3, geo, m4, lin, norm } from './ren.js';
import { DUR, SLAMS, SPEED, CENTER, MILL, BOTTLE, EGGS, SPOONS, far, hitAt } from './cues.js';

const W = 1920, H = 1080, TAU = Math.PI * 2, CX = CENTER[0], CZ = CENTER[1];
const CAM = { eye: [0.1, 3.3, 6.35], at: [-0.05, 0.95, -0.2], fov: 35.5 };

// ── 面团：被手提起、摔下、摊开回弹 ──
const lastSlam = (t) => (t >= SLAMS[1] ? 1 : t >= SLAMS[0] ? 0 : -1);
function doughAt(t) {
  const y = keys(t, [[0, 1.3], [0.55, 1.92, ease.glide], [0.66, 1.96], [SLAMS[0], 0, ease.leave], [2.0, 0], [2.3, 0.02], [2.9, 1.98, ease.move], [2.97, 2.01], [SLAMS[1], 0, ease.leave], [DUR, 0]]);
  let flat = 0, jig = 0, stretch = 0;
  const i = lastSlam(t);
  if (i >= 0) { const a = t - SLAMS[i]; flat = 1 - Math.exp(-a * 30); jig = Math.exp(-a * 6) * Math.sin(a * 24) * 0.16; if (i === 0) flat *= 1 - seg(t, 2.15, 2.6, ease.move); }
  for (const s of SLAMS) if (t > s - 0.16 && t < s) stretch = seg(t, s - 0.16, s - 0.03) * 0.28;
  const sag = 0.1 * (1 - flat) * (y > 0.3 ? 1 : 0);
  return { y, sx: lerp(0.6, 1.02, flat) * (1 - stretch * 0.5 + jig * 0.6), sy: lerp(0.52, 0.27, flat) * (1 + stretch - jig) + sag * 0.2, flat };
}
function doughGeom(d) {
  return geo.grid(72, 40, (u, v) => {
    const a = u * TAU, e = v * Math.PI, n = 1 + 0.09 * noise(Math.cos(a) * 2 * Math.sin(e) + 7, 3) + 0.06 * noise(Math.sin(a) * 3 * Math.sin(e) + e * 2, 5) + 0.02 * noise(a * 5 + e * 7, 9);
    let x = Math.cos(a) * Math.sin(e) * d.sx * n, z = -Math.sin(a) * Math.sin(e) * d.sx * n, y = -Math.cos(e) * d.sy * n;
    const edge = 1 + d.flat * 0.12 * noise(a * 3.1, 11); x *= edge; z *= edge;
    if (d.flat > 0.02 && y < 0) y *= 1 - 0.8 * d.flat;
    return [CX + x, d.y + d.sy * (1 - 0.8 * d.flat) + y, CZ + z];
  }, true);
}

// ── 揉面的两只手 ──
function handsDraws(t, d) {
  const lift = keys(t, [[0, 0], [SLAMS[0] - 0.19, 0], [SLAMS[0] + 0.16, 1, ease.arrive], [2.0, 1], [2.32, 0, ease.move], [SLAMS[1] - 0.19, 0], [SLAMS[1] + 0.16, 1, ease.arrive], [4.2, 1.4, ease.glide], [DUR, 1.5]]);
  const i = lastSlam(t), rel = [SLAMS[0] - 0.14, SLAMS[1] - 0.14];
  let hy = d.y + d.sy * 0.9, spread = d.sx;
  for (const [k, r] of rel.entries()) if (t >= r && !(k === 0 && t > 2.0)) { const yr = doughAt(r).y + 0.45; hy = lerp(yr, 2.75, seg(t, r, r + 0.6, ease.arrive)); spread = 0.62 + 0.55 * seg(t, r, r + 0.35); }
  if (t > 2.0 && t < rel[1]) { const u = seg(t, 2.0, 2.32, ease.move); hy = lerp(2.75, d.y + d.sy * 0.9, u); spread = lerp(1.17, d.sx, u); }
  const skin = lin('#e9a984'), shirt = lin('#2f6f8f'), D = [], seg3 = [], balls = [];
  for (const s of [-1, 1]) {
    const c = [CX + s * (spread + 0.14), hy + 0.06, CZ + 0.12], P = (x, y, z) => [c[0] + s * x, c[1] + y, c[2] + z];
    D.push({ mesh: M.ball, m: m4.mul(m4.t(...P(0.12, 0.02, 0)), m4.s(0.17, 0.2, 0.25)), c: skin, rough: 0.6, mat: 6 });
    for (let f = 0; f < 4; f++) { const z = 0.19 - f * 0.135, pts = [P(0.1, 0.16, z), P(-0.1, 0.1, z), P(-0.2, -0.1, z), P(-0.16, -0.26 + 0.02 * f, z)]; for (let j = 0; j < 3; j++) { seg3.push({ m: m4.seg(pts[j], pts[j + 1], 0.066 - j * 0.007) }); balls.push({ m: m4.mul(m4.t(...pts[j + 1]), m4.s(0.062 - j * 0.007)) }); } }
    const th = [P(0.14, -0.05, 0.22), P(-0.02, -0.14, 0.33), P(-0.16, -0.2, 0.36)]; seg3.push({ m: m4.seg(th[0], th[1], 0.085) }, { m: m4.seg(th[1], th[2], 0.07) }); balls.push({ m: m4.mul(m4.t(...th[2]), m4.s(0.068)) });
    const wrist = P(0.24, 0.08, -0.02), elbow = P(1.0, 0.75 + lift * 0.2, -0.25), sh = P(4.1, 3.75 + lift * 0.3, -0.85);
    seg3.push({ m: m4.seg(wrist, elbow, 0.15) });
    D.push({ mesh: M.limb, m: m4.seg(elbow.map((v, k) => lerp(v, wrist[k], 0.18)), sh, 0.23), c: shirt, rough: 0.95, mat: 6 });
  }
  D.push({ mesh: M.limb, list: seg3, c: skin, rough: 0.6, mat: 6 }, { mesh: M.ball, list: balls, c: skin, rough: 0.6, mat: 6 });
  return D;
}

// ── 被环推到：朝远离落点的方向歪一下，绕外侧底边转，再落回来 ──
function tip(p, t, baseR, amp, freq = 13) {
  let a = 0, hop = 0;
  SLAMS.forEach((s, i) => { const u = t - hitAt(p, i); if (u > 0) { a += amp * Math.exp(-u * 3.4) * Math.abs(Math.sin(u * freq)); hop += 0.05 * Math.exp(-u * 7) * Math.abs(Math.sin(u * freq)); } });
  const dx = (p[0] - CX) / far(p), dz = (p[1] - CZ) / far(p), pv = [p[0] + dx * baseR, 0, p[1] + dz * baseR], axis = [dz, 0, -dx];
  const [x, y, z] = axis, c = Math.cos(a), sn = Math.sin(a), k = 1 - c, rot = [c + x * x * k, y * x * k + z * sn, z * x * k - y * sn, 0, x * y * k - z * sn, c + y * y * k, z * y * k + x * sn, 0, x * z * k + y * sn, y * z * k - x * sn, c + z * z * k, 0, 0, 0, 0, 1];
  return m4.mul(m4.t(pv[0], hop, pv[2]), rot, m4.t(-pv[0], 0, -pv[2]), m4.t(p[0], 0, p[1]));
}

let R, M, STATIC;
function things(t) {
  const D = [], at = (mesh, m, c, rough, mat = 0, metal = 0) => D.push({ mesh, m, c: lin(c), rough, mat, metal });
  const mill = tip(MILL, t, 0.27, 0.42);
  at(M.mill, mill, '#b4462a', 0.25, 2); at(M.ball, m4.mul(mill, m4.t(0, 1.42, 0), m4.s(0.1)), '#d8dde2', 0.2, 0, 1); at(M.band, m4.mul(mill, m4.t(0, 0.93, 0), m4.s(0.17, 0.07, 0.17)), '#d8dde2', 0.2, 0, 1);
  const bot = tip(BOTTLE, t, 0.33, 0.36, 12);
  at(M.bottle, bot, '#f6f3ea', 0.08); at(M.cyl, m4.mul(bot, m4.t(0, 1.55, 0), m4.s(0.17, 0.14, 0.17)), '#1f5fc4', 0.3); at(M.cyl, m4.mul(bot, m4.t(0, 0.45, 0), m4.s(0.337, 0.45, 0.337)), '#e8474f', 0.5);
  // 蓝搪瓷碗里的鸡蛋
  at(M.bowl, m4.t(EGGS[0], 0, EGGS[1]), '#1d63b8', 0.12);
  [[-0.2, 0.34, 0.05, 0.3], [0.18, 0.36, -0.06, -0.4], [0.02, 0.5, 0.14, 0.2]].forEach(([x, y, z, rz], k) => {
    let hop = 0, roll = 0; SLAMS.forEach((s, i) => { const u = t - hitAt(EGGS, i) - k * 0.05; if (u > 0) { hop += Math.abs(Math.sin(u * 11)) * Math.exp(-u * 4.5) * (0.16 + 0.05 * k); roll += Math.sin(u * 9) * Math.exp(-u * 2.6) * 0.6; } });
    at(M.ball, m4.mul(m4.t(EGGS[0] + x, y + hop, EGGS[1] + z), m4.rz(rz + roll * (k % 2 ? 1 : -1)), m4.s(0.155, 0.2, 0.155)), k === 1 ? '#f6e3c6' : '#c98752', 0.45);
  });
  // 一串量勺
  for (let k = 0; k < 4; k++) {
    let hop = 0, turn = 0; SLAMS.forEach((s, i) => { const u = t - hitAt(SPOONS, i) - k * 0.02; if (u > 0) { hop += Math.abs(Math.sin(u * 16 + k)) * Math.exp(-u * 6) * 0.13; turn += Math.sin(u * 12 + k) * Math.exp(-u * 4) * 0.28; } });
    const base = m4.mul(m4.t(SPOONS[0] - 0.25, 0.04 + hop, SPOONS[1]), m4.ry(-0.5 + k * 0.34 + turn)), r = 0.14 - k * 0.018;
    at(M.ball, m4.mul(base, m4.t(0.62, 0.01 + k * 0.008, 0), m4.s(r, 0.055, r)), '#cfd6dc', 0.16, 0, 1); at(M.cyl, m4.mul(base, m4.seg([0.02, 0.02 + k * 0.008, 0], [0.55, 0.02 + k * 0.008, 0], 0.025)), '#cfd6dc', 0.16, 0, 1);
  }
  at(M.ring, m4.t(SPOONS[0] - 0.25, 0.04, SPOONS[1]), '#c9a24a', 0.25, 0, 1);
  return D;
}

// ── 面粉：案板上的环、飞起的颗粒 ──
function grains(t) {
  const list = [];
  SLAMS.forEach((s, i) => {
    const a0 = t - s; if (a0 < 0) return;
    for (let k = 0; k < 1700; k++) {
      const an = hash(i, k) * TAU, lag = hash(i, k, 2) ** 3, speed = SPEED * (1 - lag * 0.55), go = Math.min(a0, 1.25 + hash(i, k, 3) * 0.4), r = 0.45 + speed * go * (go < 0.9 ? 1 : 1 - (go - 0.9) * 0.3), up = 0.4 + 1.9 * hash(i, k, 4) ** 2;
      const y = Math.max(0.012, up * a0 - 2.6 * a0 * a0 * (0.7 + 0.6 * hash(i, k, 5))), size = (0.008 + 0.02 * hash(i, k, 6) ** 2) * (1 - 0.6 * seg(a0, 0.9, 2.0));
      if (a0 > 2.2 && k % 3) continue;
      list.push({ m: [size, 0, 0, 0, 0, size, 0, 0, 0, 0, size, 0, CX + Math.cos(an) * r, y, CZ + Math.sin(an) * r, 1] });
    }
  });
  return list;
}
const puffSprite = () => layer('flour', 128, 128, (c) => { for (let i = 0; i < 26; i++) { const x = 64 + (hash(i, 1) - 0.5) * 56, y = 64 + (hash(i, 2) - 0.5) * 56, r = 12 + 22 * hash(i, 3), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,252,244,0.34)'); g.addColorStop(1, 'rgba(255,252,244,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } });
function puffs(ctx, t) {
  SLAMS.forEach((s, i) => {
    const a0 = t - s; if (a0 < 0 || a0 > 1.9) return;
    const list = [];
    for (let k = 0; k < 90; k++) {
      const an = (k / 90) * TAU + hash(i, k, 8) * 0.12, r = 0.5 + SPEED * Math.min(a0, 1.2) * (0.9 + 0.12 * hash(i, k, 9)), p = [CX + Math.cos(an) * r, 0.08 + a0 * (0.12 + 0.3 * hash(i, k, 10)), CZ + Math.sin(an) * r];
      if (p[2] < -1.9) continue;
      const [x, y, w] = R.where(CAM, p); list.push({ x, y, size: ((0.32 + a0 * 0.55) * 1500) / w, a: (0.65 + 0.35 * hash(i, k, 11)) * Math.exp(-a0 * 1.7) * clamp(a0 / 0.05), w });
    }
    list.sort((a, b) => b.w - a.w);
    for (const q of list) { ctx.globalAlpha = q.a; ctx.drawImage(puffSprite(), q.x - q.size / 2, q.y - q.size * 0.34, q.size, q.size * 0.62); }
    ctx.globalAlpha = 1;
  });
}

const hook = `void surface(inout vec3 alb, inout float rough, inout float metal, inout vec3 emit, inout vec3 N, vec3 P){
  if(prm.w==1.){ alb*=.93+.1*fbm(P*16.)+.06*vn(P*55.); N=normalize(N+.07*(vec3(vn(P*13.),vn(P*13.+5.),vn(P*13.+9.))-.5)); emit=alb*vec3(.05,.025,.008); }
  if(prm.w==2.){ float g=vn(vec3(lp.x*9.,lp.y*1.3,lp.z*9.)); alb*=.8+.35*g-.2*smoothstep(.7,.95,fract(vn(vec3(lp.x*3.,lp.y*.5,lp.z*3.))*8.)); }
  if(prm.w==3.){
    vec3 q=vec3(P.x*.55,0.,P.z*6.); float g=fbm(q+vec3(0,0,fbm(P*1.3)*2.5)); alb=mix(vec3(.075,.028,.009),vec3(.27,.12,.04),smoothstep(.3,.72,g)); alb*=.9+.2*vn(vec3(P.x*3.,0.,P.z*38.)); rough=.42;
    vec2 d=P.xz-vec2(${CX.toFixed(2)},0.); float r=length(d);
    float dust=smoothstep(.62,.86,fbm(P*3.2)+.34*exp(-r*r*.6))*.6+step(.86,vn(P*40.))*.35;
    for(int i=0;i<2;i++){ float a=t-(i==0?U0.x:U0.y); if(a<0.) continue; float R0=.45+${SPEED.toFixed(1)}*min(a,1.3); float w=.07+a*.14;
      float ring=exp(-pow((r-R0)/w,2.))*(.55+.7*fbm(vec3(d*9./max(r,.3),R0*1.5)))*exp(-a*.9);
      dust=dust*(1.-.55*step(r,R0)*exp(-a*.25))+ring*1.5; }
    dust=clamp(dust,0.,1.); alb=mix(alb,vec3(.86,.82,.74),dust); rough=mix(rough,.95,dust);
  }
  if(prm.w==4.){ vec2 q=vec2(P.x,P.y)/.46; vec2 f=fract(q); float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)); alb*=.95+.08*h2(floor(q)); if(e<.025){ alb=vec3(.36,.33,.3); rough=.9; } else { N=normalize(N+vec3((f.x-.5),(f.y-.5),0)*.05*smoothstep(.12,.02,e)+.015*(vec3(vn(P*3.),vn(P*3.+4.),0)-.5)); rough=.12; } }
  if(prm.w==5.){ alb*=.93+.1*fbm(P*2.5); float v=abs(fbm(P*1.7+fbm(P*3.))-.5); alb*=1.-.12*smoothstep(.03,0.,v); }
  if(prm.w==6.){ alb*=.93+.12*vn(P*28.); }
}`;
const env = `vec3 env(vec3 p, vec3 r, float rough){ vec3 c=mix(vec3(.32,.24,.16), vec3(.72,.72,.74), smoothstep(-.2,.7,r.y));
  float win=smoothstep(.55-rough*.5,.75,dot(r,normalize(vec3(-.8,.45,.4)))); float bar=step(.04,abs(r.y-.42))*step(.04,abs(r.z-.3)); c+=vec3(2.2,2.05,1.8)*win*mix(.35,1.,bar); return c; }`;

function scenery() {
  const D = [], add = (g, x, y, z, c, rough, mat = 0, metal = 0, extra = {}) => D.push({ mesh: R.mesh(g), m: m4.t(x, y, z), c: lin(c), rough, mat, metal, ...extra });
  add(geo.box(14, 0.4, 9, 0.02), 0, -0.42, 0.4, '#e9e4da', 0.22, 5);                      // 石台面
  add(geo.box(7.2, 0.2, 3.5, 0.08, 4), -0.05, -0.1, 0.05, '#6b3416', 0.4, 3);           // 胡桃木案板
  add(geo.box(16, 7, 0.2, 0.01), 0, 3.0, -2.35, '#f4f1ea', 0.12, 4);                     // 白瓷砖墙
  add(geo.box(3.4, 0.12, 0.55, 0.03), 2.3, 2.35, -2.0, '#9a6232', 0.5, 2);
  const jar = geo.lathe([[0, 0], [0.3, 0], [0.33, 0.08], [0.33, 0.62], [0.22, 0.72], [0.22, 0.78], [0, 0.78]], 32);
  [[1.1, '#e2a02c'], [1.95, '#c9472f'], [2.8, '#5b8f3a']].forEach(([x, c]) => { add(jar, x, 2.41, -2.0, c, 0.1); add(geo.lathe([[0, 0], [0.24, 0], [0.24, 0.1], [0, 0.1]], 32), x, 3.19, -2.0, '#8a5a30', 0.5, 2); });
  // 左边的窗
  add(geo.box(2.2, 2.6, 0.1, 0.02), -3.6, 1.35, -2.25, '#bfe3ff', 0.9, 0, 0, { emit: 0.95 });
  for (const [w, h, x, y] of [[2.36, 0.14, -3.6, 1.28], [2.36, 0.14, -3.6, 3.95], [2.36, 0.08, -3.6, 2.62], [0.14, 2.8, -4.75, 1.3], [0.14, 2.8, -2.45, 1.3], [0.08, 2.7, -3.6, 1.35]]) add(geo.box(w, h, 0.16, 0.02), x, y, -2.16, '#fbf8f0', 0.5);
  // 窗台上的罗勒
  add(geo.lathe([[0, 0], [0.22, 0], [0.3, 0.42], [0.33, 0.45], [0, 0.45]], 24), -4.15, 1.4, -1.98, '#c4623a', 0.7);
  const leaf = R.mesh(geo.sphere(12)); D.push({ mesh: leaf, c: lin('#3f8a2e'), rough: 0.55, list: Array.from({ length: 60 }, (_, i) => { const a = hash(i, 1) * TAU, u = hash(i, 2), r = 0.42 * Math.sqrt(1 - u * u * 0.7); return { m: m4.mul(m4.t(-4.15 + Math.cos(a) * r, 1.9 + u * 0.55, -1.98 + Math.sin(a) * r * 0.6), m4.ry(a), m4.rz(hash(i, 3) - 0.5), m4.s(0.15, 0.045, 0.1)) }; }) });
  return D;
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '一镜', from: 0, to: DUR, what: '面团摔上案板，面粉环推开，磨、瓶、蛋依次晃', view: '全场', hero: '面团和四件器物占画面宽九成', cam: '不动，只在触板时震', why: '远近两处的先后要在同一画面里比' }],
  events: SLAMS.flatMap((t) => [{ t, what: '摔面' }, { t: t + far(BOTTLE) / SPEED, what: '波到远处' }]),
  audio: { voice: 'assets/music.wav' },
  load() {
    R = R3(W, H, { hook, env });
    M = {
      ball: R.mesh(geo.sphere(24)), cyl: R.mesh(geo.cyl(32)), dough: R.mesh(null, true),
      limb: R.mesh(geo.lathe([[0, -0.1], [0.62, -0.075], [0.94, 0.02], [1, 0.15], [1, 0.85], [0.94, 0.98], [0.62, 1.075], [0, 1.1]], 20)),
      mill: R.mesh(geo.lathe([[0, 0], [0.27, 0], [0.28, 0.1], [0.22, 0.2], [0.15, 0.55], [0.17, 0.85], [0.14, 0.92], [0.17, 0.98], [0.22, 1.18], [0.19, 1.3], [0.07, 1.34], [0, 1.34]], 40)),
      band: R.mesh(geo.cyl(40)),
      bottle: R.mesh(geo.lathe([[0, 0], [0.3, 0], [0.33, 0.06], [0.33, 0.95], [0.3, 1.1], [0.16, 1.36], [0.15, 1.52], [0.18, 1.56], [0, 1.56]], 40)),
      bowl: R.mesh(geo.lathe([[0, 0], [0.3, 0], [0.52, 0.18], [0.62, 0.42], [0.64, 0.45], [0.59, 0.44], [0.48, 0.22], [0.28, 0.09], [0, 0.09]], 48)),
      ring: R.mesh(geo.tube(Array.from({ length: 33 }, (_, i) => [Math.cos((i / 32) * TAU) * 0.09, 0, Math.sin((i / 32) * TAU) * 0.09]), 0.022, 8)),
    };
    STATIC = scenery();
  },
  shutter: (t) => (SLAMS.some((s) => t > s - 0.18 && t < s + 0.25) ? 3 : 1),
  draw(ctx, t) {
    const d = doughAt(t);
    M.dough.set(doughGeom(d));
    let sh = 0; for (const s of SLAMS) if (t > s) sh += Math.exp(-(t - s) * 11) * Math.sin((t - s) * 60) * 0.07;
    const cam = { eye: [CAM.eye[0], CAM.eye[1] + sh, CAM.eye[2]], at: [CAM.at[0], CAM.at[1] + sh * 1.3, CAM.at[2]], fov: CAM.fov };
    ctx.drawImage(R.frame({
      cam, t, U: { U0: [SLAMS[0], SLAMS[1], 0, 0] },
      draws: [...STATIC, { mesh: M.dough, c: lin('#f0cf98'), rough: 0.68, mat: 1 }, ...handsDraws(t, d), ...things(t), { mesh: M.ball, list: grains(t), c: lin('#fffaf0'), rough: 1, emit: 0.18, noShadow: true }],
      sun: [-0.62, 0.66, 0.42], sunCol: [1.35, 1.12, 0.84], sky: [0.46, 0.52, 0.64], ground: [0.34, 0.25, 0.17],
      box: { c: [-0.3, 0.6, -0.4], r: 5 }, soft: 0.004, ex: 0.97, vg: 0.3, sat: 1.08, aoR: 0.3, aoK: 0.9,
    }), 0, 0);
    puffs(ctx, t);
  },
};
