// 007 跟随与拖尾：金鱼追着一片花瓣冲过去，急停；身子先停，纱尾还往前涌，一节一节地荡回来。俯看。
import { gl, NOISE } from '/kit/gl.js';
import { seg, ease, clamp, lerp, hash } from '/kit/lib.js';

const DUR = 4.5, FPS = 24, W = 1920, H = 1080;
const T_GO = 0.35, T_STOP = 2.05, T_NIP = 3.05;

// ——— 鱼头走的路：一条弯线，按“走过的长度”取点 ———
const P = [[-1.45, 1.35], [-0.05, 1.90], [0.05, -0.65], [1.55, -0.40]];
const bez = (s) => { const q = 1 - s; return [0, 1].map((k) => q * q * q * P[0][k] + 3 * q * q * s * P[1][k] + 3 * q * s * s * P[2][k] + s * s * s * P[3][k]); };
const PTS = [], LEN = [0];
for (let i = 0; i <= 300; i++) { PTS.push(bez(i / 300)); if (i) LEN.push(LEN[i - 1] + Math.hypot(PTS[i][0] - PTS[i - 1][0], PTS[i][1] - PTS[i - 1][1])); }
const TOTAL = LEN[300];
const atDist = (d) => {
  if (d <= 0) { const a = PTS[0], b = PTS[1], l = LEN[1]; return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; }
  let i = 1; while (i < 300 && LEN[i] < d) i++; const k = (d - LEN[i - 1]) / (LEN[i] - LEN[i - 1] || 1);
  return [lerp(PTS[i - 1][0], PTS[i][0], k), lerp(PTS[i - 1][1], PTS[i][1], k)];
};
// 速度：慢悠悠 → 窜出去 → 一下刹住
const speed = (t) => t < T_GO ? 0.25 : t < T_STOP - 0.22 ? 0.25 + 1.0 * seg(t, T_GO, T_GO + 0.5, ease.move) + 1.4 * seg(t, 1.05, 1.5, ease.move) : t < T_STOP ? 2.65 * (1 - seg(t, T_STOP - 0.22, T_STOP, ease.move)) : 0;
const DT = 1 / 240, DIST = [0];
for (let i = 1; i <= Math.ceil(DUR / DT) + 2; i++) DIST.push(DIST[i - 1] + speed((i - 0.5) * DT) * DT);
const SCALE = TOTAL / DIST[Math.round(T_STOP / DT)];
const dist = (t) => { if (t < 0) return 0.25 * t * SCALE; const x = clamp(t, 0, DUR) / DT, i = Math.floor(x); return lerp(DIST[i], DIST[i + 1] ?? DIST[i], x - i) * SCALE; };

// 身子五节：头、鳃、肚、腰、尾柄。越靠后摆得越大
const AT = [0, 0.34, 0.70, 1.04, 1.30], RAD = [0.23, 0.37, 0.36, 0.20, 0.09];
function spine(t) {
  const d = dist(t), v = speed(t);
  const amp = 0.025 + 0.085 * clamp(v / 2.2) + (t > T_NIP ? 0.02 * Math.exp(-(t - T_NIP) * 2) : 0);
  const phase = t * 7.5 + d * 3.2;
  return AT.map((back, i) => {
    const p = atDist(d - back), q = atDist(d - back + 0.06), dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1;
    const sway = amp * (i / 4) ** 1.6 * Math.sin(phase - back * 3.0);
    return [p[0] - (dz / l) * sway, p[1] + (dx / l) * sway];
  });
}
// 两片纱尾：每一节照着稍早一点的身子朝向摆，越靠梢越晚。刹车时整片往前涌、往两侧张开，再荡回来，每一摆减半
const NODES = 10, SEG = 0.232;
const backAng = (t) => { const s = spine(t); return Math.atan2(s[4][1] - s[2][1], s[4][0] - s[2][0]); };
function tail(t) {
  return [-1, 1].map((side) => {
    const p = [spine(t)[4]];
    for (let i = 1; i < NODES; i++) {
      const k = i / (NODES - 1), lag = 0.24 * k, u = t - lag, v = speed(Math.max(0, u)), go = clamp(v / 2.2);
      const wave = (0.05 + 0.42 * go * k) * Math.sin(t * 7.5 + dist(t) * 3.2 - 4.2 - k * 4.0 + side * 0.5) * (0.35 + 0.65 * go) + 0.07 * k * Math.sin(t * 3.1 - k * 2.5 + side);
      const rest = lerp(0.46, 0.17, go) * (0.7 + 0.5 * k);
      const a = u - (T_STOP - 0.14);
      const flare = a > 0 ? (0.20 + 1.35 * k) * Math.sin((2 * Math.PI * a) / 0.95) * Math.exp(-a * 1.45) * seg(a, 0, 0.1, ease.move) : 0;
      const n = u - T_NIP, nip = n > 0 ? 0.16 * k * Math.sin(n * 9) * Math.exp(-n * 2.2) : 0;
      const dir = backAng(u) + side * (rest + flare) + wave + side * nip + side * 0.12 * k * k;
      p.push([p[i - 1][0] + Math.cos(dir) * SEG, p[i - 1][1] + Math.sin(dir) * SEG]);
    }
    return p;
  });
}

