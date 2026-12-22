// 040 加载与进度：3D 打印机一层层打出小火箭。右边的竖向进度条和火箭逐层对齐：打到哪一层，条就涨到哪。
// 加热时是循环占位，打印时按层数填（尾翼 12、箭身 28、舷窗 16、箭头 24，共 80 层），打完才出完成提示。
import { gl } from '/kit/gl.js';
import { seg, ease, clamp } from '/kit/lib.js';
const W = 1920, H = 1080, DUR = 6, P0 = 0.75, P1 = 4.55, F = 3.5;
const RO = [0.1, 2.25, 6.0], AT = [0.9, 1.02, 0];

const FRAG = `uniform vec2 R; uniform float t,h,bedz,heat,done; uniform vec3 noz,ro,at; out vec4 o;
float hh(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float a,float b){return max(length(p.xz)-r,max(a-p.y,p.y-b));}
float prof(float y){ if(y<.30) return .30+.20*y; if(y<1.40) return .40; float k=clamp((y-1.40)/.61,0.,1.); return .40*(1.-k*k)+.012; }
// 不带打印高度裁切的火箭
vec2 rocket(vec3 p){
 float d=max(length(p.xz)-prof(p.y),max(-p.y,p.y-2.))*.85; float m=p.y<.30?1.:p.y<1.40?2.:1.;
 for(int i=0;i<3;i++){float a=i==0?.20:i==1?2.94:4.71;vec2 q=vec2(cos(a)*p.x+sin(a)*p.z,-sin(a)*p.x+cos(a)*p.z);
   float fr=.76-max(0.,p.y-.16)*.70; float f=max(max(abs(q.y)-.045,q.x-fr),max(-p.y,p.y-.72));f=max(f,.18-q.x);if(f*.9<d){d=f*.9;m=1.;}}
 vec3 w=p-vec3(0,1.20,.40);
 float ring=length(vec2(length(w.xy)-.155,w.z))-.045; if(ring<d){d=ring;m=3.;}
 float gls=max(length(w*vec3(1.,1.,1.7))-.15,-w.z-.02)*.6; if(gls<d){d=gls;m=4.;}
 return vec2(d,m);}
vec2 U(vec2 a,float d,float m){return d<a.x?vec2(d,m):a;}
vec2 map(vec3 p){
 vec3 b=p-vec3(0,0,bedz);
 vec2 r=vec2(box(b-vec3(0,-.07,0),vec3(1.12,.07,.92),.04),5.);
 r=U(r,box(b-vec3(0,-.20,0),vec3(1.0,.06,.82),.03),11.);
 if(h>0.){ vec2 k=rocket(b); k.x=max(k.x,b.y-h); r=U(r,k.x,k.y); }
 r=U(r,p.y+.55,6.);
 r=U(r,p.z+2.3,7.);
 // 两根铝型材立柱
 for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec3 q=p-vec3(s*1.52,1.2,-.62);float c=box(q,vec3(.11,1.95,.11),.02);c=max(c,-box(vec3(abs(q.x)-.11,q.y,q.z),vec3(.04,2.,.028),.0));c=max(c,-box(vec3(q.x,q.y,abs(q.z)-.11),vec3(.028,2.,.04),.0));r=U(r,c,8.);}
 r=U(r,box(p-vec3(0,-.42,-.62),vec3(1.75,.14,.2),.03),11.);
 // 横梁、打印头
 float gy=noz.y+.62;
 r=U(r,box(p-vec3(0,gy,noz.z-.27),vec3(1.62,.085,.07),.02),8.);
 r=U(r,box(p-vec3(1.52,gy,-.62),vec3(.17,.17,.17),.03),11.);r=U(r,box(p-vec3(-1.52,gy,-.62),vec3(.17,.17,.17),.03),11.);
 vec3 n=p-noz;
 if(length(n-vec3(0,.5,0))<1.3){
  float cone=max(length(n.xz)-.012-n.y*.62,max(-n.y,n.y-.10))*.8; r=U(r,cone,9.);
  r=U(r,box(n-vec3(0,.145,0),vec3(.105,.05,.09),.01),10.);
  r=U(r,cyl(n,.055,.19,.26),10.);
  for(int i=0;i<4;i++) r=U(r,cyl(n,.10,.265+float(i)*.035,.283+float(i)*.035),8.);
  r=U(r,box(n-vec3(0,.53,-.02),vec3(.19,.15,.15),.05),11.);
  r=U(r,box(n-vec3(0,.43,.135),vec3(.13,.018,.012),.006),12.);
  r=U(r,box(n-vec3(0,.62,-.17),vec3(.13,.12,.07),.02),11.);
  vec3 q=n-vec3(0,.68,-.02); float bend=clamp(q.y,0.,1.4); q.x+=bend*bend*.35; r=U(r,max(length(q.xz)-.022,abs(q.y-.7)-.7)*.8,13.);
 }
 return r;}
vec3 nrm(vec3 p){vec2 k=vec2(1,-1)*.0016;return normalize(k.xyy*map(p+k.xyy).x+k.yyx*map(p+k.yyx).x+k.yxy*map(p+k.yxy).x+k.xxx*map(p+k.xxx).x);}
float shadow(vec3 p,vec3 l){float s=1.,d=.02;for(int i=0;i<48;i++){float m=map(p+l*d).x;s=min(s,9.*m/d);d+=clamp(m,.012,.14);if(s<.02||d>4.)break;}return clamp(s,0.,1.);}
void main(){ vec2 u=(gl_FragCoord.xy*2.-R)/R.y;
 vec3 f=normalize(at-ro),rt=normalize(cross(f,vec3(0,1,0))),up=cross(rt,f);
 vec3 rd=normalize(f*${F.toFixed(2)}+rt*u.x+up*u.y);float s=0.;vec2 m=vec2(0);
 for(int i=0;i<220;i++){m=map(ro+rd*s);if(m.x<.0006*s)break;s+=m.x;if(s>14.)break;}
 vec3 p=ro+rd*s,n=nrm(p),b=p-vec3(0,0,bedz);
 vec3 alb=vec3(.5);float spec=.1,rough=.6,metal=0.;vec3 emit=vec3(0);
 int id=int(m.y+.5);
 bool section=false;
 if(id==1||id==2||id==3||id==4){
   alb=id==1?vec3(.98,.27,.015):id==2?vec3(.93,.85,.66):id==3?vec3(.02,.42,.50):vec3(.03,.16,.30);spec=.32;rough=.28;
   if(id==4){spec=.9;rough=.05;}
   section=b.y>h-.006&&n.y>.6&&h<1.99;
   if(section){ vec2 k=rocket(b); float wall=smoothstep(-.070,-.050,k.x);
     float g=min(abs(fract((b.x+b.z)/.11)-.5),abs(fract((b.x-b.z)/.11)-.5)); float line=smoothstep(.40,.30,g)*0.+smoothstep(.34,.44,.5-g);
     vec3 fill=mix(alb*.16,alb*1.05,line); alb=mix(fill,alb*1.08,wall); spec*=.5; }
   else if(id!=4){ float lay=abs(fract(b.y/.025)-.5)*2.; alb*=.84+.24*smoothstep(1.,.2,lay); n=normalize(n+vec3(0,(fract(b.y/.025)-.5)*.45,0)); }
 }
 else if(id==5){alb=vec3(.46,.31,.09)*(.75+.5*vn(b.xz*70.));spec=.5;rough=.32;metal=.6;
   vec2 g=abs(fract(b.xz*3.)-.5);alb*=1.-.18*step(.485,max(g.x,g.y));}
 else if(id==6){float w=vn(vec2(p.x*2.,p.z*26.))*.6+vn(vec2(p.x*9.,p.z*80.))*.4;alb=mix(vec3(.13,.065,.030),vec3(.30,.16,.075),w);spec=.12;rough=.35;}
 else if(id==7){alb=vec3(.070,.078,.092)*(.9+.2*vn(p.xy*30.));
   vec2 pg=fract(p.xy*3.2)-.5; alb*=1.-.55*smoothstep(.09,.06,length(pg)); spec=0.;}
 else if(id==8){alb=vec3(.55,.58,.62)*(.9+.2*vn(vec2(p.y*3.,p.x*120.)));spec=.7;rough=.25;metal=1.;}
 else if(id==9){alb=vec3(.85,.55,.18);spec=.9;rough=.18;metal=1.;}
 else if(id==10){alb=vec3(.62,.64,.68);spec=.7;rough=.3;metal=1.;}
 else if(id==11){alb=vec3(.030,.033,.040);spec=.30;rough=.35;}
 else if(id==12){alb=vec3(0);emit=vec3(1.3,.75,.30);}
 else if(id==13){alb=vec3(.98,.30,.02);spec=.5;rough=.2;}
 // 台灯在右上前方（暖），左侧一点冷的环境光
 vec3 L=normalize(vec3(.75,.85,.55)); float dif=max(dot(n,L),0.); float sh=dif>0.?shadow(p+n*.004,L):0.;
 float ao=clamp(map(p+n*.07).x/.07,0.,1.)*.55+.45;
 float lamp=1.25+.45*done;
 vec3 c=alb*(vec3(1.25,.98,.70)*dif*sh*lamp+vec3(.20,.24,.34)*(.55+.45*n.y)*ao+vec3(.16,.18,.26)*max(dot(n,normalize(vec3(-.9,.2,.3))),0.));
 vec3 hv=normalize(L-rd);float sp=pow(max(dot(n,hv),0.),mix(180.,12.,rough));
 c+=mix(vec3(1.),alb*2.,metal)*sp*spec*sh*1.3;
 if(metal>0.){vec3 rv=reflect(rd,n);c+=alb*metal*(.10+.55*smoothstep(.2,1.,rv.y)+.6*pow(max(dot(rv,normalize(vec3(-.7,.4,.6))),0.),8.))*.45*ao;}
 // 灯带照亮打印点附近
 vec3 lp=noz+vec3(0,.38,.2),lv=lp-p;float ld=length(lv);c+=alb*vec3(1.,.62,.30)*max(dot(n,lv/ld),0.)*.30/(.25+ld*ld*2.);
 // 刚挤出的料还是热的
 if(section||(id<=2&&b.y>h-.03&&h<1.99&&h>0.)){ float a0=atan(noz.z-bedz,noz.x),a1=atan(b.z,b.x); float da=mod(a0-a1,6.2831853); float hot=exp(-da*1.6)*smoothstep(.10,.0,abs(length(b.xz)-length(noz.xz-vec2(0,bedz)))); c+=vec3(2.0,.85,.25)*hot*(1.-done); }
 if(id==9) c+=vec3(1.6,.45,.08)*heat*smoothstep(.06,.0,p.y-noz.y);
 c+=vec3(1.5,.6,.15)*heat*.010/(.008+pow(length(cross(noz+vec3(0,.02,0)-ro,rd)),2.))*step(length(noz-ro),s+.25)*.35;
 c+=emit;
 if(id==7){ vec2 q=p.xy-vec2(2.6,2.2); c+=alb*vec3(2.6,1.7,.8)*exp(-dot(q,q)*.45)*(1.+.3*done); }
 c=c/(1.+pow(max(c-.75,0.),vec3(2.))*.9);
 c*=1.-.16*dot(u*.45,u*.45);
 o=vec4(pow(max(c,0.),vec3(1./2.0))+(hh(gl_FragCoord.xy+fract(t)*71.)-.5)*.012,1.);}`;

