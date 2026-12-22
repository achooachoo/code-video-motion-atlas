// 121 万花筒：黄昏里的一只万花筒，拧一下铜圈，半片蓝翅膀滑到镜缝上，和自己的倒影拼成六只蝴蝶。
// 全画面是一套镜子：角度按 60° 取模再对折（12 个 30° 镜片扇区）。玻璃只在“料盒”里摆一份，其余都是倒影。
import { gl } from '/kit/gl.js';
import { seg, ease, keys, rng, spring } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 7;
const WEDGE = Math.PI / 6;      // 一片镜扇 30°
const R0 = 338;                 // 蝴蝶身体中点到花心的距离
const HIT = 2.7;                // 两半合上的那一帧
const BEATS = [3.2, 4.15];      // 两次扇翅的起点
const MAXP = 110;

const SHADER = `
uniform vec2 R; uniform float t, zoom, flap, gap, tilt, slide, body, bodyA, ws, flash, age, lift, turn, rOff, nP;
uniform vec4 PA[${MAXP}], PB[${MAXP}], PC[${MAXP}];
uniform sampler2D WT, BT;
out vec4 o;
#define TAU 6.28318530718
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
vec2 rot(vec2 p,float a){ float c=cos(a),s=sin(a); return vec2(c*p.x-s*p.y,s*p.x+c*p.y); }

// 背后的磨砂灯片：花心暖白，往外转成蜜桃、玫红、深紫
vec3 lamp(vec2 q){
  float r=length(q);
  vec3 c=mix(vec3(1.60,1.12,.55),vec3(1.10,.38,.24),smoothstep(40.,340.,r));
  c=mix(c,vec3(.27,.035,.22),smoothstep(300.,620.,r));
  c=mix(c,vec3(.022,.008,.070),smoothstep(540.,960.,r));
  vec2 s=rot(q,-turn*.35);
  float n=vn(s/74.)*.65+vn(s/27.)*.35;
  c*=.80+.42*n;
  // 灯片上的几团虚光
  vec2 cell=floor(s/120.); vec2 f=s-(cell+.5)*120.; float k=h2(cell);
  float d=length(f-(vec2(h2(cell+3.),h2(cell+7.))-.5)*60.);
  c+=c*smoothstep(34.,6.,d)*step(.55,k)*.7;
  c*=1.+.035*(h2(floor(s*.7))-.5);
  return c;
}

// 各种玻璃件的距离场。p 是件内坐标，s 是大小
float shape(vec2 p,float s,float type,float seed){
  if(type<.5) return length(p)-s*.62;                                   // 圆珠
  if(type<1.5){                                                         // 不规则碎片
    float d=-1e4; float a=h1(seed)*TAU;
    for(int k=0;k<4;k++){ float fk=float(k); float an=a+fk*TAU/4.+(h1(seed+fk*3.1)-.5)*.95; if(k==3) an=a+3.*TAU/4.+(h1(seed+9.)-.5)*.6;
      d=max(d,dot(p,vec2(cos(an),sin(an)))-s*(.40+.34*h1(seed+fk*7.7))); }
    return max(d,length(p)-s*1.05)-1.5;
  }
  if(type<2.5){ float rr=s*1.25, off=s*.82; vec2 a=abs(p); return max(length(vec2(a.x,a.y+off))-rr, -1e4); } // 叶瓣
  if(type<3.5){ vec2 a=p; a.x-=clamp(a.x,-s*.95,s*.95); return length(a)-s*.17; }                              // 玻璃细棒
  return abs(length(p)-s*.52)-s*.19;                                                                           // 空心珠
}

// 一块玻璃压在已有颜色上
void glass(inout vec3 col, vec2 q, int i){
  vec4 A=PA[i], B=PB[i], C=PC[i];
  float s=A.w; vec2 d0=q-A.xy;
  if(dot(d0,d0)>s*s*2.4) return;
  vec2 p=rot(d0,-A.z);
  float soft=C.y, type=B.w, seed=C.x;
  float d=shape(p,s,type,seed);
  float aa=1.1+soft;
  if(d>aa) return;
  float cov=smoothstep(aa,-aa,d);
  vec2 e=vec2(1.5,0.);
  vec2 n=normalize(vec2(shape(p+e.xy,s,type,seed)-shape(p-e.xy,s,type,seed), shape(p+e.yx,s,type,seed)-shape(p-e.yx,s,type,seed))+1e-5);
  n=rot(n,A.z);                                   // 外法线（料盒坐标）
  float bw=max(7.,s*.26);
  float in_=clamp(-d/bw,0.,1.);
  vec2 L=normalize(-q+vec2(30.,60.));             // 光从花心来
  float facing=dot(n,L);
  vec3 tint=B.rgb;
  // 厚度：边上厚一圈（颜色更深），里面有气泡和流纹
  float streak=vn(rot(p,h1(seed)*3.)*vec2(.045,.16)+seed)-.5;
  float th=1.35+.65*(1.-in_)+.55*streak+(type<.5||type>3.5 ? .45*(1.-in_) : 0.);
  vec3 T=pow(tint,vec3(th));
  vec3 behind=lamp(q+n*(1.-in_)*s*.55);           // 折射：边缘看到的是旁边的光
  vec3 g=mix(behind,col,.30)*T*1.22 + tint*tint*.075;
  // 斜边：背光侧聚一道亮弧，迎光侧一道白高光，最外缘一条深线
  float band=smoothstep(0.,.22,in_)*smoothstep(.85,.28,in_);
  g+=tint*behind*band*max(-facing,0.)*.95;
  g+=vec3(1.,.95,.88)*pow(max(facing,0.),5.)*band*1.45*mix(1.,.28,smoothstep(430.,820.,length(q)));
  g*=mix(.30,1.,smoothstep(0.,3.6+soft,-d));
  if(type<.5){ float sp=length(p-rot(L,-A.z)*s*.27); g+=vec3(1.8)*smoothstep(s*.13,0.,sp); g+=tint*smoothstep(s*.3,0.,length(p+rot(L,-A.z)*s*.25))*1.1; }
  // 小气泡
  float bub=length(p-(vec2(h1(seed+1.),h1(seed+2.))-.5)*s*.55);
  g+=vec3(.9,.82,.7)*smoothstep(2.4,1.,abs(bub-s*.055))*step(.55,h1(seed+4.))*.4;
  col=mix(col,g,cov*C.z);
}

vec4 wingTex(vec2 uv){ if(uv.x<-160.||uv.x>180.||uv.y<-10.||uv.y>200.) return vec4(0); return texture(WT,(uv-vec2(-160.,-10.))/vec2(340.,210.)); }
vec4 bodyTex(vec2 uv){ if(uv.x<-160.||uv.x>180.||uv.y<-10.||uv.y>200.) return vec4(0); return texture(BT,(uv-vec2(-160.,-10.))/vec2(340.,210.)); }

// 半边翅膀的坐标：先按离缝的距离、歪的角度摆好，再按扇翅角压扁
vec2 wingUV(vec2 q){
  vec2 p=q-vec2(R0_+rOff+slide, gap);
  p=rot(p-vec2(0.,18.),-tilt)+vec2(0.,18.);
  p=(p-vec2(0.,6.))/ws+vec2(0.,6.);
  float c=max(cos(flap),.16);
  p.y/=c;
  p.x/=1.+.16*sin(flap)*clamp(p.y/170.,0.,1.);
  return p;
}

void main(){
  vec2 sp=(gl_FragCoord.xy-R*.5)/zoom;
  float r=length(sp);
  float th=atan(sp.y,sp.x)-1.57079632679;          // 一条镜缝朝正上方
  float a=abs(mod(th+TAU/12.,TAU/6.)-TAU/12.);     // 取模 60° 再对折
  vec2 q=r*vec2(cos(a),sin(a));

  vec3 col=lamp(q);
  // 蝴蝶翅膀投在灯片上的影子
  { float sh=0.; vec2 off=vec2(24.,-17.)*(1.+lift*1.6); float bl=7.+lift*18.;
    for(int k=0;k<8;k++){ float an=float(k)*2.39996, rr=sqrt((float(k)+.5)/8.)*bl; sh+=wingTex(wingUV(q+off+vec2(cos(an),sin(an))*rr)).a; }
    sh/=8.; col*=1.-sh*.58*vec3(.55,.85,.62); }
  for(int i=0;i<${MAXP};i++){ if(float(i)>=nP) break; glass(col,q,i); }

  // 身体（贴着镜缝的半条，倒影补成整条）
  { vec2 p=(q-vec2(R0_+rOff,0.))/body; vec4 b=bodyTex(p); b.a*=bodyA;
    vec3 bc=pow(b.rgb,vec3(2.2))*(1.0+.4*lamp(q).r); col=mix(col,bc,b.a); }
  // 翅膀：彩色铅条玻璃
  { vec2 uv=wingUV(q); vec4 w=wingTex(uv);
    if(w.a>.002){
      vec3 lin=pow(w.rgb,vec3(2.2));
      vec3 lg=lamp(q+uv*.08); float lum=dot(lg,vec3(.3,.55,.15));
      float grainG=vn(uv*vec2(.05,.11))-.5;
      float tiltShade=1.-.34*sin(flap);
      vec3 g=lin*(.62+1.05*lum)*(1.+.5*grainG)*tiltShade;
      g+=vec3(.10,.35,.75)*pow(max(0.,sin(uv.x*.018+uv.y*.012+flap*3.2-1.)),10.)*.8*step(.02,lin.b);
      float edge=clamp(w.a-wingTex(uv+vec2(2.6,2.6)).a,0.,1.);
      g+=vec3(1.,.93,.82)*edge*.75;
      col=mix(col,g,w.a);
    }
  }
  // 合上的一瞬：沿缝一道亮，一圈光波
  if(age>0.){
    float along=smoothstep(-175.,-90.,q.x-R0_)*smoothstep(205.,120.,q.x-R0_);
    col+=vec3(2.1,1.7,1.15)*flash*along*exp(-q.y*q.y/110.);
    col+=vec3(.55,.45,.30)*flash*along*exp(-q.y/20.);
    float dr=length(q-vec2(R0_,0.))-age*720.;
    col+=lamp(q)*exp(-dr*dr/900.)*exp(-age*3.6)*.75;
  }
  // 花心的金珠
  { float d=length(sp)-30.; float c=smoothstep(1.4,-1.4,d);
    vec3 n=vec3(sp/30.,sqrt(max(0.,1.-dot(sp,sp)/900.)));
    vec3 g=vec3(1.6,.82,.22)*(.35+.9*pow(n.z,2.))+vec3(2.6,2.4,2.)*pow(max(dot(n,normalize(vec3(-.45,.55,.7))),0.),26.);
    col=mix(col,g,c); col*=1.-.45*smoothstep(46.,30.,length(sp))*(1.-c); }

  // 目镜：边缘压暗，左上一道镜片反光
  vec2 u=(gl_FragCoord.xy-R*.5)/vec2(R.x*.5,R.y*.5);
  col*=1.-.58*smoothstep(.55,1.5,length(u*vec2(1.,.86)));
  // 贴眼的铜圈：滚花跟着拧动转，光从左上来
  { vec2 e=gl_FragCoord.xy-R*.5; float ring=length(e), ang=atan(e.y,e.x);
    float lit=max(0.,dot(e/max(ring,1.),normalize(vec2(-.62,.78))));
    float back=max(0.,dot(e/max(ring,1.),normalize(vec2(.62,-.78))));
    col*=1.-.75*smoothstep(930.,990.,ring)*(1.-smoothstep(990.,992.,ring));       // 铜圈里沿的暗影
    if(ring>988.){
      float a2=ang-turn*1.25;
      float prof=smoothstep(988.,1004.,ring);                                       // 圆角唇口
      float tooth=sin(a2*230.), groove=smoothstep(1016.,1022.,ring);
      vec3 brass=vec3(.20,.105,.030)*(.45+1.3*lit*lit+.35*back);
      brass+=vec3(2.2,1.55,.70)*pow(lit,7.)*exp(-pow((ring-999.)/6.,2.));
      brass+=vec3(.9,.45,.20)*exp(-pow((ring-991.)/2.5,2.))*(.35+.9*back);             // 里沿映着灯片
      brass*=1.+groove*(.85*tooth-.1);
      brass+=vec3(1.6,1.15,.55)*groove*smoothstep(.55,1.,tooth)*(pow(lit,4.)+.25*pow(back,4.));
      brass*=1.+.18*(vn(vec2(a2*60.,ring*.25))-.5);
      col=mix(col,brass*mix(.35,1.,prof),smoothstep(988.,990.,ring));
    }
  }
  o=vec4(col,1.);
}`.replace(/R0_/g, R0.toFixed(1));

