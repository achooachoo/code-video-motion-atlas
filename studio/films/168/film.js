// 168 胶片灼烧过片：一卷夏天海滩的小胶片从太阳处烧穿，接上同一机位的雪天
import { gl } from '/kit/gl.js';
import { seg, ease, keys, lerp, clamp, hash, layer } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5.5;
const TAU = Math.PI * 2;
const BURN = 2.3;                                    // 开始烧的时刻
const SUNX = 1430, SUNY = 215, HOR = 500;

const blobPath = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
const fillPoly = (c, pts, col) => { blobPath(c, pts); c.fillStyle = col; c.fill(); };
function disc(c, x, y, rx, ry, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
function glow(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
const lin = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, col]) => g.addColorStop(p, col)); return g; };

// ---------- 远景：天、灯塔、海、沙（按季节换颜色，位置完全一样） ----------
const backdrop = (win) => layer('bg' + win, W, H, (c) => {
  c.fillStyle = lin(c, 0, 0, 0, HOR, win ? [[0, '#8fa2b8'], [1, '#e3e8ee']] : [[0, '#2f86d6'], [0.7, '#8fd0f2'], [1, '#e8f7f2']]); c.fillRect(0, 0, W, HOR);
  if (!win) { glow(c, SUNX, SUNY, 520, '255,238,170', 0.9); disc(c, SUNX, SUNY, 72, 72, '#fffbe0'); }
  else { glow(c, SUNX, SUNY, 260, '255,255,255', 0.75); disc(c, SUNX, SUNY, 58, 58, 'rgba(255,255,255,0.8)'); }
  for (let i = 0; i < (win ? 60 : 16); i++) {
    const x = hash(i * 4 + (win ? 500 : 0)) * W, y = 40 + hash(i * 4 + 1 + (win ? 500 : 0)) * (win ? 360 : 300), r = 50 + hash(i * 4 + 2) * (win ? 190 : 80);
    c.save(); c.translate(x, y); c.scale(1.9, 0.6); glow(c, 0, 0, r, win ? (i % 3 ? '238,242,247' : '130,146,168') : '255,255,255', win ? 0.55 : 0.8); c.restore();
  }
  // 远处岬角和灯塔
  fillPoly(c, [[1500, HOR], [1580, 446], [1670, 420], [1770, 430], [1920, 392], [1920, HOR]], win ? '#77879c' : '#4f8f6a');
  if (win) fillPoly(c, [[1580, 446], [1670, 420], [1770, 430], [1920, 392], [1920, 418], [1770, 456], [1670, 444]], '#f2f6fb');
  fillPoly(c, [[1682, 424], [1694, 270], [1734, 270], [1746, 424]], '#fbf7ee');
  c.fillStyle = win ? '#a3434a' : '#d8362f'; c.fillRect(1691, 304, 46, 30); c.fillRect(1687, 368, 54, 30); c.fillRect(1686, 246, 56, 10); fillPoly(c, [[1688, 246], [1714, 210], [1740, 246]], win ? '#f4f8ff' : '#d8362f');
  c.fillStyle = win ? '#ffe9a8' : '#4a6a82'; c.fillRect(1700, 256, 28, 16);
  // 海
  c.fillStyle = lin(c, 0, HOR, 0, 760, win ? [[0, '#5d7288'], [1, '#8ea6b4']] : [[0, '#0b6f9e'], [0.5, '#14a7ae'], [1, '#86e0cf']]); c.fillRect(0, HOR, W, 280);
  // 沙滩 / 雪地
  c.beginPath(); c.moveTo(0, 742); c.bezierCurveTo(480, 700, 900, 776, 1340, 736); c.bezierCurveTo(1600, 714, 1800, 748, 1920, 728); c.lineTo(1920, H); c.lineTo(0, H); c.closePath();
  c.fillStyle = lin(c, 0, 720, 0, H, win ? [[0, '#e9eff7'], [0.35, '#fbfdff'], [1, '#d3deee']] : [[0, '#d9b377'], [0.2, '#f3d69c'], [1, '#e7bd74']]); c.fill();
  for (let i = 0; i < 9000; i++) { const x = hash(i * 2 + 3) * W, y = 752 + hash(i * 2 + 4) * 330; c.fillStyle = hash(i) > 0.5 ? (win ? 'rgba(255,255,255,0.9)' : 'rgba(255,240,200,0.8)') : (win ? 'rgba(140,166,204,0.35)' : 'rgba(150,100,40,0.35)'); c.fillRect(x, y, 3, 2); }
  for (let i = 0; i < 9; i++) { const x = 1010 + i * 62 + (i % 2) * 30, y = 1060 - i * 34, s = 1 - i * 0.06; disc(c, x, y, 17 * s, 9 * s, win ? 'rgba(120,148,190,0.5)' : 'rgba(146,96,42,0.4)'); }
});

