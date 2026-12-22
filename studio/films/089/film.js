// 089 移焦：下雨天隔着窗。先是玻璃上的水珠清楚，街上只是一团红；大水珠里倒映着那把伞。
// 焦点越过马路，撑红伞的人清楚了，抬头朝这扇窗挥手，水珠化成柔光斑。
import { seg, ease, lerp, keys, hash, layer, smooth, clamp } from '/kit/lib.js';
import { gl } from '/kit/gl.js';

const W = 1920, H = 1080, DUR = 5.8;
const focusAt = (t) => seg(t, 1.75, 2.5, ease.move);              // 0 对在玻璃上，1 对在街对面
const personX = (t) => keys(t, [[0, 1500], [2.55, 1130, ease.arrive]]);

const poly = (g, pts, fill) => { g.fillStyle = fill; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); };
const rr = (g, x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const grad = (g, x0, y0, x1, y1, ...stops) => { const f = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => f.addColorStop(i / (stops.length - 1), c)); return f; };

// ── 街对面（只画一次的底）──
function street(g) {
  g.fillStyle = grad(g, 0, 0, 0, 300, '#c9d6e2', '#e6ecef'); g.fillRect(0, 0, W, H);
  const house = (x, w, top, wall, trim) => {
    g.fillStyle = grad(g, 0, top, 0, 780, wall[0], wall[1]); g.fillRect(x, top, w, 790 - top);
    rr(g, x - 6, top - 14, w + 12, 26, 6, trim);
    for (let y = top + 46; y < 280; y += 170) for (let i = 0; i < 3; i++) {
      const wx = x + 50 + i * (w - 100) / 3 + 14, ww = (w - 100) / 3 - 46;
      rr(g, wx - 9, y - 9, ww + 18, 134, 6, trim); rr(g, wx, y, ww, 116, 3, hash(x, y, i) > 0.62 ? grad(g, 0, y, 0, y + 116, '#ffe2a6', '#f5b866') : grad(g, wx, y, wx + ww, y + 116, '#7f94a8', '#b9cbd8', '#6f8499'));
      g.fillStyle = trim; g.fillRect(wx + ww / 2 - 3, y, 6, 116); g.fillRect(wx, y + 52, ww, 6);
      rr(g, wx - 14, y + 122, ww + 28, 14, 4, trim);
    }
  };
  house(-40, 660, 40, ['#d9a24a', '#c48a35'], '#f4ead2');
  house(620, 760, -30, ['#8fae98', '#6f907c'], '#eef1e4');
  house(1380, 600, 90, ['#c9765f', '#ab5a47'], '#f3e3d6');
  // 三家店
  const shop = (x, w, frame, a, b) => {
    rr(g, x, 470, w, 320, 8, frame);
    rr(g, x + 24, 500, w - 190, 250, 4, grad(g, 0, 500, 0, 750, '#ffedbd', '#f3bd6c'));
    rr(g, x + w - 140, 505, 112, 285, 6, grad(g, 0, 500, 0, 790, '#ffe2a2', '#d89a52'));
    g.strokeStyle = frame; g.lineWidth = 12; g.strokeRect(x + w - 140, 505, 112, 285);
    for (let i = 1; i < 3; i++) { g.fillStyle = frame; g.fillRect(x + 24 + i * (w - 190) / 3 - 5, 500, 10, 250); }
    // 雨棚
    for (let i = 0; i < Math.ceil(w / 66); i++) {
      const sx = x - 14 + i * 66, c = i % 2 ? b : a;
      poly(g, [[sx, 402], [sx + 66, 402], [sx + 70, 484], [sx - 4, 484]], c);
      g.fillStyle = c; g.beginPath(); g.arc(sx + 33, 483, 37, 0, Math.PI); g.fill();
    }
    g.fillStyle = 'rgba(40,30,20,.18)'; g.fillRect(x, 520, w, 22);
  };
  shop(20, 540, '#5a3d2e', '#f7efe0', '#d3542f'); shop(690, 610, '#2f4f46', '#f4f2e6', '#3f7d6a'); shop(1420, 520, '#4a3550', '#f6e9dc', '#6f5a93');
  // 橱窗里的面包、花、书
  for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? '#b9712f' : '#d08a3c'; g.beginPath(); g.ellipse(80 + (i % 6) * 56, 590 + Math.floor(i / 6) * 62, 24, 15, -0.2, 0, 7); g.fill(); g.fillStyle = '#8a5524'; g.fillRect(56 + (i % 6) * 56, 606 + Math.floor(i / 6) * 62, 52, 6); }
  for (let i = 0; i < 70; i++) { const x = 725 + hash(1, i) * 400, y = 640 + hash(2, i) * 90; g.fillStyle = '#3f6b3a'; g.fillRect(x - 2, y, 4, 46); g.fillStyle = ['#e8506a', '#f6c343', '#ffffff', '#c96bd0', '#ff8a4c'][i % 5]; g.beginPath(); g.arc(x, y, 11 + 6 * hash(3, i), 0, 7); g.fill(); }
  for (let i = 0; i < 6; i++) rr(g, 712 + i * 72, 728, 62, 56, 8, '#8c6b52');
  for (let r = 0; r < 3; r++) for (let i = 0, x = 1450; x < 1765; i++) { const w = 14 + 14 * hash(r, i), h = 48 + 20 * hash(i, r); rr(g, x, 590 + r * 76 - h, w, h, 2, ['#7a3b3b', '#2f5d7c', '#c9a14a', '#4f7a52', '#e6dccb'][(i + r) % 5]); x += w + 3; }
  // 路灯杆、邮筒似的消防栓
  g.fillStyle = '#2d3742'; g.fillRect(580, 180, 20, 640); rr(g, 556, 130, 68, 70, 16, '#2d3742'); rr(g, 566, 142, 48, 46, 10, '#ffe6b0');
  // 人行道和湿路面
  g.fillStyle = grad(g, 0, 788, 0, 862, '#9aa3ab', '#c3cad0'); g.fillRect(0, 788, W, 76);
  g.strokeStyle = 'rgba(70,80,90,.35)'; g.lineWidth = 3; for (let x = -80; x < W + 200; x += 130) { g.beginPath(); g.moveTo(x, 790); g.lineTo(x - 36, 862); g.stroke(); }
  g.fillStyle = '#5d666e'; g.fillRect(0, 862, W, 16);
  g.fillStyle = grad(g, 0, 878, 0, H, '#8793a0', '#4f5b68'); g.fillRect(0, 878, W, H - 878);
}

