// 187 立体书开页联动弹起：封面掀起来变成夜空，远山、屋顶、街屋、石桥依次立起，窗子亮灯，乌篷船穿过桥洞划到眼前。
import { keys, ease, seg } from '/kit/lib.js';
import { tracer, norm, orbit } from './rt.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6, Q = { passes: 28, spp: 5 };
const K = 320;   // 贴图每单位的像素
const AW = 1344, AH = 1872, EW = 1472, EH = 3072;
// 立起来的纸片：名字、书页上的前后位置、宽、高、在图集里的起始行
const CARDS = [['far', -1.02, 4.2, 2.2, 0], ['mid', -0.45, 4.0, 1.45, 704], ['front', 0.2, 3.8, 1.05, 1168], ['bridge', 0.82, 2.2, 0.7, 1504]];

const decl = `
uniform float uPhi, uLight, uBoat, uBob; uniform vec4 uTh; uniform sampler2D D, E;
void card(vec3 ro, vec3 rd, vec3 base, float th, vec2 sz, vec2 org, int m){
  vec3 up=vec3(0,sin(th),cos(th)), n=vec3(0,-cos(th),sin(th));
  float den=dot(rd,n); if(abs(den)<1e-5) return;
  float t=dot(base-ro,n)/den; if(t<.001||t>HT) return;
  vec3 p=ro+rd*t-base; float u=p.x/sz.x+.5, v=dot(p,up)/sz.y; if(u<0.||u>1.||v<0.||v>1.) return;
  vec2 uv=(org+clamp(vec2(u,1.-v)*sz*${K}.,vec2(1.),sz*${K}.-1.))/vec2(${AW},${AH});
  if(textureLod(D,uv,0.).a<.35) return;
  hit(t,den<0.?n:-n,m,vec4(uv,den<0.?1.:0.,0.));
}`;

const scene = `
void scene(vec3 ro, vec3 rd){
  if(rd.y<0.){ float t=(-.06-ro.y)/rd.y; if(t<HT) hit(t,vec3(0,1,0),1,vec4(0)); }
  box(ro,rd,vec3(0,-.035,0),vec3(2.38,.025,1.68),8,vec4(0));
  box(ro,rd,vec3(0,.02,0),vec3(2.3,.03,1.6),2,vec4(0));
  // 掀起来的封面：朝上的是书名，朝里的是夜空
  vec3 al=vec3(0,sin(uPhi),cos(uPhi)), nn=vec3(0,cos(uPhi),-sin(uPhi));
  obox(ro,rd,vec3(0,.07,-1.6)+al*1.6+nn*.025,mat3(vec3(1,0,0),nn,al),vec3(2.34,.025,1.62),3,0.);
  capsule(ro,rd,vec3(-2.34,.06,-1.63),vec3(2.34,.06,-1.63),.055,8,0.);
  card(ro,rd,vec3(0,.056,-1.02),uTh.x,vec2(4.2,2.2),vec2(0,0),4);
  card(ro,rd,vec3(0,.058,-.45),uTh.y,vec2(4.0,1.45),vec2(0,704),4);
  card(ro,rd,vec3(0,.060,.2),uTh.z,vec2(3.8,1.05),vec2(0,1168),4);
  card(ro,rd,vec3(.3,.064,.82),uTh.w,vec2(2.2,.7),vec2(0,1504),4);
  card(ro,rd,vec3(.3,.066+uBob,uBoat),min(uTh.w,1.5708),vec2(.7,.45),vec2(0,1728),4);
  // 台灯
  ellipsoid(ro,rd,vec3(-3.35,2.55,-.9),vec3(.5,.3,.5),5,0.);
  sphere(ro,rd,vec3(-3.12,2.3,-.78),.19,6,0.);
  capsule(ro,rd,vec3(-3.5,2.75,-1.0),vec3(-3.9,0.,-1.3),.045,7,0.);
  // 书边的毛笔和墨锭
  capsule(ro,rd,vec3(2.62,.0,1.5),vec3(3.35,.0,-.05),.045,9,0.);
  capsule(ro,rd,vec3(2.55,.0,1.65),vec3(2.62,.0,1.5),.03,10,0.);
  box(ro,rd,vec3(-2.85,.04,1.15),vec3(.16,.1,.45),10,vec4(0));
}`;

