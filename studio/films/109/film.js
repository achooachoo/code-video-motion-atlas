// 109 流场与轨迹线：风洞里烟线从喷嘴冲出来绕过跑车，车尾卷出两个涡；一颗乒乓球磕在风挡上弹过车顶，掉进涡里转两圈又被甩出去。
import { renderer } from './common.js';
import { seg, ease, clamp, lerp, noise } from '/kit/lib.js';
const W = 1920, H = 1080, FPS = 24, DUR = 5.3, GY = 932, PPU = 300;

// 车身侧面轮廓（屏幕像素，车头朝左迎风）
const smooth = (p, n = 2) => (n ? smooth(p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; return [0.25, 0.75].map((u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); }), n - 1) : p);
const BODY = smooth([[512, 848], [500, 818], [520, 788], [600, 752], [700, 728], [808, 715], [890, 646], [952, 606], [1040, 590], [1125, 600], [1215, 640], [1300, 680], [1410, 698], [1455, 690], [1512, 694], [1516, 712], [1500, 724], [1522, 770], [1520, 830], [1490, 858], [1200, 866], [600, 866]]);
const GLASS = smooth([[826, 709], [900, 650], [958, 618], [1040, 605], [1118, 614], [1192, 648], [1250, 686], [1100, 697], [950, 705]]);
const WHEELS = [[708, 840], [1345, 840]], WR = 92, AR = 108;
const NOZ = Array.from({ length: 17 }, (_, i) => 236 + i * 41);
// 两个尾涡：[x, y, 半径, 强度（负=顺时针）]
const VORT = [[1672, 728, 112, -3.1], [1668, 872, 66, 2.2]];

const wx = (px) => ((px - 960) / PPU).toFixed(4), wy = (py) => ((GY - py) / PPU).toFixed(4);
const glslPoly = (name, pts) => `
float ${name}(vec2 p){ const vec2 v[${pts.length}]=vec2[](${pts.map(([x, y]) => `vec2(${wx(x)},${wy(y)})`).join(',')});
  float d=dot(p-v[0],p-v[0]), s=1.; for(int i=Z,j=${pts.length - 1};i<${pts.length};j=i,i++){ vec2 e=v[j]-v[i], w=p-v[i]; vec2 b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.); d=min(d,dot(b,b));
  bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s*=-1.; } return s*sqrt(d); }`;

