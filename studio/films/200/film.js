// 200 摆波。浅水池上架一道白梁，十五颗漆球长短不一；挡杆往水里一落，同时放开。
// 第 i 颗在 7.4 秒里正好摆 6+i 个来回：先散成蛇形、分成两行三行，末尾又齐。整场光线求交。
import { gl, lens, NOISE } from '/kit/gl.js';
import { clamp, lerp } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 8.0, REL = 0.5, TC = 7.4;

const SCENE = `
uniform vec2 R, jit; uniform float uT, uW; uniform int ZI; uniform vec3 cP, cX, cY, cZ; uniform float foc; uniform sampler3D NZ; out vec4 o;
const float TC=float(${TC}), REL=${REL}, AMP=.34, BR=.082, YR=.122, DS=.19, FLOOR=-.42;
const vec3 U=vec3(.7809,0.,-.6247), V=vec3(.6247,0.,.7809);
const vec3 SUN=vec3(.3607,.8588,-.3638);
const vec2 DN=vec2(-.45,-.893); const float DK=1.62;               // 池沿
const vec3 RC=vec3(1.62,.055,.78);                                  // 游泳圈
float len_(int i){ return .92*sqrt(6./float(6+i)); }
float drop(){ float a=max(uT-(REL-.1),0.); return min(6.*a*a, .1+a*.55); }
vec3 pivot(int i){ return U*((7.-float(i))*DS) + vec3(0,YR+len_(i),0); }
vec3 ballP(int i){ float L=len_(i), th=asin(AMP/L)*cos(6.2831853*float(6+i)*max(uT-REL,0.)/TC); return pivot(i) + V*(L*sin(th)) - vec3(0,L*cos(th),0); }
vec3 barP(int i){ int k=clamp(i,0,14); float L=len_(k); return U*((7.-float(i))*DS) + V*(AMP-BR-.024) + vec3(0, YR+L*(1.-cos(asin(AMP/L))) - drop(), 0); }
vec3 beamP(float i){ int k=clamp(int(floor(i)),0,13); float f=clamp(i-float(k),-.4,1.4); return U*((7.-i)*DS) + vec3(0, YR+mix(len_(k),len_(k+1),f)+.03, 0); }

float capI(vec3 ro, vec3 rd, vec3 pa, vec3 pb, float ra){
  vec3 ba=pb-pa, oa=ro-pa; float baba=dot(ba,ba), bard=dot(ba,rd), baoa=dot(ba,oa), rdoa=dot(rd,oa), oaoa=dot(oa,oa);
  float a=baba-bard*bard, b=baba*rdoa-baoa*bard, c=baba*oaoa-baoa*baoa-ra*ra*baba, h=b*b-a*c;
  if(h<0.) return -1.;
  float t=(-b-sqrt(h))/a, y=baoa+t*bard; if(y>0.&&y<baba) return t;
  vec3 oc= y<=0.? oa : ro-pb; b=dot(rd,oc); c=dot(oc,oc)-ra*ra; h=b*b-c; return h>0.? -b-sqrt(h) : -1.;
}
vec3 capN(vec3 p, vec3 a, vec3 b){ vec3 ba=b-a, pa=p-a; return normalize(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.)); }
float sphI(vec3 ro, vec3 rd, vec3 c, float r){ vec3 oc=ro-c; float b=dot(oc,rd), h=b*b-dot(oc,oc)+r*r; return h>0.? -b-sqrt(h) : -1.; }
float ringD(vec3 p){ vec3 q=p-RC; return length(vec2(length(q.xz)-.34, q.y))-.105; }

// 水面以上的东西。mat：1 球 2 线 3 线扣 4 白梁 5 挡杆 6 泳圈
float hit(vec3 ro, vec3 rd, out int mat, out vec3 n, out int id){
  float best=1e9, t; mat=0; id=0; n=vec3(0,1,0);
  for(int i=ZI;i<15;i++){
    vec3 c=ballP(i), pv=pivot(i), up=normalize(pv-c), k=c+up*(BR+.006), e=c+up*BR;
    t=sphI(ro,rd,c,BR); if(t>0.&&t<best){ best=t; mat=1; id=i; n=(ro+rd*t-c)/BR; }
    t=sphI(ro,rd,k,.019); if(t>0.&&t<best){ best=t; mat=3; n=(ro+rd*t-k)/.019; }
    t=capI(ro,rd,pv,e,.0048); if(t>0.&&t<best){ best=t; mat=2; n=capN(ro+rd*t,pv,e); }
  }
  for(int j=ZI;j<16;j++){
    vec3 a=beamP(float(j)-1.), b=beamP(float(j));
    t=capI(ro,rd,a,b,.029); if(t>0.&&t<best){ best=t; mat=4; n=capN(ro+rd*t,a,b); }
    a=barP(j-1); b=barP(j);
    t=capI(ro,rd,a,b,.022); if(t>0.&&t<best){ best=t; mat=5; n=capN(ro+rd*t,a,b); id=j; }
  }
  for(int s=ZI;s<2;s++){
    vec3 top=beamP(s==0?-1.:15.), bot=vec3(top.x,FLOOR,top.z);
    t=capI(ro,rd,top,bot,.036); if(t>0.&&t<best){ best=t; mat=4; n=capN(ro+rd*t,top,bot); }
  }
  // 泳圈：包围球里步进
  vec3 oc=ro-RC; float b=dot(oc,rd), h=b*b-dot(oc,oc)+.22;
  if(h>0.){ float s=max(-b-sqrt(h),0.), far=-b+sqrt(h);
    for(int i=ZI;i<48;i++){ vec3 p=ro+rd*s; float d=ringD(p); if(d<.0006){ if(s<best){ best=s; mat=6; vec2 e=vec2(.001,0); n=normalize(vec3(ringD(p+e.xyy)-ringD(p-e.xyy), ringD(p+e.yxy)-ringD(p-e.yxy), ringD(p+e.yyx)-ringD(p-e.yyx))); } break; } s+=d; if(s>far) break; } }
  return best;
}
vec3 env(vec3 d){
  float y=d.y;
  vec3 c= y>0. ? mix(vec3(.92,.96,1.0), vec3(.28,.55,.95), pow(y,.55)) : mix(vec3(.55,.82,.82), vec3(.14,.45,.50), pow(-y,.4));
  // 右上一片柔光，让漆面有一道长高光
  c+=vec3(1.3,1.2,1.05)*smoothstep(.93,.985,dot(d,normalize(vec3(.5,.75,.35))));
  return c;
}
float noiseW(vec2 p, float k){ return textureLod(NZ, vec3(p,k), 0.).r; }
float height(vec2 p){
  float h=(noiseW(p*.55, uT*.07)-.5)*.022 + (noiseW(p*1.6+.37, uT*.13)-.5)*.006;
  float tau=uT-(REL-.04);
  if(tau>0.){ // 挡杆落水的一圈圈波纹
    vec3 a=U*(8.*DS)+V*(AMP-BR), b=U*(-8.*DS)+V*(AMP-BR); vec2 ba=b.xz-a.xz, pa=p-a.xz; float d=length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));
    float x=d-.5*tau; h+=.0075*exp(-tau*.75)*sin(x*52.)*exp(-x*x*55.) + .0035*exp(-tau*.75)*sin(x*75.)*exp(-pow(d-.3*tau,2.)*70.);
  }
  return h;
}
float segD(vec3 q, vec3 a, vec3 b){ vec3 ba=b-a, w=a-q; ba-=SUN*dot(ba,SUN); w-=SUN*dot(w,SUN); return length(w+ba*clamp(-dot(w,ba)/max(dot(ba,ba),1e-6),0.,1.)); }
float shadow(vec3 q){
  float s=1.;
  for(int i=ZI;i<15;i++){
    vec3 c=ballP(i), oc=c-q; float d=length(oc-SUN*dot(oc,SUN));
    s*=mix(.12,1.,smoothstep(BR-.01,BR+.018,d));
    s*=mix(.72,1.,smoothstep(.002,.016,segD(q,pivot(i),c)));
  }
  for(int j=ZI;j<16;j++){
    s*=mix(.34,1.,smoothstep(.024,.05,segD(q,beamP(float(j)-1.),beamP(float(j)))));
    vec3 a=barP(j-1), b=barP(j); s*=mix(.7,1.,smoothstep(.008,.038,segD(q,a,b)));
  }
  vec3 p=q+SUN*((RC.y-q.y)/SUN.y); s*=mix(.45,1.,smoothstep(.07,.13,abs(length(p.xz-RC.xz)-.34)));
  return s;
}
vec3 shade(int mat, int id, vec3 p, vec3 n, vec3 rd){
  vec3 al=vec3(.8), r=reflect(rd,n); float ndv=max(dot(-rd,n),0.), gloss=1.;
  if(mat==1) al= (id==0||id==7||id==14) ? vec3(1.0,.60,.015) : vec3(.86,.075,.085);
  if(mat==2){ al=vec3(.035,.045,.055); gloss=.2; }
  if(mat==3){ al=vec3(.55,.56,.58); gloss=1.4; }
  if(mat==4) al=vec3(.83,.82,.78);
  if(mat==5) al= (id<2||id>13) ? vec3(.04,.19,.24) : vec3(.05,.34,.36);
  if(mat==6){ float a=atan(p.z-RC.z,p.x-RC.x); al= fract(a*4./6.2831853)<.5 ? vec3(.9,.14,.2) : vec3(.93,.92,.88); }
  float dif=max(dot(n,SUN),0.);
  vec3 amb=mix(vec3(.16,.50,.50), vec3(.55,.68,.88), .5+.5*n.y);
  vec3 c=al*(vec3(1.9,1.78,1.6)*dif + amb*.72);
  float F=.04+.96*pow(1.-ndv,5.);
  c+=env(r)*F*.85*gloss + vec3(5.,4.6,4.)*pow(max(dot(r,SUN),0.),220.)*gloss + vec3(.55)*pow(max(dot(r,normalize(vec3(-.55,.6,.6))),0.),38.)*gloss;
  return c;
}
vec3 tiles(vec2 q, float shade_){
  vec2 r=vec2(dot(q,vec2(.893,-.45)), dot(q,vec2(.45,.893)))/.135; vec2 c=floor(r), f=abs(fract(r)-.5);
  float h=fract(sin(dot(c,vec2(127.1,311.7)))*43758.5);
  vec3 col=mix(vec3(.34,.74,.76), vec3(.52,.85,.83), h);
  if(h>.93) col=vec3(.14,.50,.62);
  float g=smoothstep(.445,.475,max(f.x,f.y));
  return mix(col, vec3(.90,.95,.93), g);
}
vec3 deck(vec2 q, vec3 rd){
  float d=dot(q,DN)-DK; vec2 r=vec2(dot(q,vec2(.893,-.45)), d);
  vec3 c;
  if(d<.17){ c=vec3(.93,.90,.84); c*=.86+.14*smoothstep(0.,.035,d); c*=1.-.25*smoothstep(.015,.0,abs(fract(r.x/.42)-.5)*.42); }
  else { vec2 g=vec2(r.x/.62,(d-.17)/.62), f=abs(fract(g)-.5); c=vec3(.80,.62,.45)*(.94+.1*noiseW(q*2.6,.3)); c*=1.-.3*smoothstep(.478,.492,max(f.x,f.y)); c*=.93+.14*noiseW(q*9.,.7); }
  // 铺在池边的条纹浴巾
  vec2 tw=q-vec2(-1.55,-1.95); tw=vec2(dot(tw,vec2(.893,-.45)), dot(tw,DN));
  if(abs(tw.x)<.46&&abs(tw.y)<.26){ float st=fract(tw.y*9.); c= st<.5? vec3(.96,.74,.10) : vec3(.95,.93,.88); c*=.92+.1*noiseW(q*14.,.1); }
  else if(abs(tw.x+.04)<.47&&abs(tw.y+.04)<.27) c*=.72;
  // 棕榈叶影
  vec2 w=q-vec2(1.35,-2.45); float a=atan(w.y,w.x), l=length(w); float leaf=smoothstep(.15,.6,sin(a*13.+l*3.))*smoothstep(1.25,.6,l);
  return c*1.12*(1.-.34*leaf);
}
vec3 ray(vec3 ro, vec3 rd){
  int mat,id; vec3 n; float t=hit(ro,rd,mat,n,id);
  float tw=-ro.y/rd.y;
  if(mat!=0 && (t<tw || rd.y>0.)) return shade(mat,id,ro+rd*t,n,rd);
  float td=(.055-ro.y)/rd.y; vec3 pd=ro+rd*td;
  if(dot(pd.xz,DN)>DK) return deck(pd.xz,rd);
  vec3 p=ro+rd*tw;
  float e=.006, h0=height(p.xz), hx=height(p.xz+vec2(e,0)), hz=height(p.xz+vec2(0,e));
  vec3 wn=normalize(vec3(-(hx-h0)/e, 1., -(hz-h0)/e));
  // 反射
  vec3 rr=reflect(rd,wn); rr.y=abs(rr.y);
  int m2,i2; vec3 n2; float t2=hit(p+vec3(0,.001,0),rr,m2,n2,i2);
  vec3 refl= m2!=0 ? shade(m2,i2,p+rr*t2,n2,rr) : env(rr);
  float ndv=max(dot(-rd,wn),0.), F=.02+.98*pow(1.-ndv,5.); F= m2!=0? max(F,.20) : max(F,.07);
  // 折射到池底
  vec3 rf=refract(rd,wn,.752); float lf=(FLOOR-p.y)/rf.y; vec3 q=p+rf*lf;
  vec3 col;
  float dq=dot(q.xz,DN);
  if(dq>DK){ float k=(DK-dot(p.xz,DN))/dot(rf.xz,DN); vec3 wq=p+rf*k; lf=k; col=tiles(vec2(dot(wq.xz,vec2(.893,-.45)), wq.y),1.)*mix(.55,.95,smoothstep(FLOOR,0.,wq.y)); col*=vec3(1.,1.,1.02); }
  else {
    float sh=shadow(q);
    vec2 wq=q.xz + (vec2(noiseW(q.xz*.9,uT*.09), noiseW(q.xz*.9+.5,uT*.09))-.5)*.22;
    float cw=textureLod(NZ, vec3(wq*.62, uT*.115), 0.).g;
    float ca=pow(smoothstep(.62,.24,cw),1.6);
    col=tiles(q.xz,sh)*(vec3(.30,.48,.58) + vec3(1.25,1.18,1.02)*sh*sh*(.74+ca*.95));
    col*=mix(.78,1.,smoothstep(0.,.3,DK-dq));
  }
  // 沉下去的挡杆和梁柱
  float best=lf; vec3 sn; bool sunk=false;
  for(int j=ZI;j<16;j++){ vec3 a=barP(j-1), b=barP(j); float s=capI(p,rf,a,b,.022); if(s>0.&&s<best){ best=s; sn=capN(p+rf*s,a,b); sunk=true; } }
  if(sunk){ col=vec3(.04,.30,.33)*(.6+1.2*max(dot(sn,SUN),0.)); lf=best; }
  vec3 ab=exp(-vec3(.62,.10,.07)*lf*1.6);
  col=col*ab + vec3(.20,.62,.66)*(1.-exp(-lf*.35));
  col=mix(col,refl,clamp(F,0.,1.));
  col+=vec3(3.5,3.2,2.8)*pow(max(dot(reflect(rd,wn),SUN),0.),900.);
  // 梁柱入水处的一圈细浪
  for(int s=ZI;s<2;s++){ vec3 c=beamP(s==0?-1.:15.); float d=length(p.xz-c.xz); col+=vec3(.25)*smoothstep(.012,0.,abs(d-.058-.004*sin(uT*5.+float(s)*2.))); }
  return col;
}
void main(){
  vec2 uv=(gl_FragCoord.xy+jit-.5*R)/(.5*R.y);
  vec3 rd=normalize(cZ*foc + cX*uv.x + cY*uv.y);
  o=vec4(min(ray(cP,rd),vec3(8.))*uW, uW);
}`;
const POST = `uniform sampler2D A; uniform vec2 R; uniform float uT; out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){ vec2 u=gl_FragCoord.xy/R, q=u-.5; vec3 c=textureLod(A,u,0.).rgb*.80;
  c*=1.-.14*dot(q,q);
  c=mix(c, .8+.2*(1.-exp(-(c-.8)/.2)), step(.8,c));
  c=pow(max(c,0.),vec3(1./2.2));
  float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,1.07);
  o=vec4(c+(h(gl_FragCoord.xy+uT*31.)-.5)*.008,1.); }`;