function petal(t) {
  const s = spine(T_STOP), h = s[0], g = s[1];
  const fx = h[0] - g[0], fz = h[1] - g[1], l = Math.hypot(fx, fz), ux = fx / l, uz = fz / l;
  const stop = [h[0] + ux * 0.56, h[1] + uz * 0.56];
  const k = seg(t, 0, T_STOP + 0.15, ease.glide);
  let x = lerp(stop[0] - 0.95, stop[0], k), z = lerp(stop[1] + 0.20, stop[1], k), a = 0.6 + t * 0.35;
  if (t > T_STOP - 0.1) { const b = 1 - Math.exp(-(t - T_STOP + 0.1) * 2.5); x += ux * 0.10 * b; z += uz * 0.10 * b; }
  if (t > T_NIP) { const b = 1 - Math.exp(-(t - T_NIP) * 2.6); x += (ux * 0.55 - uz * 0.22) * b; z += (uz * 0.55 + ux * 0.22) * b; a += 2.2 * b; }
  return { x, z, a, stop, ux, uz };
}
// 水面波纹：[x, z, 起始时刻, 强度]
const RIP = (() => {
  const p = petal(0), m = petal(T_STOP).stop;
  const s1 = spine(0.55)[4], s2 = spine(1.2)[4], s3 = spine(T_STOP)[0], s4 = spine(T_STOP + 0.35)[4], n = petal(T_NIP);
  return [[p.x, p.z, 0.05, 0.6], [s1[0], s1[1], 0.55, 0.7], [s2[0], s2[1], 1.2, 0.8], [m[0] + 0.15, m[1] - 0.05, T_STOP - 0.03, 0.75],
    [s4[0], s4[1], T_STOP + 0.35, 0.6], [n.x - n.ux * 0.12, n.z - n.uz * 0.12, T_NIP, 1.25], [m[0] - 1.6, m[1] + 0.7, 3.7, 0.5]];
})();

