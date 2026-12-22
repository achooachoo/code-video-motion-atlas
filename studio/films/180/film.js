// 180 千图成像：从一张刚冒芽的播种照片往后拉，一千两百多张园子里的照片拼成一朵向日葵；末了那张种子照从花心里跳出来。
import { renderer } from './common.js';
import { seg, ease, keys, clamp, lerp, hash } from '/kit/lib.js';
const W = 1920, H = 1080, FPS = 24, DUR = 5.6;
const COLS = 48, ROWS = 27, HERO = [23, 11], TW = 512, TH = 288, NP = 64;

// ── 64 张小照片：[场景种类, 主色] ──
const C = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const SPEC = [
  // 黄
  [1, '#ffc400'], [1, '#ffdd22'], [1, '#f7a800'], [3, '#ffcf10'], [3, '#f6b400'], [5, '#ffc814'], [7, '#ffd21e'], [10, '#f2a90a'],
  [11, '#ffc20a'], [6, '#ffd84a'], [1, '#ffea55'], [4, '#d8c21c'], [8, '#e8b81c'], [9, '#d9a03a'], [3, '#ff9d0a'], [1, '#ff8c00'],
  // 橙、红、褐
  [10, '#c8720e'], [11, '#e0700c'], [5, '#d8641a'], [6, '#c05a22'], [9, '#8a5424'], [9, '#6b3d18'], [9, '#4e2a10'], [0, '#e8c070'],
  [0, '#d05a30'], [6, '#7a3a1c'], [10, '#7c4310'], [3, '#8a3a12'], [1, '#a85c10'], [8, '#9a6a26'], [11, '#5a3418'], [4, '#7a5a14'],
  // 绿
  [4, '#3f9a2a'], [4, '#2a7a24'], [4, '#63b030'], [4, '#1d5a20'], [8, '#5aa82c'], [8, '#3c8a30'], [5, '#2f8a3a'], [6, '#4a8a3c'],
  [3, '#6fae22'], [7, '#3aa04a'], [1, '#88bb22'], [0, '#54a83a'], [11, '#2c6a34'],
  // 蓝天与白云
  [2, '#2f7fd8'], [2, '#4a9ae6'], [2, '#6db4ee'], [2, '#93ccf4'], [2, '#1f68c0'], [2, '#b8ddf6'], [2, '#3b8ade'], [2, '#5aa6ea'],
  [7, '#2a74cc'], [7, '#62aaea'], [8, '#8ac0ee'], [5, '#2c6cc0'], [1, '#f4f2ea'], [2, '#d6ecfa'], [1, '#e6eef6'], [10, '#dfe8f0'],
  [6, '#cfe0ee'], [3, '#2b78c8'], [11, '#3a7ac0'],
].slice(0, NP);

