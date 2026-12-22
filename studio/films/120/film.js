// 120 分形噪声与云纹：牛奶倒进蝶豆花冰茶。多层噪声扭曲的奶云一股股往下翻，
// 到杯底铺开再缓缓卷起。云纹是按体积逐层算出来的，长在这杯饮料里。
import { seg, ease, lerp, clamp } from '/kit/lib.js';
import { gl, NOISE } from '/kit/gl.js';

const W = 1920, H = 1080, DUR = 6.2;
const CX = 900, YB = 1008, YS = 330, YR = 236;                    // 杯底、液面、杯口
const rad = (y) => 262 + 62 * ((YB - y) / (YB - YR));
const E = 0.15;                                                  // 俯视压扁

const FRAG = `
uniform vec2 R; uniform float T, pour; uniform sampler3D N; out vec4 o;
const float CX=${CX}., YB=${YB}., YS=${YS}., YR=${YR}., E=${E};
float rad(float y){return 262.+62.*((YB-y)/(YB-YR));}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float a=0.,s=.5;for(int i=0;i<5;i++){a+=s*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;s*=.5;}return a;}
float tx(vec3 p){return texture(N,p).r;}
float sat(float x){return clamp(x,0.,1.);}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
const float TOP=2.37;                                             // 液面高度（杯半径为单位）
// 奶的浓度。p.y 从杯底 0 到液面 TOP
float milk(vec3 p){
 float t=T;
 vec3 w=vec3(tx(p*.17+vec3(0,t*.022,0)),tx(p*.17+vec3(.31,t*.018,.57)),tx(p*.17+vec3(.63,.11,t*.02)))-.5;
 float fall=ss(0.,1.,sat((t-.55)/1.9)); float yf=TOP-(TOP-.12)*fall;          // 奶头下到哪
 vec2 sway=vec2(.12+.16*sin(p.y*2.3+t*1.3),.1*sin(p.y*3.1-t*1.7))*(1.-.4*p.y/TOP);
 float cr=.11+.22*(1.-p.y/TOP);
 float col=ss(cr+.30,cr-.08,length(p.xz-sway+w.xz*.9))*ss(yf-.1,yf+.35,p.y)*(1.-ss(2.3,3.6,t))*step(.55,t);
 float hr=.22+.55*fall;
 float head=ss(hr+.22,hr-.2,length((p-vec3(sway.x,yf+.22,0.)+w*.8)*vec3(1.,1.45,1.)))*(1.-ss(2.3,3.3,t))*step(.55,t);
 float hb=1.25*ss(2.1,5.6,t);
 float pool=ss(hb+.35,hb-.4,p.y+w.y*2.2+w.x*.9)*ss(2.05,2.7,t);
 float lift=ss(2.6,5.8,t)*ss(.55,.0,abs(length(p.xz)-.62+w.x*1.4))*ss(hb+1.0,hb-.2,p.y+w.z*2.)*.8;   // 沿杯壁卷起来的云
 float env=max(max(col,head),max(pool,lift));
 if(env<=.001)return 0.;
 vec3 q=p+w*1.9+vec3(0,(t<2.4?t*.42:2.4*.42+(t-2.4)*.10),0);
 float n=tx(q*.27)*.52+tx(q*.66+.23)*.27+tx(q*1.5+.61)*.14+tx(q*3.3+.11)*.07;
 float ridge=sat(1.-abs(tx(q*.85+w*.9+.4)-.5)*7.);                   // 细丝：噪声的中值线
 float d=ss(.02,.24,env*.95+(n-.5)*3.4-.36)*sat(env*2.2);
 return d*(.34+.95*ridge*ridge+.22*ss(.52,.68,n));
}
// 背景：亮的窗边，大理石台面
vec3 room(vec2 p){
 vec3 c=mix(vec3(.985,.965,.93),vec3(.90,.93,.91),sat(p.y/760.));
 c=mix(c,vec3(1.,.995,.97),ss(90.,-90.,max(abs(p.x-330.)-240.,abs(p.y-230.)-330.))*.85);
 c=mix(c,vec3(1.,.99,.96),ss(90.,-90.,max(abs(p.x-800.)-170.,abs(p.y-230.)-330.))*.6);
 c*=1.-.06*ss(46.,8.,abs(p.x-600.))*ss(640.,520.,p.y);
 for(int i=0;i<34;i++){float f=float(i);vec2 c0=vec2(1560.+260.*h(vec2(f,1.))+40.*sin(f),130.+520.*h(vec2(f,2.)));
  float r=34.+52.*h(vec2(f,3.)); float d=length((p-c0)*mat2(.8,.6,-.6,.8)*vec2(1.,1.7))-r;
  c=mix(c,mix(vec3(.45,.64,.40),vec3(.70,.82,.55),h(vec2(f,4.))),ss(26.,-26.,d)*.72);}
 c=mix(c,vec3(.86,.62,.46),ss(14.,-14.,max(abs(p.x-1690.)-(95.-(p.y-640.)*.18),abs(p.y-720.)-85.)));
 if(p.y>790.){float d=(p.y-790.)/290.; vec2 q=vec2((p.x-960.)/(1.+d*.9),p.y*1.9/(1.+d*.3));
  float v=fbm(q*.0042+fbm(q*.006)*2.6); float vein=ss(.035,.0,abs(v-.5))+.5*ss(.015,.0,abs(fbm(q*.011+v*3.)-.52));
  vec3 m=vec3(.955,.95,.94)-vec3(.12,.115,.10)*vein-.05*(fbm(q*.02)-.5);
  c=mix(c,m,ss(790.,796.,p.y)); c*=1.-.06*ss(830.,790.,p.y);}
 return c;
}
vec3 tea(float a){return mix(vec3(.16,.34,.92),vec3(.03,.06,.40),a);}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
 vec3 col=room(p);
 // 台面上的影子和透过饮料打出来的蓝光斑
 vec2 s=(p-vec2(CX+150.,YB+34.))/vec2(380.,70.);
 col*=1.-.20*ss(1.25,.5,length(s));
 float ca=ss(1.,.2,length((p-vec2(CX+280.,YB+52.))/vec2(230.,42.)));
 col=mix(col,vec3(.42,.62,1.),ca*(.55+.3*fbm(p*.03+T*.1)));
 col*=1.-.30*ss(1.2,.7,length((p-vec2(CX+8.,YB+40.))/vec2(285.,44.)));
 float Ry=rad(clamp(p.y,YR,YB)); float u=(p.x-CX)/Ry;
 float au=sqrt(max(0.,1.-u*u));
 float yTopF=YS+rad(YS)*E*au, yBot=YB+rad(YB)*E*au;
 float us=(p.x-CX)/rad(YS), surfD=length(vec2(us,(p.y-YS)/(rad(YS)*E)));
 bool inBody=abs(u)<1.&&p.y>=yTopF&&p.y<=yBot;
 // 空杯部分：玻璃后面微微偏折
 float yRimF=YR+rad(YR)*E*au;
 if(abs(u)<1.&&p.y>YR&&p.y<yTopF&&surfD>=1.){vec3 b=room(p+vec2(u*u*u*46.,0.)); col=b*vec3(.965,.985,.99);}
 if(surfD<1.){                                                     // 液面
  vec2 q=vec2(us,(p.y-YS)/(rad(YS)*E));
  vec3 c=mix(tea(.25),vec3(.55,.70,1.),.30*ss(.6,1.,surfD)+.25*ss(.3,-.8,q.x+q.y*.4));
  vec3 sp=vec3(q.x,TOP-.06,q.y); float m=milk(sp);
  float ring=length(q-vec2(.12,.0)); m=max(m,ss(.42,.05,ring)*pour);
  m=max(m,ss(.035,.0,abs(ring-fract(T*1.7)*.8-.1))*pour*.7);
  c=mix(c,vec3(.93,.93,1.),sat(m*.95));
  col=c;
 }
 if(inBody){
  float zf=au, zb=-au; const int S=72; float dz=(zf-zb)/float(S);
  float v=(YB+rad(p.y)*E*au-p.y)/(YB-YS)*TOP;                      // 杯底是弧的
  float jit=h(p); vec3 acc=vec3(0); float Tm=1.; float first=-9.;
  vec3 L=normalize(vec3(-.55,.62,.56));
  for(int i=0;i<S;i++){float z=zf-(float(i)+jit)*dz; vec3 q=vec3(u,clamp(v,0.,TOP),z);
   float d=milk(q); if(d>.001){
    float sh=milk(q+L*.11)+milk(q+L*.27)*.7;
    float lit=exp(-sh*2.1);
    vec3 mc=mix(vec3(.30,.40,.88),vec3(1.06,1.03,1.0),lit);
    float depth=(zf-z); mc=mix(mc,tea(.1)*1.5,sat(depth*.30));        // 越靠后越蓝
    float a=1.-exp(-d*dz*11.); acc+=Tm*a*mc; Tm*=1.-a; if(first<-8.)first=z; if(Tm<.03)break;}
  }
  float chord=au; vec3 behind=mix(tea(sat(chord*.8+.12-v*.08)),vec3(.62,.80,1.),ss(.55,1.,abs(u))*.55);
  behind+=vec3(.10,.18,.30)*ss(.9,0.,length(vec2(u+.35,(v-1.7)*.7)));
  vec3 c=acc+Tm*behind;
  col=c;
 }
 // 冰块
 for(int i=0;i<4;i++){
  float f=float(i); vec2 c0=vec2(CX+(f-1.5)*128.+12.*sin(T*1.3+f*2.),YS+34.+((i==1||i==2)?30.:-4.)+7.*sin(T*2.1+f*1.7)+pour*6.*sin(T*17.+f));
  float a=(h(vec2(f,7.))-.5)*1.1+.05*sin(T*1.1+f); vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*(p-c0);
  vec2 b=abs(q)-vec2(46.); float d=length(max(b,0.))+min(max(b.x,b.y),0.)-20.;
  if(d<1.){float m=sat(.5-d); float wet=ss(YS-6.,YS+26.,p.y);
   vec3 ice=mix(col,vec3(.88,.95,1.),mix(.55,.30,wet));
   ice+=vec3(.45)*ss(5.,0.,abs(d+5.))*(.4+.6*ss(20.,-40.,q.x+q.y)); ice+=vec3(.16)*ss(.55,.9,fbm(q*.05+f*9.));
   ice*=1.-.14*ss(9.,0.,abs(d+17.))*ss(-10.,40.,q.x+q.y);
   ice+=vec3(.36)*ss(-22.,-28.,q.y+q.x*.18)*ss(1.,-6.,d); ice+=vec3(.30)*ss(3.,0.,abs(q.y+q.x*.18+25.))*ss(1.,-8.,d); ice*=1.-.10*ss(22.,34.,q.x-q.y*.2)*ss(1.,-8.,d);
   col=mix(col,ice,m);}
 }
 // 杯壁：边缘、竖高光、杯底厚玻璃、水珠
 float ua=abs((p.x-CX)/(Ry+13.));
 if(p.y>YR&&p.y<YB+rad(YB)*E*sqrt(max(0.,1.-ua*ua))+22.&&ua<1.){
  float edge=ss(.90,.985,ua); col=mix(col,col*vec3(.72,.82,.90),edge*.75); col+=vec3(.55)*ss(.016,0.,abs(ua-.975));
  col+=vec3(.42)*ss(.040,.0,abs((p.x-CX)/(Ry+13.)+.74))*ss(YR+30.,YR+200.,p.y)*ss(YB,YB-160.,p.y);
  col+=vec3(.20)*ss(.11,.02,abs((p.x-CX)/(Ry+13.)+.60))*ss(YR+10.,YR+240.,p.y)*ss(YB+20.,YB-90.,p.y);
  col+=vec3(.28)*ss(.016,.0,abs((p.x-CX)/(Ry+13.)-.84))*ss(YR+80.,YR+300.,p.y)*ss(YB,YB-260.,p.y);
  if(p.y>yBot){ col=mix(col,vec3(.80,.90,1.),.35); col+=vec3(.35)*ss(3.,0.,abs(p.y-yBot-9.)); }
  // 水珠
  vec2 g=vec2(p.x,p.y)/38.; vec2 id=floor(g); vec2 c0=vec2(h(id),h(id+17.))*.5+.25;
  float have=step(.80,h(id+5.))*ss(YS+40.,YS+240.,p.y)*step(p.y,yBot-8.);
  float r=.07+.17*pow(h(id+9.),2.); vec2 d=(fract(g)-c0)*vec2(1.,.85); float l=length(d);
  if(have>0.&&l<r){ vec2 nn=d/r; col=mix(col,col*.82,ss(.0,.8,-(-nn.y))*.8); col+=vec3(.30)*ss(.1,.9,nn.y)*(1.-nn.x*nn.x); col+=vec3(.20)*ss(.34,.12,length(nn-vec2(-.35,-.38))); }
 }
 // 杯口
 float rr=length(vec2((p.x-CX)/(rad(YR)+13.),(p.y-YR)/((rad(YR)+13.)*E)));
 vec2 ra=vec2(rad(YR)+13.,(rad(YR)+13.)*E); float ring=abs(rr-.975)*rr/max(length(vec2(p.x-CX,p.y-YR)/(ra*ra)),1e-5);
 col=mix(col,vec3(.72,.82,.90),ss(9.,6.,ring)*.55); col+=vec3(.6)*ss(3.5,1.,abs(ring-5.));
 col*=1.-.10*ss(700.,1400.,length(p-vec2(700.,420.)));
 o=vec4(col+(h(p+1.7)-.5)/255.,1.);
}`;

