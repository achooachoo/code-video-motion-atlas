// 058 标记聚合与展开：正午沙滩。三顶大伞写着 4、5、3，一只沙滩球依次弹中它们，
// 大伞炸开成带编号的小伞滑到各自站位；总数始终是 12。
import { seg, ease, lerp, clamp, hash, spring, text } from '/kit/lib.js';
import { gl } from '/kit/gl.js';

const W = 1920, H = 1080, TAU = Math.PI * 2, DUR = 5.4;
const C = [960, 600], zoomAt = (t) => lerp(0.86, 1.0, seg(t, 0, 4.2, ease.glide));

const GROUPS = [
  { at: 0.95, c: [400, 650], col: '#e6362f', dark: '#b01b1c', sites: [[290, 520], [520, 570], [250, 760], [480, 800]] },
  { at: 2.0, c: [990, 650], col: '#ffb400', dark: '#c47c00', sites: [[830, 490], [1070, 480], [950, 690], [1185, 710], [800, 880]] },
  { at: 3.05, c: [1545, 650], col: '#2457c5', dark: '#123a93', sites: [[1450, 510], [1680, 650], [1455, 850]] },
];
let base = 1; for (const g of GROUPS) { g.first = base; base += g.sites.length; }
const MOVE = 0.45, R_SMALL = 96, R_BIG = 180;

const FRAG = `
uniform vec2 R; uniform float T, S; out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float a=0.,s=.5;for(int i=0;i<5;i++){a+=s*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;s*=.5;}return a;}
void main(){
 vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y), C=vec2(960.,600.), p=(px-C)/S+C;
 float yc=265.+38.*sin(p.x*.0042+1.)+20.*sin(p.x*.012)+10.*fbm(p*.02);
 float reach=26.*sin(T*2.1+p.x*.003), edge=yc+reach, d=edge-p.y;
 // 沙：细颗粒加缓起伏，光从左上来
 float e=3.; float hC=fbm(p*.012)*14.+fbm(p*.06)*2.2, hX=fbm((p+vec2(e,0))*.012)*14.+fbm((p+vec2(e,0))*.06)*2.2, hY=fbm((p+vec2(0,e))*.012)*14.+fbm((p+vec2(0,e))*.06)*2.2;
 float lit=clamp(1.+((hX-hC)+(hY-hC))*.16,.8,1.18);
 vec3 sand=vec3(.975,.855,.62)*lit; sand+=(h(floor(p*.55))-.5)*.09; sand=mix(sand,vec3(1.,.95,.8),step(.985,h(floor(p*.3)+7.))*.7);
 float wet=smoothstep(-95.,-12.,d); vec3 col=mix(sand,vec3(.80,.64,.42)*(.95+.05*lit),wet);
 if(d>0.){
  float deep=smoothstep(0.,330.,d);
  vec3 wat=mix(vec3(.56,.93,.84),vec3(.07,.64,.76),smoothstep(0.,.45,deep)); wat=mix(wat,vec3(.03,.40,.66),smoothstep(.45,1.,deep));
  vec2 q=p*.016+vec2(fbm(p*.008+T*.25),fbm(p*.008-T*.2))*2.2;
  float ca=pow(1.-abs(n(q+T*.5)-n(q*1.3-T*.4)),9.); wat+=ca*vec3(.5,.55,.45)*(1.-deep*.75);
  col=mix(col,wat,smoothstep(0.,26.,d)*.93+.07);
 }
 float br=fbm(p*.045+vec2(T*.6,0.));
 float foam=smoothstep(24.,3.,abs(d-6.))*smoothstep(.28,.6,br);
 float second=fract(T*.42), dist=lerpx(150.,20.,second);
 foam=max(foam,smoothstep(12.,0.,abs(d-dist-14.*fbm(p*.02)))*smoothstep(.4,.65,br)*sin(second*3.14159)*.9);
 col=mix(col,vec3(1.),clamp(foam,0.,1.));
 o=vec4(col,1.);
}`.replace('float h(vec2', 'float lerpx(float a,float b,float k){return mix(a,b,k);}\nfloat h(vec2');

