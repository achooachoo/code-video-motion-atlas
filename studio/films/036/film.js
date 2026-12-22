// 036 列表重排：南瓜大赛称重榜。每一行认自己的参赛号（稳定 ID），名次只决定它该在哪一格。
import { gl } from '/kit/gl.js';
import { seg, ease, keys, clamp, hash, spring } from '/kit/lib.js';
const W = 1920, H = 1080, DUR = 5.25;

const FRAG = `uniform vec2 R; uniform float kind,mask; out vec4 o;
float h(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+1.),f.x),f.y),f.z);}
float ribs(){return kind<.5?11.:kind<1.5?9.:kind<2.5?13.:kind<3.5?8.:10.;}
float body(vec3 p){vec3 q=p/vec3(1.,.74,1.);float a=atan(q.z,q.x);float l=length(q);float rib=pow(abs(sin(a*ribs()*.5+kind)),.35);
 float R0=.93+.085*rib*smoothstep(.0,.55,length(q.xz))+.03*sin(a*2.+kind*3.);R0-=.30*exp(-dot(q.xz,q.xz)*9.)*step(0.,q.y);return (l-R0)*.55;}
float stem(vec3 p){vec3 q=p-vec3(0,.52,0);float y=clamp(q.y,0.,.42);q.x-=y*y*.9;float a=atan(q.z,q.x);float rr=.14-.11*y+.018*sin(a*6.);return max(length(q.xz)-rr,abs(q.y-.21)-.21)*.7;}
vec2 map(vec3 p){float b=body(p),s=stem(p);return s<b?vec2(s,2.):vec2(b,1.);}
vec3 nrm(vec3 p){vec2 k=vec2(1,-1)*.002;return normalize(k.xyy*map(p+k.xyy).x+k.yyx*map(p+k.yyx).x+k.yxy*map(p+k.yxy).x+k.xxx*map(p+k.xxx).x);}
void main(){ vec2 u=(gl_FragCoord.xy*2.-R)/R.y;
 vec3 ro=vec3(0,1.25,4.6),at=vec3(0,.10,0);vec3 f=normalize(at-ro),r=normalize(cross(f,vec3(0,1,0))),up=cross(r,f);
 vec3 rd=normalize(f*3.5+r*u.x+up*u.y);float s=0.;vec2 m=vec2(0);bool hit=false;
 for(int i=0;i<160;i++){m=map(ro+rd*s);if(m.x<.0007){hit=true;break;}s+=m.x;if(s>8.)break;}
 if(mask>.5){o=vec4(vec3(hit?1.:0.),1.);return;}
 if(!hit){o=vec4(.6,.3,.05,1.);return;}
 vec3 p=ro+rd*s,n=nrm(p);vec3 L=normalize(vec3(.55,.80,.45));
 float a=atan(p.z,p.x);float rib=pow(abs(sin(a*ribs()*.5+kind)),.35);
 vec3 alb;
 if(m.y>1.5){alb=mix(vec3(.20,.24,.06),vec3(.45,.36,.14),vn(p*vec3(30,6,30)));}
 else{ vec3 c1=kind<.5?vec3(.93,.36,.02):kind<1.5?vec3(.82,.18,.015):kind<2.5?vec3(.98,.58,.03):kind<3.5?vec3(.90,.28,.02):vec3(.86,.76,.52);
   alb=c1*(.72+.34*rib);alb=mix(alb,c1*vec3(1.1,1.35,1.4),smoothstep(.55,.75,vn(p*3.+kind))*.45);
   alb*=.9+.2*vn(p*26.);alb=mix(alb,vec3(.98,.80,.34),step(.83,vn(p*44.+7.))*.35);
   alb=mix(alb,vec3(.34,.33,.08),smoothstep(.28,.05,length(p.xz))*step(0.,p.y)*.55);}
 float dif=max(dot(n,L),0.);float sh=1.;{float t=.03;for(int i=0;i<30;i++){float d=map(p+n*.01+L*t).x;sh=min(sh,10.*d/t);t+=clamp(d,.02,.12);if(sh<.02||t>1.6)break;}sh=clamp(sh,0.,1.);}
 float ao=clamp(map(p+n*.09).x/.05,0.,1.)*.45+.55;
 vec3 c=alb*(vec3(.42,.46,.55)*(.6+.4*n.y)*ao+vec3(1.18,1.05,.86)*dif*sh+vec3(.45,.20,.05)*max(-n.y,0.));
 c+=alb*vec3(1.,.7,.4)*pow(1.-max(dot(n,-rd),0.),3.)*.35;
 vec3 rv=reflect(rd,n);c+=vec3(1.,.96,.9)*pow(max(dot(rv,L),0.),36.)*.32*sh*(m.y>1.5?.2:1.);
 c=c/(1.+pow(max(c-.8,0.),vec3(2.))*.8);o=vec4(pow(max(c,0.),vec3(1./1.35)),1.);}`;

