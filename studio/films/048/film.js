// 048 柱形增长与排名竞赛：瓷砖墙上四根玻璃果汁管，液面长度就是卖出的杯数。越热西瓜汁涨得越快，一路超过去。
import { ray } from './ray.js';
import { seg, ease, keys, clamp, lerp, text, spring } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 6.1;
const X0 = -5.4, UNIT = 0.2, XEND = 6.9, ROW = [2.05, 0.35, -1.35, -3.05];
const CAM = { RO: [1.5, 0.9, 18.4], TA: [0.1, -0.15, 0], FOV: 33 };
const JUICE = [
  { name: '西瓜汁', ink: '#c81222', v: [6, 11, 22, 40, 53] },
  { name: '橙汁', ink: '#c85a00', v: [15, 23, 30, 36, 40] },
  { name: '葡萄汁', ink: '#5b1a80', v: [11, 18, 24, 28, 31] },
  { name: '青柠汁', ink: '#3f7d00', v: [8, 13, 21, 33, 45] },
];

const SCENE = `
uniform vec4 TUBE[4];          // y, z, 液面末端 x, 果汁编号
bool NOGLASS = false; bool SHADOWING = false;      // 打影子时不算玻璃，光能透过去
vec3 juice(float k){ return k<.5 ? vec3(.86,.015,.03) : k<1.5 ? vec3(1.,.33,.0) : k<2.5 ? vec3(.20,.006,.30) : vec3(.33,.72,.008); }
float cylX(vec3 p, float a, float b, float r, float e){ vec2 d = vec2(length(p.yz)-r+e, abs(p.x-(a+b)*.5)-(b-a)*.5+e); return min(max(d.x,d.y),0.)+length(max(d,0.))-e; }
vec2 map(vec3 p){
  vec2 r = vec2(p.z, 1.);
  for(int i=ZI;i<4;i++){
    vec3 q = p - vec3(0., TUBE[i].x, TUBE[i].y+.95);
    float end = TUBE[i].z;
    float rr = length(q.yz);
    float liq = smax(cylX(q, ${X0.toFixed(2)}, end, .47, .02), q.x - end + .10*(rr*rr/.22) - .09, .04);
    U(r, liq, 10.+float(i));
    if(!NOGLASS && !SHADOWING){ float gl = cylX(q, ${X0.toFixed(2)}, ${XEND.toFixed(2)}, .60, .05); gl = max(gl, -cylX(q, ${(X0 - 0.1).toFixed(2)}, ${(XEND - 0.07).toFixed(2)}, .535, .03)); U(r, gl, 3.); }
    U(r, cylX(q, ${(X0 - 0.55).toFixed(2)}, ${X0.toFixed(2)}, .70, .10), 4.);
    U(r, cylX(q, ${XEND.toFixed(2)}, ${(XEND + 0.45).toFixed(2)}, .70, .12), 4.);
    vec3 s = vec3(min(abs(q.x-(${(X0 - 0.3).toFixed(2)})), abs(q.x-(${(XEND + 0.22).toFixed(2)}))), q.y, q.z);
    U(r, sdCap(s, vec3(0.,0.,-.4), vec3(0.,0.,-TUBE[i].y-1.0), .13), 4.);
    U(r, sdCyl(vec3(s.x, p.z, s.y).xyz, .34, .07), 4.);
  }
  U(r, sdRBox(p-vec3(${((X0 + XEND) / 2).toFixed(2)}, -4.15, .18), vec3(6.6,.09,.09), .04), 4.);
  float tx = p.x-(${X0.toFixed(2)}); float tk = clamp(floor(tx/2.+.5), 0., 6.);
  U(r, sdRBox(vec3(tx-tk*2., p.y+3.98, p.z-.2), vec3(.035,.20,.06), .02), 4.);
  return r;
}
float leaves(vec2 q){               // 右上角树叶投下来的影子
  q += vec2(sin(T*1.7)*.07, sin(T*2.3+1.)*.05);
  float k = smoothstep(2.0, 7.5, q.x*.8+q.y*1.2);
  float a = vn(vec3(q*1.35, 0.))*.65 + vn(vec3(q*3.1+7., 0.))*.35;
  return smoothstep(.50, .60, a)*k;
}
Mt material(float id, vec3 p, vec3 n){
  vec3 c = vec3(.5); float rough=.5, spec=.5; vec3 e = vec3(0);
  float shade = 1. - .30*leaves(p.xy + p.z*vec2(-.68,-.91));
  if(id<1.5){
    vec2 g = p.xy/1.1; vec2 cell = floor(g), f = abs(fract(g)-.5);
    c = vec3(.83,.84,.81)*(.96+.06*h21(cell));
    float gr = smoothstep(.468,.484, max(f.x,f.y)); c = mix(c, vec3(.50,.49,.46), gr);
    rough = gr>.5 ? .9 : .14; spec = gr>.5 ? .1 : .7;
  }
  else if(id<3.5){ Mt m = mt(vec3(.9), .05); m.s=1.6; return m; }
  else if(id<4.5){ c = vec3(.90,.58,.20); rough=.24; Mt m = mt(c*shade,rough); m.m=.85; m.s=1.; return m; }
  else {
    int i = int(id-10.+.5); float k = TUBE[i].w; c = juice(k);
    vec3 q = p - vec3(0., TUBE[i].x, TUBE[i].y+.95);
    vec3 g = vec3(q.x*3.4 - T*1.3, q.y*5.2, q.z*3.); vec3 cell = floor(g); float h = h31(cell);
    float bub = smoothstep(.17,.11, length(fract(g)-.5-(vec3(h, fract(h*7.), .5)-.5)*.5)) * step(.62,h);
    c = mix(c, c*.4+vec3(.55,.50,.42), bub*.75);
    c *= .82 + .26*smoothstep(-.47,.47,-q.y);
    if(k<.5){ vec3 sg = vec3(q.x*1.5-T*.25, q.y*2.6, 1.); vec3 sc = floor(sg); vec2 o = fract(sg.xy)-.5; o = rot(h31(sc)*6.)*o; if(length(o*vec2(1.,1.9))<.17 && h31(sc+4.)>.45) c = vec3(.04,.01,.005); }
    e = juice(k)*.16*(1.+.8*smoothstep(0.,-.45,q.y)); rough=.12; spec=1.2;
  }
  Mt m = mt(c*shade, rough); m.s = spec; m.e = e*shade; return m;
}
vec3 env(vec3 rd, vec3 p){
  vec3 c = mix(vec3(.50,.44,.36), vec3(.70,.82,.95), smoothstep(-.35,.45,rd.y));
  c += smoothstep(.10,.02,abs(rd.y-.46))*vec3(2.2)*smoothstep(-.2,.3,rd.z);
  c += smoothstep(.07,.01,abs(rd.y+.36))*vec3(.6);
  c += smoothstep(.955,.99,dot(rd, normalize(vec3(.45,.60,.66))))*vec3(4.,3.6,2.8);
  return c;
}
vec3 sunDir(){ return normalize(vec3(.45,.60,.66)); }         // 正午烈日从右上来
vec3 sunCol(){ return vec3(1.02,.94,.80); }
vec3 skyCol(){ return vec3(.44,.50,.62); }
vec3 gndCol(){ return vec3(.30,.26,.20); }
vec3 background(vec3 ro, vec3 rd){ return vec3(.8); }
bool through(float id, vec3 p, vec3 rd, out vec3 ro2, out vec3 d2){
  if(id<2.5 || id>3.5) return false;
  NOGLASS = true; ro2 = p + rd*.01; d2 = rd; return true;
}
vec3 blend(vec3 front, vec3 behind, vec3 p, vec3 rd){
  NOGLASS = false;
  vec3 n = normalAt(p, .002); float fr = pow(1.-abs(dot(n,rd)), 2.4);
  vec3 refl = env(reflect(rd,n), p);
  return behind*(.97-.10*fr)*vec3(.985,1.,1.) + refl*(.035 + .42*fr) + front*.03;
}`;

