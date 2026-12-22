// 125 掠光：夜里考察营地，一块砂岩。手电贴着石面推出一道窄光，菊石的肋一根根从暗处立起来；
// 再抬高灯，条灯的反光扫过壳面，珍珠层亮出红绿金。
// 做法：石面是一张高度图（开场烘好），逐像素求交、朝灯步进算自阴影，条灯只算反射光线打没打中。
import { gl, lens } from '/kit/gl.js';
import { keys, ease, seg, clamp } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.25;
const BW = 3200, BH = 1920;

const COMMON = `
float h21(vec2 p){p=fract(p*vec2(233.34,851.73));p+=dot(p,p+23.45);return fract(p.x*p.y);}
vec2 h22(vec2 p){float a=h21(p);return vec2(a,h21(p+a+7.1));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),u.x),mix(h21(i+vec2(0,1)),h21(i+1.),u.x),u.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float d=9.,d2=9.;float id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=g+h22(i+g)-f;float l=dot(o,o);if(l<d){d2=d;d=l;id=h21(i+g+3.3);}else if(l<d2)d2=l;}return vec3(sqrt(d),sqrt(d2)-sqrt(d),id);}
`;

// 烘焙：0 号输出是高度和底色，1 号是珍珠层（遮罩、色相、法线抖动）
const BAKE = `
uniform vec2 R; uniform int uWhich; out vec4 o; ${COMMON}
const vec2 CEN=vec2(-.45,.25);
const float B=.1255, RO=4.05, TE=5.75;
float Rr(float th){return RO*exp(B*(th-TE));}
float seg2(vec2 p,vec2 a,vec2 b,out float u){vec2 pa=p-a,ba=b-a;u=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*u);}
void main(){
  vec2 x=(gl_FragCoord.xy/R-.5)*vec2(20.,-12.);               // x 向右，y 是世界的 z（向下）
  float grain=vn(x*46.), speck=vn(x*21.+9.);
  // 砂岩
  float hs=.16*fbm(x*.55)+.035*fbm(x*3.1)+.012*grain+.006*vn(x*95.);
  float bed=sin((x.y+x.x*.24+fbm(x*.8)*1.3)*7.); hs+=.012*smoothstep(.6,1.,bed);
  float crack=abs(x.y-2.9+x.x*.16+1.3*(fbm(x*1.1+4.)-.5)); hs-=.07*smoothstep(.07,0.,crack)*smoothstep(-7.,-2.,-abs(x.x+4.));
  float crack2=abs(x.x+5.3+x.y*.35+1.1*(fbm(x*1.4+11.)-.5)); hs-=.05*smoothstep(.05,0.,crack2);
  vec3 alb=mix(vec3(.23,.18,.135),vec3(.36,.29,.21),fbm(x*1.3+2.));
  alb*=.82+.36*grain; alb=mix(alb,vec3(.5,.43,.33),smoothstep(.78,.92,speck)*.6); alb=mix(alb,vec3(.07,.055,.045),smoothstep(.2,.06,speck)*.7);
  float nac=0., hue=0.; vec2 tilt=vec2(0); float h=hs;
  // 菊石
  vec2 q=x-CEN; float r=length(q), ph=atan(q.y,q.x);
  if(r>.001){
    float s=log(r/RO)/B+TE, th=ph+6.28318*ceil((s-ph)/6.28318);
    if(th<=TE){
      float ro=Rr(th), ri=Rr(th-6.28318), f=clamp((r-ri)/(ro-ri),0.,1.), wid=ro-ri;
      float prof=pow(max(sin(3.14159*clamp(f*.94+.03,0.,1.)),0.),.55);
      float bend=th-.34*f*f+.05*sin(f*6.);
      float c=cos(bend*30.+.6*vn(vec2(th*3.,7.)));
      float rib=pow(.5+.5*c,2.2);
      float ribAmp=smoothstep(.12,.45,f)*smoothstep(.06,.5,r);
      float body=.19*wid*prof+.04*smoothstep(.0,.3,r);
      body*=1.+.34*(rib-.35)*ribAmp;
      body+=.0028*grain;
      float endFade=smoothstep(0.,.22,TE-th);
      float edge=smoothstep(.0,.03,f)*smoothstep(1.,.97,f);
      float cover=endFade*smoothstep(.02,.16,r);
      h=max(hs*.5+body*cover, hs*(1.-cover*.6));
      vec3 shell=mix(vec3(.27,.13,.055),vec3(.55,.34,.14),rib*.75+.25*fbm(x*5.));
      shell*=.85+.3*grain;
      shell*=mix(.35,1.,smoothstep(0.,.14,f));                 // 缝合线里积着泥
      // 住室（最外一圈末段）颜色更接近围岩
      shell=mix(shell,alb*1.25,smoothstep(TE-1.3,TE-.2,th)*.55);
      alb=mix(alb,shell,cover*edge+cover*(1.-edge)*.5);
      nac=cover*edge*smoothstep(.40,.56,fbm(x*1.7+31.))*smoothstep(.1,.3,f)*(1.-smoothstep(TE-1.1,TE-.5,th));
      vec3 v=vor(x*4.6+fbm(x*3.)*2.2);
      hue=fract(v.z*.3+fbm(x*.7+5.)*1.6); tilt=(h22(vec2(v.z*91.,v.z*17.))-.5)*.36;
      nac*=.45+.55*smoothstep(.0,.09,v.y);
      alb=mix(alb,vec3(.05,.035,.03),nac*.75);
    }
  }
  // 几颗小石子
  for(int i=0;i<34;i++){
    vec2 c=(h22(vec2(float(i),3.7))-.5)*vec2(15.,8.6); if(length(c-CEN)<4.5) c=CEN+normalize(c-CEN)*(4.7+h21(vec2(float(i),5.))*2.5);
    float rr=.04+.13*pow(h21(vec2(float(i),9.)),2.);
    vec2 d=(x-c)*vec2(1.,1.25); float l=length(d)/(rr*(1.+.35*vn(x*14.)));
    if(l<1.){h=max(h,hs+rr*.95*sqrt(1.-l*l));alb=mix(vec3(.2,.17,.14),vec3(.42,.35,.27),h21(vec2(float(i),1.)))*(.85+.3*grain);nac=0.;}
  }
  // 毛刷：木柄、铜箍、猪鬃
  { float u; float d=seg2(x,vec2(5.55,2.75),vec2(8.3,1.05),u); float rad=.23+.07*sin(u*3.14);
    if(d<rad){h=max(h,hs+.12+sqrt(rad*rad-d*d));alb=mix(vec3(.3,.14,.05),vec3(.55,.3,.12),.5+.5*sin(d*60.+vn(x*vec2(2.,30.))*5.));nac=0.;}
    d=seg2(x,vec2(4.95,3.12),vec2(5.6,2.72),u);
    if(d<.3){h=max(h,hs+.1+sqrt(.09-d*d)*.8+.012*sin(u*60.));alb=vec3(.55,.4,.16);nac=0.;}
    d=seg2(x,vec2(3.85,3.78),vec2(5.0,3.09),u); float wid=mix(.46,.27,u);
    if(d<wid){float a=dot(x,normalize(vec2(.51,.86)));float hair=vn(vec2(a*38.,dot(x,vec2(.86,-.51))*2.5));
      if(hair>.34||u>.6){h=max(h,hs+(.06+.12*hair)*sqrt(max(0.,1.-d*d/(wid*wid)))+.05*u);alb=mix(vec3(.3,.2,.1),vec3(.9,.76,.48),hair);nac=0.;}}
  }
  o=uWhich==0?vec4(h,alb):vec4(nac,hue,tilt);
}`;