const SPR = [];
// 参赛号、姓、颜色种类、重量
const P08 = { no: '08', who: '宋家菜园', k: 1 };
const ROWS = {
  13: { who: '周家瓜棚', k: 0 }, 31: { who: '方姨后院', k: 2 }, '08': { who: '宋家菜园', k: 1 }, 44: { who: '林家阳台', k: 4 }, 25: { who: '赵家坡地', k: 3 },
};
const Y = (slot) => 245 + slot * 205;
const T_GROW = [0.5, 1.5], T_UP = [1.75, 2.4], T_NEW = [3.15, 3.85];
// 每个号在各阶段所处的格子（0 是第一名），负数和 4 以外表示不在榜上
function slotOf(no, t) {
  const up = seg(t, T_UP[0], T_UP[1], ease.move), ins = seg(t, T_NEW[0], T_NEW[1], ease.move);
  if (no === '08') return 2 - 2 * up;
  if (no === '13') return 0 + seg(t, T_UP[0] + 0.05, T_UP[1], ease.move) + ins;
  if (no === '31') return 1 + seg(t, T_UP[0] + 0.1, T_UP[1] + 0.05, ease.move) + ins;
  if (no === '44') return 3 + seg(t, T_NEW[0], T_NEW[1], ease.leave) * 1.9;
  return 1;
}
const weight = (no, t) => no === '08' ? 17.2 + (52.6 - 17.2) * seg(t, T_GROW[0], T_GROW[1], ease.glide) : { 13: 38.5, 31: 29.0, 44: 9.1, 25: 45.3 }[no];
const scaleW = (kg) => 0.2 + 0.8 * Math.sqrt(kg / 52.6);

