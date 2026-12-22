// 032 聚光窗口与局部放大：一筛大米里找掉进去的金戒指。
// 整个画面是一个函数 scene(点)。镜外直接取原位置并压暗；镜内用“镜心 + (像素-镜心)/倍率”重新取样，所以放大后依然清晰、中心不跑。
import { gl } from '/kit/gl.js';
import { seg, ease, keys, spring } from '/kit/lib.js';
const W = 1920, H = 1080, K = 1.5, DUR = 6.375;
const RING = [1120, 610], HIT = 3.25, PICK = 4.35;

const FRAG = `uniform vec2 R; uniform vec2 C; uniform float t,rad,mag,dim,lift,pick,glint,lensA; uniform vec2 tip; out vec4 o;
const vec2 RG=vec2(${RING[0]},${RING[1]}); const vec3 L=normalize(vec3(-.58,-.50,.64)); const vec2 SC=vec2(960,575);
float h(vec2 p){uvec2 q=uvec2(ivec2(p)+8000);uint x=q.x*1597334677u^q.y*3812015801u;x*=2654435761u;x^=x>>16;return float(x&16777215u)/16777215.;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.13)*.3+vn(p*4.7)*.15;}
// 米堆最高的那一粒：返回高度、法线、种子
struct G{float z;vec3 n;float id;float edge;};
float riceR(vec2 p){vec2 d=p-SC;float a=atan(d.y,d.x);return 1.+.07*sin(a*3.+1.)+.05*sin(a*7.)+.10*(fbm(p/90.)-.5);}
bool inRice(vec2 p){vec2 d=(p-SC)/vec2(560.,430.);return length(d)<riceR(p);}
G grains(vec2 p){G g=G(-1.,vec3(0,0,1),0.,0.);vec2 cs=vec2(30.,30.);vec2 base=floor(p/cs);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=base+vec2(i,j);for(int k=0;k<2;k++){float s=float(k)*37.;
   vec2 ct=(c+vec2(h(c+s),h(c+s+11.)))*cs; if(!inRice(ct))continue; float an=h(c+s+23.)*3.14159; vec2 ax=vec2(cos(an),sin(an));vec2 d=p-ct;
   vec2 q=vec2(dot(d,ax),dot(d,vec2(-ax.y,ax.x))); float A=23.+5.*h(c+s+31.),B=8.8+2.2*h(c+s+41.); float u=q.x/A,v=q.y/(B*(1.-.10*u*u+.10*u));float r=u*u+v*v;if(r>=1.)continue;
   float depth=1.-clamp(length((ct-SC)/vec2(560.,430.))/1.05,0.,1.); float z=h(c+s+53.)*16.+pow(depth,.55)*26.+B*.9*sqrt(1.-r);
   if(z>g.z){float dz=B*.9/max(sqrt(1.-r),.22);vec2 gr=vec2(dz*u/A,dz*v/B);vec2 wg=ax*gr.x+vec2(-ax.y,ax.x)*gr.y;g=G(z,normalize(vec3(wg,1.)),h(c+s+61.),r);}}}
 return g;}
float ringH(vec2 p,out vec3 n){vec2 d=p-RG;float a=0.6;vec2 q=vec2(d.x*cos(a)+d.y*sin(a),-d.x*sin(a)+d.y*cos(a));q.y/=.82;float l=length(q);float e=l-56.;float rt=12.5;n=vec3(0,0,1);if(abs(e)>=rt)return -1.;float z=sqrt(rt*rt-e*e);
 vec2 dir=q/max(l,1.);dir=vec2(dir.x*cos(a)-dir.y*sin(a),dir.x*sin(a)+dir.y*cos(a));n=normalize(vec3(dir*e/rt,z/rt));return z;}
vec3 gold(vec3 n){vec3 r=reflect(vec3(0,0,-1),n);float a=smoothstep(-.6,.9,dot(r,L));vec3 c=mix(vec3(.20,.10,.01),vec3(1.0,.70,.20),a);c+=vec3(1.,.93,.66)*pow(max(dot(r,L),0.),14.)*1.1;c+=vec3(.9,.55,.15)*pow(max(dot(r,normalize(vec3(.7,.4,.5))),0.),10.)*.8;return c;}
vec3 wood(vec2 p){float pl=floor((p.y+40.)/270.);float g=fbm(vec2(p.x/260.+pl*7.,p.y/14.+fbm(p/190.)*3.));vec3 c=mix(vec3(.66,.43,.22),vec3(.90,.66,.40),g);c*=.90+.18*h(vec2(pl,3.));float seam=abs(mod(p.y+40.,270.)-135.);c*=1.-.55*smoothstep(131.,135.,seam);return c*(.92+.16*vn(p/3.));}
// 竹篾：经纬交错，一上一下
vec3 weave(vec2 p){float s=26.;vec2 q=p/s;vec2 id=floor(q);vec2 f=fract(q);bool over=mod(id.x+id.y,2.)<1.;
 float a=over?f.y:f.x; float b=over?f.x:f.y; float round_=sin(3.14159*clamp((a-.06)/.88,0.,1.));
 float fib=vn(over?vec2(p.x/40.,p.y/2.6):vec2(p.x/2.6,p.y/40.));
 vec3 c=mix(vec3(.50,.30,.10),vec3(.78,.56,.25),h(over?vec2(id.y,1.):vec2(id.x,2.)))*(.86+.28*fib);
 c*=.35+.75*pow(max(round_,0.),.6); c*=.72+.28*sin(3.14159*b); c*=1.+.18*(a<.45?1.:-1.)*round_; return c;}
vec3 scene(vec2 p){
 vec2 d=p-SC; vec2 e=d/vec2(690.,520.); float r=length(e); vec3 col=wood(p);
 // 筛子投在桌上的影子
 {vec2 e2=(d-vec2(34.,40.))/vec2(702.,532.);col*=1.-.52*smoothstep(1.06,.97,length(e2))*step(1.,r);}
 if(r<1.){
  if(r>.905){float u=(r-.905)/.095;float a=atan(e.y,e.x);vec3 n=normalize(vec3(normalize(e)*cos(u*3.14159)*-1.,sin(u*3.14159)+.15));
    float wrap=abs(fract(a*44./6.2832+u*.55)-.5);float tie=smoothstep(.12,.09,wrap)*step(.18,u)*step(u,.9);
    vec3 alb=mix(vec3(.66,.44,.17),vec3(.82,.60,.28),vn(vec2(a*140.,u*5.)));alb=mix(alb,vec3(.36,.19,.07),tie);
    float split=smoothstep(.04,.0,abs(u-.34))+smoothstep(.04,.0,abs(u-.66));alb*=1.-.45*split;
    col=alb*(.35+.95*max(dot(n,L),0.))+vec3(1.,.9,.7)*pow(max(dot(reflect(vec3(0,0,-1),n),L),0.),30.)*.35;}
  else{col=weave(p);
    // 筛沿投向筛内的影子
    vec2 e3=(d+vec2(30.,30.))/vec2(690.,520.);col*=1.-.55*smoothstep(.87,.95,length(e3));
    col*=.55+.45*smoothstep(.91,.86,r)+.25*smoothstep(.0,.5,r);
    // 米和戒指
    G g=grains(p); vec3 rn; float rz=ringH(p,rn); float ringZ=rz>0.?27.+rz:-1.; if(lift>0.)ringZ=-1.;
    // 米堆在竹篾上的影子
    if(g.z<0.){vec2 pl=p+vec2(-14.,-12.);G s1=grains(pl);if(s1.z>0.)col*=.55;}
    if(g.z>0.){vec3 alb=mix(vec3(.90,.86,.76),vec3(.97,.95,.88),g.id);alb=mix(alb,vec3(.86,.76,.52),step(.985,g.id));
      float core=smoothstep(.55,.0,g.edge);alb=mix(alb,vec3(.99,.98,.94),core*.5);
      float df=max(dot(g.n,L),0.);vec3 c=alb*(vec3(.34,.33,.36)+vec3(1.02,.94,.80)*df*.82);
      c+=vec3(1.)*pow(max(dot(reflect(vec3(0,0,-1),g.n),L),0.),24.)*.22;
      G s2=grains(p+L.xy*13.);c*=1.-.34*smoothstep(1.,9.,s2.z-g.z);c*=1.-.16*smoothstep(.65,1.,g.edge);
      col=c;}
    if(ringZ>g.z){col=gold(rn);} else if(lift<=0.){vec3 n2;float s=ringH(p+vec2(-8,-7),n2);if(s>0.&&g.z<33.)col*=.62;}
  }}
 // 窗格的光影
 float wx=p.x*.80+p.y*.60; float bar=smoothstep(30.,80.,abs(mod(wx+110.,640.)-320.)); float wy=-p.x*.35+p.y*.94; bar*=mix(1.,smoothstep(20.,70.,abs(mod(wy+40.,760.)-380.)),.8);
 col*=mix(vec3(.93,.91,.94),vec3(1.12,1.06,.96),bar);
 return col;}
// 夹起来的戒指和筷子，画在桌面之上
float seg_(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float k=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*k);}
vec4 stick(vec2 p,vec2 a,vec2 b,float wa,float wb){vec2 pa=p-a,ba=b-a;float k=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);float w=mix(wa,wb,k);vec2 v=pa-ba*k;float l=length(v);if(l>w+1.)return vec4(0);
 vec2 nx=normalize(vec2(-ba.y,ba.x));float s=clamp(dot(v,nx)/w,-1.,1.);vec3 n=normalize(vec3(nx*s,sqrt(1.-s*s)));
 vec3 alb=mix(vec3(.45,.10,.05),vec3(.62,.19,.08),vn(vec2(k*9.,s*3.)));alb=mix(alb,vec3(.86,.62,.34),step(k,.16));
 vec3 c=alb*(.30+.9*max(dot(n,L),0.))+vec3(1.)*pow(max(dot(reflect(vec3(0,0,-1),n),L),0.),20.)*.5;return vec4(c,smoothstep(w+1.,w-1.,l));}
vec3 above(vec2 p,vec3 col){
 vec2 rg=tip; float sc=1.+lift*.45;
 if(lift>0.){ // 米坑
  float d=length((p-RG)/vec2(1.,.84)); col*=1.-.20*smoothstep(78.,56.,d)*smoothstep(30.,48.,d);
  vec3 n;float z=ringH((p-rg)/sc+RG,n); vec3 n2; float s=ringH((p-rg-vec2(40.,46.)*lift)/sc+RG,n2); if(s>0.&&z<0.)col*=1.-.42*(1.-lift*.35);
  if(z>0.)col=gold(n);}
 if(pick>0.){ vec2 e1=rg+vec2(58.,-18.)*sc*mix(1.6,1.,smoothstep(0.,.5,pick)); vec2 e2=rg+vec2(22.,-58.)*sc*mix(1.6,1.,smoothstep(0.,.5,pick));
  vec2 off=vec2(1500.,-640.)*(1.-smoothstep(0.,.55,pick));
  float sh=min(seg_(p-vec2(60.,70.),e1+off,e1+off+vec2(900.,-240.)),seg_(p-vec2(60.,70.),e2+off,e2+off+vec2(620.,-560.)));col*=1.-.30*smoothstep(30.,8.,sh);
  vec4 a=stick(p,e1+off-vec2(14.,-3.),e1+off+vec2(1000.,-270.),8.,21.);col=mix(col,a.rgb,a.a);
  vec4 b=stick(p,e2+off-vec2(4.,-12.),e2+off+vec2(700.,-640.),8.,21.);col=mix(col,b.rgb,b.a);}
 return col;}
vec3 full(vec2 p){return above(p,scene(p));}
void main(){
 vec2 P=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*(1920./R.x);
 vec2 v=P-C; float d=length(v);
 float spot=smoothstep(rad+4.,rad+90.,d);
 vec3 col;
 // 镜柄
 vec2 ha=normalize(vec2(.62,.78)); vec2 h0=C+ha*(rad+6.), h1=C+ha*(rad+380.);
 if(d>rad){col=full(P); col*=1.-dim*mix(.10,1.,spot);
   // 镜圈和镜柄的影子
   vec2 q=P-vec2(34.,42.); float sr=abs(length(q-C)-rad-9.); col*=1.-.42*smoothstep(26.,6.,sr)*lensA; col*=1.-.42*smoothstep(46.,22.,seg_(q,h0,h1))*lensA;}
 else{float u=d/rad; float bar=1./mag*(1.+.16*u*u*u*u); vec2 q=C+v*bar; vec3 c0=full(q);
   vec3 cr=c0; if(u>.82){cr.r=full(C+v*bar*1.012).r; cr.b=full(C+v*bar*.988).b;} col=cr*1.07;
   col*=1.-.30*smoothstep(.80,1.,u);
   // 玻璃反光
   float a=atan(v.y,v.x); col+=vec3(.9,.95,1.)*smoothstep(.035,.0,abs(u-.88))*smoothstep(.75,.0,abs(a+2.25))*.55; col+=vec3(.9,.95,1.)*smoothstep(.02,.0,abs(u-.84))*smoothstep(.35,.0,abs(a-.85))*.35;
   col+=.035*smoothstep(.0,-1.,(v.x+v.y)/rad);
   col=mix(full(P),col,lensA);}
 // 黄铜镜圈
 float e=(d-rad-9.)/15.; if(abs(e)<1.){vec3 n=normalize(vec3(v/d*e,sqrt(1.-e*e)));vec3 r=reflect(vec3(0,0,-1),n);vec3 c=mix(vec3(.16,.08,.02),vec3(.88,.62,.24),smoothstep(-.4,.9,dot(r,L)))+vec3(1.,.95,.75)*pow(max(dot(r,L),0.),24.)+vec3(.8,.5,.2)*pow(max(dot(r,normalize(vec3(.6,.5,.4))),0.),8.)*.6;
   col=mix(col,c,smoothstep(1.,.86,abs(e))*lensA);}
 // 镜柄：铜箍加木柄
 {vec2 pa=P-h0,ba=h1-h0;float k=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);float w=k<.16?19.:31.-6.*sin(k*3.14159)*0.+5.*sin((k-.16)*3.7);vec2 vv=pa-ba*k;float l=length(vv);
  if(l<w+1.){vec2 nx=vec2(-ha.y,ha.x);float s=clamp(dot(vv,nx)/w,-1.,1.);vec3 n=normalize(vec3(nx*s,sqrt(1.-s*s)));vec3 c;
    if(k<.16){vec3 r=reflect(vec3(0,0,-1),n);c=mix(vec3(.18,.09,.02),vec3(.9,.64,.26),smoothstep(-.4,.9,dot(r,L)))+pow(max(dot(r,L),0.),20.);c*=.85+.15*sin(k*600.);}
    else{vec3 alb=mix(vec3(.14,.045,.02),vec3(.34,.13,.05),vn(vec2(k*14.+vn(vec2(s*3.,k*20.)),s*7.)));c=alb*(.35+.9*max(dot(n,L),0.))+pow(max(dot(reflect(vec3(0,0,-1),n),L),0.),30.)*.7;}
    col=mix(col,c,smoothstep(w+1.,w-1.,l)*lensA);}}
 // 戒指上的一下亮光（按镜内放大后的位置）
 if(glint>0.){vec2 gp=C+(tip+vec2(-34.,-44.)*(1.+lift*.45)-C)*mag; vec2 g=P-gp;float s=glint*(exp(-abs(g.x)/3.)*exp(-abs(g.y)/52.)+exp(-abs(g.y)/3.)*exp(-abs(g.x)/52.)+exp(-dot(g,g)/260.));col+=vec3(1.,.95,.78)*s;}
 col=col/(1.+pow(max(col-.8,0.),vec3(2.))*.8);
 vec2 uv=P/vec2(1920,1080)-.5; col*=1.-.16*dot(uv,uv)*2.;
 col+=(h(gl_FragCoord.xy+fract(t)*91.)-.5)*.018;
 o=vec4(col,1.);}`;

