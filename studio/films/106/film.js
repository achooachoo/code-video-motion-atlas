// 106 尾迹与运动丝带：大风天的三角风筝，两条飘带按它过去的位置和朝向拉出来，越旧越细。
// 一阵风把它压向海面，带梢扫起水花；放风筝的人往后一收线，它拔起来翻一个整圈，飘带把这个圈画在天上。
import { gl } from '/kit/gl.js';
import { seg, ease, clamp, hash } from '/kit/lib.js';
const W = 1920, H = 1080, DUR = 5.75, HZ = 690, TAIL = 1.55;

const FRAG = `uniform vec2 R; uniform float t; out vec4 o;
float h(vec2 p){uvec2 q=uvec2(ivec2(p)+9000);uint x=q.x*1597334677u^q.y*3812015801u;x*=2654435761u;x^=x>>16;return float(x&16777215u)/16777215.;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=0.,s=.5;for(int i=0;i<5;i++){a+=s*vn(p);p=mat2(1.7,1.2,-1.2,1.7)*p;s*=.5;}return a;}
vec3 sky(vec2 P){ float y=P.y/${HZ}.;
 vec2 q=vec2((P.x-960.)/(900.-P.y*.75)*2.2+t*.20,190./(760.-P.y)*4.+t*.02);
 float c=fbm(q*1.35+fbm(q*2.3+t*.05)*.9);
 vec3 col=mix(vec3(.66,.72,.77),vec3(.90,.91,.90),smoothstep(.2,1.,y));
 col=mix(col,vec3(.47,.54,.62),smoothstep(.48,.74,c)*(1.-smoothstep(.75,1.,y)));
 col=mix(col,vec3(.98,.98,.96),smoothstep(.46,.28,c)*.75);
 // 云缝里漏出来的一点太阳
 vec2 d=P-vec2(1560.,170.); float gap=exp(-dot(d,d)/90000.)*smoothstep(.62,.36,c);
 col+=vec3(.34,.27,.13)*gap+vec3(.10,.08,.04)*exp(-dot(d,d)/400000.);
 float a=atan(d.y,d.x); float ray=smoothstep(.45,.8,vn(vec2(a*14.,t*.25)))*smoothstep(100.,420.,length(d))*smoothstep(1100.,300.,length(d))*step(0.,d.y);
 col+=vec3(.06,.055,.038)*ray; return col;}
void main(){
 vec2 P=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*(1920./R.x);
 vec3 col;
 if(P.y<${HZ}.){ col=sky(P);
   // 远处的岬角和灯塔
   float ridge=${HZ}.-(46.*smoothstep(560.,120.,P.x)+16.*fbm(vec2(P.x/70.,2.))*smoothstep(620.,400.,P.x));
   col=mix(col,vec3(.34,.42,.46),smoothstep(-1.5,1.5,P.y-ridge)*step(P.x,620.));
   vec2 l=P-vec2(452.,${HZ}.-46.); float tw=max(abs(l.x)-(9.+l.y*.08),abs(l.y)-36.); col=mix(col,vec3(.93,.93,.90),smoothstep(1.,-1.,tw));
   col=mix(col,vec3(.80,.24,.18),smoothstep(1.,-1.,max(abs(l.x)-12.,abs(l.y+42.)-8.)));
 } else {
   float z=170./(P.y-${HZ - 6}.); vec2 w=vec2((P.x-960.)*z*.0052,z*2.4);
   vec2 flow=vec2(t*.55,-t*.75);
   float a=fbm(w*vec2(1.3,2.2)+flow), b=fbm(w*vec2(1.3,2.2)+flow+vec2(0,.07)), c2=fbm(w*vec2(3.6,6.)+flow*1.7);
   float slope=(b-a)*9.+(c2-.5)*.7;
   vec3 deep=vec3(.025,.20,.24),lit=vec3(.14,.45,.47),mirror=vec3(.66,.74,.78);
   col=mix(deep,lit,clamp(.45+slope,0.,1.));
   col=mix(col,mirror,clamp(.15+.85*exp(-(P.y-${HZ}.)/85.)+max(slope,0.)*.25,0.,1.)*.75);
   // 浪尖白沫
   float foam=smoothstep(.66,.76,fbm(w*vec2(1.1,3.2)+flow*1.4+5.))*smoothstep(.40,.62,c2);
   col=mix(col,vec3(.93,.96,.95),foam*.9);
   col+=vec3(.30,.27,.18)*smoothstep(.78,.92,c2)*exp(-pow((P.x-1560.)/260.,2.));
 }
 col+=(h(gl_FragCoord.xy+fract(t)*97.)-.5)*.014;
 o=vec4(col,1.);}`;