const scene = {
  pre: `
#define STEPS 200
#define STEPK .8
#define FAR 18.
#define SHFAR 5.
#define SHK 12.
#define AOS .45
#define EPS .0003
#define REFLECT
const vec3 SUN=vec3(-.3,.86,.4), SUNC=vec3(1.55,1.6,1.7), SKYC=vec3(.16,.19,.24), GNDC=vec3(.05,.055,.06);
${glslPoly('bodyP', BODY)}
${glslPoly('glassP', GLASS)}
`,
  body: `
const vec2 WA=vec2(${wx(WHEELS[0][0])},${wy(WHEELS[0][1])}), WB=vec2(${wx(WHEELS[1][0])},${wy(WHEELS[1][1])});
vec2 map(vec3 p){
  vec2 r=vec2(p.y,1.);
  add(r,p.z+1.8,2.);
  { float bd=sdBox(p-vec3(.1,.7,0),vec3(1.9,.75,.85));
    if(bd<.15){
      float d2=bodyP(p.xy);
      float wd=mix(.66,.42,smoothstep(.72,1.14,p.y))-.05*smoothstep(1.2,1.9,abs(p.x-.1))-.11*pow(clamp((p.y-.55)/.38,-1.,1.),2.)+.012*smoothstep(.025,0.,abs(p.y-.62+.05*p.x));
      vec2 q=vec2(d2+.14,abs(p.z)-wd+.14);
      float body=length(max(q,0.))+min(max(q.x,q.y),0.)-.14;
      float arch=min(length(p.xy-WA),length(p.xy-WB))-${(AR / PPU).toFixed(4)};
      body=max(body,-max(arch,.3-abs(p.z)));
      add(r,body*.8,3.);
      vec2 wc=p.x<.1?WA:WB; vec3 w=vec3(p.xy-wc,abs(p.z)-.55);
      vec2 e=vec2(length(w.xy)-${((WR - 14) / PPU).toFixed(4)},abs(w.z)-.07);
      add(r,length(max(e,0.))+min(max(e.x,e.y),0.)-.046,4.);
      add(r,max(length(w.xy)-.205,abs(w.z-.125)-.016),5.);
      add(r,sdRBox(p-vec3(${wx(600)},${wy(862)},0),vec3(.3,.02,.6),.015),6.);
      add(r,ell(p-vec3(${wx(852)},${wy(704)},.64),vec3(.1,.05,.07)),3.);
      add(r,sdRBox(p-vec3(${wx(1478)},${wy(668)},0),vec3(.14,.014,.62),.012),6.);
      add(r,sdBox(vec3(p.x-${wx(1455)},p.y-${wy(682)},abs(p.z)-.45),vec3(.015,.05,.015)),6.);
    } else r.x=min(r.x,bd); }
  // 喷烟耙
  { float x=p.x-(${wx(140)}); float d=cap(vec3(x,p.y,p.z),vec3(0,0,0),vec3(0,${wy(205)},0),.03);
    float yy=p.y-(${wy(NOZ[NOZ.length - 1])}); float k=clamp(floor(yy/${(41 / PPU).toFixed(4)}+.5),0.,16.);
    d=min(d,cap(vec3(x,yy-k*${(41 / PPU).toFixed(4)},p.z),vec3(0),vec3(.12,0,0),.012)); add(r,d,7.); }
  // 顶灯条
  add(r,sdRBox(p-vec3(-.25,2.87,-.9),vec3(2.35,.022,.1),.02),8.);
  return r;
}
vec3 sky(vec3 rd){
  vec3 c=vec3(.003,.004,.006);
  c+=vec3(1.7,1.8,2.0)*smoothstep(.42,.6,rd.y)*smoothstep(.93,.74,rd.y);
  c+=vec3(.06,.072,.09)*smoothstep(.2,1.,rd.z)*smoothstep(-.3,.3,rd.y);
  c+=vec3(.5,.55,.65)*smoothstep(.12,.2,rd.y)*smoothstep(.34,.24,rd.y)*step(0.,rd.z);
  return c;
}
Surf surface(vec3 p,int id,vec3 n){
  Surf s=S(vec3(.02),.5);
  if(id==1){ s.al=vec3(.012); s.rough=.35; s.refl=.16; if(abs(fract(p.x*1.6)-.5)>.488) s.al=vec3(.035); }
  else if(id==2){ vec2 g=abs(fract(vec2(p.x*.95,p.y*1.3))-.5); s.al=vec3(.008)*(1.-.7*step(.487,max(g.x,g.y))); s.rough=.9;
    s.emi=vec3(.010,.014,.022)*exp(-dot(p.xy-vec2(0,1.2),p.xy-vec2(0,1.2))*.22); }
  else if(id==3){
    s.al=lin(vec3(.72,.94,.04)); s.rough=.18; s.refl=.045;
    float gl=glassP(p.xy);
    if(gl<0.){ s.al=vec3(.004,.006,.008); s.rough=.02; s.refl=.3; if(abs(p.x-(${wx(1062)}))<.012) s.al=vec3(.01); }
    else if(gl<.022){ s.al=vec3(.006); s.rough=.3; s.refl=0.; }
    else if(p.z>0.){
      // 门缝、侧进气口、下裙
      float door=min(abs(p.x-(${wx(886)})),abs(p.x-(${wx(1150)})));
      if(door<.006&&p.y<${wy(712)}&&p.y>${wy(835)}) s.al*=.15;
      vec2 v=p.xy-vec2(${wx(1208)},${wy(772)}); v.y-=v.x*.2;
      if(length(v*vec2(1.,2.6))<.2&&v.x<.12){ s.al=vec3(.006); s.rough=.6; s.refl=0.; }
    }
    if(p.y<${wy(838)}){ s.al=vec3(.01); s.rough=.4; s.refl=.02; }
    vec2 h=p.xy-vec2(${wx(566)},${wy(778)}); h.y-=h.x*.42; if(length(h*vec2(1.,3.8))<.125){ s.al=vec3(.3); s.emi=vec3(.4,.48,.62); s.rough=.05; }
    if(p.x>${wx(1490)}&&abs(p.y-(${wy(742)}))<.022){ s.al=lin(vec3(.8,.03,.02)); s.emi=vec3(2.2,.05,.02); }
  }
  else if(id==4){ s.al=vec3(.008); s.rough=.75; float a=length(p.xy-(p.x<.1?WA:WB)); if(abs(a-.245)<.006) s.al=vec3(.02); }
  else if(id==5){ vec2 q=p.xy-(p.x<.1?WA:WB); float r=length(q), a=atan(q.y,q.x);
    s.al=vec3(.55,.57,.6); s.metal=1.; s.rough=.25;
    if(r<.182&&r>.05&&abs(fract(a*5./6.2832+.13)-.5)<.27*(1.-r*2.)+.03){ s.al=vec3(.01); s.metal=0.; }
    if(r<.035) s.al=lin(vec3(.72,.94,.04)); }
  else if(id==6){ s.al=vec3(.012); s.rough=.25; s.refl=.03; }
  else if(id==7){ s.al=vec3(.4,.42,.46); s.metal=1.; s.rough=.35; }
  else if(id==8){ s.al=vec3(.3); s.emi=vec3(.95,1.0,1.1); }
  return s;
}
void camRay(vec2 px,out vec3 ro,out vec3 rd){
  float x=(px.x-960.)/${PPU}., y=(${GY}.-px.y)/${PPU}.;
  rd=normalize(vec3(0,-.08,-1)); ro=vec3(x+lensUV.x*.001,y+.64,8.);
}
vec3 atmos(vec3 col,vec3 ro,vec3 rd,float t,vec2 px){ return col; }`,
};

