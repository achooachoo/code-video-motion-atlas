// 035 卡片展开为详情：白瓷砖甜品柜的点单屏。点开“草莓塔”，同一张塔图从列表小图长成详情页头。
// 塔图只算一次（俯视高度场），之后只改取景框：图按“铺满裁切”画进框里，框怎么变，图都不变形。
import { gl } from '/kit/gl.js';
import { seg, ease, keys, clamp, hash } from '/kit/lib.js';
const W = 1920, H = 1080, DUR = 4.75, TAP = 1.1;

const FRAG = `uniform vec2 R; uniform float kind; out vec4 o;
float h(vec2 p){uvec2 q=uvec2(ivec2(p)+7000);uint x=q.x*1597334677u^q.y*3812015801u;x*=2654435761u;x^=x>>16;return float(x&16777215u)/16777215.;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.13)*.3+vn(p*4.7)*.15;}
mat2 rot(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
// 返回高度和材质号；单位：塔半径 = 1
vec2 U(vec2 m,float z,float id){return z>m.x?vec2(z,id):m;}
float dome(vec2 q,vec2 r,float z,float hh){float d=dot(q/r,q/r);return d<1.?z+hh*sqrt(1.-d):-9.;}
vec3 hf(vec2 p){ float r=length(p),a=atan(p.y,p.x); vec2 m=vec2(0.,0.); float aux=0.;
 // 塔皮：带花边的一圈
 float R0=1.+.028*abs(sin(a*17.))-.014;
 if(r<R0){float crust=.20+.11*sqrt(max(0.,1.-pow((r-.91)/(R0-.90),2.)))*step(.82,r)+.012*abs(sin(a*17.))*step(.82,r); m=U(m,r>.82?crust:.14,r>.82?1.:2.);}
 if(r<.84){m=U(m,.17+.025*fbm(p*7.)+.05*sin(a*5.+r*13.)*smoothstep(.2,.8,r)*.3,2.);}
 if(kind<.5){ // 草莓塔：两圈对半草莓，尖朝外
   for(int ring=0;ring<2;ring++){int n=ring==0?11:6;float rr=ring==0?.58:.27;for(int i=0;i<n;i++){float an=float(i)/float(n)*6.2832+float(ring)*.35;vec2 c=vec2(cos(an),sin(an))*rr;vec2 q=rot(-an)*(p-c);
       float u=q.x/(ring==0?.235:.19);float wid=(ring==0?.155:.135)*(1.-.45*u)*sqrt(max(0.,1.-u*u));float v=abs(q.y)/max(wid,.001);
       if(abs(u)<1.&&v<1.){float z=.24+float(ring)*.11+.17*sqrt(max(0.,1.-v*v))*sqrt(1.-u*u*.8)-.02*u; if(z>m.x){m=vec2(z,3.);aux=float(i)+float(ring)*20.;}}}}
   m=U(m,dome(p,vec2(.12),.40,.17),3.);
   for(int i=0;i<3;i++){float an=float(i)*2.2+.4;vec2 q=rot(-an)*(p-vec2(.02,.0));q.x-=.16;float u=q.x/.17;float wid=.07*(1.-u*u)*(1.+.14*sin(u*22.));if(abs(u)<1.&&abs(q.y)<wid)m=U(m,.60-.05*abs(q.y)/wid-.03*u,4.);}
   for(int i=0;i<7;i++){float an=float(i)*.93+.7;float rr=.40+.06*h(vec2(float(i),3.));vec2 c=vec2(cos(an),sin(an))*rr;m=U(m,dome(p-c,vec2(.066),.36,.075),5.);}
 } else if(kind<1.5){ // 柠檬塔：黄色凝乳、烤蛋白尖、柠檬片
   if(r<.83)m=U(m,.24+.02*fbm(p*4.),6.);
   for(int i=0;i<14;i++){float an=float(i)*.4488;vec2 c=vec2(cos(an),sin(an))*.60;m=U(m,dome(p-c,vec2(.13),.24,.26*(1.-.0)),7.);m=U(m,dome(p-c,vec2(.06),.42,.20),7.);}
   vec2 q=p-vec2(-.06,.04);if(length(q)<.33)m=U(m,.33+.01*fbm(q*30.),8.);
 } else { // 蓝莓塔
   if(r<.83)m=U(m,.22,9.);
   for(int i=0;i<95;i++){float fi=float(i);float an=fi*2.39996,rr=.79*sqrt((fi+.5)/95.);vec2 c=vec2(cos(an),sin(an))*rr+(vec2(h(vec2(fi,1.)),h(vec2(fi,2.)))-.5)*.05;float s=.082+.022*h(vec2(fi,5.));float z=dome(p-c,vec2(s),.22+.10*(1.-rr),s*1.5);if(z>m.x){m=vec2(z,10.);aux=fi;}}
 }
 return vec3(m,aux);}
void main(){
 vec2 P=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
 vec2 p=(P-R*.5)/(R.y*.455);
 vec3 m=hf(p); float e=.006; vec2 g=vec2(hf(p+vec2(e,0)).x-hf(p-vec2(e,0)).x,hf(p+vec2(0,e)).x-hf(p-vec2(0,e)).x)/(2.*e);
 vec3 L=normalize(vec3(-.45,-.55,.70)); vec3 n=normalize(vec3(-clamp(g,-6.,6.),1.));
 // 盘子和桌面
 float r=length(p); vec3 col=mix(vec3(.86,.89,.91),vec3(.95,.96,.96),smoothstep(2.0,0.,r));
 float pr=length(p/vec2(1.,1.)); if(pr<1.22){col=vec3(.985,.975,.955);col*=1.-.10*smoothstep(1.06,1.22,pr);col+=.05*smoothstep(.02,.0,abs(pr-1.17));col*=1.-.07*smoothstep(1.02,1.10,pr)*smoothstep(1.16,1.10,pr);}
 col*=1.-.22*smoothstep(1.34,1.18,length(p-vec2(.07,.10)))*step(1.22,pr);
 col*=1.-.30*smoothstep(1.14,.96,length(p-vec2(.06,.09)))*step(1.,r);
 if(m.y>0.){ float z=m.x; float sh=0.; for(int i=1;i<=10;i++){float s=float(i)*.022;float zz=hf(p+L.xy/length(L.xy)*s).x;sh=max(sh,smoothstep(0.,.05,zz-(z+s*1.0)));}
   vec3 alb=vec3(1.);float rough=.6,spec=0.;
   float a=atan(p.y,p.x);
   if(m.y==1.){alb=mix(vec3(.80,.47,.17),vec3(.98,.74,.38),fbm(p*13.));alb*=.82+.3*smoothstep(.98,.86,r);alb=mix(alb,vec3(.55,.27,.08),smoothstep(.96,1.02,r)*.7);alb*=.92+.16*vn(p*90.);spec=.05;}
   else if(m.y==2.){alb=vec3(1.0,.92,.72)*(.94+.1*fbm(p*18.));spec=.15;}
   else if(m.y==3.){ float an=(mod(m.z,20.))/(m.z<19.?11.:6.)*6.2832+step(19.,m.z)*.35; float rr=m.z<19.?.58:.27; vec2 q=rot(-an)*(p-vec2(cos(an),sin(an))*rr); float u=q.x/(m.z<19.?.235:.19);float wid=(m.z<19.?.155:.135)*(1.-.45*u)*sqrt(max(0.,1.-u*u));float v=abs(q.y)/max(wid,.001);
       alb=mix(vec3(.99,.62,.52),vec3(.88,.03,.06),smoothstep(.20,.66,v));alb=mix(alb,vec3(1.,.90,.82),smoothstep(.30,.02,v)*smoothstep(.55,.1,abs(u+.1)));
       alb=mix(alb,vec3(.95,.25,.20),smoothstep(.07,.0,abs(fract(v*3.+u*4.)-.5)-.0)*.22*step(v,.6));
       vec2 sq=vec2(u*7.,q.y/.045);sq.x+=mod(floor(sq.y),2.)*.5;float seed=smoothstep(.22,.10,length(fract(sq)-.5))*step(.55,v);alb=mix(alb,vec3(1.,.80,.30),seed*.9);
       if(length(p)<.125){alb=vec3(.86,.03,.05);vec2 s2=p*24.;s2.x+=mod(floor(s2.y),2.)*.5;alb=mix(alb,vec3(1.,.80,.30),smoothstep(.2,.1,length(fract(s2)-.5)));}
       rough=.08;spec=1.;}
   else if(m.y==4.){alb=vec3(.16,.52,.14)*(.8+.45*fbm(p*30.));spec=.25;}
   else if(m.y==5.){alb=vec3(.13,.13,.38)*(.8+.5*fbm(p*22.));alb=mix(alb,vec3(.55,.58,.75),smoothstep(.55,.8,fbm(p*15.))*.5);spec=.4;}
   else if(m.y==6.){alb=vec3(1.0,.80,.06)*(.96+.06*fbm(p*6.));rough=.05;spec=.8;}
   else if(m.y==7.){alb=mix(vec3(1.,.97,.88),vec3(.80,.46,.14),smoothstep(.40,.62,z+.05*fbm(p*20.)));spec=.08;}
   else if(m.y==8.){vec2 q=p-vec2(-.06,.04);float rr=length(q)/.33,an=atan(q.y,q.x);alb=vec3(1.,.87,.20);float seg_=abs(fract(an/6.2832*9.)-.5);alb=mix(alb,vec3(1.,.96,.70),smoothstep(.06,.02,seg_)*step(rr,.80)+smoothstep(.12,.02,rr));alb=mix(alb,vec3(1.,.97,.82),step(.80,rr));alb=mix(alb,vec3(.96,.72,.02),step(.90,rr));alb*=.9+.2*vn(q*120.);spec=.6;rough=.08;}
   else if(m.y==9.){alb=vec3(.42,.22,.50);spec=.6;rough=.1;}
   else if(m.y==10.){alb=mix(vec3(.07,.08,.24),vec3(.30,.36,.66),smoothstep(.35,.75,fbm(p*9.+m.z)));rough=.3;spec=.45;}
   float df=max(dot(n,L),0.)*(1.-.62*sh);
   vec3 c=alb*(vec3(.50,.47,.50)+vec3(.72,.66,.58)*df);
   vec3 rv=reflect(vec3(0,0,-1),n);float s=pow(max(dot(rv,L),0.),mix(90.,10.,rough));c+=vec3(1.)*s*spec*(1.-.7*sh);
   c+=vec3(.9,.95,1.)*spec*.35*pow(max(dot(rv,normalize(vec3(.6,.35,.6))),0.),30.);
   col=c; }
 else { float sh=0.; for(int i=1;i<=6;i++){float s=float(i)*.03;sh=max(sh,step(s*1.0,hf(p+L.xy/length(L.xy)*s).x));} col*=1.-.18*sh; }
 o=vec4(col,1.);}`;