const material = `
vec4 ep(vec2 uv, float row){ return textureLod(E,vec2(uv.x,(row+uv.y)/3.),0.); }
Mat material(vec3 p){
  int m=HM; Mat r=mat0(vec3(.5));
  if(m==1){ float g=vn(vec2(p.x*1.6+fbm(p.xz*2.)*2.,p.z*26.)); r.alb=mix(vec3(.1,.038,.018),vec3(.22,.095,.04),g); r.spec=.03; r.rough=.05; }
  else if(m==2){ r.alb=vec3(.83,.76,.6); if(HN.y>.5) r.alb=ep(vec2((p.x+2.3)/4.6,(p.z+1.6)/3.2),0.).rgb; else r.alb*=fract(p.y*160.)<.4?.7:1.; r.alb*=.94+.1*vn(p.xz*70.); }
  else if(m==3){
    vec2 q=HU.xz/vec2(2.34,1.62);
    vec3 al=vec3(0,sin(uPhi),cos(uPhi)), nn=vec3(0,cos(uPhi),-sin(uPhi));
    float side=dot(p-(vec3(0,.07,-1.6)+al*1.6+nn*.025),nn);
    if(abs(q.x)>.995||abs(q.y)>.995){ r.alb=vec3(.3,.02,.02); }
    else if(side>0.){ vec3 c=ep(vec2(q.x*.5+.5,q.y*.5+.5),2.).rgb; r.alb=c*(.85+.25*vn(q*240.)); r.spec=.02; r.rough=.2; if(c.r>.6&&c.g>.4&&c.b<.4){ r.alb*=1.35; r.spec=.12; r.rough=.14; r.emit=c*.12; } }
    else { vec4 c=ep(vec2(q.x*.5+.5,.5-q.y*.5),1.); r.alb=c.rgb*(.95+.08*vn(q*150.)); r.emit=step(.75,c.r)*step(.7,c.g)*c.rgb*.55*uLight; }
  } else if(m==4){
    vec4 c=textureLod(D,HU.xy,0.);
    r.alb=HU.z>.5?c.rgb:vec3(.72,.66,.52); r.alb*=.93+.14*vn(HU.xy*1400.); r.trans=.12;
    if(c.a<.85&&HU.z>.5){ r.alb=mix(vec3(.06,.045,.035),vec3(.9,.6,.25),uLight); r.emit=vec3(2.6,1.2,.28)*uLight; }
  } else if(m==5){ r.alb=vec3(.55,.34,.08); r.metal=1.; r.rough=.16; }
  else if(m==6){ r.alb=vec3(0); r.emit=vec3(5.,3.3,1.5); }
  else if(m==7){ r.alb=vec3(.5,.32,.09); r.metal=1.; r.rough=.14; }
  else if(m==8){ r.alb=vec3(.28,.025,.02)*(.85+.3*vn(p.xz*140.)); r.spec=.02; r.rough=.2; }
  else if(m==9){ r.alb=vec3(.45,.22,.07)*(.8+.3*vn(p.xz*vec2(90.,9.))); r.spec=.05; r.rough=.05; }
  else if(m==10){ r.alb=vec3(.015,.014,.013); r.spec=.04; r.rough=.1; }
  return r;
}`;

// 深蓝色的房间，右边一扇透进月光的窗
const env = `
vec3 env(vec3 d){
  vec3 c=mix(vec3(.012,.025,.075),vec3(.03,.065,.17),smoothstep(-.1,.7,d.y));
  if(d.x>0.&&d.z>-.55){ vec2 w=vec2(d.z,d.y)/(d.x+.05); float in_=smoothstep(.75,.7,abs(w.x-.3))*smoothstep(.55,.5,abs(w.y-.7)); c=mix(c,vec3(.3,.55,1.15),in_); }
  if(d.z<0.&&d.y<.5) c=mix(c,vec3(.014,.032,.095),smoothstep(.0,-.4,d.z));
  return c;
}`;
const gobo = `float gobo(vec3 p){ vec3 P=vec3(-3.12,2.3,-.78), a=normalize(p-P), b=normalize(vec3(.3,.45,-.2)-P); float c=dot(a,b); return .16+.84*smoothstep(.62,.93,c); }`;