const shade = (g, draw, a, dx, dy, blur) => {
  g.save(); g.shadowColor = `rgba(110,70,20,${a})`; g.shadowBlur = blur; g.shadowOffsetX = dx + 4000; g.shadowOffsetY = dy;
  g.translate(-4000 / g.getTransform().a, 0); g.fillStyle = '#000'; draw(); g.restore();
};
const canopyPath = (g, r, a0, a1) => {
  g.moveTo(0, 0); g.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
  const m = (a0 + a1) / 2; g.quadraticCurveTo(Math.cos(m) * r * 1.13, Math.sin(m) * r * 1.13, Math.cos(a1) * r, Math.sin(a1) * r); g.closePath();
};
const umbrella = (g, x, y, r, col, dark, rot, lift = 1) => {
  if (r < 4) return;
  g.save(); g.translate(x, y);
  const s = g.getTransform().a;
  g.save(); g.shadowColor = 'rgba(115,72,22,.45)'; g.shadowBlur = 24 * s; g.shadowOffsetX = (r * 0.52 * lift + 4000) * s; g.shadowOffsetY = r * 0.62 * lift * s;
  g.fillStyle = '#000'; g.beginPath(); g.arc(-4000, 0, r, 0, TAU); g.fill(); g.restore();
  for (let i = 0; i < 8; i++) {
    const a0 = rot + (i / 8) * TAU, a1 = a0 + TAU / 8, m = (a0 + a1) / 2;
    g.beginPath(); canopyPath(g, r, a0, a1); g.fillStyle = i % 2 ? '#fff7ea' : col; g.fill();
    const l = Math.cos(m + 2.36);                                   // 朝左上的伞面更亮
    g.fillStyle = l > 0 ? `rgba(255,255,235,${0.3 * l})` : `rgba(70,20,40,${-0.3 * l})`; g.fill();
    g.strokeStyle = dark; g.lineWidth = Math.max(1.5, r * 0.022); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a0) * r, Math.sin(a0) * r); g.stroke();
    g.fillStyle = '#d9dde2'; g.beginPath(); g.arc(Math.cos(a0) * r, Math.sin(a0) * r, r * 0.035, 0, TAU); g.fill();
  }
  const hl = g.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r);
  hl.addColorStop(0, 'rgba(255,255,255,.28)'); hl.addColorStop(0.6, 'rgba(255,255,255,0)'); hl.addColorStop(1, 'rgba(40,10,10,.16)');
  g.fillStyle = hl; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  g.restore();
};
const badge = (g, x, y, r, n, col, size, k = 1) => {
  if (k <= 0.02) return;
  g.save(); g.translate(x, y); g.scale(k, k);
  g.shadowColor = 'rgba(60,20,0,.35)'; g.shadowBlur = 14; g.shadowOffsetY = 5; g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = col; g.lineWidth = r * 0.12; g.beginPath(); g.arc(0, 0, r * 0.9, 0, TAU); g.stroke();
  text(g, String(n), 0, size * 0.355, { size, weight: 900, fill: '#1c2433', align: 'center' });
  g.restore();
};
const towel = (g, x, y, a, c1, c2) => {
  g.save(); g.translate(x, y); g.rotate(a);
  g.shadowColor = 'rgba(110,70,20,.25)'; g.shadowBlur = 8; g.shadowOffsetX = 5; g.shadowOffsetY = 7; g.fillStyle = c1; g.fillRect(-42, -72, 84, 144); g.shadowColor = 'transparent';
  g.fillStyle = c2; for (let i = -56; i < 60; i += 34) g.fillRect(-42, i, 84, 14);
  g.strokeStyle = c1; g.lineWidth = 3; for (let i = -40; i <= 40; i += 9) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(i, s * 72); g.lineTo(i, s * 82); g.stroke(); }
  g.restore();
};
const ring = (g, x, y, t) => {
  g.save(); g.translate(x, y + Math.sin(t * 2.3 + x) * 6); g.rotate(Math.sin(t * 1.4 + x) * 0.3);
  for (let i = 0; i < 8; i++) { g.strokeStyle = i % 2 ? '#fff7ea' : '#ff6a3d'; g.lineWidth = 20; g.beginPath(); g.arc(0, 0, 36, (i / 8) * TAU, ((i + 1) / 8) * TAU + 0.02); g.stroke(); }
  g.restore();
};

// ── 沙滩球：依次弹中三顶大伞，最后落在右下角滚停 ──
const HOPS = [
  { t0: 0.15, t1: GROUPS[0].at, a: [-80, 980], b: GROUPS[0].c, h: 340 },
  { t0: GROUPS[0].at, t1: GROUPS[1].at, a: GROUPS[0].c, b: GROUPS[1].c, h: 420 },
  { t0: GROUPS[1].at, t1: GROUPS[2].at, a: GROUPS[1].c, b: GROUPS[2].c, h: 420 },
  { t0: GROUPS[2].at, t1: 3.95, a: GROUPS[2].c, b: [1760, 900], h: 300 },
  { t0: 3.95, t1: 4.35, a: [1760, 900], b: [1800, 935], h: 70 },
  { t0: 4.35, t1: 5.0, a: [1800, 935], b: [1822, 950], h: 0 },
];
const ball = (g, t) => {
  if (t < HOPS[0].t0) return;
  let hop = HOPS[HOPS.length - 1]; for (const h of HOPS) if (t < h.t1) { hop = h; break; }
  const u = seg(t, hop.t0, hop.t1, hop.h ? (p) => p : ease.arrive), x = lerp(hop.a[0], hop.b[0], u), gy = lerp(hop.a[1], hop.b[1], u), z = 4 * hop.h * u * (1 - u);
  const s = 1 + z / 700, r = 52 * s, rot = seg(t, 0.15, 5, ease.arrive) * 19;
  g.fillStyle = `rgba(110,70,20,${0.34 - z / 2000})`; g.beginPath(); g.ellipse(x + 30 + z * 0.22, gy + 34 + z * 0.26, 46, 40, 0, 0, TAU); g.fill();
  g.save(); g.translate(x, gy - z * 0.35);
  const cols = ['#e6362f', '#fff7ea', '#1aa7a0', '#fff7ea', '#ffb400', '#fff7ea'];
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
  for (let i = 0; i < 6; i++) { g.fillStyle = cols[i]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 1.2, rot + (i / 6) * TAU, rot + ((i + 1) / 6) * TAU); g.fill(); }
  const f = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r * 1.05);
  f.addColorStop(0, 'rgba(255,255,255,.75)'); f.addColorStop(0.3, 'rgba(255,255,255,0)'); f.addColorStop(0.7, 'rgba(60,20,20,.05)'); f.addColorStop(1, 'rgba(60,20,20,.42)');
  g.fillStyle = f; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r * 0.14, 0, TAU); g.fill();
  g.restore();
};