// 收尾：保住玻璃的饱和度，只把过亮的地方往白里推
const POST = `
uniform sampler2D A,B,C; uniform vec2 R; uniform float fr, ex; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 u=gl_FragCoord.xy/R;
  vec3 c=textureLod(A,u,0.).rgb + textureLod(B,u,0.).rgb*.20 + textureLod(C,u,0.).rgb*.26;
  c*=ex;
  float m=max(c.r,max(c.g,c.b));
  float mm = m<.72 ? m : .72+.28*(1.-exp(-(m-.72)/.55));
  c*=mm/max(m,1e-4);
  c=mix(c,vec3(mm),smoothstep(1.2,3.6,m)*.75);
  c=pow(max(c,0.),vec3(1./2.2));
  c+=(h(gl_FragCoord.xy+fr*17.)-.5)*.014;
  o=vec4(c,1.);
}`;
const BRIGHT = `uniform sampler2D A; uniform vec2 R; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy/R,e=1./R; vec3 c=vec3(0); for(int i=-1;i<2;i+=2)for(int j=-1;j<2;j+=2)c+=min(textureLod(A,u+e*vec2(i,j),0.).rgb,vec3(6.)); c*=.25; float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(1.15,2.6,l),1.); }`;
const BLUR = `uniform sampler2D A; uniform vec2 R,D; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy/R; vec3 c=vec3(0); float s=0.; for(int i=-12;i<=12;i++){ float w=exp(-float(i*i)/50.); c+=textureLod(A,u+D*float(i)/R,0.).rgb*w; s+=w; } o=vec4(c/s,1.); }`;