const scene = {
  pre: `
#define STEPS 110
#define STEPK .85
#define FAR 30.
#define SHFAR 6.
#define SHK 10.
#define AOS .8
#define EPS .0008
uniform float mode, base; uniform vec4 spec[64];
const vec3 SUN=vec3(-.55,.75,.5), SUNC=vec3(2.3,2.0,1.6), SKYC=vec3(.55,.68,.9), GNDC=vec3(.45,.38,.28);
int gK; vec3 gC; float gS; vec2 gUV;
`,
  body: `
float leafS(vec3 p,float len,float wid){ p.x-=len*.5; p.y-=p.x*p.x*.35-abs(p.z)*.25; float w=wid*(1.-pow(clamp(abs(p.x)/(len*.5),0.,1.),2.)); return max(abs(p.y)-.018,length(vec2(max(abs(p.x)-len*.5,0.),p.z))-w)*.8; }
vec2 map(vec3 p){
  vec2 r=vec2(1e9,0);
  if(gK!=2&&gK!=7){ add(r,p.y-(gK==0||gK==9?.04*vn(p.xz*9.)+.07*vn(p.xz*3.1):0.),1.); }
  if(gK==0){ // 冒芽
    add(r,cap(p,vec3(0,0,0),vec3(.04,.55,0),.045),3.);
    for(int i=Z;i<2;i++){ float s=i==0?1.:-1.; vec3 q=p-vec3(.04,.55,0); q.x*=s; q.xy=rot(-.5)*q.xy; add(r,leafS(q,.62,.2),3.); add(r,sdSphere(q-vec3(.3+.08*s,.07,.03*s),.038),16.); add(r,sdSphere(q-vec3(.17,.04,-.06*s),.022),16.); }
    add(r,ell(p-vec3(.2,.06,.3),vec3(.13,.075,.09)),10.);
    add(r,sdRBox(p-vec3(-.75,.3,-.15),vec3(.03,.35,.025),.01),11.); { vec3 q=p-vec3(-.75,.66,-.12); q.xy=rot(.08)*q.xy; add(r,sdRBox(q,vec3(.26,.16,.02),.015),12.); }
    for(int i=Z;i<9;i++){ float fi=float(i); add(r,sdSphere(p-vec3(sin(fi*2.4)*(.35+.11*fi),.09,cos(fi*2.4)*(.3+.1*fi)),.03+.025*h1(fi)),1.); } }
  else if(gK==1){ // 大花
    vec3 q=p-vec3(0,.42,0); float a=atan(q.z,q.x)+gS, L=length(q.xz);
    for(int i=Z;i<2;i++){ float fi=float(i); float k=6.2832/13.; float aa=mod(a+fi*k*.5+k*.5,k)-k*.5; vec3 s=vec3(cos(aa)*L,q.y+fi*.07-L*L*.09,sin(aa)*L); add(r,ell(s-vec3(.62-fi*.08,0,0),vec3(.5,.035,.15-fi*.02)),2.); }
    add(r,ell(q-vec3(0,.03,0),vec3(.34,.16,.34))-.012*vn(q.xz*28.),13.);
    add(r,cap(p,vec3(0,0,0),vec3(0,.4,0),.06),3.); }
  else if(gK==3){ // 果子
    for(int i=Z;i<4;i++){ float fi=float(i); vec3 c=vec3(-.75+fi*.52+.1*sin(gS+fi*5.),.34+(i==3?0.:.02*fi),.25*sin(fi*2.3+gS)); float d=length((p-c)*vec3(1,1.06,1))-.33; add(r,d,2.); add(r,cap(p,c+vec3(0,.3,0),c+vec3(.05,.42,0),.018),11.); } }
  else if(gK==4){ // 叶子
    for(int i=Z;i<5;i++){ float fi=float(i); vec3 q=p-vec3(0,.25+.07*fi,0); q.xz=rot(fi*1.4+gS)*q.xz; q.x+=.15; add(r,leafS(q,1.35-.1*fi,.36),2.); } }
  else if(gK==5){ // 浇水壶
    add(r,max(cyl(p-vec3(0,.42,0),.42,.4)-.03,-cyl(p-vec3(0,.9,0),.36,.16)),2.);
    add(r,cap(p,vec3(.38,.25,0),vec3(1.0,.85,0),.07),2.); add(r,cone(p,vec3(1.0,.85,0),vec3(1.12,.97,0),.09,.15),2.);
    add(r,torus((p-vec3(-.45,.55,0)).xzy,vec2(.25,.045)),2.); add(r,torus((p-vec3(0,.88,0)).xzy,vec2(.26,.035)),2.); }
  else if(gK==6){ // 花盆
    for(int i=Z;i<3;i++){ float fi=float(i)-1.; vec3 q=p-vec3(fi*.82,0,-.2*abs(fi)); add(r,cone(q,vec3(0,.12,0),vec3(0,.5,0),.24,.34),14.); add(r,cyl(q-vec3(0,.52,0),.35,.05)-.02,14.);
      for(int j=Z;j<3;j++){ float fj=float(j); vec3 c=vec3(sin(fj*2.1+fi+gS)*.17,.82+.08*fj,cos(fj*2.1+fi)*.12); add(r,sdSphere(q-c,.12),j==1?2.:3.); add(r,cap(q,vec3(0,.5,0),c,.022),3.); } } }
  else if(gK==7){ // 气球
    for(int i=Z;i<3;i++){ float fi=float(i); vec3 c=vec3(-.7+fi*.7,.95+.25*sin(fi*2.+gS),-.3*fi+.2); add(r,ell(p-c,vec3(.36,.45,.36)),2.); add(r,cone(p,c-vec3(0,.5,0),c-vec3(0,.43,0),.06,.02),2.); add(r,cap(p,c-vec3(0,.48,0),vec3(0,-.6,0),.006),11.); } }
  else if(gK==8){ // 田野和树
    add(r,(p.y-.35*sin(p.x*1.1+gS)*sin(p.z*.6)-.12*fbm(p.xz*2.))*.7,2.);
    for(int i=Z;i<3;i++){ float fi=float(i); vec3 c=vec3(-1.5+fi*1.5+.3*sin(gS+fi),0,-1.6-fi*.5); add(r,cap(p,c,c+vec3(0,.8,0),.07),11.); add(r,sdSphere(p-c-vec3(0,1.05,0),.42)-.05*vn3(p*9.),3.); } }
  else if(gK==9){ // 种子
    for(int i=Z;i<14;i++){ float fi=float(i); vec3 c=vec3(sin(fi*2.4+gS)*.28*sqrt(fi),.14,cos(fi*2.4+gS)*.2*sqrt(fi)); vec3 q=p-c; q.xz=rot(fi*1.7)*q.xz; add(r,ell(q,vec3(.17,.07,.09)),2.); } }
  else if(gK==10){ // 玻璃罐
    add(r,cyl(p-vec3(0,.45,0),.44,.4)-.07,2.); add(r,cyl(p-vec3(0,.98,0),.33,.07)-.02,15.); add(r,cyl(p-vec3(0,.45,.02),.518,.17),12.);
    add(r,sdSphere(p-vec3(.85,.2,.3),.2),2.); }
  else if(gK==11){ // 雨靴
    for(int i=Z;i<2;i++){ float fi=float(i); vec3 q=p-vec3(-.45+fi*.8,0,-.12*fi); q.xz=rot(.45-fi*.2)*q.xz; add(r,smin(cap(q,vec3(0,.25,0),vec3(-.05,.95,0),.2),cap(q,vec3(0,.2,0),vec3(.38,.18,0),.19),.08),2.); add(r,torus(q-vec3(-.05,1.02,0),vec2(.2,.045)),12.); } }
  return r;
}
vec3 sky(vec3 rd){
  vec3 top=gK==2||gK==7?lin(gC):lin(vec3(.45,.66,.92));
  vec3 c=mix(mix(top,vec3(.85),.42),top*.92,smoothstep(-.05,.45,rd.y));
  if(gK==2){ vec2 u=rd.xy*vec2(3.,4.6)+vec2(gS*7.,gS*3.); float cl=smoothstep(.5,.72,fbm(u)+.25*fbm(u*2.7)-.08); c=mix(c,vec3(1.05,1.04,1.02)*(.82+.25*fbm(u*3.+4.)),cl*.95); }
  else if(gK==1||gK==3||gK==4||gK==5||gK==6||gK==10||gK==11){ // 虚化的园子背景
    vec3 g=lin(mix(gC,vec3(.45,.62,.25),.5)); float b=fbm(rd.xy*7.+gS*9.); c=mix(c*.8,g*(.5+1.4*b),.75); c+=vec3(.6,.55,.3)*smoothstep(.66,.82,vn(rd.xy*14.+gS*3.)); }
  return c;
}
Surf surface(vec3 p,int id,vec3 n){
  Surf s=S(lin(gC),.4);
  if(id==1){ if(gK==0||gK==9){ s.al=lin((gK==9?gC:vec3(.36,.22,.11))*(.6+.8*fbm(p.xz*14.))); s.rough=.9; if(gK==9) s.al*=.75; }
    else if(gK==3||gK==10){ float g=fbm(vec2(p.x*2.,p.z*18.)); s.al=lin(mix(gC,vec3(.6,.42,.22),.55)*(.75+.4*g)); s.rough=.5; }
    else if(gK==11){ s.al=lin(mix(gC,vec3(.55,.55,.52),.65)*(.8+.4*step(.08,abs(fract(p.x*1.4+.3*floor(p.z*1.4))-.5)))); s.rough=.7; }
    else { s.al=lin(mix(gC,vec3(.3,.52,.16),.65)*(.6+.8*fbm(p.xz*11.))); s.rough=.85; } }
  else if(id==2){ s.rough=gK==5||gK==7||gK==10||gK==11?.12:.45; s.refl=0.; if(gK==1||gK==4) s.al*=.85+.3*fbm(p.xz*13.);
    if(gK==4) s.al*=1.+.45*smoothstep(.04,0.,abs(fract(length(p.xz)*5.-abs(atan(p.z,p.x))*1.3)-.5)-.02);
    if(gK==8){ s.al=lin(gC*(.7+.6*fbm(p.xz*7.))); if(h2(floor(p.xz*9.))>.94) s.al=lin(vec3(1.,.92,.5)); s.rough=.9; } }
  else if(id==3){ s.al=lin(vec3(.27,.52,.17)*(.72+.56*vn3(p*11.))); s.rough=.4; if(gK==0&&p.y>.5){ float v=abs(fract((abs(p.z)*.9-abs(p.x-.04)*.55)*7.)-.5); s.al*=1.+.35*smoothstep(.09,0.,v)+.5*smoothstep(.014,0.,abs(p.z)); } }
  else if(id==16){ s.al=vec3(.25,.4,.22); s.rough=.04; s.refl=0.; s.emi=vec3(.05); }
  else if(id==10){ s.al=lin(vec3(.5,.34,.18)); s.rough=.3; }
  else if(id==11){ s.al=lin(vec3(.45,.3,.16)); s.rough=.6; }
  else if(id==12){ s.al=lin(mix(vec3(.96,.93,.84),gC,.18)); s.rough=.6; if(gK==0&&p.z>-.11){ vec2 u=p.xy-vec2(-.755,.665); float L=length(u), a=atan(u.y,u.x); if(L<.115*(.72+.28*abs(cos(a*6.)))) s.al=lin(vec3(1.,.74,.02)); if(L<.045) s.al=lin(vec3(.3,.15,.04)); if(abs(u.x)<.009&&u.y<-.09&&u.y>-.15) s.al=lin(vec3(.2,.45,.12)); } }
  else if(id==13){ s.al=lin(mix(vec3(.36,.2,.07),gC*.5,.4)*(.7+.6*step(.5,vn(p.xz*24.)))); s.rough=.8; }
  else if(id==14){ s.al=lin(mix(vec3(.75,.36,.18),gC,.45)*(.9+.2*vn3(p*14.))); s.rough=.75; }
  else if(id==15){ s.al=lin(vec3(.75,.72,.66)); s.metal=.7; s.rough=.3; }
  return s;
}
// mode 0：一张图上排 4×4 张小照片；mode 1：整屏一张
void camRay(vec2 px,out vec3 ro,out vec3 rd){
  vec2 local=px; int k=23;
  if(mode<.5){ vec2 cell=floor(clamp(px,vec2(0),R-1.)/(R*.25)); local=(px-cell*R*.25)*4.; k=int(base)+int(cell.y)*4+int(cell.x); }
  vec4 sp=spec[k]; gK=int(sp.x); gC=sp.yzw; gS=float(k)*1.37; gUV=local/R;
  vec3 eye=vec3(0,1.75,2.9), at=vec3(0,.42,0); float fov=34.;
  if(gK==0){ eye=vec3(.1,1.55,2.75); at=vec3(-.16,.52,0); fov=36.; }
  if(gK==1){ eye=vec3(0,2.7,1.5); at=vec3(0,.38,0); fov=36.; }
  if(gK==2){ eye=vec3(0,1.,3.); at=vec3(0,1.55,0); fov=40.; }
  if(gK==7){ eye=vec3(0,.7,3.3); at=vec3(0,.95,0); fov=36.; }
  if(gK==8){ eye=vec3(0,1.3,3.2); at=vec3(0,.6,-1.); fov=44.; }
  if(gK==4||gK==9){ eye=vec3(0,2.6,1.3); at=vec3(0,.15,0); fov=34.; }
  pinhole(local,eye,at,fov,.028,length(eye-at),ro,rd);
}
vec3 atmos(vec3 col,vec3 ro,vec3 rd,float t,vec2 px){ vec2 q=gUV-.5; return col*(1.-.5*dot(q,q)); }`,
};