function sea(c, win, t) {
  // 一排排细碎反光和推上来的浪沫
  for (let i = 0; i < 420; i++) {
    const v = hash(i * 3 + 1), y = HOR + 4 + v * v * 225, x = ((hash(i * 3) * 2200 + t * (8 + v * 40) * (i % 2 ? 1 : -1)) % 2200 + 2200) % 2200 - 140;
    const tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7);
    c.strokeStyle = win ? `rgba(226,238,246,${0.10 + tw * 0.14})` : `rgba(255,255,255,${0.14 + tw * 0.42})`; c.lineWidth = 1.5 + v * 3;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8 + v * 40, y); c.stroke();
  }
  if (!win) for (let i = 0; i < 90; i++) { const x = SUNX + (hash(i + 4) - 0.5) * (90 + (i % 30) * 12), y = HOR + 6 + (i % 30) * 7.4, a = Math.max(0, Math.sin(t * 7 + i * 2.1)); c.fillStyle = `rgba(255,250,210,${a})`; c.fillRect(x, y, 16 + hash(i) * 30, 3); }
  for (let k = 0; k < 3; k++) {
    const ph = (t * 0.34 + k / 3) % 1, y = 645 + ph * 112, a = Math.sin(ph * Math.PI);
    c.strokeStyle = `rgba(255,255,255,${(win ? 0.55 : 0.92) * a})`; c.lineWidth = 3 + ph * 11; c.beginPath();
    for (let x = -20; x <= 1940; x += 28) { const yy = y + Math.sin(x * 0.011 + k * 2 + t * 1.3) * 11 + Math.sin(x * 0.037 + k) * 4 + (x > 1300 ? -14 : 0); x < 0 ? c.moveTo(x, yy) : c.lineTo(x, yy); }
    c.stroke();
  }
  if (win) for (let i = 0; i < 26; i++) { const v = hash(i * 7 + 2), y = 540 + v * 170, x = (hash(i * 7) * 2000 + t * 9) % 2000 - 40, s = 14 + v * 52; disc(c, x, y + s * 0.09, s, s * 0.17, '#9db6c6'); disc(c, x, y, s, s * 0.15, '#f4f9ff'); }
}
function sail(c, win, t) {
  const x = 1140 + t * 16, y = HOR + 10 + Math.sin(t * 2) * 2;
  if (win) return;
  fillPoly(c, [[x, y - 82], [x + 2, y - 8], [x + 46, y - 8]], '#ffffff'); fillPoly(c, [[x - 5, y - 64], [x - 36, y - 8], [x - 5, y - 8]], '#ff7a45'); fillPoly(c, [[x - 46, y - 3], [x + 52, y - 3], [x + 34, y + 12], [x - 30, y + 12]], '#31405c');
}
function umbrella(c, win, t) {
  const cx = 560, top = 248, px = 640, py = 965;
  disc(c, 560, 972, 310, 52, win ? 'rgba(112,142,188,0.34)' : 'rgba(128,78,30,0.38)');
  c.strokeStyle = '#e9e3d6'; c.lineWidth = 20; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx + 8, top + 40); c.lineTo(px, py); c.stroke();
  c.strokeStyle = '#a79c8a'; c.lineWidth = 6; c.beginPath(); c.moveTo(cx + 14, top + 40); c.lineTo(px + 6, py); c.stroke();
  if (win) {
    // 收拢的伞，顶着一层雪
    fillPoly(c, [[cx, top - 6], [cx + 64, 500], [cx + 46, 640], [cx + 24, 610], [cx - 4, 660], [cx - 34, 600], [cx - 56, 505]], '#b8323a');
    fillPoly(c, [[cx, top - 6], [cx - 14, 640], [cx - 4, 660], [cx + 14, 620]], '#f1ece2');
    fillPoly(c, [[cx, top - 6], [cx + 30, 420], [cx + 44, 636], [cx + 24, 610]], '#d9d5cc');
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(cx - 6, top - 14); c.quadraticCurveTo(cx + 40, top + 80, cx + 30, top + 150); c.quadraticCurveTo(cx + 6, top + 110, cx - 8, top + 130); c.quadraticCurveTo(cx - 34, top + 100, cx - 26, top + 122); c.quadraticCurveTo(cx - 36, top + 60, cx - 6, top - 14); c.fill();
    c.strokeStyle = '#3d4a63'; c.lineWidth = 9; c.beginPath(); c.moveTo(cx - 40, 555); c.lineTo(cx + 54, 548); c.stroke();
  } else {
    const R = 345, rim = (i) => { const u = i / 8, x = cx - R + u * 2 * R, y = 445 + Math.sin(u * Math.PI) * 58 + Math.sin(t * 6 + i * 1.3) * 5; return [x, y]; };
    for (let i = 0; i < 8; i++) {
      const a = rim(i), b = rim(i + 1);
      c.beginPath(); c.moveTo(cx, top); c.quadraticCurveTo(lerp(cx, a[0], 0.72), top + 30, ...a); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 34, ...b); c.quadraticCurveTo(lerp(cx, b[0], 0.72), top + 30, cx, top);
      c.fillStyle = i % 2 ? lin(c, 0, top, 0, 500, [[0, '#ffffff'], [1, '#f0e6d2']]) : lin(c, 0, top, 0, 500, [[0, '#ff5b4a'], [1, '#d8232b']]); c.fill();
    }
    c.fillStyle = 'rgba(90,20,20,0.12)'; c.beginPath(); c.moveTo(cx, top); c.quadraticCurveTo(cx - 260, top + 20, ...rim(0)); c.lineTo(...rim(3)); c.closePath(); c.fill();
    disc(c, cx, top - 6, 11, 16, '#e9e3d6');
  }
}
function chair(c, win) {
  disc(c, 1010, 975, 190, 34, win ? 'rgba(112,142,188,0.34)' : 'rgba(128,78,30,0.36)');
  c.strokeStyle = win ? '#8a5c38' : '#b8743a'; c.lineWidth = 17; c.lineCap = 'round';
  for (const [a, b] of [[[900, 700], [1110, 965]], [[1085, 800], [905, 968]], [[905, 870], [1150, 868]]]) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }
  for (let i = 0; i < 6; i++) {
    const x0 = 898 + i * 22;
    c.strokeStyle = i % 2 ? '#fff6e2' : win ? '#2f6f86' : '#0e93b8'; c.lineWidth = 23;
    c.beginPath(); c.moveTo(x0, 708); c.quadraticCurveTo(x0 + 34, 860, x0 + 120, 884); c.stroke();
  }
  if (win) { c.strokeStyle = '#ffffff'; c.lineWidth = 34; c.beginPath(); c.moveTo(900, 704); c.lineTo(1022, 702); c.stroke(); c.beginPath(); c.moveTo(948, 838); c.quadraticCurveTo(1000, 880, 1110, 866); c.stroke(); }
}
function ball(c, t) {
  const k = seg(t, 0, 2.7, ease.linear), x = lerp(1720, 1330, ease.glide(k)), bounce = Math.abs(Math.sin(t * 4.2)) * 90 * Math.max(0, 1 - t / 2.6), y = 920 - bounce, r = 78;
  disc(c, x, 1000, r * (1 - bounce / 260), 16, 'rgba(128,78,30,0.4)');
  c.save(); c.translate(x, y); c.rotate(-(1720 - x) / r);
  const cols = ['#ff3d3d', '#fff8ec', '#ffc61f', '#fff8ec', '#2378e8', '#fff8ec'];
  cols.forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, (i / 6) * TAU, ((i + 1) / 6) * TAU); c.closePath(); c.fill(); });
  disc(c, 0, 0, 14, 14, '#fff8ec');
  c.restore();
  const g = c.createRadialGradient(x + 26, y - 30, 5, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(70,30,10,0.38)'); disc(c, x, y, r, r, g);
}
function bucket(c, x, y, rot, s = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  fillPoly(c, [[-52, -58], [52, -58], [38, 46], [-38, 46]], lin(c, -52, 0, 52, 0, [[0, '#b31d24'], [0.65, '#f4433c'], [1, '#c0262a']]));
  disc(c, 0, -58, 54, 13, '#ff6b5e'); disc(c, 0, -58, 44, 8, '#8c161c');
  c.strokeStyle = '#e8e3da'; c.lineWidth = 6; c.beginPath(); c.arc(0, -52, 56, 0.15, Math.PI - 0.15, true); c.stroke();
  c.restore();
}
function snowman(c, t) {
  const x = 1420;
  disc(c, x - 10, 1000, 150, 26, 'rgba(112,142,188,0.4)');
  const ballS = (cx, cy, r) => { const g = c.createRadialGradient(cx + r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r * 1.15); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#f0f5fc'); g.addColorStop(1, '#b7c8e2'); disc(c, cx, cy, r, r, g); };
  ballS(x, 902, 108); ballS(x, 760, 76); ballS(x, 660, 54);
  const nod = Math.sin(Math.max(0, t - 3.9) * 9) * 0.16 * Math.exp(-Math.max(0, t - 3.9) * 2.2);
  bucket(c, x + nod * 60, 590, 0.16 + nod, 0.85);
  disc(c, x - 20, 650, 6, 7, '#22242c'); disc(c, x + 16, 650, 6, 7, '#22242c');
  fillPoly(c, [[x - 4, 664], [x - 70, 678], [x - 4, 682]], '#ff8a1f');
  for (const yy of [736, 766, 796]) disc(c, x - 8, yy, 8, 8, '#2a2d36');
  c.strokeStyle = '#1f7a8c'; c.lineWidth = 24; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 48, 706); c.quadraticCurveTo(x, 728, x + 48, 706); c.stroke();
  const flap = Math.sin(t * 6) * 10;
  c.beginPath(); c.moveTo(x + 36, 716); c.quadraticCurveTo(x + 76, 738 + flap, x + 118, 726 + flap * 1.8); c.stroke();
  c.strokeStyle = '#5b3a24'; c.lineWidth = 10; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 62, 752); c.lineTo(x + s * 150, 700 - (s > 0 ? Math.sin(t * 2.4) * 10 : 0)); c.stroke(); }
}
function scene(c, win, t) {
  c.clearRect(0, 0, W, H);
  c.drawImage(backdrop(win), 0, 0);
  sail(c, win, t);
  sea(c, win, t);
  // 沙滩重新盖住越界的浪
  c.save(); c.beginPath(); c.moveTo(0, 764); c.bezierCurveTo(480, 722, 900, 798, 1340, 758); c.bezierCurveTo(1600, 736, 1800, 770, 1920, 750); c.lineTo(1920, H); c.lineTo(0, H); c.closePath(); c.clip(); c.drawImage(backdrop(win), 0, 0); c.restore();
  umbrella(c, win, t);
  chair(c, win);
  if (!win) { ball(c, t); bucket(c, 250, 960, -0.05); c.strokeStyle = '#f2b01e'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(322, 1010); c.lineTo(392, 880); c.stroke(); disc(c, 316, 1018, 28, 18, '#f2b01e'); }
  else {
    snowman(c, t);
    for (let i = 0; i < 420; i++) {
      const d = hash(i * 5 + 2), v = 50 + d * 130, y = ((hash(i * 5 + 1) * 1180 + t * v) % 1180) - 40, x = ((hash(i * 5) * 2100 + Math.sin(t * 1.4 + i) * 22 - t * 24 * d) % 2100 + 2100) % 2100 - 90;
      disc(c, x, y, 1.8 + d * d * 5.5, 1.8 + d * d * 5.5, `rgba(255,255,255,${0.55 + d * 0.4})`);
    }
  }
}