// ---------- 翅膀和身体的贴图（u 沿镜缝向外，v 离缝） ----------
const K = 2;
function sheet(draw) {
  const c = document.createElement('canvas'); c.width = 340 * K; c.height = 210 * K;
  const x = c.getContext('2d'); x.scale(K, K); x.translate(160, 10); x.lineJoin = x.lineCap = 'round';
  draw(x); return c;
}
const fore = () => new Path2D('M 4 7 C 40 26 74 66 112 118 C 132 148 168 176 150 186 C 128 196 92 178 66 166 C 40 156 14 138 6 104 C 2 72 -4 36 4 7 Z');
const hind = () => new Path2D('M -4 7 C 4 40 2 82 -8 112 C -18 142 -52 152 -74 134 C -86 126 -88 114 -100 108 C -124 96 -138 74 -122 58 C -104 40 -48 20 -4 7 Z');
function drawWing(x) {
  const one = (path, root, stops, tips) => {
    const g = x.createRadialGradient(root[0], root[1], 6, root[0], root[1], 196);
    stops.forEach(([p, c]) => g.addColorStop(p, c)); x.fillStyle = g; x.fill(path);
    x.save(); x.clip(path);
    const rr = rng(root[0] > 0 ? 31 : 77);
    for (let i = 0; i < 110; i++) { x.fillStyle = i % 3 ? `rgba(190,245,255,${0.05 + rr() * 0.13})` : `rgba(10,8,90,${0.08 + rr() * 0.18})`; x.beginPath(); x.ellipse(-140 + rr() * 320, rr() * 195, 4 + rr() * 17, 2 + rr() * 6, rr() * 3, 0, 7); x.fill(); }
    // 外缘深蓝宽边
    x.strokeStyle = '#0a1250'; x.lineWidth = 30; x.stroke(path);
    // 翅脉（铅条）
    for (const [cx, cy, ex, ey] of tips) {
      x.strokeStyle = 'rgba(205,240,255,0.55)'; x.lineWidth = 3.2; x.beginPath(); x.moveTo(root[0] + 2.6, root[1] + 2.6); x.quadraticCurveTo(cx + 2.6, cy + 2.6, ex + 2.6, ey + 2.6); x.stroke();
      x.strokeStyle = '#060a26'; x.lineWidth = 4.2; x.beginPath(); x.moveTo(root[0], root[1]); x.quadraticCurveTo(cx, cy, ex, ey); x.stroke();
    }
    x.restore();
  };
  one(fore(), [6, 10], [[0, '#1026a8'], [0.3, '#1668e8'], [0.62, '#16c6ee'], [0.82, '#3a74f4'], [1, '#2a1c86']],
    [[60, 62, 150, 184], [46, 96, 98, 188], [26, 108, 40, 170], [8, 80, -6, 130], [70, 40, 140, 146]]);
  one(hind(), [-4, 10], [[0, '#14208c'], [0.34, '#2454e0'], [0.64, '#20a8ea'], [1, '#3b1c8c']],
    [[0, 70, -30, 160], [-30, 66, -80, 144], [-48, 52, -124, 102], [-56, 36, -142, 64]]);
  // 铅条横档：分出一格一格的玻璃
  x.save(); x.clip(fore()); x.strokeStyle = '#060a26'; x.lineWidth = 3.4;
  x.beginPath(); x.moveTo(52, 36); x.bezierCurveTo(42, 70, 20, 82, -4, 84); x.stroke();
  x.beginPath(); x.moveTo(108, 108); x.bezierCurveTo(84, 134, 40, 138, 0, 118); x.stroke(); x.restore();
  x.save(); x.clip(hind()); x.strokeStyle = '#060a26'; x.lineWidth = 3.4;
  x.beginPath(); x.moveTo(8, 74); x.bezierCurveTo(-26, 92, -64, 70, -78, 30); x.stroke(); x.restore();
  // 翅尖的琥珀与乳白小窗
  const dot = (cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, r, r * 0.82, 0.6, 0, 7); x.fill(); x.lineWidth = 2.4; x.strokeStyle = '#060a26'; x.stroke(); };
  dot(137, 171, 7.5, '#fff0c4'); dot(117, 173, 6, '#ffb42a'); dot(96, 168, 5.2, '#fff0c4'); dot(75, 159, 4.6, '#ffb42a');
  dot(-20, 132, 6.2, '#ffb42a'); dot(-44, 133, 5.4, '#fff0c4'); dot(-66, 122, 5, '#ffb42a'); dot(-108, 84, 5, '#fff0c4'); dot(-112, 66, 4.4, '#ffb42a');
  // 后翅眼斑
  dot(-58, 82, 19, '#ff9a18'); dot(-58, 82, 11, '#141048'); dot(-54, 78, 4, '#fff6dc');
  // 外轮廓
  x.strokeStyle = '#050820'; x.lineWidth = 5.2; x.stroke(fore()); x.stroke(hind());
}
function drawBody(x) {
  const g = x.createLinearGradient(0, -2, 0, 16); g.addColorStop(0, '#6a4a20'); g.addColorStop(0.45, '#3a2414'); g.addColorStop(1, '#130a08');
  x.fillStyle = g;
  x.beginPath(); x.moveTo(-108, -4); x.bezierCurveTo(-90, 9, -40, 13, -8, 9); x.bezierCurveTo(10, 8, 20, 17, 42, 15); x.bezierCurveTo(56, 14, 58, 8, 62, 8); x.bezierCurveTo(68, 18, 92, 16, 90, -4); x.closePath(); x.fill();
  x.strokeStyle = '#d9a648'; x.lineWidth = 2;
  for (const u of [-84, -62, -40, -20]) { x.beginPath(); x.moveTo(u, -2); x.quadraticCurveTo(u + 5, 5, u, 11); x.stroke(); }
  x.fillStyle = '#ffdf96'; x.beginPath(); x.arc(76, 7, 3, 0, 7); x.fill();
  x.strokeStyle = '#241208'; x.lineWidth = 3.2; x.beginPath(); x.moveTo(86, 5); x.bezierCurveTo(116, 10, 134, 22, 150, 40); x.stroke();
  x.fillStyle = '#e8a828'; x.beginPath(); x.ellipse(153, 43, 8, 6, 0.8, 0, 7); x.fill(); x.lineWidth = 2; x.stroke();
}