// ── 红伞和人（脚下是 0,0）──
function person(g, t) {
  const walk = 1 - seg(t, 2.1, 2.55), step = Math.sin(t * 8.4) * walk, look = seg(t, 2.75, 3.1), wave = seg(t, 3.05, 3.4);
  g.save(); g.translate(personX(t), 848 - Math.abs(step) * 8);
  g.fillStyle = 'rgba(20,30,40,.3)'; g.beginPath(); g.ellipse(6, 4, 120, 17, 0, 0, 7); g.fill();
  for (const s of [-1, 1]) { const dx = s * 28 + s * step * 26; g.strokeStyle = '#2b3450'; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * 22, -170); g.lineTo(dx, -36); g.stroke(); rr(g, dx - 25, -48, 48, 48, [14, 18, 8, 8], '#3a2b28'); }
  // 风衣
  poly(g, [[-62, -350], [62, -350], [104, -132], [-104, -132]], grad(g, -100, 0, 100, 0, '#f6e7c4', '#e8d09a', '#c9ad74'));
  g.strokeStyle = '#b4955c'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -340); g.lineTo(4, -134); g.stroke();
  rr(g, -74, -256, 148, 22, 8, '#9c7b45'); for (const y of [-318, -288, -208, -176]) { g.fillStyle = '#7a5d33'; g.beginPath(); g.arc(18, y, 6, 0, 7); g.fill(); }
  // 头
  g.save(); g.translate(0, -402); g.rotate(-0.1 * look);
  g.fillStyle = '#4a2c22'; g.beginPath(); g.arc(0, -2, 62, 0, 7); g.fill(); rr(g, -62, -4, 124, 52, 22, '#4a2c22');
  g.fillStyle = '#ffd9bd'; g.beginPath(); g.ellipse(0, 6, 46, 50, 0, 0, 7); g.fill();
  g.fillStyle = '#4a2c22'; g.beginPath(); g.moveTo(-50, -4); g.quadraticCurveTo(-20, -66, 52, -16); g.quadraticCurveTo(12, -26, -50, -4); g.fill();
  const ey = 8 - 8 * look;
  g.strokeStyle = '#2e1b16'; g.lineWidth = 5; g.lineCap = 'round';
  for (const s of [-18, 18]) { g.beginPath(); if (wave > 0.5) g.arc(s, ey + 3, 9, Math.PI + 0.4, -0.4); else { g.moveTo(s, ey - 4); g.lineTo(s, ey + 3); } g.stroke(); }
  g.beginPath(); g.arc(0, ey + 15, 13 + 4 * wave, 0.35, Math.PI - 0.35); g.stroke();
  g.fillStyle = 'rgba(255,120,110,.45)'; for (const s of [-30, 30]) { g.beginPath(); g.ellipse(s, ey + 17, 11, 7, 0, 0, 7); g.fill(); }
  g.restore();
  rr(g, -44, -366, 88, 30, 14, '#2f6f8f'); poly(g, [[14, -350], [46, -350], [52, -268], [24, -272]], '#2f6f8f');
  // 挥手的手
  const a = lerp(2.55, -0.72 + 0.3 * Math.sin((t - 3.3) * 10) * seg(t, 3.3, 3.5) * (1 - seg(t, 5.2, 5.7)), wave);
  g.strokeStyle = '#dcc188'; g.lineWidth = 36; g.lineCap = 'round';
  const ex = 56 + 66 * wave, ey2 = -322 + 40 * (1 - wave) - 6 * wave, hx = ex + Math.cos(a) * 82, hy = ey2 + Math.sin(a) * 82;
  g.beginPath(); g.moveTo(52, -326); g.lineTo(ex, ey2); g.lineTo(hx, hy); g.stroke();
  g.fillStyle = '#ffd9bd'; g.beginPath(); g.arc(hx + Math.cos(a) * 24, hy + Math.sin(a) * 24, 23, 0, 7); g.fill();
  // 伞
  g.save(); g.translate(-94, -470); g.rotate(-0.06 - 0.12 * look + step * 0.02);
  g.strokeStyle = '#3b3f46'; g.lineWidth = 11; g.beginPath(); g.moveTo(0, -150); g.lineTo(0, 190); g.stroke();
  const dome = new Path2D(); dome.moveTo(-262, 0); dome.bezierCurveTo(-250, -138, -135, -196, 0, -196); dome.bezierCurveTo(135, -196, 250, -138, 262, 0);
  for (let i = 0; i < 6; i++) { const x1 = 262 - (i + 1) * 524 / 6; dome.quadraticCurveTo(x1 + 524 / 12, -38, x1, 0); }
  g.fillStyle = grad(g, -200, -190, 180, 20, '#ff5a4f', '#e21f2c', '#a80f22'); g.fill(dome);
  g.save(); g.clip(dome); g.strokeStyle = 'rgba(110,0,15,.5)'; g.lineWidth = 5; for (let i = 1; i < 6; i++) { const x = -262 + i * 524 / 6; g.beginPath(); g.moveTo(0, -196); g.quadraticCurveTo(x * 0.95, -150, x, 0); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 16; g.beginPath(); g.moveTo(-214, -40); g.quadraticCurveTo(-170, -150, -46, -176); g.stroke(); g.restore();
  g.strokeStyle = '#3b3f46'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, -196); g.lineTo(0, -222); g.stroke();
  // 雨点打在伞上
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3.5;
  for (let i = 0; i < 18; i++) { const k = (t * 2.6 + hash(5, i)) % 1, q = Math.floor(t * 2.6 + hash(5, i)), x = (hash(6, i, q) - 0.5) * 460, y = -196 + 150 * (x / 262) ** 2; for (const s of [-1, 1]) { g.globalAlpha = 1 - k; g.beginPath(); g.moveTo(x + s * 6 * k * 3, y - 14 * Math.sin(k * 3)); g.lineTo(x + s * (6 + 20 * k), y - 20 * Math.sin(k * 3) - 2); g.stroke(); } }
  g.globalAlpha = 1; g.restore();
  // 握伞的手
  g.strokeStyle = '#e8d09a'; g.lineWidth = 36; g.beginPath(); g.moveTo(-52, -326); g.lineTo(-114, -274); g.lineTo(-74, -298); g.stroke();
  g.fillStyle = '#ffd9bd'; g.beginPath(); g.arc(-65, -301, 22, 0, 7); g.fill();
  g.restore();
}