// ── 流场：流函数在网格上解拉普拉斯，再叠两个涡；贴着车身处涡强归零，烟不会穿车 ──
const CELL = 4, NX = 481, NY = 271;
const inPoly = (x, y, pts) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [d, e] = pts[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
const solid = (x, y) => y >= GY || inPoly(x, y, BODY) || WHEELS.some(([a, b]) => (x - a) ** 2 + (y - b) ** 2 < WR * WR) || (x > 540 && x < 1500 && y > 840);

function buildField() {
  const N = NX * NY, fix = new Uint8Array(N), psi = new Float32Array(N), dist = new Float32Array(N).fill(1e9);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const k = j * NX + i, x = i * CELL, y = j * CELL;
    psi[k] = Math.max(0, GY - y);
    if (solid(x, y)) { fix[k] = 1; psi[k] = 0; dist[k] = 0; }
    else if (j === 0 || i === 0) fix[k] = 1;
  }
  for (let it = 0; it < 1400; it++) {
    for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX; i++) {
      const k = j * NX + i; if (fix[k]) continue;
      const e = i === NX - 1 ? psi[k - 1] : psi[k + 1];
      psi[k] += 1.9 * ((e + psi[k - 1] + psi[k - NX] + psi[k + NX]) / 4 - psi[k]);
    }
  }
  // 到车身和地面的距离（两遍扫描）
  const relax = (k, n, d) => { if (dist[n] + d < dist[k]) dist[k] = dist[n] + d; };
  for (let j = 1; j < NY; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; relax(k, k - 1, CELL); relax(k, k - NX, CELL); relax(k, k - NX - 1, CELL * 1.414); relax(k, k - NX + 1, CELL * 1.414); }
  for (let j = NY - 2; j >= 0; j--) for (let i = NX - 2; i > 0; i--) { const k = j * NX + i; relax(k, k + 1, CELL); relax(k, k + NX, CELL); relax(k, k + NX + 1, CELL * 1.414); relax(k, k + NX - 1, CELL * 1.414); }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const k = j * NX + i, x = i * CELL, y = j * CELL, u = clamp(dist[k] / 46, 0, 1), ramp = u * u * (3 - 2 * u);
    for (const [cx, cy, R, A] of VORT) psi[k] += A * R * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (R * R)) * ramp;
  }
  const at = (x, y) => { const fx = clamp(x / CELL, 0, NX - 1.001), fy = clamp(y / CELL, 0, NY - 1.001), i = fx | 0, j = fy | 0, a = fx - i, b = fy - j, k = j * NX + i; return lerp(lerp(psi[k], psi[k + 1], a), lerp(psi[k + NX], psi[k + NX + 1], a), b); };
  // 屏幕坐标里的速度：u = -∂ψ/∂y, v = ∂ψ/∂x
  return { vel: (x, y) => [-(at(x, y + 3) - at(x, y - 3)) / 6, (at(x + 3, y) - at(x - 3, y)) / 6], at };
}