// ---------- 料盒里的碎玻璃：整圈摆一份，每帧只把落进这一片镜扇的传给显卡 ----------
const COLORS = {
  ruby: [0.90, 0.045, 0.085], rose: [0.97, 0.22, 0.42], amber: [0.99, 0.46, 0.03], gold: [0.99, 0.74, 0.12],
  plum: [0.46, 0.08, 0.66], leaf: [0.20, 0.66, 0.16], milk: [0.96, 0.88, 0.76],
};
const PAL = ['ruby', 'ruby', 'rose', 'rose', 'amber', 'amber', 'gold', 'gold', 'plum', 'leaf', 'milk'];
let pieces = [];
function build() {
  const rnd = rng(1210), pick = (a) => a[Math.floor(rnd() * a.length)], out = [];
  const ring = (layer, r, size, count, speed, types, pal, alpha, soft) => {
    const off = rnd() * Math.PI * 2;
    for (let i = 0; i < count; i++) out.push({
      layer, r: r + (rnd() - 0.5) * size * 0.9, a: off + (i + (rnd() - 0.5) * 0.75) / count * Math.PI * 2,
      s: size * (0.72 + rnd() * 0.55), type: pick(types), col: COLORS[pick(pal)], speed: speed * (0.85 + rnd() * 0.3),
      spin: (rnd() - 0.5) * 5, ang: rnd() * 6.28, seed: rnd() * 97, alpha, soft, wob: rnd() * 6.28,
    });
  };
  // 远层：虚一点的小珠子和细棒
  for (let k = 0; k < 13; k++) { const r = 60 + k * 82; ring(0, r, 17 + k * 1.2, Math.round(6.283 * r / 62), k % 2 ? 0.45 : -0.35, [0, 0, 3, 1], PAL, 0.72, 3.2); }
  // 中层：主体碎片
  const mid = [[88, 30, 0.7], [152, 40, -0.9], [224, 48, 1.0], [300, 50, -0.75], [392, 56, 0.85], [486, 68, -1.05], [590, 78, 0.8], [700, 90, -0.7], [822, 100, 0.65], [952, 112, -0.55], [1090, 122, 0.5]];
  for (const [r, s, v] of mid) ring(1, r, s, Math.max(6, Math.round(6.283 * r / (s * 1.62))), v, [1, 1, 1, 2, 2, 0, 3, 4], PAL, 0.97, 0);
  // 近层：细棒和珠子
  for (const [r, s, v] of [[118, 24, -1.3], [262, 30, 1.25], [436, 34, -1.2], [646, 44, 1.1]]) ring(2, r, s, Math.round(6.283 * r / 190), v, [0, 3, 4, 3], ['gold', 'milk', 'ruby', 'amber', 'plum'], 1, 0);
  // 贴着目镜的几块大玻璃，虚焦
  ring(3, 960, 150, 17, 0.35, [1, 2], ['plum', 'ruby', 'rose'], 0.8, 14);
  out.sort((a, b) => a.layer - b.layer);
  return out;
}