function drawFar(g, t) {
  g.drawImage(layer('st089', W, H, street), 0, 0);
  person(g, t);
  // 湿路面倒影：把路沿以上翻下来，一条条错开
  const src = layer('rf089', W, H, () => {}), q = src.getContext('2d');
  q.drawImage(g.canvas, 0, 0);
  g.save(); g.globalAlpha = 0.5;
  for (let y = 878; y < H; y += 2) { const d = y - 878, dx = Math.sin(y * 0.11 + t * 5) * (1.5 + d * 0.045) + Math.sin(y * 0.29 - t * 3) * 1.5; g.drawImage(src, 0, 860 - d * 2.3 - 3, W, 5, dx, y, W, 2.2); }
  g.restore();
  g.strokeStyle = 'rgba(235,244,250,.75)'; g.lineWidth = 2.5;
  for (let i = 0; i < 46; i++) { const k = (t * 1.7 + hash(8, i)) % 1, q2 = Math.floor(t * 1.7 + hash(8, i)), x = hash(9, i, q2) * W, y = 892 + hash(10, i, q2) * 180; g.globalAlpha = 1 - k; g.beginPath(); g.ellipse(x, y, 6 + 38 * k, 2 + 9 * k, 0, 0, 7); g.stroke(); }
  // 雨丝
  g.lineWidth = 2.2; g.strokeStyle = 'rgba(245,250,255,.55)'; g.globalAlpha = 1;
  g.beginPath();
  for (let i = 0; i < 420; i++) { const v = 1500 + 700 * hash(11, i), y = ((hash(12, i) * 1300 + t * v) % 1300) - 110, x = hash(13, i) * (W + 200) - y * 0.1; g.moveTo(x, y); g.lineTo(x - 5, y + 30 + 26 * hash(14, i)); }
  g.stroke();
}