const IMG = [];
const C = { ink: '#3b2327', sub: '#8d6a6d', red: '#d7263d' };
const ITEMS = [
  { name: '柠檬蛋白塔', sub: '酸甜清爽', price: '¥26', k: 1 },
  { name: '草莓塔', sub: '当天现摘草莓', price: '¥32', k: 0 },
  { name: '蓝莓塔', sub: '满满一层蓝莓', price: '¥30', k: 2 },
];
const rr = (x, r, rad, fill, shadow = 0) => { x.save(); if (shadow) { x.shadowColor = `rgba(90,40,45,${shadow})`; x.shadowBlur = 40; x.shadowOffsetY = 16; } x.fillStyle = fill; x.beginPath(); x.roundRect(r[0], r[1], r[2], r[3], rad); x.fill(); x.restore(); };
// 铺满裁切：框的比例怎么变，图的比例都不变
const cover = (x, img, r, rad, zoom = 1) => { const [bx, by, bw, bh] = r; const s = Math.max(bw / img.width, bh / img.height) * zoom; x.save(); x.beginPath(); x.roundRect(bx, by, bw, bh, rad); x.clip(); x.drawImage(img, bx + bw / 2 - img.width * s / 2, by + bh / 2 - img.height * s / 2, img.width * s, img.height * s); x.restore(); };
const txt = (x, s, px, py, size, color, weight = 700, align = 'left') => { x.fillStyle = color; x.font = `${weight} ${size}px "Microsoft YaHei"`; x.textAlign = align; x.fillText(s, px, py); };
const lerp = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p);
const card = (i) => [120 + i * 580, 270, 520, 690];
let tiles;
function makeTiles(x) {
  x.fillStyle = '#d3d7d6'; x.fillRect(0, 0, W, H);
  for (let j = 0; j < 7; j++) for (let i = -1; i < 9; i++) {
    const px = i * 240 + (j % 2) * 120, py = j * 160; const v = 244 + Math.floor(hash(i, j) * 8);
    const g = x.createLinearGradient(px, py, px + 120, py + 160); g.addColorStop(0, `rgb(${v + 6},${v + 7},${v + 6})`); g.addColorStop(1, `rgb(${v - 6},${v - 4},${v - 4})`);
    x.fillStyle = g; x.beginPath(); x.roundRect(px + 3, py + 3, 234, 154, 9); x.fill();
    x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(px + 14, py + 9, 190, 3);
  }
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '点开', from: 0, to: DUR, what: '三张塔卡片，点中间的草莓塔，卡片长成详情页，配料一样样标出来', hero: '草莓塔', cam: '定机', why: '同一张图从小框长到大框' }],
  events: [{ t: TAP, what: '手指点下' }, { t: 1.25, what: '卡片展开' }, { t: 1.9, what: '正文显出' }, { t: 2.3, what: '撒糖粉' }, { t: 3.55, what: '标签' }],
  async load() {
    const G = gl(1600, 1600), P = G.program(FRAG);
    for (let k = 0; k < 3; k++) { G.pass(P, null, { kind: k }); const c = document.createElement('canvas'); c.width = c.height = 1600; c.getContext('2d').drawImage(G.canvas, 0, 0); IMG[k] = c; }
    tiles = document.createElement('canvas'); tiles.width = W; tiles.height = H; makeTiles(tiles.getContext('2d'));
  },
  shutter: (t) => (t > TAP && t < TAP + 0.8 ? 10 : 1),
  draw(x, t) {
    x.imageSmoothingQuality = 'high'; x.drawImage(tiles, 0, 0);
    const p = seg(t, TAP + 0.14, TAP + 0.78, (v) => 1 - (1 - v) ** 3 * (1 - v * 0)), out = seg(t, TAP + 0.14, TAP + 0.4);
    // 列表页
    x.save(); x.globalAlpha = 1 - out;
    txt(x, '今日现做', 124, 190, 84, C.ink); txt(x, '三款塔，点开看看', 126, 240, 36, C.sub, 400);
    ITEMS.forEach((it, i) => {
      if (i === 1 && t > TAP + 0.14) return;
      const c = card(i), press = i === 1 ? 1 - 0.035 * Math.sin(Math.PI * seg(t, TAP - 0.04, TAP + 0.18)) : 1;
      x.save(); x.translate(c[0] + c[2] / 2, c[1] + c[3] / 2 + (i !== 1 ? out * 60 : 0)); x.scale(press, press); x.translate(-c[0] - c[2] / 2, -c[1] - c[3] / 2);
      rr(x, c, 40, '#ffffff', 0.20); cover(x, IMG[it.k], [c[0] + 24, c[1] + 24, 472, 472], 26);
      txt(x, it.name, c[0] + 36, c[1] + 580, 52, C.ink); txt(x, it.sub, c[0] + 36, c[1] + 640, 34, C.sub, 400); txt(x, it.price, c[0] + 484, c[1] + 640, 46, C.red, 700, 'right');
      x.restore();
    });
    x.restore();
    // 展开中的卡片：外框、图框、标题各走各的
    if (t > TAP + 0.14) {
      const c0 = card(1), frame = lerp(c0, [0, 0, W, H], p), pic = lerp([c0[0] + 24, c0[1] + 24, 472, 472], [0, 0, 1080, H], p);
      rr(x, frame, 40 * (1 - p), '#ffffff', 0.25 * (1 - p));
      cover(x, IMG[0], pic, 26 * (1 - p), 1 + 0.03 * seg(t, TAP + 0.8, DUR, (v) => v));
      const nx = (a, b) => a + (b - a) * p;
      txt(x, '草莓塔', nx(c0[0] + 36, 1150), nx(c0[1] + 580, 232), nx(52, 104), C.ink);
      const q = seg(t, TAP + 0.6, TAP + 0.78), q2 = seg(t, TAP + 0.74, TAP + 0.92), q3 = seg(t, TAP + 0.88, TAP + 1.06);
      const up = (k) => (1 - k) * 36;
      x.save(); x.globalAlpha = q; txt(x, '当天现摘草莓 · 香草奶油', 1156, 310 + up(q), 40, C.sub, 400); x.fillStyle = C.red; x.fillRect(1156, 352 + up(q), 90, 8); x.restore();
      x.save(); x.globalAlpha = q2; ['黄油塔皮烤到金黄', '奶油打底不甜腻', '二十颗草莓现切现摆'].forEach((s, i) => { x.fillStyle = C.red; x.beginPath(); x.arc(1168, 448 + i * 84 + up(q2), 9, 0, 7); x.fill(); txt(x, s, 1200, 462 + i * 84 + up(q2), 42, C.ink, 400); }); x.restore();
      x.save(); x.globalAlpha = q3; txt(x, '¥32', 1156, 850 + up(q3), 96, C.red); rr(x, [1420, 772 + up(q3), 380, 108], 54, C.red, 0.3); txt(x, '来一个', 1610, 842 + up(q3), 46, '#ffffff', 700, 'center'); x.restore();
    }
    // 筛下来的糖粉，落在塔上就停住
    for (let i = 0; i < 1100; i++) {
      const born = 2.3 + hash(i, 1) * 1.1, a = t - born; if (a < 0) continue;
      const rad = Math.sqrt(hash(i, 2)) * 460, an = hash(i, 3) * 6.283, tx = 540 + Math.cos(an) * rad, ty = 540 + Math.sin(an) * rad, fall = 0.42 + 0.2 * hash(i, 4);
      const k = clamp(a / fall), y = ty - 560 * (1 - k * k), px = tx + 26 * Math.sin(a * 9 + i) * (1 - k);
      const s = (1.6 + 3.2 * hash(i, 5) ** 3) * (1 + 0.5 * (1 - k));
      x.fillStyle = 'rgba(120,20,30,.22)'; if (k >= 1) { x.beginPath(); x.arc(px + 2, y + 3, s, 0, 7); x.fill(); }
      x.fillStyle = `rgba(255,255,255,${k >= 1 ? 0.92 : 0.8})`; x.beginPath(); x.arc(px, y, s, 0, 7); x.fill();
    }
    // 手指按下的位置：一个圆点和一圈波纹
    const fx = keys(t, [[0, [1420, 1180]], [0.25, [1420, 1180]], [0.92, [960, 520], ease.arrive], [TAP + 0.3, [960, 520]], [TAP + 0.9, [1300, 1200], ease.leave]]);
    if (t < TAP + 0.9) {
      const press = 1 - 0.22 * Math.sin(Math.PI * seg(t, TAP - 0.08, TAP + 0.14));
      x.save(); x.shadowColor = 'rgba(80,20,30,.4)'; x.shadowBlur = 24; x.shadowOffsetY = 12 * press; x.fillStyle = 'rgba(215,38,61,.78)'; x.beginPath(); x.arc(fx[0], fx[1], 38 * press, 0, 7); x.fill(); x.restore();
      x.strokeStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.arc(fx[0], fx[1], 30 * press, 0, 7); x.stroke();
    }
    const w = seg(t, TAP, TAP + 0.4, (v) => v);
    if (w > 0 && w < 1) { x.strokeStyle = `rgba(215,38,61,${1 - w})`; x.lineWidth = 9 * (1 - w) + 2; x.beginPath(); x.arc(960, 520, 40 + 190 * ease.arrive(w), 0, 7); x.stroke(); }
    // 详情图上的配料标注
    const tag = (s, ax, ay, lx, ly, at) => { const k = seg(t, at, at + 0.3, ease.arrive); if (k <= 0) return; x.save(); x.globalAlpha = Math.min(1, k * 2); x.strokeStyle = C.ink; x.lineWidth = 4; x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + (lx - ax) * k, ay + (ly - ay) * k); x.stroke(); x.fillStyle = C.ink; x.beginPath(); x.arc(ax, ay, 9, 0, 7); x.fill(); x.font = '700 38px "Microsoft YaHei"'; const wd = x.measureText(s).width + 48; rr(x, [lx - wd / 2, ly - 34, wd, 68], 34, '#ffffff', 0.3); txt(x, s, lx, ly + 13, 38, C.ink, 700, 'center'); x.restore(); };
    txt(x, '价格示意', 1872, 1046, 34, C.sub, 400, 'right');
    tag('薄荷叶', 620, 530, 900, 120, 3.55); tag('塔皮', 180, 790, 150, 985, 3.75); tag('现切草莓', 255, 340, 170, 120, 3.95);
  },
};