// 风筝的航迹：控制点带时刻，Catmull-Rom 连成顺滑曲线
const PATH = [[-2.0, -260, 560], [-1.2, 60, 470], [-0.4, 390, 330], [0.45, 760, 250], [1.15, 1120, 300], [1.65, 1350, 520], [2.1, 1290, 775], [2.55, 980, 790], [2.95, 735, 575], [3.35, 745, 300], [3.8, 1000, 165], [4.25, 1285, 250], [4.65, 1365, 455], [5.1, 1220, 560], [5.6, 1045, 475], [6.2, 990, 350], [7.0, 960, 330]];
function pos(t) {
  let i = 1; while (i < PATH.length - 3 && t > PATH[i + 1][0]) i++;
  const [a, b, c, d] = [PATH[i - 1], PATH[i], PATH[i + 1], PATH[i + 2]], dt = c[0] - b[0], u = clamp((t - b[0]) / dt);
  const f = (k) => { const m1 = (c[k] - a[k]) / (c[0] - a[0]) * dt, m2 = (d[k] - b[k]) / (d[0] - b[0]) * dt, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * b[k] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c[k] + (u3 - u2) * m2; };
  return [f(1), f(2)];
}
const heading = (t) => { const a = pos(t - 0.05), b = pos(t + 0.05); return Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2; };
const size = (t) => 0.82 + 0.34 * clamp((pos(t)[1] - 150) / 650);
// 风筝局部坐标上的一点，在 t 时刻落在画面哪里
const at = (t, lx, ly) => { const p = pos(t), a = heading(t), s = size(t); return [p[0] + (lx * Math.cos(a) - ly * Math.sin(a)) * s, p[1] + (lx * Math.sin(a) + ly * Math.cos(a)) * s]; };

function ribbon(x, t, side, c1, c2) {
  const n = 110, pts = [];
  for (let i = 0; i <= n; i++) {
    const age = (i / n) * TAIL, p = at(t - age, side * 78, 62);
    const q = at(t - age - 0.02, side * 78, 62); let dx = p[0] - q[0], dy = p[1] - q[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    // 离风筝越远，被风抖得越开、往下风处飘
    const fl = Math.sin(age * 17 - t * 15 + side * 1.6) * 24 * (age / TAIL) ** 0.8;
    pts.push({ x: p[0] - dy * fl + age * 46, y: p[1] + dx * fl + age * age * 22, nx: -dy, ny: dx, w: 25 * size(t - age) * (1 - age / TAIL) ** 0.8, age });
  }
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[i + 1];
    const sh = 0.5 + 0.5 * Math.sin(a.age * 21 - t * 13 + side);
    x.fillStyle = sh > 0.55 ? c1 : c2; x.strokeStyle = x.fillStyle; x.lineWidth = 1.2;
    x.beginPath(); x.moveTo(a.x + a.nx * a.w, a.y + a.ny * a.w); x.lineTo(b.x + b.nx * b.w, b.y + b.ny * b.w); x.lineTo(b.x - b.nx * b.w, b.y - b.ny * b.w); x.lineTo(a.x - a.nx * a.w, a.y - a.ny * a.w); x.closePath(); x.fill(); x.stroke();
  }
  // 带子中间一道亮线
  x.strokeStyle = 'rgba(255,255,255,.38)'; x.lineWidth = 3; x.beginPath(); pts.forEach((p, i) => { const k = p.w * 0.35; i ? x.lineTo(p.x + p.nx * k, p.y + p.ny * k) : x.moveTo(p.x + p.nx * k, p.y + p.ny * k); }); x.stroke();
}