let wall;
function makeWall(x) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f6f4ee'); g.addColorStop(1, '#e6e1d4'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 13; i++) {
    const px = i * 156 - 20; x.fillStyle = `rgba(150,130,100,${0.05 + 0.08 * hash(i, 1)})`; x.fillRect(px, 0, 156, H);
    x.fillStyle = 'rgba(90,70,45,.45)'; x.fillRect(px, 0, 4, H); x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(px + 4, 0, 3, H);
    for (let k = 0; k < 140; k++) { x.fillStyle = `rgba(110,90,60,${0.05 + 0.10 * hash(i, k, 2)})`; x.fillRect(px + 10 + hash(i, k, 3) * 136, hash(i, k, 4) * H, 1.5 + hash(i, k, 5), 14 + 50 * hash(i, k, 6)); }
    for (const yy of [70, 1010]) { x.fillStyle = '#7c6e60'; x.beginPath(); x.arc(px + 78, yy, 7, 0, 7); x.fill(); }
  }
}
const rrect = (x, a, b, w, h, r, fill) => { x.fillStyle = fill; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
const txt = (x, s, px, py, size, color, weight_ = 700, align = 'left') => { x.fillStyle = color; x.font = `${weight_} ${size}px "Microsoft YaHei"`; x.textAlign = align; x.textBaseline = 'alphabetic'; x.fillText(s, px, py); };

function pumpkin(x, k, cx, base, size, sx = 1, sy = 1, rot = 0) {
  const s = SPR[k], w = size * 1.25 * sx, hh = size * sy;
  x.save(); x.translate(cx, base);
  x.fillStyle = 'rgba(60,35,10,.30)'; x.beginPath(); x.ellipse(-12, -4, w * 0.36, size * 0.085, 0, 0, 7); x.fill();
  x.translate(0, -size * 0.36); x.rotate(rot); x.translate(0, size * 0.36);
  x.drawImage(s, -w / 2, -hh * 0.845, w, hh);
  x.restore();
}

function row(x, no, t, alpha) {
  const slot = slotOf(no, t); if (no === '25' && t < T_NEW[0]) return;
  const r = ROWS[no], rank = Math.round(clamp(slot, 0, 3)) + 1;
  const green = no === '08';
  // 08 号抬起跨行时放大一点、影子更远
  const lift = green ? Math.sin(Math.PI * seg(t, T_UP[0] - 0.08, T_UP[1] + 0.05, (v) => v)) : 0;
  const enter = no === '25' ? (1 - seg(t, T_NEW[0] + 0.25, T_NEW[1] + 0.2, ease.arrive)) : 0;
  const land = green && t > T_UP[1] ? Math.exp(-(t - T_UP[1]) * 7) * Math.sin((t - T_UP[1]) * 30) : 0;
  let py = Y(slot) + land * 14, px = 170 + enter * 1900;
  const exit = no === '44' ? seg(t, T_NEW[0] + 0.1, T_NEW[1] + 0.5, ease.leave) : 0;
  x.save(); x.globalAlpha = alpha;
  x.translate(960 + enter * 1900, py + 88); x.scale(1 + lift * 0.06, 1 + lift * 0.06); x.rotate(exit * 0.14); x.translate(-960, -88);
  x.save(); x.shadowColor = `rgba(70,45,20,${0.28 + lift * 0.15})`; x.shadowBlur = 20 + lift * 40; x.shadowOffsetX = -10 - lift * 20; x.shadowOffsetY = 12 + lift * 30;
  rrect(x, 170, 0, 1580, 176, 26, green ? '#2f7d46' : '#fffdf8'); x.restore();
  // 名次牌
  const medal = ['#f3b61f', '#b9c2cc', '#c9803f', '#d9d1c3'][rank - 1];
  x.fillStyle = medal; x.beginPath(); x.arc(270, 88, 62, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 6; x.beginPath(); x.arc(270, 88, 49, 0, 7); x.stroke();
  txt(x, String(rank), 270, 116, 82, '#ffffff', 700, 'center');
  // 南瓜
  const kg = weight(no, t), grow = green ? Math.sin((t - T_GROW[0]) * 17) * 0.09 * seg(t, T_GROW[0], T_GROW[0] + 0.2) * (1 - seg(t, T_GROW[1], T_GROW[1] + 0.25)) : 0;
  const sz = 225 * scaleW(kg);
  pumpkin(x, r.k, 500, 166, sz, 1 + grow, 1 - grow, green ? land * 0.12 : exit * 5);
  // 号牌和名字
  const ink = green ? '#ffffff' : '#3d2a17';
  rrect(x, 660, 46, 172, 86, 18, green ? '#ffe27a' : '#3d2a17'); txt(x, no + ' 号', 746, 105, 46, green ? '#1f4a2b' : '#fff6e2', 700, 'center');
  txt(x, r.who, 872, 108, 56, ink);
  // 重量
  const bar = kg / 52.6; rrect(x, 1240, 122, 460, 16, 8, green ? 'rgba(255,255,255,.25)' : '#efe7d8'); rrect(x, 1240, 122, 460 * bar, 16, 8, green ? '#ffe27a' : '#ef7a14');
  txt(x, kg.toFixed(1), 1612, 92, 82, ink, 700, 'right'); txt(x, 'kg', 1626, 92, 44, ink, 400);
  x.restore();
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '称重榜', from: 0, to: DUR, what: '08 号南瓜猛长，连跨两行到第一；25 号插进第二，最后一名被挤下榜', hero: '南瓜榜单', cam: '定机', why: '重量变了名次才变' }],
  events: [{ t: T_GROW[0], what: '08 号开始长' }, { t: T_UP[0], what: '上移两行' }, { t: T_UP[1], what: '落到第一' }, { t: T_NEW[0], what: '25 号插入' }],
  async load() {
    const G = gl(1000, 800), P = G.program(FRAG);
    const grab = (kind, mask) => { G.pass(P, null, { kind, mask }); const c = document.createElement('canvas'); c.width = 1000; c.height = 800; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(G.canvas, 0, 0); return [c, g.getImageData(0, 0, 1000, 800)]; };
    for (let k = 0; k < 5; k++) {
      // 多取几次偏移的遮罩做抗锯齿
      const [c, col] = grab(k, 0), [, m] = grab(k, 1);
      for (let i = 0; i < col.data.length; i += 4) col.data[i + 3] = m.data[i];
      c.getContext('2d').putImageData(col, 0, 0);
      const half = document.createElement('canvas'); half.width = 500; half.height = 400; const hg = half.getContext('2d'); hg.imageSmoothingQuality = 'high'; hg.drawImage(c, 0, 0, 500, 400);
      SPR[k] = half;
    }
    wall = document.createElement('canvas'); wall.width = W; wall.height = H; makeWall(wall.getContext('2d'));
  },
  shutter: (t) => ((t > T_UP[0] && t < T_UP[1]) || (t > T_NEW[0] && t < T_NEW[1] + 0.3) ? 4 : 1),
  draw(x, t) {
    x.imageSmoothingQuality = 'high';
    const thud = t > T_UP[1] ? Math.exp(-(t - T_UP[1]) * 9) * Math.sin((t - T_UP[1]) * 45) * 9 : 0;
    x.drawImage(wall, 0, 0);
    // 太阳斜打下来的屋檐影子
    x.fillStyle = 'rgba(120,100,140,.10)'; x.beginPath(); x.moveTo(1500, 0); x.lineTo(1920, 0); x.lineTo(1920, 620); x.closePath(); x.fill();
    x.save(); x.translate(0, thud);
    // 招牌
    x.save(); x.shadowColor = 'rgba(70,45,20,.35)'; x.shadowBlur = 18; x.shadowOffsetY = 10; rrect(x, 170, 62, 900, 128, 22, '#8a4f22'); x.restore();
    x.strokeStyle = 'rgba(255,230,190,.55)'; x.lineWidth = 5; x.strokeRect(188, 80, 864, 92);
    txt(x, '南瓜大赛 · 称重榜', 620, 150, 66, '#fff3da', 700, 'center');
    txt(x, '数据示意', 1750, 170, 36, '#7a5a3a', 400, 'right');
    // 行：没动的先画并略压暗，移动中的 08 号盖在最上面
    const moving = t > T_UP[0] && t < T_UP[1];
    for (const no of ['44', '31', '13', '25']) row(x, no, t, 1);
    if (moving) { x.fillStyle = 'rgba(240,236,226,.32)'; for (const no of ['13', '31', '44']) x.fillRect(170, Y(slotOf(no, t)), 1580, 176); }
    row(x, '08', t, 1);
    // 落地扬起的土屑
    if (t > T_UP[1] && t < T_UP[1] + 0.6) { const a = t - T_UP[1]; for (let i = 0; i < 44; i++) { const side = i % 2 ? 1 : -1; const px = 960 + side * (790 + a * (60 + 240 * hash(i, 1))), py = Y(0) + 176 - hash(i, 2) * 40 - a * 130 * hash(i, 3) + a * a * 300; x.fillStyle = `rgba(150,110,60,${1 - a / 0.6})`; x.beginPath(); x.arc(side > 0 ? Math.min(px, 1900) : Math.max(px, 20), py, 4 + 7 * hash(i, 4), 0, 7); x.fill(); } }
    // 冠军绶带
    const k = seg(t, T_UP[1] + 0.12, T_UP[1] + 0.45, (v) => v);
    if (k > 0) { x.save(); x.translate(1205, Y(0) + 24); const s = 1 + 1.4 * (1 - ease.arrive(k)); x.scale(s, s); x.rotate(-0.16); x.globalAlpha = Math.min(1, k * 2.5);
      x.fillStyle = '#d42a2a'; for (const d of [-1, 1]) { x.beginPath(); x.moveTo(d * 14, 26); x.lineTo(d * 58, 122); x.lineTo(d * 34, 108); x.lineTo(d * 14, 128); x.lineTo(d * 2, 40); x.fill(); }
      x.fillStyle = '#f3b61f'; x.beginPath(); for (let i = 0; i < 32; i++) { const a = i / 32 * 6.283, r = i % 2 ? 62 : 72; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill();
      x.fillStyle = '#d42a2a'; x.beginPath(); x.arc(0, 0, 52, 0, 7); x.fill(); txt(x, '冠军', 0, 14, 40, '#fff3da', 700, 'center'); x.restore(); }
    x.restore();
    // 长大时的喷壶水滴
    const wet = seg(t, 0.2, 0.45) * (1 - seg(t, 1.2, 1.45));
    if (wet > 0) { x.save(); x.translate(640, Y(2) - 40 + thud); x.rotate(-0.5); x.globalAlpha = wet; rrect(x, -10, -50, 130, 100, 24, '#3f8fd0'); x.strokeStyle = '#3f8fd0'; x.lineWidth = 16; x.beginPath(); x.arc(125, -4, 46, -1.6, 1.6); x.stroke(); x.fillStyle = '#3f8fd0'; x.beginPath(); x.moveTo(0, -4); x.lineTo(-96, 6); x.lineTo(-92, 28); x.lineTo(0, 30); x.fill(); rrect(x, -116, -6, 26, 46, 8, '#2d6c9f'); x.restore();
      for (let i = 0; i < 34; i++) { const a = ((t * 1.9 + hash(i, 1)) % 1); const sx = 640 - 108 * Math.cos(0.5) - a * (110 + 60 * hash(i, 2)), sy = Y(2) - 8 + a * a * 120 + a * 20; x.fillStyle = `rgba(52,140,214,${wet * (1 - a * 0.5)})`; x.beginPath(); x.ellipse(sx + hash(i, 3) * 10, sy, 4, 8, 0.6, 0, 7); x.fill(); } }
    // 掉下榜的小瓜滚出画面
    if (t > T_NEW[0] + 0.35) { const a = t - T_NEW[0] - 0.35; pumpkin(x, 4, 500 - a * 420, 1070 - Math.abs(Math.sin(a * 6)) * 70 * Math.exp(-a), 225 * scaleW(9.1), 1, 1, -a * 7); }
  },
};