// ── 拼图：按镜头远近在图格数组里取样 ──
const MOSAIC = `
precision highp sampler2DArray;
uniform sampler2DArray tiles; uniform sampler2D data, hero; uniform vec2 R; uniform vec4 v0, v1; uniform float T, sweep; out vec4 o;
vec3 look(vec2 frag,vec4 v){
  vec2 uv=vec2(frag.x,R.y-frag.y)/R;
  vec2 p=v.xy+(uv-.5)*vec2(v.z,v.z*.5625*48./48.);
  if(p.x<0.||p.y<0.||p.x>=48.||p.y>=27.) return vec3(.93,.91,.86);
  ivec2 t=ivec2(floor(p)); vec2 f=fract(p);
  vec4 d=texelFetch(data,t,0); int k=int(d.r*255.+.5); vec3 goal=d.gba;
  vec3 mean=texelFetch(data,ivec2(k%48,27+k/48),0).gba;
  float px=v.z/R.x;                                    // 一个屏幕像素有几格
  float edge=.022; vec2 g=(f-edge)/(1.-2.*edge);
  bool isHero=t==ivec2(${HERO[0]},${HERO[1]});
  vec3 c;
  if(isHero){ c=textureLod(hero,g,max(log2(px*1920.),0.)).rgb; mean=texelFetch(data,ivec2(47,28),0).gba; }
  else c=textureLod(tiles,vec3(g,float(k)),max(log2(px*512.),0.)).rgb;
  float fix_=v.w;
  vec3 adj=clamp(goal+(c-mean)*.62,0.,1.);
  c=mix(c,adj,fix_);
  // 相纸白边：拉远以后淡掉
  float m=min(min(f.x,1.-f.x),min(f.y,1.-f.y)*.5625);
  float border=1.-smoothstep(edge*.5625-px,edge*.5625+px,m);
  c=mix(c,vec3(.97,.95,.9),border*clamp(1.-px*9.,.12,1.));
  return c;
}
void main(){
  vec3 c=vec3(0);
  for(int i=0;i<4;i++){ vec4 v=mix(v0,v1,(float(i)+.5)/4.);
    for(int j=0;j<4;j++){ vec2 off=vec2(j%2,j/2)*.5-.25; c+=look(gl_FragCoord.xy+off,v); } }
  c/=16.;
  // 一道日光从照片墙上扫过
  vec2 u=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R;
  float band=exp(-pow((u.x+u.y*.45-sweep)*7.,2.));
  c+=band*vec3(.12,.1,.05)*(1.2-c*.7);
  o=vec4(c,1);
}`;