let G, P;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底', audio: null,
  shutter: () => 8,
  shots: [
    { id: 'A', from: 0, to: 0.95, what: '三顶大伞写着 4、5、3，沙滩球飞来', view: '俯瞰', hero: '大伞', cam: '推', why: '先读三个总数' },
    { id: 'B', from: 0.95, to: 3.55, what: '球依次弹中，大伞散成带编号的小伞', view: '俯瞰推近', hero: '小伞', cam: '推', why: '每簇从原处分开', carry: '同色' },
    { id: 'C', from: 3.55, to: DUR, what: '十二个站位全部停稳', view: '近一点的俯瞰', hero: '十二顶伞', cam: '停', why: '核对总数', carry: '同一批伞' },
  ],
  events: GROUPS.map((g) => ({ t: g.at, what: '散开 ' + g.sites.length })),
  async load() { G = gl(W, H); P = G.program(FRAG); },
  draw(ctx, t) {
    const s = zoomAt(t);
    G.pass(P, null, { T: t, S: s }); ctx.drawImage(G.canvas, 0, 0);
    ctx.save(); ctx.translate(...C); ctx.scale(s, s); ctx.translate(-C[0], -C[1]);
    ring(ctx, 620, 105, t); ring(ctx, 1330, 170, t);
    towel(ctx, 125, 560, -0.25, '#1aa7a0', '#fff7ea'); towel(ctx, 1240, 910, 0.35, '#e6362f', '#ffd9b0'); towel(ctx, 1810, 470, 0.15, '#2457c5', '#fff7ea'); towel(ctx, 660, 690, -0.4, '#ffb400', '#fff7ea');
    for (const g of GROUPS) {
      const u = t - g.at;
      // 小伞：从大伞中心一起出发
      if (u > 0) g.sites.forEach((q, i) => {
        const p = seg(u, 0, MOVE, ease.arrive), x = lerp(g.c[0], q[0], p), y = lerp(g.c[1], q[1], p);
        const r = R_SMALL * (0.45 + 0.55 * clamp(spring(u, 2.4, 0.55), 0, 1.15));
        umbrella(ctx, x, y, r, g.col, g.dark, (1 - p) * 2.4 + g.first * 0.2 + i * 0.13, 0.5 + 0.5 * p);
      });
      // 大伞：被球砸一下，收拢消失
      const gone = seg(u, 0, 0.2, ease.leave);
      if (gone < 1) {
        const bob = 1 + 0.02 * Math.sin(t * 3 + g.first) + 0.1 * seg(u, -0.02, 0.05) * (1 - gone);
        umbrella(ctx, g.c[0], g.c[1], R_BIG * bob * (1 - gone), g.col, g.dark, t * 0.14 + g.first + gone * 2, 1);
        badge(ctx, g.c[0], g.c[1], 84, g.sites.length, g.dark, 118, 1 - gone);
      }
    }
    for (const g of GROUPS) {
      const u = t - g.at; if (u <= 0) continue;
      g.sites.forEach((q, i) => {
        const p = seg(u, 0, MOVE, ease.arrive);
        if (p < 0.7) return;                                         // 走到七成才显号
        const at = MOVE * 0.45, k = clamp(spring(u - at, 3.2, 0.55), 0, 1.2);
        badge(ctx, lerp(g.c[0], q[0], p), lerp(g.c[1], q[1], p), 43, g.first + i, g.dark, g.first + i > 9 ? 52 : 60, k);
      });
    }
    ball(ctx, t);
    ctx.restore();
    ctx.save(); ctx.shadowColor = 'rgba(0,50,80,.3)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 10; ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.roundRect(60, 56, 470, 112, 56); ctx.fill(); ctx.restore();
    text(ctx, '沙滩救生站 12 座', 295, 130, { size: 50, weight: 900, fill: '#10456b', align: 'center' });
  },
};