// ── 近处：窗框、窗台、杯子、多肉 ──
function sill(g) {
  const wood = (x, y, w, h, dir) => { g.fillStyle = dir ? grad(g, x, 0, x + w, 0, '#f7f2e9', '#fffdf8', '#cfc8bb') : grad(g, 0, y, 0, y + h, '#fffdf8', '#ece6da', '#bdb5a6'); g.fillRect(x, y, w, h); };
  g.shadowColor = 'rgba(30,40,55,.35)'; g.shadowBlur = 30; g.shadowOffsetX = 14;
  wood(-10, -10, 128, H + 20, 1); g.shadowOffsetX = 0; g.shadowOffsetY = -10; wood(-10, 978, W + 20, 120, 0); g.shadowColor = 'transparent';
  g.fillStyle = 'rgba(90,80,65,.25)'; g.fillRect(96, 0, 6, 978); g.fillRect(0, 1004, W, 5);
  // 杯子
  g.fillStyle = 'rgba(40,40,50,.25)'; g.beginPath(); g.ellipse(365, 1012, 130, 20, 0, 0, 7); g.fill();
  g.strokeStyle = '#2f7f86'; g.lineWidth = 26; g.beginPath(); g.ellipse(430, 920, 46, 52, 0, -1.7, 1.7); g.stroke();
  rr(g, 248, 838, 190, 175, [8, 8, 56, 56], grad(g, 248, 0, 438, 0, '#4fb0b4', '#2f8f96', '#1f666e'));
  g.fillStyle = '#e9f4f2'; g.beginPath(); g.ellipse(343, 840, 95, 20, 0, 0, 7); g.fill(); g.fillStyle = '#6b3f26'; g.beginPath(); g.ellipse(343, 842, 80, 14, 0, 0, 7); g.fill();
  rr(g, 272, 866, 16, 100, 8, 'rgba(255,255,255,.45)');
  // 多肉
  rr(g, 1672, 930, 150, 96, [6, 6, 30, 30], grad(g, 1672, 0, 1822, 0, '#e58b62', '#c96c46', '#9f4f31')); rr(g, 1660, 914, 174, 30, 8, '#d97b53');
  for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 9 - ring * 2; i++) { const a = Math.PI + (i + 0.5) / (9 - ring * 2) * Math.PI, L = 96 - ring * 24; g.save(); g.translate(1747, 916 - ring * 8); g.rotate(a + Math.PI / 2); g.fillStyle = ['#4f8f6a', '#69a87d', '#8fc596'][ring]; g.beginPath(); g.moveTo(-20, 0); g.quadraticCurveTo(-26, -L * 0.7, 0, -L); g.quadraticCurveTo(26, -L * 0.7, 20, 0); g.fill(); g.fillStyle = '#d8697a'; g.beginPath(); g.arc(0, -L + 5, 5, 0, 7); g.fill(); g.restore(); }
}