function trace(field, x0, y0, max, closed) {
  const pts = [[x0, y0, 0]]; let x = x0, y = y0, tau = 0, len = 0; const h = 6;
  for (let i = 0; i < max; i++) {
    const [u, v] = field.vel(x, y), s = Math.hypot(u, v) || 1e-6;
    const [u2, v2] = field.vel(x + (u / s) * h / 2, y + (v / s) * h / 2), s2 = Math.hypot(u2, v2) || 1e-6;
    x += (u2 / s2) * h; y += (v2 / s2) * h; len += h;
    tau += h / clamp(s2, 0.45, 2);
    pts.push([x, y, tau]);
    if (x > 1960 || y > GY || x < 0) break;
    if (closed && len > 90 && Math.hypot(x - x0, y - y0) < 9) break;
  }
  return pts;
}

// ── 乒乓球：出口、磕风挡、过车顶、进涡转两圈、甩出 ──
const herm = (p0, v0, p1, v1, T, u) => { const u2 = u * u, u3 = u2 * u; return [0, 1].map((i) => (2 * u3 - 3 * u2 + 1) * p0[i] + (u3 - 2 * u2 + u) * T * v0[i] + (-2 * u3 + 3 * u2) * p1[i] + (u3 - u2) * T * v1[i]); };
const HIT = 1.95, IN = 2.85, OM = 7.6, OUT = IN + (4 * Math.PI) / OM, OC = [1672, 722], OR = 122;
function ball(t) {
  const top = [OC[0], OC[1] - OR];
  if (t < 1.3) return null;
  if (t < HIT) return herm([150, 420], [900, -80], [838, 627], [1150, 620], HIT - 1.3, (t - 1.3) / (HIT - 1.3));
  if (t < 2.45) return herm([838, 627], [700, -720], [1330, 500], [900, 30], 2.45 - HIT, (t - HIT) / (2.45 - HIT));
  if (t < IN) return herm([1330, 500], [900, 30], top, [OM * OR, 0], IN - 2.45, (t - 2.45) / (IN - 2.45));
  if (t < OUT) { const a = -Math.PI / 2 + (t - IN) * OM, r = OR - 16 * Math.sin(((t - IN) / (OUT - IN)) * Math.PI); return [OC[0] + Math.cos(a) * r, OC[1] + Math.sin(a) * r]; }
  const k = t - OUT; return [top[0] + OM * OR * k * (1 + k), top[1] - 120 * k + 700 * k * k];
}
function drawBall(c, t) {
  const R = 40;
  for (let s = 5; s >= 0; s--) {
    const tt = t - (s / 6) * (0.6 / FPS), p = ball(tt); if (!p || p[0] > 2000) continue;
    c.save(); c.translate(p[0], p[1]); c.globalAlpha = 1 / (s + 1);
    const g = c.createRadialGradient(-R * 0.3, -R * 0.45, R * 0.1, 0, 0, R);
    g.addColorStop(0, '#fff0cf'); g.addColorStop(0.28, '#ffa42a'); g.addColorStop(0.78, '#e65a00'); g.addColorStop(1, '#7a2600');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill();
    c.rotate(tt * 13); c.strokeStyle = 'rgba(255,240,210,.75)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, R * 0.86, R * 0.28, 0, 0.25, Math.PI - 0.25); c.stroke();
    c.restore();
  }
}

let base, lines = [], rings = [], layer, lx;
const RATE = 1750, START = 0.2;
function build() {
  const R = renderer(W, H), P = R.compile(scene);
  base = document.createElement('canvas'); base.width = W; base.height = H;
  R.shoot(base.getContext('2d'), 0, P, () => ({}), { samples: 40, shutter: 0, exposure: 1, vignette: 0.3, grain: 0.012, bloom: 0.35, cut: 1.05, sat: 1.08 });
  const field = buildField();
  lines = NOZ.map((y) => trace(field, 178, y, 520, false));
  for (const [cx, cy, , A] of VORT) {
    // 找到涡心实际位置，再从几个半径起画闭合流线
    let best = [cx, cy], val = -Infinity;
    for (let dx = -60; dx <= 60; dx += 4) for (let dy = -50; dy <= 50; dy += 4) { const v = field.at(cx + dx, cy + dy) * Math.sign(A); if (v > val) { val = v; best = [cx + dx, cy + dy]; } }
    for (const r of A < 0 ? [20, 42, 68] : [16, 34]) rings.push(trace(field, best[0], best[1] - r, 200, true));
  }
  layer = document.createElement('canvas'); layer.width = W; layer.height = H; lx = layer.getContext('2d');
}