// ---------- 胶片：片门、齿孔、颗粒、灼烧 ----------
const FRAG = `
uniform sampler2D A,B; uniform vec2 R; uniform float T,frame,flick; uniform vec2 weave; out vec4 o;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.13+7.)*.28+vn(p*4.7+19.)*.17;}
float box(vec2 p,vec2 c,vec2 half_,float r){vec2 q=abs(p-c)-half_+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
// 起泡：几颗提前烧穿的小圆
float blister(vec2 p){float m=0.;vec2 g=p/115.,i=floor(g);for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 c=i+vec2(a,b);if(h(c+3.)<.62)continue;vec2 q=c+vec2(h(c),h(c+9.));float r=.16+.3*h(c+5.);m=max(m,smoothstep(r,r*.55,length(g-q)));}return m;}
float arrive(vec2 p){
 float d=length((p-vec2(${SUNX}.,${SUNY}.))*vec2(.9,1.12))/1650.;
 return ${BURN}+d*.80+(fbm(p/260.)-.5)*.34+(fbm(p/61.)-.5)*.07-blister(p)*.10;}
vec3 grade(vec3 c,float win){
 float l=dot(c,vec3(.3,.59,.11));
 if(win<.5){c=mix(vec3(l),c,.93);c=c*vec3(1.05,1.0,.92)+vec3(.045,.028,.008);}
 else{c=mix(vec3(l),c,.86);c=c*vec3(.99,1.0,1.04)+vec3(.02,.025,.035);}
 return c;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);      // 画面像素，原点在左上
 vec2 q=p+weave;
 vec2 heat=vec2(0);float tA=arrive(q);float a=T-tA;
 if(a>-.22&&a<.3)heat=(vec2(fbm(q/34.+T*9.),fbm(q/34.+31.+T*9.))-.5)*26.*smoothstep(-.22,0.,a)*smoothstep(.3,.05,a);
 vec2 uv=(q+heat-vec2(960,540))/1.012+vec2(960,540);
 vec2 tx=vec2(uv.x,uv.y)/R;
 vec3 sa=grade(texture(A,tx).rgb,0.),sb=grade(texture(B,tx).rgb,1.);
 vec3 c=sa;
 if(a>-.20){
  // 先泛红，再焦黄起皱，最后烧成白
  float red=smoothstep(-.20,-.03,a);
  c=mix(sa,sa*vec3(1.35,.52,.30)+vec3(.30,.0,.0),red);
  float scorch=smoothstep(-.055,-.018,a)*smoothstep(.004,-.012,a);
  c=mix(c,vec3(.24,.05,.015),scorch*(.55+.45*fbm(q/9.)));
  if(a>0.){
   vec3 hot=mix(vec3(.96,.27,.02),vec3(1.,.78,.14),smoothstep(0.,.035,a));
   hot=mix(hot,vec3(1.,.985,.88),smoothstep(.035,.085,a));
   float grainy=fbm(q/15.+T*3.);hot*=.93+.12*grainy;
   float cool=smoothstep(.11,.34,a);
   vec3 after=sb+vec3(.55,.22,.03)*smoothstep(.55,.11,a)+vec3(.35,.3,.2)*smoothstep(.34,.11,a);
   c=mix(hot,after,cool);
  }else c+=vec3(.55,.20,.0)*smoothstep(-.035,0.,a);
 }
 // 火口前方的漏光
 float leak=smoothstep(${BURN - 0.25},${BURN},T)*smoothstep(${BURN + 1.3},${BURN + 0.5},T);
 c+=vec3(.55,.20,.03)*leak*exp(-length(p-vec2(${SUNX}.,${SUNY}.))/360.)*.8;
 // 颗粒、灰尘、划痕、闪烁
 c*=flick;
 c+=(h(q*.71+frame*13.7)+h(q*.37+frame*7.1)-1.)*.085;
 for(int i=0;i<2;i++){float fx=h(vec2(floor(frame/5.),float(i)+2.))*R.x;float on=step(.72,h(vec2(floor(frame/5.),float(i)+7.)));
  c+=vec3(.22)*on*smoothstep(1.6,.4,abs(p.x-fx-sin(p.y*.008+frame)*2.));}
 for(int i=0;i<7;i++){vec2 d=vec2(h(vec2(frame,float(i))),h(vec2(float(i),frame+4.)))*R;float r=2.+5.*h(vec2(frame+float(i),9.));
  float m=smoothstep(r,r*.4,length((p-d)*vec2(1.,.6+h(vec2(frame,float(i)+2.)))+vec2(vn(p/7.)*4.)));c=mix(c,vec3(.12,.08,.05),m*.8);}
 vec2 v=(p-vec2(1010,540))/vec2(1500,1000);c*=1.-.62*dot(v,v);
 // 片门和齿孔
 float gate=box(p+weave*.5,vec2(1037,540),vec2(853,508),46.);
 vec3 film=vec3(.055,.034,.024)+(h(p+frame)-.5)*.02;
 film+=vec3(.5,.18,.04)*leak*exp(-length(p-vec2(${SUNX}.,0.))/420.);
 c=mix(c,film,smoothstep(-5.,5.,gate));
 float hy=mod(p.y+weave.y*.8+60.,360.)-180.;
 float hole=box(vec2(p.x+weave.x*.5,hy),vec2(92,0),vec2(46,64),18.);
 vec3 lamp=vec3(1.,.93,.80)*(.94+.06*flick);
 c=mix(lamp,c,smoothstep(-2.,2.,hole));
 c+=vec3(.5,.28,.1)*exp(-max(hole,0.)/9.)*.35*step(0.,hole);
 o=vec4(clamp(c,0.,1.),1.);}
`;