const FRAG = `
uniform vec2 R; uniform sampler2D uA,uB; uniform vec3 cP,cX,cY,cZ; uniform float foc;
uniform float uOn, uBandX, uBandW, uPool, uStripX, uStrip, uT, uKey; uniform vec3 uL; out vec4 o;
${COMMON}
vec2 uvOf(vec2 xz){return vec2(xz.x/20.+.5, .5-xz.y/12.);}
float hgt(vec2 xz){return textureLod(uA,uvOf(xz),0.).r;}
vec3 spec(float t){t=fract(t);vec3 c=mix(vec3(1.,.08,.05),vec3(1.,.62,.02),smoothstep(0.,.28,t));c=mix(c,vec3(.04,.9,.25),smoothstep(.3,.58,t));c=mix(c,vec3(.02,.5,1.),smoothstep(.62,.8,t));c=mix(c,vec3(1.,.08,.05),smoothstep(.86,1.,t));return c;}
vec3 shade(vec2 px){
  vec2 uv=(2.*px-R)/R.y; vec3 rd=normalize(cZ*foc+cX*uv.x+cY*uv.y);
  float t=(cP.y-.8)/-rd.y; vec3 p=cP+rd*t; float dt=.035/-rd.y, prev=t;
  for(int i=0;i<60;i++){ p=cP+rd*t; if(p.y<hgt(p.xz)) break; prev=t; t+=dt*max(.3,min(1.,(p.y-hgt(p.xz))*6.)); }
  float a=prev,b=t; for(int i=0;i<7;i++){float m=(a+b)*.5; p=cP+rd*m; if(p.y<hgt(p.xz)) b=m; else a=m;}
  p=cP+rd*b;
  vec2 e=vec2(.0065,0.);
  vec3 n=normalize(vec3(hgt(p.xz-e.xy)-hgt(p.xz+e.xy), 2.*e.x, hgt(p.xz-e.yx)-hgt(p.xz+e.yx)));
  vec4 A=textureLod(uA,uvOf(p.xz),0.), Bq=textureLod(uB,uvOf(p.xz),0.);
  vec3 alb=A.gba; float nac=Bq.r;
  // 凹处暗一点
  float ao=0.; for(int i=0;i<8;i++){float an=float(i)*.785; vec2 d=vec2(cos(an),sin(an)); ao+=clamp((hgt(p.xz+d*.14)-p.y)/.14,0.,1.);} ao=1.-ao/8.*1.1;
  // 月光
  vec3 M=normalize(vec3(.5,.75,-.45));
  vec3 col=mix(vec3(.27,.21,.16),alb,.3)*(vec3(.028,.048,.095)*(1.6+n.y)+vec3(.055,.085,.15)*max(dot(n,M),0.))*ao*1.55;
  // 手电：贴着石面打过来
  float sh=1., s=.03;
  for(int i=0;i<72;i++){ vec3 q=p+uL*s; if(q.y>.85) break; float gap=q.y+.004-hgt(q.xz); sh=min(sh,clamp(.5+gap*38./(.35+s),0.,1.)); if(sh<=0.) break; s+=max(.022,s*.045); }
  float band=exp(-pow(abs(p.x+p.z*.16-uBandX)/uBandW,4.));
  float pool=exp(-pow(length((p.xz-vec2(-.6,.1))*vec2(.78,1.))/5.2,4.));
  float beam=mix(band,pool,uPool)*uOn*(1.-.045*(p.x+8.)*.6);
  vec3 warm=vec3(1.,.77,.5);
  float ndl=max(dot(n,uL),0.);
  col+=alb*warm*ndl*sh*beam*mix(9.5,uKey,uPool);
  col+=alb*vec3(.10,.07,.05)*beam*ao*uPool*(.6+n.y);        // 周围石面的反弹光
  vec3 V=-rd, Hf=normalize(uL+V);
  col+=warm*pow(max(dot(n,Hf),0.),40.)*sh*beam*(.12+.5*nac);
  // 珍珠层：片与片朝向不同，颜色跟着角度走
  if(nac>.01){
    vec3 nf=normalize(n+vec3(Bq.b,0.,Bq.a));
    float hue=Bq.g*.8+dot(nf,V)*.55+nf.x*.45;
    col+=spec(hue)*nac*beam*sh*(pow(max(dot(nf,Hf),0.),9.)*2.4+.22*uPool);
    vec3 rr=reflect(rd,nf); if(rr.y>.05){ float qx=p.x+rr.x/rr.y*(6.-p.y); float hit=exp(-pow((qx-uStripX)/1.5,4.)); col+=spec(hue+.16*(qx-uStripX))*hit*nac*uStrip*4.4*ao; }
  }
  // 条灯扫过：一条亮带走过石面和壳面，带里光从正上方偏向两侧，起伏跟着翻面
  { float xb=uStripX*.72-.3; float d=p.x+p.z*.12-xb; float bnd=exp(-pow(d/.62,4.)); vec3 Ls=normalize(vec3(-d*.9,1.,-.25));
    col+=alb*vec3(1.,.9,.72)*bnd*max(dot(n,Ls),0.)*uStrip*3.1*ao*(1.-nac*.5);
    vec3 Hs=normalize(Ls+V); col+=vec3(1.,.93,.8)*bnd*uStrip*(pow(max(dot(n,Hs),0.),60.)*(.05+.5*smoothstep(.02,.3,nac))); }
  return col;
}
void main(){
  vec2 f=gl_FragCoord.xy; vec3 c=vec3(0);
  c+=shade(f+vec2(-.125,-.375));c+=shade(f+vec2(.375,-.125));c+=shade(f+vec2(.125,.375));c+=shade(f+vec2(-.375,.125));
  o=vec4(c*.25,1.);
}`;