function smoke(c, t) {
  const front = (t - START) * RATE, flow = t * RATE * 0.56;
  lx.clearRect(0, 0, W, H); lx.globalCompositeOperation = 'lighter'; lx.lineCap = 'round';
  const wob = (x, y, i) => { const k = clamp((x - 1430) / 320, 0, 1); return y + noise(x * 0.016 - t * 9, i * 3.7) * (2.2 + 19 * k); };
  const put = (pts, i, color, width, gain, ringMode) => {
    const total = pts[pts.length - 1][2];
    for (let n = 1; n < pts.length; n++) {
      const [x0, y0, a] = pts[n - 1], [x1, y1, b] = pts[n];
      const born = ringMode ? clamp((t - 1.15) / 0.7, 0, 1) : clamp((front - b) / 90, 0, 1);
      if (born <= 0) { if (!ringMode) break; continue; }
      const phase = ringMode ? (a / total) * 2 - flow / 150 * (i < 3 ? 0.62 : 0.8) + i * 0.37 : (a - flow) / 210 + i * 0.39;
      const f = phase - Math.floor(phase), pulse = f * f * f * (1 - clamp((f - 0.9) / 0.1, 0, 1));
      const fade = ringMode ? 1 : 1 - clamp((x1 - 1700) / 300, 0, 0.7);
      lx.strokeStyle = `rgba(${color},${(((ringMode ? 0.04 : 0.2) + (ringMode ? 0.96 : 0.8) * pulse) * gain * born * fade).toFixed(3)})`;
      lx.lineWidth = width * (0.62 + 0.75 * pulse) + (ringMode ? 0 : clamp(x1 - 1430, 0, 500) * 0.012);
      lx.beginPath(); lx.moveTo(x0, ringMode ? y0 : wob(x0, y0, i)); lx.lineTo(x1, ringMode ? y1 : wob(x1, y1, i)); lx.stroke();
    }
  };
  lines.forEach((p, i) => put(p, i, '214,232,255', 8, 0.66, false));
  rings.forEach((p, i) => put(p, i, '80,226,255', 8, 0.95, true));
  c.save(); c.globalCompositeOperation = 'screen';
  c.filter = 'blur(13px)'; c.globalAlpha = 0.75; c.drawImage(layer, 0, 0);
  c.filter = 'blur(1.6px)'; c.globalAlpha = 1; c.drawImage(layer, 0, 0);
  c.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '风洞', from: 0, to: DUR, what: '烟线绕车，乒乓球掉进尾涡', hero: '跑车、烟线、涡', cam: '推', why: '正侧面最看得清流线' }],
  events: [{ t: START, what: '开风' }, { t: HIT, what: '球磕风挡' }, { t: IN, what: '进涡' }, { t: OUT, what: '甩出' }],
  async load() { build(); },
  draw(ctx, t) {
    const z = 1 + 0.045 * ease.move(seg(t, 0, DUR));
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(1080, 760); ctx.scale(z, z); ctx.translate(-1080, -760);
    ctx.drawImage(base, 0, 0);
    smoke(ctx, t);
    drawBall(ctx, t);
    // 磕到风挡的一下
    const k = t - HIT;
    if (k >= 0 && k < 0.22) { ctx.strokeStyle = `rgba(255,255,255,${1 - k / 0.22})`; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const a of [-0.62, -0.3, 2.3, 2.62]) { const r0 = 52 + k * 260, r1 = r0 + 24; ctx.beginPath(); ctx.moveTo(862 + Math.cos(a) * r0, 662 + Math.sin(a) * r0); ctx.lineTo(862 + Math.cos(a) * r1, 662 + Math.sin(a) * r1); ctx.stroke(); } }
    ctx.restore();
  },
};
