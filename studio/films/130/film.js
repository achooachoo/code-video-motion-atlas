// 130 体积光束：中午的海里，从海底往上看。阳光穿过水面变成一束束光柱，一头座头鲸从头顶游过，
// 把光整片截断，暗影一直拖到沙底；游到中间它侧身亮一下白色的长胸鳍，游走以后光又合上。
// 做法：沿视线在水里一步步取样，每个取样点朝太阳看一眼：上面有没有鲸、水面那处聚光还是散光。
import { gl, lens } from '/kit/gl.js';
import { keys, ease, seg } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.75;

const FRAG = `
uniform vec2 R; uniform vec3 cP,cX,cY,cZ; uniform float foc, uT, uRoll, uBeat; uniform vec3 uW; out vec4 o;
const float TOP=15., BIG=1.4;
const vec3 SUN=normalize(vec3(.20,1.,-.14));
float h21(vec2 p){p=fract(p*vec2(233.34,851.73));p+=dot(p,p+23.45);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),u.x),mix(h21(i+vec2(0,1)),h21(i+1.),u.x),u.y);}
// 水面聚光：两层会游动的网纹
float web(vec2 p,float t){
  p+=vec2(vn(p*.6+t*.21),vn(p*.6+7.-t*.17))*1.6;
  float a=1.-abs(vn(p+vec2(t*.34,t*.11))*2.-1.), b=1.-abs(vn(p*1.37-vec2(t*.23,-t*.29))*2.-1.);
  return pow(a*b,3.);
}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
// 世界 → 鲸自身（头朝 +x）
vec3 toW(vec3 p){ vec3 q=(p-uW)/BIG; q.yz=rot(-uRoll)*q.yz; float k=smoothstep(1.,-6.,q.x); q.y-=uBeat*k*k*1.5; return q; }
float fin(vec3 q){
  // 长胸鳍：向外向后伸，前缘一排瘤
  vec3 a=vec3(2.1,-.8,1.0), d=normalize(vec3(-.56,-.56,.61)); vec3 p=q-a; float s=clamp(dot(p,d),0.,4.2); vec3 w=p-d*s;
  vec3 side=normalize(cross(d,vec3(0,1,0))), up=cross(side,d);
  float u=s/4.2; float wid=(.56*sin(3.14159*clamp(u*.82+.12,0.,1.))+.07)*(1.+.09*sin(s*9.)*step(0.,dot(w,side)));
  return (length(vec3(dot(w,side)/wid,dot(w,up)/(.12*(1.-.6*u)),(dot(p,d)-s)/.3))-1.)*.09;
}
float fluke(vec3 q){
  vec3 p=q-vec3(-6.0,.05,0.); p.yz=rot(.55+uBeat*.35)*p.yz; p.z=abs(p.z);
  float z=p.z, lead=.45-.42*z-.06*z*z, trail=-.55-.20*z+.14*smoothstep(.0,.35,.35-z);
  float d2=max(max(p.x-lead,trail-p.x),z-2.15); return max(d2*.7,abs(p.y)-.09*(1.-z/2.4))-.015;
}
float whale(vec3 p){
  vec3 q=toW(p);
  float bb=length(q*vec3(1.,1.5,1.25))-8.6; if(bb>.6) return bb*.6*BIG;
  float d=cone(q,vec3(5.3,-.18,0),vec3(3.4,-.12,0),.34,1.05);
  d=smin(d,cone(q,vec3(3.4,-.12,0),vec3(.8,-.05,0),1.05,1.38),.35);
  d=smin(d,cone(q,vec3(.8,-.05,0),vec3(-2.6,.08,0),1.38,.68),.4);
  d=smin(d,cone(q,vec3(-2.6,.08,0),vec3(-5.6,.05,0),.68,.17),.35);
  d=smin(d,ell(q-vec3(2.6,-.62,0),vec3(2.5,.78,.95)),.45);          // 喉部鼓起
  d=smin(d,ell(q-vec3(-2.2,.85,0),vec3(.55,.32,.07)),.18);          // 背鳍
  vec3 m=vec3(q.x,q.y,abs(q.z));
  d=smin(d,fin(m),.14);
  d=smin(d,fluke(q),.22);
  return d*.85*BIG;
}
// 从 p 朝太阳看，被鲸挡住多少：按鲸的俯视轮廓算，离得越远影子边越虚
float shade(vec3 p){
  float dy=uW.y-p.y; if(dy<-.8) return 1.;
  vec3 c=p+SUN*(max(dy,0.)/SUN.y); vec3 q=(c-uW)/BIG; q.z*=.36/max(.55,abs(cos(uRoll)));
  float soft=.14+max(dy,0.)*.035;
  float x=q.x, z=abs(q.z);
  float body=max(z-(x>.8? mix(1.45,.3,clamp((x-.8)/4.6,0.,1.)*clamp((x-.8)/4.6,0.,1.)) : mix(.15,1.45,smoothstep(-5.6,.8,x))), max(x-5.5,-5.9-x));
  vec2 a=vec2(2.1,1.05), dr=vec2(-.63,.777); vec2 pp=vec2(x,z)-a; float s=clamp(dot(pp,dr),0.,3.9); float u=s/3.9;
  float fn=length(pp-dr*s)-(.5*sin(3.14159*clamp(u*.82+.12,0.,1.))+.06);
  float lead=.45-.42*z-.06*z*z, trail=-.55-.20*z; float fk=max(max(x+6.0-lead,trail-x-6.0),z-2.15);
  float d=min(min(body,fn),fk);
  return mix(1.,smoothstep(-soft,soft,d),smoothstep(-.6,.3,dy));
}
float rocks(vec3 p){
  float d=1e3;
  for(int i=0;i<7;i++){ float f=float(i); vec3 c=vec3((h21(vec2(f,1.))-.5)*30.,0.,-3.-h21(vec2(f,2.))*11.); if(i<2) c=vec3(i==0?-8.6:9.2, 0., i==0?-.5:-2.);
    vec3 r=vec3(1.2,.8,1.1)*(.6+1.3*h21(vec2(f,3.))); float e=ell(p-c,r); if(e<d) d=e; }
  if(d<1.) d+=(vn(p.xz*2.3+p.y*1.7)-.5)*.35+(vn(p.xy*5.)-.5)*.1;
  return d;
}
float sandH(vec2 x){ return .28*vn(x*.33)+.07*sin(x.x*3.1+vn(x*.8)*5.)*(.4+vn(x*.5))*.8; }
vec3 waterCol(vec3 rd){
  float y=clamp(rd.y,-.2,1.);
  return mix(vec3(.001,.018,.042),vec3(.006,.115,.175),smoothstep(-.15,.75,y));
}
void main(){
  vec2 uv=(2.*gl_FragCoord.xy-R)/R.y; vec3 rd=normalize(cZ*foc+cX*uv.x+cY*uv.y), ro=cP;
  // 找最近的东西：鲸、礁石、沙底、水面
  float tMax=80.; int hit=0;
  float tTop=rd.y>0.?(TOP-ro.y)/rd.y:1e9, tBot=rd.y<0.?-(ro.y-.15)/rd.y:1e9;
  if(tTop<tMax){tMax=tTop;hit=4;}
  float t=.2;
  for(int i=0;i<150;i++){ vec3 p=ro+rd*t; float w=whale(p), k=rocks(p), s=(p.y-sandH(p.xz))*.6;
    float d=min(min(w,k),s); if(d<.004*(1.+t*.1)){ tMax=t; hit=w<=k&&w<=s?1:(k<=s?2:3); break; } t+=d; if(t>tMax) break; }
  vec3 p=ro+rd*tMax, col=waterCol(rd);
  if(hit==4){
    // 从下往上看水面：头顶一圈能看见天，外面是全反射
    vec2 g=p.xz*.55; float e=.12;
    float h0=vn(g+uT*.5)+.5*vn(g*2.3-uT*.7); float hx=vn(g+vec2(e,0)+uT*.5)+.5*vn((g+vec2(e,0))*2.3-uT*.7); float hz=vn(g+vec2(0,e)+uT*.5)+.5*vn((g+vec2(0,e))*2.3-uT*.7);
    vec3 n=normalize(vec3((h0-hx)/e*.32,-1.,(h0-hz)/e*.32));
    float c=dot(-n,rd); float window=smoothstep(.60,.88,c);
    vec3 skyc=vec3(.30,.70,.86)*1.1+vec3(1.7,1.8,1.65)*pow(max(dot(normalize(mix(rd,-n,.45)),SUN),0.),18.);
    col=mix(vec3(.004,.085,.135)+vec3(.05,.22,.26)*web(p.xz*.55,uT)*1.6,skyc,window);
  } else if(hit>0){
    vec2 e=vec2(.008,0.); vec3 n;
    if(hit==1) n=normalize(vec3(whale(p+e.xyy)-whale(p-e.xyy),whale(p+e.yxy)-whale(p-e.yxy),whale(p+e.yyx)-whale(p-e.yyx)));
    else if(hit==2) n=normalize(vec3(rocks(p+e.xyy)-rocks(p-e.xyy),rocks(p+e.yxy)-rocks(p-e.yxy),rocks(p+e.yyx)-rocks(p-e.yyx)));
    else n=normalize(vec3(sandH(p.xz-e.xy)-sandH(p.xz+e.xy),2.*e.x,sandH(p.xz-e.yx)-sandH(p.xz+e.yx)));
    float sun=max(dot(n,SUN),0.);
    if(hit==1){
      vec3 q=toW(p);
      float belly=smoothstep(.0,-.55,q.y+.28-.05*q.x*.3);
      vec3 alb=mix(vec3(.030,.048,.062),vec3(.34,.40,.42),belly*smoothstep(-2.5,.5,q.x));
      float groove=smoothstep(.55,.95,abs(sin(q.z*15.+sin(q.x*.8)*1.2)))*belly*smoothstep(.2,1.2,q.x);
      alb*=1.-.62*groove;
      vec3 m=vec3(q.x,q.y,abs(q.z));
      if(fin(m)<.014) alb=mix(vec3(.55,.64,.66),vec3(.04,.058,.072),smoothstep(-.45,.15,dot(n,vec3(0,1,0))));
      if(fluke(q)<.04) alb=mix(vec3(.30,.36,.38)*(.4+.8*vn(q.xz*3.5)),alb,smoothstep(-.2,.3,n.y));
      alb*=.8+.4*vn(q.xz*7.+q.y*5.);
      float cau=web(p.xz*.75+p.y*.3,uT*1.3);
      vec3 amb=mix(vec3(.050,.155,.185),vec3(.075,.33,.44),n.y*.5+.5);
      col=alb*(amb*1.9+vec3(.95,1.3,1.25)*sun*(.55+3.4*cau))+vec3(.05,.21,.27)*pow(1.-max(dot(n,-rd),0.),3.)*(.35+.9*max(n.y,0.));
      // 沙底反上来的晃动光
      col+=alb*vec3(.20,.42,.40)*max(-n.y,0.)*(.35+1.3*web(p.xz*.5,uT));
    } else {
      vec3 alb=hit==2?mix(vec3(.05,.07,.06),vec3(.20,.17,.12),vn(p.xz*3.+p.y*2.)):vec3(.52,.47,.34)*(.85+.3*vn(p.xz*22.));
      float cau=web(p.xz*.9+p.y*.4,uT*1.25);
      float sf=shade(p+n*.02); col=alb*(vec3(.02,.10,.14)*(.45+.55*sf)+vec3(.62,.95,.9)*sun*sf*sf*(.22+3.6*cau));
    }
  }
  // 吸收：越远越接近水色
  if(hit!=0&&hit!=4){ float f=exp(-tMax*.030); col=col*mix(vec3(.55,.86,.92),vec3(1.),f)*f+waterCol(rd)*(1.-f); }
  else if(hit==4){ float f=exp(-tMax*.018); col=col*f+waterCol(rd)*(1.-f); }
  // 水里的光柱
  float len=min(tMax,34.), dt=len/96.; float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uT*7.31);
  float mu=max(dot(rd,SUN),0.), phase=.35+1.5*pow(mu,4.);
  vec3 acc=vec3(0.); float wsum=1e-4, ssum=1e-4;
  for(int i=0;i<96;i++){
    float s=(float(i)+j)*dt; vec3 q=ro+rd*s; if(q.y>TOP) break;
    vec2 top=q.xz+SUN.xz*((TOP-q.y)/SUN.y);
    float beam=web(top*.62,uT*.8)*4.6+.34; float near=.22+2.5*exp(-pow((q.z-uW.z)/4.6,2.));
    float sh=shade(q); float lit=beam*mix(.02,1.,sh*sh)*near; float nw=exp(-pow((q.z-uW.z)/4.6,2.))*exp(-s*.03); wsum+=nw; ssum+=nw*sh;
    acc+=lit*exp(-s*.045-(TOP-q.y)*.085)*vec3(.20,.62,.66)*dt;
  }
  if(hit!=1) col*=mix(.50,1.,smoothstep(0.,1.,ssum/wsum));      // 水体本身也压暗，暗楔看得清
  col+=acc*phase*.098;
  o=vec4(col,1.);
}`;