const FRAG = `
uniform vec2 R; uniform float T, half_, weight, nip; uniform vec2 cam; uniform vec4 S[5]; uniform vec4 L[20]; uniform vec4 PT; uniform vec4 RP[7]; uniform sampler3D N; out vec4 o;
vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }
float n3(vec3 p){ return textureLod(N,p,0.).r; }
float cov(float d,float soft){ return smoothstep(soft,-soft,d); }
float ripple(vec2 p){ float h=0.; for(int i=0;i<7;i++){ float a=T-RP[i].z; if(a<0.) continue; float d=length(p-RP[i].xy);
    for(int k=0;k<2;k++){ float ring=d-(a-float(k)*.16)*1.15; if(a<float(k)*.16) continue; h+=.62*RP[i].w*(1.-.45*float(k))*sin(ring*17.)*exp(-ring*ring*22.)*exp(-a*1.15)/(1.+d*.8); } }
  h+=.16*(n3(vec3(p*.21,T*.11))-.5)+.022*(n3(vec3(p*.7+.3,T*.19))-.5);
  return h; }
// 身子：五节渐变胶囊融在一起，返回距离和所在处的半径、沿身长的位置
float body(vec2 p,out float rad,out float along,out float side){
  float d=1e3; rad=.1; along=0.; side=0.;
  for(int i=0;i<4;i++){ vec2 a=S[i].xy, b=S[i+1].xy, ab=b-a, ap=p-a; float h=clamp(dot(ap,ab)/dot(ab,ab),0.,1.);
    float r=mix(S[i].z,S[i+1].z,h); float e=length(ap-ab*h)-r;
    if(e<d){ rad=r; along=(float(i)+h)*.25; side=sign(ab.x*ap.y-ab.y*ap.x)*length(ap-ab*h)/r; }
    float k=clamp(.5+.5*(e-d)/.07,0.,1.); d=mix(e,d,k)-.07*k*(1.-k); }
  return d; }
float lobe(vec2 p,int o0,out float s,out float v){
  float best=1e3; s=0.; v=0.;
  for(int i=0;i<9;i++){ vec2 a=L[o0+i].xy, b=L[o0+i+1].xy, ab=b-a, ap=p-a; float h=clamp(dot(ap,ab)/dot(ab,ab),0.,1.);
    float u=(float(i)+h)/9.; float w=.07+.55*pow(u,.8)*(1.-.58*smoothstep(.6,1.,u));
    float dist_=length(ap-ab*h); float e=dist_-w;
    if(e<best){ best=e; s=u; v=(ab.x*ap.y-ab.y*ap.x)/(length(ab)*w); } }
  return best+.050*sin(v*9.+s*6.-T*4.)*smoothstep(.5,1.,s)+.018*sin(v*23.+T*3.)*smoothstep(.7,1.,s); }
float fan(vec2 p,vec2 root,float ang,float len,out float v){ vec2 q=p-root; float c=cos(ang), s=sin(ang); q=vec2(c*q.x+s*q.y,-s*q.x+c*q.y);
  float r=length(q), a=atan(q.y,q.x); v=a; return max(r-len*(1.-.22*a*a)-.012*sin(a*26.), (abs(a)-.62)*r); }
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/R.y; uv.y=-uv.y;
  vec2 p=cam+uv*half_;
  float px=2.*half_/R.y;
  const float K=1.42;
  float rr=length(p)/K;
  float inWater=cov((rr-3.22)*K,px);
  float h0=ripple(p), e=.02; vec2 g=vec2(ripple(p+vec2(e,0))-h0, ripple(p+vec2(0,e))-h0)/e;
  g*=inWater;
  vec2 q=p+g*.022;                       // 水下的东西跟着波纹扭动
  vec3 LDIR=normalize(vec3(-.55,-.62,.58));
  // —— 桌布 ——
  float weave=sin(p.x*95.)*sin(p.y*95.)*.5+n3(vec3(p*1.7,.2))*.9;
  vec3 col=lin(vec3(.66,.74,.82))*(.86+.20*weave);
  float stripe=smoothstep(.04,.02,abs(fract((p.x+p.y)*.62)-.5)-.035);
  col=mix(col,lin(vec3(.86,.89,.93)),stripe*.40);
  float drop=smoothstep(.55,-.1,length(p-vec2(.28,.34))-3.62*K);
  col*=1.-.52*drop;
  // —— 盆 ——
  float inB=cov((rr-3.66)*K,px);
  if(inB>0.){
    vec2 rd=normalize(p+1e-4);
    float rimT=clamp((rr-3.22)/.44,0.,1.);
    vec3 nr; float zz;
    if(rr>3.22){ float th=(rimT*2.-1.)*1.25; nr=normalize(vec3(rd*sin(th),cos(th))); }
    else { float w=smoothstep(2.05,3.22,rr); float th=-w*w*1.15; nr=normalize(vec3(rd*sin(th),cos(th))); }
    float diff=max(dot(nr,LDIR),0.);
    vec2 bp=(rr>3.22?p:q)/K; float br=length(bp);
    vec3 alb=lin(vec3(.93,.95,.95))*(.97+.05*n3(vec3(bp*.8,.7)));
    // 盆底的青花：两道圈、一圈卷草
    float ink=cov(abs(br-2.18)-.028,px)+cov(abs(br-2.30)-.012,px);
    float a=atan(bp.y,bp.x), k=floor(a/(6.2832/14.)), f=a-(k+.5)*(6.2832/14.); vec2 m=vec2(f*2.55, br-2.55);
    float curl=abs(length(m-vec2(-.08,0.))-.12)-.022; curl=max(curl,-m.y-.02*sin(m.x*30.));
    float curl2=abs(length(m-vec2(.13,.02))-.075)-.016; curl2=max(curl2,m.y-.02);
    ink+=cov(min(curl,curl2),px);
    ink+=cov(abs(br-2.80)-.014,px);
    alb=mix(alb,lin(vec3(.13,.30,.66)),clamp(ink,0.,1.)*(.82+.18*n3(vec3(bp*6.,.1))));
    float blueRim=cov(abs(rr-3.44)-.19,px);
    alb=mix(alb,lin(vec3(.07,.24,.62)),blueRim);
    alb=mix(alb,lin(vec3(.93,.95,.95)),cov(abs(rr-3.44)-.020,px));
    vec3 c=alb*(.62+1.35*diff);
    vec3 H_=normalize(LDIR+vec3(0,0,1));
    c+=vec3(1.)*pow(max(dot(nr,H_),0.),rr>3.22?70.:30.)*(rr>3.22?1.6:.25);
    if(rr<3.22){
      // 盆壁在左上投下的影子
      c*=1.-.30*smoothstep(-.35,.25,length(p+vec2(.42,.48))-3.05*K);
      // 焦散
      vec2 wq=q*.20+vec2(n3(vec3(q*.25,T*.09)),n3(vec3(q*.25+.5,T*.09)))*.12;
      float c1=1.-textureLod(N,vec3(wq,T*.075),0.).g, c2=1.-textureLod(N,vec3(wq*1.37+.31,T*.11+.4),0.).g;
      float caus=pow(clamp(min(c1,c2)*1.55,0.,1.),4.);
      c*=lin(vec3(.91,.975,.985))*(.93+.55*caus);
    }
    col=mix(col,c,inB);
  }
  // —— 影子（光从左上来，影子落在右下）——
  if(inWater>0.){
    vec2 sq=q-vec2(.42,.50);
    float r0,a0,s0,s,v; float db=body(sq,r0,a0,s0);
    float sh=smoothstep(.20,-.12,db)*.55;
    float l1=lobe(sq,0,s,v); sh=max(sh,smoothstep(.20,-.15,l1)*.30*(1.-s*.5));
    float l2=lobe(sq,10,s,v); sh=max(sh,smoothstep(.20,-.15,l2)*.30*(1.-s*.5));
    col*=mix(vec3(1.),lin(vec3(.50,.66,.80)),sh*inWater);
  }
  // —— 鱼 ——
  {
    float rad,along,side; float d=body(q,rad,along,side);
    vec2 hd=normalize(S[0].xy-S[1].xy), sd=vec2(-hd.y,hd.x);
    // 胸鳍
    for(int i=0;i<2;i++){ float sg=i==0?1.:-1.; vec2 root=S[1].xy+sd*sg*.27+hd*.06;
      float ang=atan(-hd.y,-hd.x)-sg*(.95+.28*sin(T*8.+float(i)*1.7)); float v; float f=fan(q,root,ang,.62,v);
      float al=cov(f,px*1.5)*(.78-.45*clamp(length(q-root)/.62,0.,1.));
      vec3 fc=mix(lin(vec3(.93,.26,.05)),lin(vec3(1.,.72,.50)),clamp(length(q-root)/.55,0.,1.))*(1.55+.35*cos(v*34.));
      col=mix(col,fc,al); }
    // 纱尾
    for(int j=0;j<2;j++){ float s,v; float l=lobe(q,j*10,s,v);
      if(l<px*3.){
        float fold=sin(s*11.-T*5.5+v*2.2+float(j)*2.)*.5+sin(s*23.-T*8.-v*3.)*.2;
        float rays=pow(abs(sin(v*13.+sin(s*7.+v*3.)*.5)),8.);
        vec3 fc=mix(lin(vec3(.88,.12,.015)),lin(vec3(.99,.33,.05)),smoothstep(.2,.65,s));
        fc=mix(fc,lin(vec3(1.,.70,.50)),smoothstep(.62,1.,s));
        fc*=1.55+.55*fold-.28*rays;
        fc+=vec3(.5)*pow(max(fold,0.),3.);
        float al=cov(l,px*1.5)*clamp(mix(.98,.60,smoothstep(.2,1.,s))+rays*.22+.14*fold-.10*(1.-abs(v))*s,0.,1.);
        al=max(al, cov(abs(l+.012)-.008,px)*.55*smoothstep(.2,.6,s));
        col=mix(col,fc,al); } }
    // 身子
    float ab=cov(d,px);
    if(ab>0.){
      float e_=.012, r2,a2,s2; vec2 gd=vec2(body(q+vec2(e_,0),r2,a2,s2)-d, body(q+vec2(0,e_),r2,a2,s2)-d)/e_; gd=normalize(gd+1e-5);
      float sn=clamp(1.+d/rad,0.,.985); vec3 n=normalize(vec3(gd*sn,sqrt(1.-sn*sn)*.9));
      vec3 alb=lin(vec3(.92,.20,.025));
      alb=mix(alb,lin(vec3(1.,.55,.10)),smoothstep(.45,1.,sn));
      float patch_=smoothstep(.56,.60,n3(vec3(along*1.6,side*.33,.35)));
      alb=mix(alb,lin(vec3(.98,.91,.82)),patch_*step(.12,along));
      // 鳞片
      vec2 sc=vec2(along*17.,asin(clamp(side,-.98,.98))*4.6); sc.y+=mod(floor(sc.x),2.)*.5; vec2 f=fract(sc)-.5;
      float scale=smoothstep(.30,.48,length(f-vec2(-.18,0.)))*smoothstep(.16,.28,along);
      alb*=1.-.26*scale; alb+=lin(vec3(1.,.75,.30))*.20*smoothstep(.22,.0,length(f-vec2(.12,0.)))*step(.2,along);
      alb*=1.-.35*smoothstep(.035,.0,abs(along-.215-.05*side*side))*step(abs(side),.93);
      float diff=max(dot(n,LDIR),0.);
      vec3 c=alb*(.55+1.75*diff)+vec3(1.)*pow(max(dot(n,normalize(LDIR+vec3(0,0,1))),0.),40.)*1.1*(1.-.5*scale);
      c+=lin(vec3(1.,.6,.3))*pow(sn,5.)*.35;
      col=mix(col,c,ab);
    }
    // 背鳍
    { vec2 a=S[1].xy, b=S[3].xy, ab_=b-a, ap=q-a; float h=clamp(dot(ap,ab_)/dot(ab_,ab_),0.,1.);
      float w=.052*sin(h*3.14159)+.004; float f=length(ap-ab_*h-sd*sin(h*4.-T*6.)*.035*h)-w;
      col=mix(col,lin(vec3(1.,.42,.10))*(1.7+.5*sin(h*60.)),cov(f,px)*.85); }
    // 眼睛、嘴
    for(int i=0;i<2;i++){ float sg=i==0?1.:-1.; vec2 ec=S[0].xy+sd*sg*.205+hd*.015; float de=length(q-ec);
      col=mix(col,lin(vec3(.96,.55,.14))*(1.4-1.6*dot(q-ec,vec2(.6,.7))),cov(de-.115,px));
      col=mix(col,lin(vec3(.015,.012,.02)),cov(de-.074,px));
      col=mix(col,vec3(2.6),cov(length(q-ec+vec2(.028,.032))-.022,px)); }
    vec2 mc=S[0].xy+hd*(.215+.025*nip);
    col=mix(col,lin(vec3(1.,.62,.45))*1.6,cov(length(q-mc)-.052-.022*nip,px));
    col=mix(col,lin(vec3(.32,.03,.02)),cov(length(q-mc-hd*.012)-.012-.030*nip,px));
  }
  // —— 花瓣和它的影子（浮在水面）——
  {
    vec2 w=(p-PT.xy)/1.3; float c=cos(PT.z), s=sin(PT.z);
    #define PETAL(u) (length(vec2((u).x*.82,(u).y*(1.+.55*(u).x/.24)))-.205+.055*smoothstep(.055,0.,abs((u).y))*step(0.,(u).x))
    vec2 u=vec2(c*w.x+s*w.y,-s*w.x+c*w.y);
    vec2 ws=w-vec2(.38,.46); vec2 us=vec2(c*ws.x+s*ws.y,-s*ws.x+c*ws.y);
    col*=mix(vec3(1.),lin(vec3(.52,.62,.76)),smoothstep(.07,-.05,PETAL(us))*.75*inWater);
    float d=PETAL(u);
    vec3 pc=mix(lin(vec3(.93,.33,.50)),lin(vec3(1.,.76,.82)),smoothstep(-.20,.17,u.x));
    pc*=1.45+1.1*u.y-.35*smoothstep(.012,0.,abs(u.y))*step(u.x,.08);
    pc+=vec3(.35)*smoothstep(-.035,0.,d);
    col=mix(col,pc,cov(d*1.3,px));
  }
  // —— 水面：窗子的倒影、波纹的高光 ——
  if(inWater>0.){
    vec3 n=normalize(vec3(-g*.13,1.));
    vec3 r=reflect(vec3(0,0,-1),n);
    vec2 wr=p*.19+r.xy*3.2;
    vec2 w0=wr-vec2(-.40,-.34); w0=vec2(w0.x*.92-w0.y*.39,w0.x*.39+w0.y*.92);
    float pane=cov(max(abs(w0.x)-.20,abs(w0.y)-.135),.025)*(1.-cov(abs(w0.x)-.009,.008))*(1.-cov(abs(w0.y)-.008,.008));
    col+=vec3(.95,1.02,1.12)*pane*.46*inWater;
    float sp=max(dot(n,normalize(LDIR+vec3(0,0,1))),0.);
    col+=vec3(1.)*pow(sp,60.)*.20*inWater;
    col+=vec3(.9,.97,1.05)*clamp(dot(g,vec2(-.6,-.7))*.20,-.03,.55)*inWater;
    col=mix(col,col*1.25+.12,cov(abs(rr-3.205)*K-.02,px));
  }
  o=vec4(col*weight,weight);
}`;