// ── 目标大图：蓝天下的向日葵 ──
function target() {
  const S = 20, cv = document.createElement('canvas'); cv.width = COLS * S; cv.height = ROWS * S;
  const c = cv.getContext('2d'); c.scale(S, S);
  const sky = c.createLinearGradient(0, 0, 0, ROWS); sky.addColorStop(0, '#1c66c4'); sky.addColorStop(0.6, '#4d9fe6'); sky.addColorStop(1, '#a8d6f6');
  c.fillStyle = sky; c.fillRect(0, 0, COLS, ROWS);
  const blob = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  for (const [x, y, r] of [[4, 6, 2.6], [6.8, 5.2, 3.1], [9.8, 6.4, 2.2], [38.5, 19, 2.4], [41.5, 17.6, 3.2], [44.6, 19.2, 2.4], [42, 4, 1.6], [44, 4.4, 1.3]]) blob(x, y, r, '#f4f6f8');
  const cx = HERO[0] + 0.5, cy = HERO[1] + 0.5;
  c.strokeStyle = '#2f8a28'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(cx, cy + 4); c.quadraticCurveTo(cx + 1.6, 20, cx + 0.3, ROWS + 1); c.stroke();
  const leaf = (x, y, ang, len, col, rib) => { c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.45, -len * 0.52, len, 0); c.quadraticCurveTo(len * 0.45, len * 0.45, 0, 0); c.fill(); c.strokeStyle = rib; c.lineWidth = 0.55; c.beginPath(); c.moveTo(0.5, 0); c.lineTo(len * 0.82, 0); c.stroke(); c.restore(); };
  leaf(cx + 0.9, 22.5, -0.42, 12.5, '#3f9e2c', '#86c63c'); leaf(cx + 0.6, 24.4, Math.PI + 0.36, 11.5, '#2b7a24', '#63ae32');
  const petal = (a, r0, r1, w, col) => { c.save(); c.translate(cx, cy); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(r0, 0); c.quadraticCurveTo((r0 + r1) / 2, -w, r1, 0); c.quadraticCurveTo((r0 + r1) / 2, w, r0, 0); c.fill(); c.restore(); };
  for (let i = 0; i < 14; i++) petal((i / 14) * Math.PI * 2 + 0.22, 3.2, 11.3, 3.2, '#e89400');
  for (let i = 0; i < 14; i++) petal((i / 14) * Math.PI * 2, 3.2, 10.6, 3.0, '#ffcb05');
  for (let i = 0; i < 14; i++) petal((i / 14) * Math.PI * 2, 4.8, 9.0, 0.8, '#ffe443');
  blob(cx, cy, 5.3, '#a85e10'); blob(cx, cy, 4.5, '#5a3010'); blob(cx, cy, 2.4, '#3e200c');
  for (let i = 0; i < 26; i++) { const r = 0.56 * Math.sqrt(i) + 1.25, a = i * 2.39996; blob(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.36, '#c8821c'); }
  const small = document.createElement('canvas'); small.width = COLS; small.height = ROWS;
  const s = small.getContext('2d'); s.imageSmoothingQuality = 'high'; s.drawImage(cv, 0, 0, COLS, ROWS);
  return s.getImageData(0, 0, COLS, ROWS).data;
}