let G, prog, hdr, half;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: '光柱', from: 0, to: 1.4, what: '海底往上看，一束束阳光斜插下来，左上角探进鲸头', hero: '光柱与鲸头', cam: '仰拍慢推', why: '先看见光路' },
    { id: '过顶', from: 1.4, to: 5.0, what: '座头鲸从头顶游过，光被整片截掉，侧身亮出白胸鳍', hero: '鲸，长占画面宽七成', cam: '随鲸轻摇', carry: '同一束束光', why: '暗楔顺着光路拖到沙底' },
    { id: '合拢', from: 5.0, to: DUR, what: '鲸尾摆出右边，光柱一束束合上', hero: '光柱', cam: '停稳', carry: '同一片水', why: '对照出刚才挡掉了什么' },
  ],
  events: [{ t: 1.4, what: '鲸进画' }, { t: 3.4, what: '侧身亮鳍' }, { t: 5.6, what: '光合上' }],
  async load() { G = gl(W, H); prog = G.program(FRAG); hdr = G.target(); },
  draw(ctx, t) {
    const x = keys(t, [[0, -12.2], [2.8, -1.6, ease.linear], [4.2, 1.6, ease.linear], [DUR, 17.5, ease.linear]]);
    const y = keys(t, [[0, 9.4], [3.4, 8.7, ease.glide], [DUR, 9.3, ease.glide]]);
    const roll = keys(t, [[1.8, 0], [3.5, 0.40, ease.glide], [5.4, 0.05, ease.glide], [DUR, 0]]);
    const pan = keys(t, [[0, -0.8], [2.0, -0.6], [5.2, 1.1, ease.glide], [DUR, 1.0]]);
    const push = seg(t, 0, DUR, ease.glide);
    const cam = lens([pan * 0.25, 3.2, 12.6 - 0.9 * push], [pan, 6.2, -1.0], 57);
    G.pass(prog, hdr, { ...cam, uT: t, uW: [x, y, -1.3], uRoll: roll, uBeat: Math.sin(t * 2.6 + 0.6) * 0.55 });
    G.finish(hdr, { t, exposure: 1.18, bloom: 0.2, cut: 0.95, vignette: 0.55, grain: 0.016 });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