// ---------- 时间表 ----------
const turnAt = (t) => keys(t, [[0, -0.05], [0.45, 0.0, ease.linear], [0.62, -0.045, ease.glide], [1.55, 0.50, ease.move], [HIT, 0.60, ease.linear], [3.5, 0.66, ease.arrive], [4.6, 0.70, ease.linear], [5.6, 0.92, ease.move], [DUR, 0.935, ease.arrive]]);
const beatAt = (t) => { let f = 0; for (const b of BEATS) { const u = (t - b) / 0.78; if (u > 0 && u < 1) f = Math.max(f, u < 0.42 ? ease.move(u / 0.42) : 1 - ease.move((u - 0.42) / 0.58)); } return f; };
function wingState(t) {
  const gap = keys(t, [[0, 66], [0.62, 72, ease.glide], [1.65, 50, ease.move], [2.3, 44, ease.linear], [HIT - 0.17, 56, ease.glide], [HIT, 0, ease.leave], [DUR, 0]]);
  const tilt = keys(t, [[0, -0.78], [0.62, -0.88, ease.glide], [1.65, -0.42, ease.move], [2.3, -0.32, ease.linear], [HIT - 0.17, -0.46, ease.glide], [HIT, 0, ease.leave], [DUR, 0]]);
  const slide = keys(t, [[0, 18], [0.62, 28, ease.glide], [1.75, 8, ease.move], [HIT - 0.17, 8, ease.linear], [HIT, 0, ease.leave], [DUR, 0]]);
  const ws = keys(t, [[0, 0.74], [2.3, 0.78, ease.linear], [HIT, 1, ease.leave], [DUR, 1]]);
  const bodyA = seg(t, HIT - 0.01, HIT + 0.07), body = t > HIT ? 0.55 + 0.45 * spring(t - HIT, 3.2, 0.55) : 0.55;
  const rest = seg(t, 5.15, 5.9, ease.glide) * (0.34 + 0.20 * Math.sin((t - 5.15) * 4.2));
  const age = t - HIT;
  const recoil = age > 0 ? 0.42 * Math.exp(-age * 7) * Math.sin(age * 24) : 0;
  const flap = Math.max(0, beatAt(t) * 1.22 + rest + Math.max(0, recoil));
  const rOff = keys(t, [[0, 0], [BEATS[0] + 0.1, 0], [BEATS[0] + 0.5, 14, ease.arrive], [BEATS[1] + 0.1, 6, ease.glide], [BEATS[1] + 0.55, 24, ease.arrive], [5.6, 8, ease.glide], [DUR, 8]]);
  return { gap, tilt, slide, body, bodyA, ws, flap, rOff, lift: beatAt(t) };
}
function chamber(t) {
  const turn = turnAt(t), age = t - HIT, out = [], w = wingState(t);
  const open = keys(t, [[0, 0.35], [1.0, 0.4], [2.2, 0.85, ease.move], [HIT, 1, ease.leave], [DUR, 1]]); // 给蝴蝶让出地方
  const centers = [[R0 + 62 + w.rOff, 82 + w.gap], [R0 - 62 + w.rOff, 56 + w.gap], [R0 + 130 + w.rOff, 0]];
  for (const p of pieces) {
    let a = p.a + turn * p.speed * 1.25 + Math.sin(t * 0.9 + p.wob) * 0.006;
    let r = p.r + Math.sin(t * 1.3 + p.wob * 2) * 2.5 + (p.layer === 1 ? Math.sin(turn * 7 + p.wob) * 14 : 0);
    a = Math.atan2(Math.sin(a), Math.cos(a));
    const m = Math.min(Math.PI, (p.s * 1.7 + 110) / Math.max(r, 1));
    if (a < -m || a > WEDGE + m) continue;
    let x = r * Math.cos(a), y = r * Math.sin(a), alpha = p.alpha;
    if (p.layer < 3) {
      for (const [cx, cy] of centers) { // 翅膀底下的碎片被挤开
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, k = Math.exp(-(d * d) / (112 * 112)) * open;
        x += dx / d * 58 * k; y += dy / d * 58 * k; alpha *= 1 - 0.55 * k;
      }
      const dx = x - R0, dy = y, d = Math.hypot(dx, dy) || 1; // 合上、扇翅各推出一圈波
      for (const [t0, amp] of [[HIT, 46], [BEATS[0] + 0.3, 24], [BEATS[1] + 0.3, 30]]) {
        const g = t - t0; if (g <= 0 || g > 1.4) continue;
        const front = d - g * 620, k = amp * Math.exp(-(front * front) / (90 * 90)) * Math.exp(-g * 2.2);
        x += dx / d * k; y += dy / d * k;
      }
    }
    const tumble = p.ang + turn * p.spin + (age > 0 ? p.spin * 0.12 * (1 - Math.exp(-age * 3)) : 0);
    out.push({ A: [x, y, tumble, p.s], B: [...p.col, p.type], C: [p.seed, p.soft, alpha, 0] });
  }
  return out;
}