let R;
const value = (i, h) => { const v = JUICE[i].v, k = clamp(Math.floor(h), 0, 3), u = clamp(h - k, 0, 1); return lerp(v[k], v[k + 1], u); };
const hourAt = (t) => 4 * keys(t, [[0.55, 0], [5.1, 1, ease.glide]]);           // 10:00 → 14:00
const cups = (i, t) => value(i, hourAt(t)) * ease.arrive(clamp((t - 0.05) / 0.55));
// 名次：从头扫到 t，记下每次换位的时刻。打平保持原顺序
function ranks(t) {
  let order = [1, 2, 3, 0];
  const track = JUICE.map((_, i) => ({ from: order.indexOf(i), to: order.indexOf(i), at: -9 }));
  for (let s = 0.6; s <= t; s += 1 / 96) {
    const next = [...order].sort((a, b) => Math.round(cups(b, s)) - Math.round(cups(a, s)) || order.indexOf(a) - order.indexOf(b));
    next.forEach((i, r) => { if (track[i].to !== r) { track[i] = { from: pos(track[i], s), to: r, at: s }; } });
    order = next;
  }
  return track;
}
function pos(k, t) { return lerp(k.from, k.to, ease.move(clamp((t - k.at) / 0.36))); }
function layout(t) {
  return ranks(t).map((k, i) => {
    const p = pos(k, t), u = clamp((t - k.at) / 0.36), up = k.to < k.from;
    const lo = Math.floor(p), y = lerp(ROW[lo], ROW[Math.min(3, lo + 1)], p - lo);
    const arc = u < 1 ? Math.sin(Math.PI * u) : 0;
    return { y, z: arc * (up ? 1.35 : -0.28), v: cups(i, t), rank: k.to };
  });
}
function project([x, y, z]) {
  const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = (a) => a.map((v) => v / Math.hypot(...a)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const f = norm(sub(CAM.TA, CAM.RO)), r = norm(cross(f, [0, 1, 1e-4])), u = cross(r, f), fl = 1 / Math.tan((CAM.FOV * Math.PI) / 360);
  const d = sub([x, y, z], CAM.RO), k = fl / dot(d, f);
  return [(dot(d, r) * k / (W / H) + 1) / 2 * W, (1 - dot(d, u) * k) / 2 * H];
}
function halo(ctx, s, x, y, o) {
  ctx.save(); ctx.font = `${o.weight} ${o.size}px "Noto Sans SC","Microsoft YaHei",sans-serif`; ctx.lineJoin = 'round'; ctx.lineWidth = o.size * 0.2; ctx.strokeStyle = 'rgba(255,253,246,.92)'; ctx.textAlign = o.align || 'left'; ctx.strokeText(s, x, y); ctx.restore();
  text(ctx, s, x, y, o);
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '果汁管', from: 0, to: DUR, what: '气温升高，西瓜汁从最后一名涨到第一名', view: '主角', hero: '四根装着果汁的玻璃管', cam: '停', why: '零线固定不动，长度才能比' }],
  events: [{ t: 0.1, what: '果汁灌进管子' }, { t: 5.15, what: '收摊时西瓜汁第一' }],
  async load() { R = ray(W, H, SCENE, { steps: 120, stepk: 0.85, far: 40, shsteps: 30, shk: 7, shfar: 6, aor: 0.5, through: true }); await document.fonts.load('900 58px "Noto Sans SC"'); },
  shutter: () => 8,
  draw(ctx, t) {
    const rows = layout(t), tf = Math.round(t * 24) / 24, hour = hourAt(tf), temp = keys(hour, [[0, 24], [1, 27], [2, 31], [3, 35], [4, 36]]);
    const tube = new Float32Array(16);
    rows.forEach((r, i) => tube.set([r.y, r.z, X0 + Math.max(0.12, r.v * UNIT), i], i * 4));
    R.view([0, 0, W, H], { ...CAM, T: t }, { TUBE: tube });
    ctx.drawImage(R.canvas, 0, 0);
    // 名字和杯数跟着管子走
    const order = [...rows.keys()].sort((a, b) => rows[a].z - rows[b].z);
    for (const i of order) {
      const r = rows[i], J = JUICE[i];
      const [nx, ny] = project([X0 - 0.75, r.y, r.z + 0.95]);
      halo(ctx, J.name, nx, ny + 19, { size: 54, weight: 900, fill: J.ink, align: 'right' });
      const [vx, vy] = project([X0 + r.v * UNIT + 0.28, r.y, r.z + 1.55]);
      halo(ctx, `${Math.round(cups(i, tf))} 杯`, vx, vy + 19, { size: 54, weight: 900, fill: J.ink });
    }
    for (let k = 0; k <= 6; k++) { const [x, y] = project([X0 + k * 2, -4.35, 0.2]); halo(ctx, String(k * 10), x, y + 40, { size: 36, weight: 700, fill: '#5a4320', align: 'center' }); }
    // 标题、时钟、温度计
    halo(ctx, '今天卖出几杯', 70, 122, { size: 68, weight: 900, fill: '#2b2320' });
    halo(ctx, '示意', 494, 122, { size: 42, weight: 700, fill: '#5a4a40' });
    const mins = Math.round(hour * 60), hh = 10 + Math.floor(mins / 60), mm = String(mins % 60).padStart(2, '0');
    halo(ctx, `${hh}:${mm}`, 790, 126, { size: 80, weight: 700, fill: '#2b2320', align: 'center', family: '"Bahnschrift","Noto Sans SC",sans-serif' });
    const bx = 970, by = 100, len = 330, k = (temp - 20) / 20, red = '#e3301f';
    ctx.save();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#6a5a48'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(bx, by - 22, len, 44, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = red; ctx.beginPath(); ctx.roundRect(bx - 4, by - 11, 26 + (len - 46) * k, 22, 11); ctx.fill();
    ctx.beginPath(); ctx.arc(bx, by, 36, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#6a5a48'; ctx.lineWidth = 6; ctx.stroke();
    ctx.restore();
    halo(ctx, `${Math.round(temp)}℃`, bx + len + 24, by + 24, { size: 68, weight: 900, fill: red });
    // 收摊：第一名挂上红花
    if (t > 5.18) {
      const g = spring(t - 5.18, 2.6, 0.42), [x, y] = project([XEND + 1.15, rows[0].y, 0.95 + 0.75]);
      const swing = 0.22 * Math.exp(-(t - 5.18) * 2.6) * Math.sin((t - 5.18) * 13);
      ctx.save(); ctx.translate(x, y); ctx.scale(0.9 * g, 0.9 * g); ctx.rotate(swing);
      ctx.shadowColor = 'rgba(40,20,0,.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetX = -10; ctx.shadowOffsetY = 14;
      for (const [dx, a] of [[-36, 0.3], [36, -0.3]]) { ctx.save(); ctx.rotate(a); ctx.fillStyle = '#b60f1b'; ctx.beginPath(); ctx.moveTo(-28, 30); ctx.lineTo(28, 30); ctx.lineTo(28, 190); ctx.lineTo(0, 165); ctx.lineTo(-28, 190); ctx.closePath(); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = '#e8262f'; ctx.beginPath(); for (let i = 0; i <= 36; i++) { const a = (i / 36) * Math.PI * 2, rr = i % 2 ? 112 : 92; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#ffd14a'; ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.fill();
      text(ctx, '第一', 0, 20, { size: 58, weight: 900, fill: '#8a1008', align: 'center' });
      ctx.restore();
    }
  },
};