// 奶壶和倒下来的奶线
const pitcher = (g, t) => {
  const tilt = seg(t, 0.05, 0.5, ease.glide) * (1 - seg(t, 2.25, 2.75, ease.glide));
  const away = seg(t, 2.55, 3.3, ease.leave);
  if (away >= 1) return;
  const sx = 968 + away * 620, sy = 160 - away * 420 - (1 - seg(t, 0, 0.4, ease.arrive)) * 70;
  g.save(); g.translate(sx, sy); g.rotate(-0.08 - 0.62 * tilt);
  g.shadowColor = 'rgba(30,50,80,.28)'; g.shadowBlur = 26; g.shadowOffsetX = 18; g.shadowOffsetY = 26;
  g.strokeStyle = '#e9ecef'; g.lineWidth = 30; g.beginPath(); g.ellipse(268, 76, 62, 70, 0, -1.9, 1.9); g.stroke(); g.shadowColor = 'transparent';
  const f = g.createLinearGradient(30, 0, 270, 40); f.addColorStop(0, '#ffffff'); f.addColorStop(0.45, '#f6f7f8'); f.addColorStop(1, '#b9c2cc');
  g.shadowColor = 'rgba(30,50,80,.28)'; g.shadowBlur = 26; g.shadowOffsetX = 18; g.shadowOffsetY = 26; g.fillStyle = f;
  g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(36, -4, 62, -22); g.lineTo(262, -8); g.quadraticCurveTo(292, 90, 236, 168); g.quadraticCurveTo(166, 196, 92, 166); g.quadraticCurveTo(40, 96, 46, 34); g.quadraticCurveTo(30, 12, -6, 0); g.closePath(); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = '#d5dbe2'; g.beginPath(); g.ellipse(160, -14, 103, 17, 0.07, 0, 6.29); g.fill(); g.fillStyle = '#fbfbf8'; g.beginPath(); g.ellipse(160, -10, 88, 10, 0.07, 0, 6.29); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(88, 40); g.quadraticCurveTo(90, 100, 118, 136); g.stroke();
  g.strokeStyle = '#3d67c9'; g.lineWidth = 9; g.beginPath(); g.moveTo(52, 62); g.quadraticCurveTo(160, 82, 276, 56); g.stroke();
  g.restore();
};
const stream = (g, t) => {
  const on = seg(t, 0.42, 0.62), off = seg(t, 2.15, 2.42);
  if (on <= 0 || off >= 1) return;
  const x0 = 964, y0 = 168, x1 = CX + 0.12 * rad(YS), y1 = YS + 2;
  const a = off, b = on;                                           // 头往下长，收尾从上面断
  const at = (u) => [lerp(x0, x1, Math.sin(u * Math.PI / 2)) + 2.5 * Math.sin(u * 14 - t * 22) * u, lerp(y0, y1, u)];
  g.lineCap = 'round';
  for (const [w, c] of [[22, 'rgba(205,214,235,.95)'], [15, '#fdfcf8'], [4, '#ffffff']]) {
    g.strokeStyle = c;
    for (let i = 0; i < 24; i++) {
      const u = lerp(a, b, i / 24), v = lerp(a, b, (i + 1) / 24);
      g.lineWidth = w * (1 - 0.42 * u) * (1 - 0.5 * off); g.beginPath(); g.moveTo(...at(u)); g.lineTo(...at(v)); g.stroke();
    }
  }
  if (on >= 1) { g.fillStyle = '#fdfcf8'; for (let i = 0; i < 12; i++) { const p = (t * 2.3 + i * 0.37) % 1, d = ((i * 0.618) % 1 - 0.5) * 2; g.beginPath(); g.arc(x1 + d * 66 * p, y1 - (70 * p - 72 * p * p) * (0.5 + (i % 3) * 0.3), 5.5 * (1 - p) * (1 - off), 0, 6.29); g.fill(); } }
  // 杯口前沿压在奶线上面
  g.strokeStyle = 'rgba(190,212,232,.75)'; g.lineWidth = 8; g.beginPath(); g.ellipse(CX, YR, rad(YR) + 5, (rad(YR) + 5) * E, 0, 0.1, Math.PI - 0.1); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; g.beginPath(); g.ellipse(CX, YR - 2, rad(YR) + 8, (rad(YR) + 8) * E, 0, 0.14, Math.PI - 0.14); g.stroke();
};