// ── 纸片上的画 ────────────────────────
const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function poly(g, pts, col) { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }
const rect = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
const disc = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
// 窗子用半透明像素做记号，着色器里按灯处理
function glow(g, x, y, w, h) { g.clearRect(x, y, w, h); rect(g, x, y, w, h, 'rgba(120,70,30,0.7)'); rect(g, x + w / 2 - 2, y, 4, h, '#2a1c12'); rect(g, x, y + h / 2 - 2, w, 4, '#2a1c12'); rect(g, x - 5, y - 6, w + 10, 6, '#2a2522'); }
// 徽派房子：白墙、马头墙、黑瓦
function house(g, x, base, w, h, kind, win = true) {
  const top = base - h;
  rect(g, x, top, w, h, '#efe9dc'); rect(g, x, base - 14, w, 14, '#7c7a74');
  if (kind === 0) {
    poly(g, [[x - 16, top + 6], [x + 14, top - 34], [x + w - 14, top - 34], [x + w + 16, top + 6]], '#23262c');
    for (let i = x + 8; i < x + w - 6; i += 13) rect(g, i, top - 30, 5, 32, '#3c414a');
    rect(g, x + 6, top - 42, w - 12, 10, '#15171b');
  } else {
    const s = w / 3;
    for (const [dx, up] of [[0, 14], [s, 46], [2 * s, 14]]) { rect(g, x + dx, top - up, s + 1, up + 2, '#efe9dc'); rect(g, x + dx - 9, top - up - 16, s + 18, 16, '#23262c'); poly(g, [[x + dx - 9, top - up - 16], [x + dx - 20, top - up - 32], [x + dx + 6, top - up - 16]], '#23262c'); poly(g, [[x + dx + s + 9, top - up - 16], [x + dx + s + 20, top - up - 32], [x + dx + s - 6, top - up - 16]], '#23262c'); }
  }
  if (win) {
    const n = Math.max(1, Math.round(w / 90));
    for (let i = 0; i < n; i++) glow(g, x + (i + 0.5) * w / n - 17, top + 30, 34, 42);
    rect(g, x + w / 2 - 22, base - 70, 44, 70, '#4a2b1c'); rect(g, x + w / 2 - 30, base - 80, 60, 10, '#23262c');
  }
}
function atlas() {
  const c = cv(AW, AH), g = c.getContext('2d');
  // 远山和塔
  const hill = (pts, col) => poly(g, [[pts[0][0], 704], ...pts, [pts.at(-1)[0], 704]], col);
  hill([[0, 430], [160, 250], [260, 300], [420, 90], [540, 230], [660, 170], [800, 360], [900, 320]], '#41628c');
  hill([[640, 480], [800, 300], [900, 340], [1040, 180], [1200, 300], [1344, 240]], '#33507a');
  hill([[0, 520], [200, 420], [380, 500], [620, 390], [860, 520], [1100, 420], [1344, 500]], '#5d83a8');
  const tx = 1045;
  rect(g, tx - 6, 40, 12, 70, '#c9a24a');
  for (let i = 0; i < 4; i++) { const y = 108 + i * 62, w = 46 + i * 16; rect(g, tx - w * 0.7, y + 14, w * 1.4, 48, '#8c2f22'); glow(g, tx - 9, y + 24, 18, 26); poly(g, [[tx - w - 16, y + 16], [tx - w * 0.6, y - 6], [tx + w * 0.6, y - 6], [tx + w + 16, y + 16], [tx + w - 6, y + 20], [tx - w + 6, y + 20]], '#1c2230'); }
  for (const [x, y] of [[120, 560], [330, 590], [760, 575], [930, 600], [1230, 565]]) for (let i = 0; i < 5; i++) disc(g, x + i * 22 - 44, y + Math.abs(i - 2) * 9, 30 - Math.abs(i - 2) * 4, '#2c5a55');
  // 中排屋顶
  g.save(); g.translate(0, 704);
  let x = 26; [[150, 250, 1], [130, 190, 0], [175, 300, 1], [120, 220, 0], [160, 260, 1], [125, 180, 0], [170, 280, 1], [130, 210, 0]].forEach(([w, h, k], i) => { house(g, x, 464, w, h, k); x += w + (i === 3 ? 14 : 8); });
  g.restore();
  // 前排街屋：中间给河让出口子（图上 420..780）
  g.save(); g.translate(0, 1168);
  house(g, 30, 336, 190, 170, 1); house(g, 232, 336, 150, 140, 0); house(g, 850, 336, 160, 150, 0); house(g, 1022, 336, 165, 185, 1);
  rect(g, 396, 190, 12, 146, '#3a2a1c');
  for (let i = 0; i < 13; i++) { const a = -2.9 + i * 0.22; g.strokeStyle = i % 2 ? '#5d9a62' : '#3f7a50'; g.lineWidth = 9; g.beginPath(); g.moveTo(402, 195); g.quadraticCurveTo(402 + Math.cos(a) * 80, 120 + Math.sin(a) * 30, 402 + Math.cos(a) * 92, 210 + (i % 3) * 30); g.stroke(); }
  disc(g, 402, 200, 34, '#4f8c58');
  rect(g, 818, 160, 6, 176, '#3a2a1c'); rect(g, 790, 160, 34, 5, '#3a2a1c'); g.fillStyle = 'rgba(220,60,30,0.7)'; g.beginPath(); g.ellipse(794, 196, 22, 28, 0, 0, 7); g.fill(); rect(g, 782, 164, 24, 8, '#caa043'); rect(g, 782, 222, 24, 8, '#caa043');
  for (const [a, b] of [[1200, 310], [8, 318]]) for (let i = 0; i < 4; i++) disc(g, a + i * 6, b - i * 4, 18, '#3f7a50');
  g.restore();
  // 石拱桥，桥洞是真的镂空
  g.save(); g.translate(0, 1504);
  g.beginPath(); g.moveTo(0, 224); g.lineTo(60, 200); g.quadraticCurveTo(352, -34, 644, 200); g.lineTo(704, 224); g.closePath(); g.fillStyle = '#c2bcae'; g.fill();
  g.save(); g.clip(); g.strokeStyle = '#8d877a'; g.lineWidth = 4; for (let y = 60; y < 224; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(704, y); g.stroke(); for (let i = (y / 30) % 2 * 30; i < 704; i += 62) { g.beginPath(); g.moveTo(i, y); g.lineTo(i, y + 30); g.stroke(); } } g.restore();
  g.strokeStyle = '#6f695e'; g.lineWidth = 22; g.beginPath(); g.arc(352, 226, 134, Math.PI, 0); g.stroke();
  g.globalCompositeOperation = 'destination-out'; disc(g, 352, 226, 124, '#000'); g.globalCompositeOperation = 'source-over';
  g.strokeStyle = '#d8d2c4'; g.lineWidth = 12; g.beginPath(); g.moveTo(66, 176); g.quadraticCurveTo(352, -56, 638, 176); g.stroke();
  for (let i = 0; i <= 8; i++) { const u = i / 8, px = 66 + 572 * u, py = 176 - 464 * u * (1 - u); rect(g, px - 7, py - 12, 14, 36, '#d8d2c4'); disc(g, px, py - 14, 10, '#d8d2c4'); }
  g.restore();
  // 乌篷船
  g.save(); g.translate(0, 1728);
  poly(g, [[4, 84], [32, 112], [58, 134], [166, 134], [192, 112], [220, 80], [176, 98], [48, 98]], '#6b4226');
  g.fillStyle = '#17181a'; g.beginPath(); g.ellipse(112, 100, 56, 58, 0, Math.PI, 0); g.fill();
  g.strokeStyle = '#3b3d42'; g.lineWidth = 4; for (const r of [20, 38, 50]) { g.beginPath(); g.arc(112, 100, r, Math.PI, 0); g.stroke(); }
  g.fillStyle = 'rgba(230,120,40,0.7)'; g.fillRect(98, 72, 28, 28);
  disc(g, 184, 56, 12, '#2a1c12'); poly(g, [[170, 48], [184, 34], [198, 48]], '#c9a75a'); rect(g, 176, 64, 16, 36, '#27456b'); rect(g, 192, 62, 5, 70, '#8a5a30');
  rect(g, 34, 104, 156, 6, '#c9a75a');
  g.restore();
  return c;
}
function pages() {
  const c = cv(EW, EH), g = c.getContext('2d');
  // 0：书页。河从后往前流
  rect(g, 0, 0, EW, 1024, '#d9c9a0');
  const wx = (x) => (x + 2.3) * K, wz = (z) => (z + 1.6) * K;
  poly(g, [[wx(0.0), wz(-0.45)], [wx(0.6), wz(-0.45)], [wx(0.82), wz(1.6)], [wx(-0.28), wz(1.6)]], '#2f6f8f');
  g.strokeStyle = '#bfe0e6'; g.lineWidth = 5; for (let i = 0; i < 22; i++) { const z = -0.35 + i * 0.09, x = 0.02 + ((i * 7) % 11) * 0.04; g.beginPath(); g.moveTo(wx(x), wz(z)); g.quadraticCurveTo(wx(x + 0.07), wz(z - 0.03), wx(x + 0.15), wz(z)); g.stroke(); }
  for (let i = 0; i < 150; i++) { const x = ((i * 137) % 997) / 997 * 4.4 - 2.2, z = ((i * 353) % 991) / 991 * 1.5 + 0.05; if (x > -0.5 && x < 1.05) continue; rect(g, wx(x), wz(z), 46, 30, i % 3 ? '#c4b28a' : '#b7a47d'); }
  g.strokeStyle = '#8c7a55'; g.lineWidth = 8; g.strokeRect(22, 22, EW - 44, 980);
  // 1：封面里面——夜空和月亮
  g.save(); g.translate(0, 1024);
  const sky = g.createLinearGradient(0, 0, 0, 1024); sky.addColorStop(0, '#0d1d4d'); sky.addColorStop(1, '#35599a'); rect(g, 0, 0, EW, 1024, sky);
  disc(g, 330, 400, 118, '#fbeec2'); disc(g, 290, 372, 20, '#ecdca6'); disc(g, 372, 436, 28, '#ecdca6');
  for (const [x, y, w] of [[500, 420, 300], [110, 520, 240], [960, 350, 320], [1180, 460, 200]]) { g.fillStyle = 'rgba(120,150,205,.75)'; g.beginPath(); g.roundRect(x, y, w, 30, 15); g.fill(); g.beginPath(); g.roundRect(x + 50, y - 24, w * 0.55, 30, 15); g.fill(); }
  for (let i = 0; i < 46; i++) disc(g, ((i * 613) % 1453) + 10, ((i * 211) % 520) + 30, 3 + (i % 3), '#b9c8ea');
  g.restore();
  // 2：封面外面——红布面烫金书名
  g.save(); g.translate(0, 2048);
  rect(g, 0, 0, EW, 1024, '#7a120e');
  g.strokeStyle = '#e0ae45'; g.lineWidth = 16; g.strokeRect(58, 58, EW - 116, 908); g.lineWidth = 6; g.strokeRect(96, 96, EW - 192, 832);
  rect(g, 396, 250, 680, 380, '#e0ae45'); rect(g, 416, 270, 640, 340, '#7a120e');
  g.fillStyle = '#e8b84c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 210px "STKaiti","KaiTi","Microsoft YaHei"'; g.fillText('江南夜', 736, 446);
  g.font = '700 74px "STKaiti","KaiTi","Microsoft YaHei"'; g.fillText('立 体 书', 736, 790);
  g.restore();
  return c;
}