const FRAG = `
uniform sampler2D F, S; uniform vec2 R; uniform float f, T; uniform vec3 hero; uniform vec2 aim; out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 far(vec2 p,float r){
 if(r<.6)return texture(F,p/R).rgb;
 vec3 c=vec3(0);float s=0.,j=h(p)*6.283;
 for(int i=0;i<96;i++){float k=sqrt((float(i)+.5)/96.),a=float(i)*2.39996+j*.12;vec3 v=texture(F,(p+vec2(cos(a),sin(a))*k*r)/R).rgb;
  float w=1.+3.*pow(max(v.r,max(v.g,v.b)),6.);c+=v*w;s+=w;}
 return c/s;
}
vec4 near(vec2 p,float r){
 if(r<.6)return texture(S,p/R);
 vec4 c=vec4(0);for(int i=0;i<64;i++){float k=sqrt((float(i)+.5)/64.),a=float(i)*2.39996;c+=texture(S,(p+vec2(cos(a),sin(a))*k*r)/R);}
 return c/64.;
}
// 一滴水：里面是倒过来的街景。rn 虚化半径
vec3 drop(vec3 col,vec2 p,vec2 c,float r,vec2 look,float zoom,float rn){
 vec2 q=p-c; q.y*=q.y<0.?.92:1.04; float d=length(q); float soft=max(1.,rn);
 float m=smoothstep(r+soft,r-soft,d); if(m<=0.)return col;
 col*=1.-.20*(1.-f)*smoothstep(r*.8,-r*.2,length(p-c-vec2(r*.08,r*.34))-r*.95)*(1.-m);
 vec2 n=q/r; float e=min(length(n),1.);
 vec3 in_=far(look-q*zoom*(1.+.25*e*e),rn*zoom*.7+1.5);
 in_*=1.08-.50*smoothstep(.62,1.,e)*(1.-f*.7);
 in_+=vec3(.20)*smoothstep(.35,.95,n.y)*smoothstep(1.,.6,e)*(1.-f*.8);
 in_+=vec3(.95)*smoothstep(.20+rn/r,.05,length(n-vec2(-.38,-.46)))*(1.-f*.75);
 in_=mix(in_,vec3(.90,.94,.98),.06*f);
 return mix(col,in_,m*(1.-.66*f));
}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
 float rf=(1.-f)*34., rn=f*19.;
 vec2 fp=(p-R*.5)/(1.+.022*(1.-f))+R*.5;
 vec3 col=far(fp,rf);
 col=mix(col,vec3(.82,.86,.90),.07*(1.-f*.6));                    // 玻璃上的一层水汽
 // 满窗的小水珠
 for(int L=0;L<2;L++){
  float cs=L==0?74.:138.; vec2 g=p/cs+float(L)*.37; vec2 id=floor(g);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   vec2 k=id+vec2(i,j); if(h(k+float(L)*31.)>(L==0?.42:.30))continue;
   vec2 c=(k+.2+.6*vec2(h(k+3.),h(k+7.))-float(L)*.37)*cs; float r=(L==0?6.:17.)+(L==0?13.:22.)*pow(h(k+11.),1.6);
   col=drop(col,p,c,r,c,5.5,rn);
  }
 }
 // 大水珠滑下来，里面倒着那把红伞
 float x=hero.x, y=hero.y, r=hero.z;
 for(int i=1;i<9;i++){float fi=float(i); vec2 c=vec2(x+9.*sin(fi*2.3),y-r-fi*34.); if(c.y>40.) col=drop(col,p,c,13.-fi+5.*h(vec2(fi,2.)),c,5.,rn);}
 col=drop(col,p,vec2(x,y),r,aim,3.7,rn);
 col=drop(col,p,vec2(430.,300.),58.,vec2(330.,520.),4.6,rn);
 col=drop(col,p,vec2(1610.,610.),49.,vec2(1600.,600.),5.,rn);
 vec4 s=near(p,f*24.); col=col*(1.-s.a)+s.rgb;
 col*=1.-.10*smoothstep(700.,1250.,length(p-R*.5));
 o=vec4(col+(h(p+.5)-.5)/255.,1.);
}`;