let R, P, M, TEX, heroCanvas;
const meanOf = (src) => { const c = document.createElement('canvas'); c.width = 16; c.height = 9; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, 16, 9); const d = x.getImageData(0, 0, 16, 9).data, m = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) m[j] += d[i + j] / 144; return m; };

function build() {
  R = renderer(W, H); P = R.compile(scene);
  const G = R.G, g = G.g;
  const spec = new Float32Array(NP * 4); SPEC.forEach(([k, hex], i) => spec.set([k, ...C(hex)], i * 4));
  const shot = document.createElement('canvas'); shot.width = W; shot.height = H;
  const sx = shot.getContext('2d');
  const opt = { samples: 24, shutter: 0, exposure: 0.95, vignette: 0, sat: 1.18, grain: 0.014 };
  const layers = [], means = [];
  for (let chunk = 0; chunk < 4; chunk++) {
    R.shoot(sx, 0, P, () => ({ mode: 0, base: chunk * 16, arrays: { spec } }), opt);
    for (let i = 0; i < 16; i++) {
      const c = document.createElement('canvas'); c.width = TW; c.height = TH;
      c.getContext('2d').drawImage(shot, (i % 4) * 480, Math.floor(i / 4) * 270, 480, 270, 0, 0, TW, TH);
      layers.push(c); means.push(meanOf(c));
    }
  }
  // 主角那张：冒芽（用第 23 号的配置，整屏重拍一张清楚的）
  heroCanvas = document.createElement('canvas'); heroCanvas.width = W; heroCanvas.height = H;
  R.shoot(heroCanvas.getContext('2d'), 0, P, () => ({ mode: 1, base: 0, arrays: { spec } }), { ...opt, samples: 64 });

  const tiles = g.createTexture(); g.bindTexture(g.TEXTURE_2D_ARRAY, tiles);
  g.texStorage3D(g.TEXTURE_2D_ARRAY, 10, g.RGBA8, TW, TH, NP);
  layers.forEach((c, i) => g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, i, TW, TH, 1, g.RGBA, g.UNSIGNED_BYTE, c));
  g.generateMipmap(g.TEXTURE_2D_ARRAY);
  const clampTo = (kind) => { g.texParameteri(kind, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(kind, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(kind, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(kind, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); };
  clampTo(g.TEXTURE_2D_ARRAY);
  const heroTex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, heroTex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, heroCanvas); g.generateMipmap(g.TEXTURE_2D); clampTo(g.TEXTURE_2D);

  // 每格挑颜色最近的照片（左右上下不重样）
  const goal = target(), data = new Uint8Array(COLS * (ROWS + 2) * 4), picked = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const at = (y * COLS + x), t = [goal[at * 4], goal[at * 4 + 1], goal[at * 4 + 2]];
    const rank = means.map((m, i) => [2 * (m[0] - t[0]) ** 2 + 4 * (m[1] - t[1]) ** 2 + 3 * (m[2] - t[2]) ** 2, i]).sort((a, b) => a[0] - b[0]);
    const near = [picked[at - 1], picked[at - COLS], picked[at - 2], picked[at - 2 * COLS], picked[at - COLS - 1], picked[at - COLS + 1]];
    const ok = rank.filter(([, i]) => !near.includes(i)).slice(0, 5);
    const k = ok[Math.floor(hash(x, y) * ok.length)][1];
    picked.push(k); data.set([k, ...t], at * 4);
  }
  means.forEach((m, k) => data.set([0, ...m.map(Math.round)], (ROWS * COLS + k) * 4));
  data.set([0, ...meanOf(heroCanvas).map(Math.round)], (28 * COLS + 47) * 4);
  const dataTex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, dataTex); g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
  g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, COLS, ROWS + 2, 0, g.RGBA, g.UNSIGNED_BYTE, data);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST);
  TEX = { tiles: { tex: tiles, kind: g.TEXTURE_2D_ARRAY }, data: { tex: dataTex, kind: g.TEXTURE_2D }, hero: { tex: heroTex, kind: g.TEXTURE_2D } };
  M = G.program(MOSAIC);
}