let G, scene, buf, N3;
export default {
  w: W, h: H, fps: FPS, dur: DUR,
  shots: [{ id: '瓷盆', from: 0, to: DUR, what: '金鱼追花瓣急停，纱尾继续往前涌再荡回来，最后啄一下花瓣', hero: '朱红纱尾金鱼', cam: '俯看缓推', why: '俯看时尾巴的弯折和滞后看得最全' }],
  events: [{ t: T_GO, what: '窜出去' }, { t: T_STOP, what: '急停' }, { t: T_NIP, what: '啄花瓣' }],
  load() { G = gl(W, H); scene = G.program(FRAG); buf = G.target(); N3 = G.noise3(NOISE, 128); },
  draw(ctx, t) {
    const g = G.g, SAMPLES = 8;
    g.bindVertexArray(G.empty); g.bindFramebuffer(g.FRAMEBUFFER, buf.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    for (let k = 0; k < SAMPLES; k++) {
      const ts = clamp(t + ((k + 0.5) / SAMPLES - 0.5) * (0.5 / FPS), 0, DUR);
      const s = spine(ts), l = tail(ts), pt = petal(ts);
      const S = new Float32Array(20), L = new Float32Array(80), RP = new Float32Array(28);
      s.forEach((p, i) => S.set([p[0], p[1], RAD[i], 0], i * 4));
      l.flat().forEach((p, i) => L.set([p[0], p[1], 0, 0], i * 4));
      RIP.forEach((r, i) => RP.set(r, i * 4));
      const nip = ts > T_NIP - 0.12 && ts < T_NIP + 0.2 ? Math.sin(((ts - T_NIP + 0.12) / 0.32) * Math.PI) : 0;
      const k2 = seg(ts, 0.2, T_STOP + 0.3, ease.glide), k3 = seg(ts, T_STOP, DUR, ease.glide);
      const jit = [((k * 0.7549) % 1) - 0.5, ((k * 0.5698) % 1) - 0.5];
      const cam = [lerp(-1.35, 0.20, k2) + 0.14 * k3, lerp(1.05, 0.22, k2) - 0.08 * k3], half = lerp(2.72, 2.60, k2) - 0.18 * k3;
      G.pass(scene, buf, { T: ts, half_: half, weight: 1 / SAMPLES, nip, cam: [cam[0] + (jit[0] * 2 * half) / H, cam[1] + (jit[1] * 2 * half) / H], PT: [pt.x, pt.z, pt.a, 0], N: N3 }, () => {
        g.uniform4fv(g.getUniformLocation(scene.p, 'S[0]'), S); g.uniform4fv(g.getUniformLocation(scene.p, 'L[0]'), L); g.uniform4fv(g.getUniformLocation(scene.p, 'RP[0]'), RP);
        g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.BLEND);
      });
    }
    G.finish(buf, { t, exposure: 0.92, bloom: 0.05, cut: 2.4, vignette: 0.2, grain: 0.006 });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