let G, P, F, S, far, near;
const upload = (tex, c, premul = false) => { const g = G.g; g.bindTexture(g.TEXTURE_2D, tex.tex); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premul); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); };
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底', audio: null,
  shots: [
    { id: 'A', from: 0, to: 1.75, what: '玻璃上的水珠清楚，大水珠滑下', view: '隔窗', hero: '水珠', cam: '停', why: '先看近处' },
    { id: 'B', from: 1.75, to: 2.5, what: '焦点越过马路', view: '隔窗', hero: '红伞', cam: '停', why: '引导视线', carry: '水珠里的红伞' },
    { id: 'C', from: 2.5, to: DUR, what: '撑红伞的人抬头挥手', view: '隔窗', hero: '撑红伞的人', cam: '停', why: '结果', carry: '同一把伞' },
  ],
  events: [{ t: 0.8, what: '水珠下滑' }, { t: 1.75, what: '移焦' }, { t: 3.1, what: '挥手' }],
  async load() {
    G = gl(W, H); P = G.program(FRAG);
    far = document.createElement('canvas'); near = document.createElement('canvas'); far.width = near.width = W; far.height = near.height = H;
    sill(near.getContext('2d'));
    F = G.image(far); S = G.image(near); upload(S, near, true);
  },
  draw(ctx, t) {
    const g = far.getContext('2d'); drawFar(g, t); upload(F, far);
    const x = 1010 + 16 * seg(t, 0.7, 1.3) - 8 * seg(t, 1.3, 1.7), y = keys(t, [[0, 215], [0.55, 232, ease.linear], [1.05, 395], [1.45, 410, ease.linear], [1.9, 530], [2.9, 905], [DUR, 940, ease.linear]]);
    G.pass(P, null, { F, S, f: focusAt(t), T: t, hero: [x, y, 104], aim: [personX(t) - 40, 560] });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