function kite(x, t) {
  const p = pos(t), a = heading(t), s = size(t);
  const bank = 0.90 + 0.10 * Math.sin(t * 5.2);
  x.save(); x.translate(p[0], p[1]); x.rotate(a); x.scale(s * bank, s);
  x.shadowColor = 'rgba(20,40,55,.30)'; x.shadowBlur = 20; x.shadowOffsetX = -18; x.shadowOffsetY = 22;
  const N = [0, -178], L = [-168, 78], Rr = [168, 78], C = [0, 26], T = [0, 70];
  const panel = (pts, fill) => { x.fillStyle = fill; x.beginPath(); pts.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); x.closePath(); x.fill(); };
  panel([N, Rr, T, L], '#c9301c'); x.shadowColor = 'transparent';
  panel([N, C, L], '#f0462c'); panel([N, C, Rr], '#c92f1b');
  panel([L, C, T], '#d9331f'); panel([Rr, C, T], '#a82313');
  panel([[0, -118], [-84, 46], [0, 30]], '#ffd21f'); panel([[0, -118], [84, 46], [0, 30]], '#eeb000');
  x.strokeStyle = 'rgba(255,240,215,.75)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...L); x.lineTo(...N); x.lineTo(...Rr); x.stroke();
  x.strokeStyle = '#7a5326'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, -176); x.lineTo(0, 68); x.moveTo(-126, 38); x.quadraticCurveTo(0, -18, 126, 38); x.stroke();
  x.restore();
}

// 岸边放风筝的人：阵风时后仰收线
function flyer(x, t) {
  const pull = seg(t, 1.45, 1.85) * (1 - seg(t, 3.0, 3.6)), yank = Math.sin(Math.PI * seg(t, 2.35, 2.95));
  const lean = -0.10 - 0.16 * pull - 0.14 * yank;
  // 岩石和草坡
  let g = x.createLinearGradient(0, 850, 0, H); g.addColorStop(0, '#5d7048'); g.addColorStop(0.25, '#465433'); g.addColorStop(1, '#2c3127');
  x.fillStyle = g; x.beginPath(); x.moveTo(-10, 850); x.bezierCurveTo(150, 838, 300, 902, 420, 948); x.bezierCurveTo(520, 985, 560, 1040, 640, 1090); x.lineTo(-10, 1090); x.fill();
  for (let i = 0; i < 520; i++) {
    const px = hash(i, 1) * 600, top = px < 150 ? 848 : px < 420 ? 848 + (px - 150) * 0.37 : 948 + (px - 420) * 0.65, py = top + hash(i, 2) ** 2 * 170;
    const L = 20 + 34 * hash(i, 3), sway = 0.55 + 0.25 * Math.sin(t * 6 + px / 90 + hash(i, 4) * 3);
    x.strokeStyle = ['#8fa25a', '#6e8547', '#b3b56c', '#586c3c'][i % 4]; x.lineWidth = 2.4; x.beginPath(); x.moveTo(px, py + 6); x.quadraticCurveTo(px + L * sway * 0.3, py - L * 0.6, px + L * sway, py - L * (1 - sway * 0.45)); x.stroke();
  }
  const fx = 250, fy = 905;
  x.save(); x.translate(fx, fy); x.scale(1.3, 1.3); x.lineCap = 'round'; x.lineJoin = 'round';
  x.shadowColor = 'rgba(10,20,20,.35)'; x.shadowBlur = 16; x.shadowOffsetX = -12;
  x.strokeStyle = '#27333d'; x.lineWidth = 27; x.beginPath(); x.moveTo(-34, 0); x.lineTo(-8 - 20 * pull, -84); x.lineTo(30, 2); x.stroke();
  x.save(); x.translate(-8 - 20 * pull, -84); x.rotate(lean);
  x.fillStyle = '#f2a21c'; x.beginPath(); x.roundRect(-33, -108, 66, 120, 28); x.fill(); x.fillStyle = '#d98508'; x.fillRect(8, -96, 18, 100);
  x.fillStyle = '#e7b48c'; x.beginPath(); x.arc(5, -138, 28, 0, 7); x.fill();
  x.fillStyle = '#2b2320'; x.beginPath(); x.arc(2, -148, 30, Math.PI * 0.85, Math.PI * 2.05); x.fill();
  x.strokeStyle = '#2b2320'; x.lineWidth = 4.5; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(8, -160 + k * 11); x.quadraticCurveTo(34, -166 + k * 12 + 5 * Math.sin(t * 11 + k), 52, -158 + k * 13 + 9 * Math.sin(t * 11 + k + 1.3)); x.stroke(); }
  const hx = 74 - 30 * yank, hy = -96 + 14 * yank;
  x.strokeStyle = '#f2a21c'; x.lineWidth = 20; x.beginPath(); x.moveTo(-4, -82); x.lineTo(32, -54); x.lineTo(hx, hy); x.stroke();
  x.restore(); x.restore();
  const c = Math.cos(lean), s = Math.sin(lean);
  return [fx + 1.3 * (-8 - 20 * pull + hx * c - hy * s), fy + 1.3 * (-84 + hx * s + hy * c)];
}