// 与着色器同一台相机，用来把进度条对到火箭的高度上
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => a.map((v) => v / Math.hypot(...a)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const FWD = norm(sub(AT, RO)), RT = norm(cross(FWD, [0, 1, 0])), UP = cross(RT, FWD);
const project = (p) => { const d = sub(p, RO), z = dot(d, FWD); return [W / 2 + (F * dot(d, RT) / z) * H / 2, H / 2 - (F * dot(d, UP) / z) * H / 2]; };

const progress = (t) => seg(t, P0, P1, (v) => v);
const SEGS = [{ name: '尾翼', from: 0, n: 12 }, { name: '箭身', from: 12, n: 28 }, { name: '舷窗', from: 40, n: 16 }, { name: '箭头', from: 56, n: 24 }];
const prof = (y) => (y < 0.3 ? 0.3 + 0.2 * y : y < 1.4 ? 0.4 : 0.4 * (1 - clamp((y - 1.4) / 0.61) ** 2) + 0.012);

function nozzle(t) {
  const h = progress(t) * 2;
  const th = t * 10.5, r = Math.max(prof(Math.min(h, 1.995)) - 0.03, 0.02) * (0.86 + 0.14 * Math.sin(t * 4.3));
  const on = [Math.cos(th) * r, h + 0.004, Math.sin(th) * r];
  const park = [-0.75, 0.55, 0.15], away = [-1.0, 3.6, -0.25];
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  if (t < P0) return mix(park, on, seg(t, P0 - 0.3, P0, ease.move));
  return mix(on, away, seg(t, P1, P1 + 0.55, ease.move));
}

const txt = (x, s, px, py, size, color, weight = 700, align = 'left') => { x.fillStyle = color; x.font = `${weight} ${size}px "Microsoft YaHei"`; x.textAlign = align; x.textBaseline = 'middle'; x.fillText(s, px, py); };
const rrect = (x, a, b, w, h, r, fill) => { x.fillStyle = fill; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
const check = (x, cx, cy, r, k, color) => { if (k <= 0) return; const s = 1 + 0.5 * Math.sin(Math.PI * clamp(k)); x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = color; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.strokeStyle = '#10151c'; x.lineWidth = r * 0.28; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(-r * 0.45, 0); x.lineTo(-r * 0.12, r * 0.34); x.lineTo(r * 0.48, -r * 0.32); x.stroke(); x.restore(); };

function hud(x, t) {
  // 数字按整帧取值，免得快门把两个数叠在一起
  const p = progress(t), layers = Math.floor(progress(Math.round(t * 24) / 24) * 80 + 1e-6), finished = t >= P1 + 0.05;
  const gx = 1220, Y = (l) => project([0, (l / 80) * 2, 0])[1];
  // 进度条：四段，和火箭的四个部位同高
  SEGS.forEach((s, i) => {
    const y0 = Y(s.from) - 3, y1 = Y(s.from + s.n) + 3;
    rrect(x, gx, y1, 38, y0 - y1, 10, 'rgba(255,255,255,.14)');
    const k = clamp((p * 80 - s.from) / s.n);
    if (k > 0) { const yf = Y(s.from + s.n * k) + (k >= 1 ? 3 : 0); rrect(x, gx, yf, 38, y0 - yf, 10, finished ? '#4fd18b' : '#ff7a1a'); }
    const active = k > 0 && k < 1, full = k >= 1, my = (y0 + y1) / 2;
    txt(x, s.name, gx + 60, my, 44, full || active ? '#ffffff' : '#7d8798');
    txt(x, `${s.n} 层`, gx + 168, my + 2, 36, active ? '#ffb070' : full ? '#b9c3d4' : '#66707f', 400);
    const doneAt = P0 + ((s.from + s.n) / 80) * (P1 - P0);
    check(x, gx + 292, my, 20, seg(t, doneAt, doneAt + 0.25, (v) => v), '#4fd18b');
  });
  // 当前层：一条线从火箭连到进度条
  if (p > 0 && p < 1) {
    const h = p * 2, a = project([prof(h) + 0.06, h, 0]);
    x.save(); x.strokeStyle = 'rgba(255,160,80,.85)'; x.lineWidth = 4; x.setLineDash([14, 12]); x.lineDashOffset = -t * 60; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(gx - 12, Y(p * 80)); x.stroke(); x.restore();
    x.fillStyle = '#ffb070'; x.beginPath(); x.moveTo(gx - 4, Y(p * 80)); x.lineTo(gx - 22, Y(p * 80) - 12); x.lineTo(gx - 22, Y(p * 80) + 12); x.fill();
  }
  // 状态、百分比、层数
  const cx = 1720;
  const status = t < P0 ? '正在加热' : finished ? '打印完成' : '正在打印';
  txt(x, status, cx, 420, 52, finished ? '#4fd18b' : '#e8edf5', 700, 'center');
  if (t < P0) {
    // 还没开始：循环占位
    rrect(x, cx - 130, 530, 260, 22, 11, 'rgba(255,255,255,.14)');
    x.save(); x.beginPath(); x.roundRect(cx - 130, 530, 260, 22, 11); x.clip(); const u = (t * 1.7) % 1; rrect(x, cx - 230 + u * 360, 530, 100, 22, 11, '#ff7a1a'); x.restore();
    txt(x, '喷嘴升温中', cx, 620, 38, '#8e99ab', 400, 'center');
  } else {
    const pop = finished ? 1 + 0.12 * Math.sin(Math.PI * seg(t, P1 + 0.05, P1 + 0.4)) : 1;
    x.save(); x.translate(cx, 545); x.scale(pop, pop); txt(x, `${Math.round((layers / 80) * 100)}%`, 0, 0, 128, finished ? '#4fd18b' : '#ffffff', 700, 'center'); x.restore();
    txt(x, `第 ${layers} / 80 层`, cx, 650, 42, '#b9c3d4', 400, 'center');
  }
  check(x, cx, 770, 46, seg(t, P1 + 0.12, P1 + 0.45, (v) => v), '#4fd18b');
  txt(x, '进度示意', 1872, 1044, 34, 'rgba(200,210,225,.75)', 400, 'right');
}

let G, P;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '打印', from: 0, to: DUR, what: '打印头一层层打出小火箭，竖进度条跟着同一高度上涨，打完打勾', hero: '打印中的小火箭', cam: '定机', why: '打印进度本来就是高度' }],
  events: [{ t: P0, what: '开始打第一层' }, { t: P0 + (P1 - P0) * 0.15, what: '尾翼完成' }, { t: P0 + (P1 - P0) * 0.5, what: '箭身完成' }, { t: P1, what: '打完' }, { t: P1 + 0.3, what: '热床送出' }],
  async load() { G = gl(W * 1.25, H * 1.25); P = G.program(FRAG); },
  shutter: (t) => (t > P0 - 0.3 && t < P1 + 0.6 ? 3 : 1),
  draw(x, t) {
    const done = seg(t, P1, P1 + 0.4);
    G.pass(P, null, { t, h: progress(t) * 2, bedz: 0.32 * seg(t, P1 + 0.3, P1 + 1.1, ease.move), heat: seg(t, 0.05, P0 - 0.15) * (1 - done), done, noz: nozzle(t), ro: RO, at: AT });
    x.imageSmoothingQuality = 'high'; x.drawImage(G.canvas, 0, 0, W, H);
    hud(x, t);
  },
};