let G, P, PO, hdr, NZ;
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '浅池', from: 0, to: DUR, what: '挡杆落水放开十五颗球，摆出波形再归齐', view: '高机位斜俯看', hero: '一排漆球占画面七成', cam: '极慢环移', why: '一个机位能把整排的波读全' }],
  events: [{ t: REL, what: '挡杆落水，同时放开' }, { t: REL + TC / 2, what: '分成两行' }, { t: REL + TC, what: '重新排齐' }],
  async load() { G = gl(W, H); P = G.program(SCENE); PO = G.program(POST); NZ = G.noise3(NOISE, 128); hdr = G.target(W, H); },
  draw(ctx, t) {
    const g = G.g, az = lerp(-0.055, 0.045, t / DUR), dist = lerp(4.78, 4.54, t / DUR), pitch = 0.70;
    const at = [0.12, 0.3, -0.02];
    const eye = [at[0] + dist * Math.cos(pitch) * Math.sin(az), at[1] + dist * Math.sin(pitch), at[2] + dist * Math.cos(pitch) * Math.cos(az)];
    const L = lens(eye, at, 30);
    g.bindFramebuffer(g.FRAMEBUFFER, hdr.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
    const K = 14;
    for (let k = 0; k < K; k++) {
      const uT = Math.max(0, t + ((k + 0.5) / K - 0.5) * (0.5 / FPS));
      G.pass(P, hdr, { ...L, NZ, uT, uW: 1 / K, jit: [halton(k + 1, 2) - 0.5, halton(k + 1, 3) - 0.5], ZI: 0 });
      g.flush();
    }
    g.disable(g.BLEND);
    G.pass(PO, null, { A: hdr, uT: t });
    if (g.isContextLost()) throw Error('显卡上下文丢了');
    ctx.drawImage(G.canvas, 0, 0);
  },
};