const L = norm([-0.62, 0.55, 0.55]);
const deg = Math.PI / 180;
function state(t) {
  const phi = keys(t, [[0, 0], [0.45, 0], [2.15, 104, ease.glide], [2.35, 99, ease.glide], [2.55, 100.5, ease.glide]]) * deg;
  // 每一层比前一层晚几帧，立起后回弹一下
  const rise = (s) => Math.min(keys(t, [[s, 0], [s + 0.72, 95, ease.glide], [s + 0.9, 87.5, ease.glide], [s + 1.05, 90, ease.glide]]) * deg, Math.max(0, phi - 3 * deg));
  const th = [rise(0.8), rise(0.98), rise(1.16), rise(1.34)];
  const boat = keys(t, [[0, 0.36], [2.75, 0.36], [5.7, 1.36, ease.move], [DUR, 1.4]]);
  const [h, yaw, pitch, ty] = keys(t, [[0, [4.0, -0.3, 0.78, 0.15]], [0.5, [4.05, -0.28, 0.76, 0.18]], [2.5, [4.55, -0.16, 0.3, 1.2]], [DUR, [3.75, 0.12, 0.31, 1.0]]]);
  const c = orbit([0, ty, 0.05], yaw, pitch, h, 26);
  return { cP: c.cP, cX: c.cX, cY: c.cY, cZ: c.cZ, foc: c.foc, focD: c.D, apert: 0.028, L, SUN: [2.5, 1.75, 1.0], sunR: 0.028, uPhi: phi, uTh: th, uBoat: boat, uBob: 0.008 * Math.sin(t * 5.5) * seg(t, 2.75, 3.2), uLight: seg(t, 2.35, 2.75, ease.glide) };
}

let R, tex;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '开书', from: 0, to: DUR, what: '封面掀起变成夜空，远山、屋顶、街屋、石桥依次立起，窗子亮灯，乌篷船穿过桥洞', view: '主角', hero: '立体书，占画面高八成', cam: '环绕慢推', why: '立起的层次要连着看' }],
  events: [{ t: 0.45, what: '掀封面' }, { t: 1.34, what: '石桥立起' }, { t: 2.35, what: '亮灯' }, { t: 2.75, what: '船过桥' }],
  audio: null,
  async load() {
    await document.fonts.load('900 210px "STKaiti"');
    R = tracer(W, H, { decl, scene, material, env, gobo, far: '60.', shfar: '20.', fps: FPS });
    tex = { D: R.G.image(atlas()), E: R.G.image(pages()) };
  },
  draw(ctx, t) { R.draw(ctx, t, state, Q, { ex: 0.72, vg: 0.5, con: 0.3 }, tex); },
};