function splash(x, t) {
  for (const [t0, side] of [[2.30, 1], [2.50, -1], [2.72, 1]]) {
    const a = t - t0; if (a < 0 || a > 0.85) continue;
    const src = at(t0 - 0.12, side * 78, 62), px = src[0], py = Math.max(src[1], 800) + 45;
    x.strokeStyle = `rgba(240,250,250,${0.8 * (1 - a / 0.85)})`; x.lineWidth = 7; x.beginPath(); x.ellipse(px, py, 50 + 300 * a, 12 + 62 * a, 0, 0, 7); x.stroke();
    for (let i = 0; i < 90; i++) {
      const an = -Math.PI / 2 + (hash(i, t0 * 10) - 0.5) * 2.2, v = 260 + 560 * hash(i, 2, t0 * 10), qx = px + Math.cos(an) * v * a, qy = py + Math.sin(an) * v * a + 900 * a * a;
      if (qy > py + 20) continue;
      x.fillStyle = `rgba(245,252,252,${1 - a / 0.85})`; x.beginPath(); x.arc(qx, qy, 3.5 + 9 * hash(i, 7) * (1 - a), 0, 7); x.fill();
    }
  }
}

let G, P;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '放风筝', from: 0, to: DUR, what: '风筝被阵风压向海面，带梢扫起水花，收线拔起翻一个整圈，飘带把圈画出来', hero: '风筝和两条飘带', cam: '定机', why: '飘带就是风筝刚走过的路' }],
  events: [{ t: 1.3, what: '阵风下扎' }, { t: 2.3, what: '带梢扫水' }, { t: 2.6, what: '收线拔起' }, { t: 3.8, what: '翻到圈顶' }],
  async load() { G = gl(W, H); P = G.program(FRAG); },
  shutter: () => 4,
  draw(x, t) {
    G.pass(P, null, { t }); x.drawImage(G.canvas, 0, 0, W, H);
    // 风从左往右刮的气流丝
    x.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const u = (hash(i, 41) + t * (0.55 + 0.4 * hash(i, 42))) % 1, px = u * 2300 - 200, py = 60 + hash(i, 43) * 720; x.strokeStyle = `rgba(255,255,255,${0.30 * Math.sin(Math.PI * u)})`; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 60, py - 8, px + 130 + 90 * hash(i, 44), py + 2); x.stroke(); }
    splash(x, t);
    ribbon(x, t, -1, '#ffd21f', '#e9a900');
    ribbon(x, t, 1, '#ee3f27', '#b92a18');
    const hand = flyer(x, t), k = at(t, 0, 26);
    // 风筝线带一点垂弧，收线时绷直
    const tight = seg(t, 1.5, 2.4) * (1 - seg(t, 3.2, 4.0)), mx = (hand[0] + k[0]) / 2 + 40, my = (hand[1] + k[1]) / 2 + 150 * (1 - 0.85 * tight);
    x.strokeStyle = 'rgba(35,45,55,.85)'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(hand[0], hand[1]); x.quadraticCurveTo(mx, my, k[0], k[1]); x.stroke();
    kite(x, t);
  },
};
