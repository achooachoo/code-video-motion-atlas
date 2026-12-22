// 弹簧与悬挂：木拨片一撤，橙子带着画笔在弹簧上一上一下，身后走动的纸带把衰减的正弦画了出来，最后停在红线上。
// 运动是带阻尼的解析振子，画面用显卡逐像素追光。
import { rtFilm, path } from './rt.js';

const frag = `
// 释放时刻 T0，周期 0.8 秒，同侧峰值每周期剩 55%
const float T0=.7, YEQ=.42, AMP=.2, V=.155, BX=-.175;
float oy(float t){ float a=t-T0; return a<0.? YEQ+AMP : YEQ+AMP*exp(-.75*a)*cos(a*2.*PI/.8); }
float spring(vec3 p, float y0, float y1){
  const float RH=.047, W=.0066, NT=13.; float pitch=(y1-y0)/NT, ph=atan(p.z,p.x)/(2.*PI);
  float yy=p.y-y0-ph*pitch, i=clamp(floor(yy/pitch+.5),0.,NT-1.); yy-=i*pitch;
  float d=length(vec2(length(p.xz)-RH, yy))-W; return max(d*.75, max(y0-p.y-W, p.y-y1-W)); }
float orange(vec3 p, float r){ return length(p*vec3(1.,1.04,1.))-r; }
vec2 map(vec3 p){
  float y=oy(T), a=max(T-T0,0.);
  vec2 d=vec2(p.z+.245,1.);
  d=U(d,vec2(p.y-.085,2.));
  d=U(d,vec2(min(sdBox(p-vec3(.02,.985,-.02),vec3(.34,.028,.045),.008), sdBox(p-vec3(.33,.5,-.07),vec3(.026,.5,.026),.008)),3.));
  d=U(d,vec2(sdBox(p-vec3(-.76,.45,-.228),vec3(.6,.33,.006),.002),4.));
  d=U(d,vec2(min(sdCap(p,vec3(-1.37,.09,-.215),vec3(-1.37,.81,-.215),.03), sdCap(p,vec3(-.14,.09,-.215),vec3(-.14,.81,-.215),.02)),5.));
  d=U(d,vec2(min(sdCap(p,vec3(-1.34,YEQ,-.21),vec3(-.16,YEQ,-.21),.0032), length(p-vec3(-1.34,YEQ,-.205))-.014),6.));
  float top=y+.128; d=U(d,vec2(spring(p,top+.014,.952),7.));
  vec3 q=p-vec3(0.,y,0.);
  d=U(d,vec2(min(length(vec2(length((q-vec3(0,.126,0)).xy)-.016, q.z))-.0046, sdCap(p,vec3(0,.952,0),vec3(0,.965,0),.008)),7.));
  d=U(d,vec2(orange(q,.108),8.));
  d=U(d,vec2(sdCap(q,vec3(.004,.1,0),vec3(.012,.122,.006),.0065),9.));
  vec3 lf=q-vec3(.056,.114,.012); lf.xy=rot2(-.35+.25*exp(-.75*a)*sin(a*2.*PI/.8-.9))*lf.xy;
  d=U(d,vec2((length(lf/vec3(.052,.007,.026))-1.)*.007,10.));
  d=U(d,vec2(sdCap(q,vec3(-.09,0,-.04),vec3(BX,0,-.195),.0085),11.));
  d=U(d,vec2(sdCap(q,vec3(BX+.004,0,-.188),vec3(BX-.002,0,-.219),.011*clamp((q.z+.222)/.03,.35,1.)),12.));
  // 托着橙子的木拨片：释放时向下翻开
  float open=smoothstep(T0-.06,T0+.12,T)*1.45; vec3 h=p-vec3(.31,YEQ+AMP-.122,.0); h.xy=rot2(-open)*h.xy;
  d=U(d,vec2(min(sdBox(h-vec3(-.155,0,0),vec3(.165,.012,.03),.006), length(h)-.022),13.));
  return d; }
// 左上方大窗：窗框把阳光切成四格
float window_(vec3 p, vec3 L){ vec3 q=p+L*(.8-p.z)/L.z; float x=q.x+1.12, y=q.y-1.67;
  float in_=smoothstep(.9,.86,abs(x))*smoothstep(.58,.54,abs(y)); float bar=smoothstep(.018,.045,abs(x))*smoothstep(.018,.045,abs(y)); return in_*bar; }
vec3 shade(vec3 ro, vec3 rd){
  float id; float t=march(ro,rd,6.,id); if(t<0.) return vec3(.9,.84,.72);
  vec3 p=ro+rd*t, n=nrm(p), v=-rd, al=vec3(.5); float rough=.6, metal=0.; int m=int(id);
  if(m==1){ al=vec3(.84,.76,.62)*(.94+.1*fbm(p.xy*14.)+.04*vn(p.xy*260.)); rough=.85; }
  else if(m==2){ al=mix(vec3(.45,.22,.08),vec3(.62,.34,.14),fbm(vec2(p.x*3.,p.z*50.+fbm(p.xz*5.)*3.))); rough=.35; }
  else if(m==3||m==13){ al=mix(vec3(.4,.2,.075),vec3(.6,.33,.13),fbm(vec2((p.x+p.y)*4.,(p.y-p.x)*60.+p.z*40.))); if(m==13) al*=1.15; rough=.38; }
  else if(m==4){ al=vec3(.93,.91,.86)*(.97+.05*vn(p.xy*400.)); rough=.7;
    float gx=abs(fract((p.x+max(T,0.)*V)/.09+.5)-.5)*.09, gy=abs(fract((p.y-YEQ)/.1+.5)-.5)*.1; al=mix(al,vec3(.55,.68,.8),.5*max(smoothstep(.0022,.0006,gx),smoothstep(.0022,.0006,gy)));
    float dmin=1.; for(int i=-14;i<=14;i++){ float xs=p.x+float(i)*.0016, tau=T-(BX-xs)/V; if(xs>BX||tau<.12) continue; dmin=min(dmin,length(vec2(p.x-xs,p.y-oy(tau)))); }
    float w=.0075*(.85+.3*vn(p.xy*90.)); al=mix(al,vec3(.012,.07,.42),smoothstep(w,w*.6,dmin)); }
  else if(m==5){ al=vec3(.5,.28,.11); rough=.3; if(p.y>.79||p.y<.11) al*=.5; }
  else if(m==6){ al=vec3(.75,.03,.02); rough=.4; }
  else if(m==7){ al=vec3(.78,.035,.025); rough=.22; metal=.45; }
  else if(m==8||m==14){ vec3 c=m==8?vec3(0.,oy(T),0.):(p.x>.22?vec3(.3,.175,.13):vec3(.17,.159,.24)); vec3 q=p-c;
    al=mix(vec3(.95,.2,.001),vec3(1.,.33,.004),fbm(q.xy*22.+q.z*9.)); vec2 g=q.xy*330.+q.z*170.; n=normalize(n+(vec3(vn(g),vn(g+9.),vn(g+23.))-.5)*.34); rough=.33; }
  else if(m==9){ al=vec3(.16,.2,.04); }
  else if(m==10){ al=vec3(.06,.3,.035); rough=.4; }
  else if(m==11){ al=vec3(.55,.3,.1); rough=.3; }
  else if(m==12){ al=vec3(.01,.04,.3); rough=.2; }
  vec3 L=normalize(vec3(-.5,.65,.57));
  float nl=max(dot(n,L),0.), lit=(nl>0.? sun(p,n,L,.035):0.)*window_(p,L);
  float ao=occ(p,n,.14);
  vec3 F0=mix(vec3(.04),al,metal);
  vec3 c=al*(1.-metal*.6)*vec3(1.,.9,.72)*2.3*nl*lit + F0*spec(n,v,L,rough)*lit*vec3(1.,.93,.8)*1.2*nl;
  c+=al*(mix(vec3(.5,.36,.24),vec3(.56,.64,.82),n.y*.5+.5)*.85)*(.35+.65*ao);
  c+=al*vec3(.3,.34,.45)*max(dot(n,normalize(vec3(.7,.2,.7))),0.)*.5;
  vec3 rf=reflect(rd,n); float fr=pow(1.-max(dot(n,v),0.),5.);
  if(m!=1&&m!=4) c+=(F0+(1.-F0)*fr)*(rf.y>0.?vec3(.85,.88,.95):vec3(.4,.28,.16))*(1.-rough)*(.3+metal)*ao;
  return c; }
`;
export default rtFilm({
  dur: 6, frag, samples: 32, finish: { exposure: 1.02, vignette: 0.2 }, kind: '一个世界走到底',
  camera: (() => { const c = path([[0, [0.02, 0.66, 1.36], [-0.07, 0.6, -0.06], 31], [0.75, [0.0, 0.64, 1.42], [-0.1, 0.56, -0.08], 31], [2.4, [-0.2, 0.63, 1.66], [-0.31, 0.545, -0.14], 31.5], [6, [-0.24, 0.62, 1.7], [-0.34, 0.545, -0.14], 31.5]]); return (t) => ({ ...c(t), aper: 0.006 }); })(),
  shots: [{ id: '一放', from: 0, to: 6, what: '拨片撤开，橙子在弹簧上摆动，纸带记下越来越小的波', view: '主角、全场', hero: '橙子和红弹簧，占画面高六成', cam: '拉远', why: '让画出来的波进画' }],
  events: [{ t: 0.7, what: '拨片撤开' }, { t: 1.1, what: '第一次最低点' }, { t: 1.5, what: '第一次回弹' }, { t: 3.1, what: '摆幅减半以下' }, { t: 5.2, what: '停在红线' }],
});