let G, P, buf, tex, U;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: '散片', from: 0, to: 0.62, what: '蓝色半翅歪在碎玻璃里', hero: '蓝色半翅和倒影', cam: '近看慢拉', why: '先认出这几片蓝玻璃' },
    { id: '拧筒', from: 0.62, to: 2.3, what: '铜圈一拧，碎玻璃翻滚，半翅滑向镜缝', hero: '整盘万花', cam: '拉远', carry: '同一批蓝色半翅', why: '露出一圈重复' },
    { id: '合缝', from: 2.3, to: 3.2, what: '两半蓄力后扣在镜缝上，成了六只蝴蝶', hero: '六只蝴蝶', cam: '撞上时顶一下', carry: '滑到缝边的半翅', why: '镜像在接缝相遇' },
    { id: '振翅', from: 3.2, to: 7, what: '扇两下翅，推开一圈碎片，落定', hero: '六只蝴蝶，铺满画面高', cam: '停', carry: '合起来的六只蝴蝶', why: '结果' },
  ],
  events: [{ t: 0.62, what: '拧铜圈' }, { t: HIT, what: '合缝' }, { t: BEATS[0], what: '扇翅' }, { t: BEATS[1], what: '再扇' }],
  shutter: (t) => (t > 0.65 && t < 1.55) || (t > HIT - 0.2 && t < HIT + 0.5) || BEATS.some((b) => t > b && t < b + 0.75) ? 5 : 1,
  async load() {
    pieces = build();
    G = gl(W, H);
    P = { main: G.program(SHADER), bright: G.program(BRIGHT), blur: G.program(BLUR), post: G.program(POST) };
    buf = { hdr: G.target(), a: G.target(W >> 2, H >> 2), b: G.target(W >> 2, H >> 2), c: G.target(W >> 4, H >> 4), d: G.target(W >> 4, H >> 4) };
    tex = { wing: G.image(sheet(drawWing)), body: G.image(sheet(drawBody)) };
    const g = G.g, at = (n) => g.getUniformLocation(P.main.p, n);
    U = { A: at('PA'), B: at('PB'), C: at('PC') };
  },
  draw(ctx, t) {
    const g = G.g, list = chamber(t), w = wingState(t), age = t - HIT;
    if (list.length > MAXP) list.splice(0, list.length - MAXP);
    const A = new Float32Array(MAXP * 4), B = new Float32Array(MAXP * 4), C = new Float32Array(MAXP * 4);
    list.forEach((p, i) => { A.set(p.A, i * 4); B.set(p.B, i * 4); C.set(p.C, i * 4); });
    g.useProgram(P.main.p); g.uniform4fv(U.A, A); g.uniform4fv(U.B, B); g.uniform4fv(U.C, C);
    const punch = age > 0 ? 0.05 * Math.exp(-age * 7) * Math.cos(age * 16) : 0;
    const zoom = keys(t, [[0, 0.98], [0.62, 0.965, ease.linear], [2.1, 0.925, ease.move], [HIT, 0.93, ease.linear], [5.2, 0.945, ease.glide], [DUR, 0.95]]) + punch;
    const flash = age > 0 ? 0.85 * Math.exp(-age * 14) + 0.08 * Math.exp(-age * 3) : 0;
    G.pass(P.main, buf.hdr, {
      t, zoom, flap: w.flap, gap: w.gap, tilt: w.tilt, slide: w.slide, body: w.body, bodyA: w.bodyA, ws: w.ws, rOff: w.rOff, lift: w.lift,
      flash, age, turn: turnAt(t), nP: list.length, WT: tex.wing, BT: tex.body,
    });
    G.pass(P.bright, buf.a, { A: buf.hdr });
    G.pass(P.blur, buf.b, { A: buf.a, D: [1, 0] }); G.pass(P.blur, buf.a, { A: buf.b, D: [0, 1] });
    G.pass(P.blur, buf.d, { A: buf.a, D: [1, 0] }); G.pass(P.blur, buf.c, { A: buf.d, D: [0, 1] });
    G.pass(P.post, null, { A: buf.hdr, B: buf.a, C: buf.c, fr: Math.round(t * 24), ex: 0.94 + (age > 0 ? 0.12 * Math.exp(-age * 12) : 0) });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