let G, P;
// 找的路线：进来，扫过去，越过戒指，停住，倒回来对准
const path = (t) => keys(t, [[0, [2230, 250]], [0.75, [650, 470], ease.arrive], [1.15, [640, 465]], [1.75, [930, 380], ease.glide], [1.95, [935, 380]], [2.55, [1400, 660], ease.glide], [2.78, [1405, 662]], [3.25, [RING[0], RING[1]], ease.arrive], [6.4, [RING[0], RING[1]]]]);
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '找戒指', from: 0, to: DUR, what: '放大镜在米里找到戒指，筷子夹起', hero: '放大镜和戒指', cam: '俯拍定机', why: '放大镜本身就是聚光窗口' }],
  events: [{ t: 0.75, what: '镜子到位，四周压暗' }, { t: 2.55, what: '越过戒指' }, { t: HIT, what: '对准戒指' }, { t: PICK, what: '筷子夹起' }],
  async load() { G = gl(W * K, H * K); P = G.program(FRAG); },
  shutter: (t) => (t < 0.8 || (t > PICK - 0.5 && t < PICK + 0.7) ? 4 : 1),
  draw(ctx, t) {
    const c = path(t), zoomIn = seg(t, HIT, HIT + 0.45, ease.arrive);
    const lift = seg(t, PICK, PICK + 0.85, ease.glide);
    const bump = t > HIT ? 16 * Math.exp(-(t - HIT) * 7) * Math.sin((t - HIT) * 22) : 0;
    // 夹起时放大镜让到一边
    const tip = [RING[0] + 50 * lift, RING[1] - 150 * lift + Math.sin(Math.max(0, t - PICK - 0.85) * 5) * 4 * Math.exp(-Math.max(0, t - PICK - 0.85) * 1.5)];
    const C = [c[0] + (tip[0] - RING[0]), c[1] + (tip[1] - RING[1]) + bump];      // 夹起时镜子跟着戒指走
    const glint = t > HIT + 0.2 && t < PICK ? Math.max(0, Math.sin(Math.min(1, (t - HIT - 0.2) / 0.5) * Math.PI)) : t > PICK + 0.95 ? Math.max(0, Math.sin(Math.min(1, (t - PICK - 0.95) / 0.6) * Math.PI)) : 0;
    G.pass(P, null, { t, C, rad: 250 + 60 * zoomIn, mag: 2.0 + 0.45 * zoomIn - 0.25 * lift, dim: 0.26 * seg(t, 0.4, 0.9) + 0.14 * zoomIn, lift, pick: seg(t, PICK - 0.6, PICK + 0.3), glint, lensA: 1, tip });
    ctx.imageSmoothingQuality = 'high'; ctx.drawImage(G.canvas, 0, 0, W, H);
  },
};