let G, P, N;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底', audio: null,
  shots: [
    { id: 'A', from: 0, to: 0.6, what: '奶壶倾过来', view: '正面', hero: '蓝色冰茶', cam: '停', why: '起因' },
    { id: 'B', from: 0.6, to: 2.5, what: '奶头往下翻滚，分出一团团细边', view: '正面', hero: '奶云', cam: '停', why: '看云纹长出来', carry: '同一股奶' },
    { id: 'C', from: 2.5, to: DUR, what: '奶云在杯底铺开，沿杯壁卷起', view: '正面', hero: '整杯云纹', cam: '停', why: '结果缓缓定下来', carry: '同一杯' },
  ],
  events: [{ t: 0.45, what: '倒奶' }, { t: 2.3, what: '到底' }, { t: 2.6, what: '收壶' }],
  shutter: (t) => (t < 3.3 ? 3 : 1),
  async load() { G = gl(W, H); P = G.program(FRAG); N = G.noise3(NOISE, 128); },
  draw(ctx, t) {
    const pour = seg(t, 0.55, 0.75) * (1 - seg(t, 2.2, 2.5));
    G.pass(P, null, { T: t, pour, N });
    ctx.drawImage(G.canvas, 0, 0);
    stream(ctx, t);
    pitcher(ctx, t);
  },
};