let G, prog, tA, tB, hdr;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: '月下', from: 0, to: 0.6, what: '月光里一块灰扑扑的砂岩和一把刷子', hero: '石面', cam: '俯拍慢推', why: '先看起来什么都没有' },
    { id: '掠光', from: 0.6, to: 3.1, what: '一道贴地窄光从左扫到右，菊石的肋一根根立起来', hero: '菊石，直径占画面高七成半', cam: '慢推', carry: '同一块石头', why: '影子拉长才看得见起伏' },
    { id: '珠光', from: 3.1, to: DUR, what: '灯抬高铺开，反光带扫过壳面，珍珠层亮出彩色', hero: '整只菊石', cam: '慢推', carry: '同一只菊石', why: '结果' },
  ],
  events: [{ t: 0.55, what: '手电开' }, { t: 3.2, what: '灯抬高' }, { t: 3.9, what: '反光扫过' }],
  async load() {
    G = gl(W, H); const g = G.g;
    const bake = G.program(BAKE); tA = G.target(BW, BH); tB = G.target(BW, BH);
    G.pass(bake, tA, { uWhich: 0 }); G.pass(bake, tB, { uWhich: 1 });
    prog = G.program(FRAG); hdr = G.target();
  },
  draw(ctx, t) {
    const push = seg(t, 0, DUR, ease.glide);
    const eye = [-0.15 - 0.1 * push, 14.6 - 2.0 * push, 4.7 - 0.8 * push];
    const cam = lens(eye, [-0.05 - 0.15 * push, 0, 0.18], 34.5);
    const on = keys(t, [[0.5, 0], [0.56, 1], [0.64, 0.25], [0.74, 1], [DUR, 1]]);
    const elev = keys(t, [[0, 7], [2.9, 8.5, ease.linear], [4.3, 22, ease.move], [DUR, 27, ease.glide]]) * Math.PI / 180;
    const az = keys(t, [[0, 0.16], [3.0, 0.05], [DUR, -0.55, ease.glide]]);
    const L = [-Math.cos(elev) * Math.cos(az), Math.sin(elev), Math.cos(elev) * Math.sin(az)];
    const bandX = keys(t, [[0.5, -5.6], [1.0, -4.4, ease.move], [3.1, 4.6, ease.move]]);
    const bandW = keys(t, [[0.5, 1.15], [2.6, 1.3], [3.4, 3.2, ease.move]]);
    const pool = seg(t, 2.75, 3.55, ease.move);
    const stripX = keys(t, [[3.5, -7.6], [5.3, 4.2, ease.linear], [DUR, 8, ease.linear]]);
    const strip = seg(t, 3.45, 3.95, ease.move) * (1 - seg(t, 5.15, 5.6, ease.move));
    G.pass(prog, hdr, { uA: tA, uB: tB, ...cam, uOn: on, uBandX: bandX, uBandW: bandW, uPool: pool, uStripX: stripX, uStrip: strip, uKey: keys(t, [[3.2, 5.4], [3.8, 1.25, ease.move], [5.0, 1.25], [5.8, 4.8, ease.move], [DUR, 5.0]]), uT: t, uL: L });
    G.finish(hdr, { t, exposure: 1.05, bloom: 0.16, cut: 1.1, vignette: 0.75, grain: 0.018 });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