// ── 镜头：按对数后拉；取景中心随视宽线性移动，就是绕一个定点的纯缩放 ──
const W0 = 1.05, W1 = 48;
function view(t) {
  const push = keys(t, [[0, 0.99], [0.75, W0, ease.linear]]);
  const u = keys(t, [[0.75, 0], [3.55, 1, (p) => p * p * p * (p * (p * 6 - 15) + 10)]]);
  const vw = u <= 0 ? push : Math.exp(lerp(Math.log(W0), Math.log(W1), u));
  const k = clamp((vw - W0) / (W1 - W0), 0, 1);
  const fix = 0.86 * ease.move(clamp((Math.log(vw) - Math.log(1.6)) / (Math.log(22) - Math.log(1.6)), 0, 1));
  return [lerp(HERO[0] + 0.5, 24, k), lerp(HERO[1] + 0.5, 13.5, k), vw, fix];
}

// 那张种子照从花心里跳出来
function popOut(ctx, t) {
  if (t < 4.35) return;
  const u = ease.move(seg(t, 4.35, 5.1)), pop = ease.arrive(seg(t, 4.35, 4.6));
  const tile = W / COLS, hx = (HERO[0] + 0.5) * tile, hy = (HERO[1] + 0.5) * tile * 1;
  const w = lerp(tile, 560, u), h = w * 9 / 16, x = lerp(hx, 1590, u), y = lerp(hy, 815, u) - Math.sin(u * Math.PI) * 90, rot = lerp(0, 0.07, u) + Math.sin(seg(t, 5.1, 5.7) * 12) * 0.012 * (1 - seg(t, 5.1, 5.7));
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 5; ctx.strokeRect(hx - tile / 2 - 3, hy - tile * 9 / 32 - 3, tile + 6, tile * 9 / 16 + 6);
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(x - w * 0.3 * u, y - h * 0.3 * u); ctx.stroke();
  ctx.translate(x, y); ctx.rotate(rot);
  const m = 4 + 22 * u;
  ctx.shadowColor = `rgba(10,20,40,${0.5 * pop})`; ctx.shadowBlur = 50 * u + 8; ctx.shadowOffsetY = 26 * u + 3;
  ctx.fillStyle = '#fbf8f0'; ctx.fillRect(-w / 2 - m, -h / 2 - m, w + 2 * m, h + 2 * m + 18 * u);
  ctx.shadowColor = 'transparent';
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(heroCanvas, -w / 2, -h / 2, w, h);
  ctx.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '照片墙', from: 0, to: DUR, what: '一张种子照后拉成一朵向日葵', hero: '向日葵', cam: '拉', why: '尺度揭示靠后拉' }],
  events: [{ t: 0.75, what: '开始后拉' }, { t: 3.55, what: '整朵花现身' }, { t: 4.35, what: '种子照跳出花心' }],
  async load() { build(); },
  draw(ctx, t) {
    const G = R.G, dt = 0.5 / FPS / 2;
    const v0 = view(t - dt), v1 = view(t + dt);
    G.g.bindVertexArray(G.empty); G.g.disable(G.g.BLEND);
    G.pass(M, null, { ...TEX, v0, v1, T: t, sweep: keys(t, [[3.5, -0.4], [4.4, 1.9, ease.move]]) });
    ctx.drawImage(G.canvas, 0, 0);
    popOut(ctx, t);
  },
};