let G, prog, ta, tb, ca, cb;
function upload(tex, src) {
  const g = G.g; g.bindTexture(g.TEXTURE_2D, tex.tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '胶片过片',
  shots: [{ t: 0, name: '夏天海滩' }, { t: BURN + 0.4, name: '雪天海滩' }],
  events: [{ t: BURN - 0.15, name: '太阳处泛红' }, { t: BURN, name: '胶片烧穿' }, { t: 3.9, name: '雪人头上的桶晃一下' }],
  async load() {
    G = gl(W, H); prog = G.program(FRAG);
    ca = document.createElement('canvas'); ca.width = W; ca.height = H; cb = document.createElement('canvas'); cb.width = W; cb.height = H;
    ta = G.image(ca); tb = G.image(cb);
  },
  draw(ctx, t) {
    const frame = Math.round(t * FPS);
    if (t < BURN + 1.4) { scene(ca.getContext('2d'), 0, t); upload(ta, ca); }
    if (t > BURN - 0.4) { scene(cb.getContext('2d'), 1, t); upload(tb, cb); }
    const weave = [(hash(frame * 3.1) - 0.5) * 5 + Math.sin(t * 3.1) * 1.5, (hash(frame * 7.7) - 0.5) * 6];
    G.pass(prog, null, { A: ta, B: tb, T: t, frame, weave, flick: 0.985 + hash(frame * 1.9) * 0.035 });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
