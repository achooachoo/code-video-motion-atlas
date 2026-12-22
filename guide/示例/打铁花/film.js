// 示例：打铁花。三次撞击，一次比一次大；最后一次在最高处放慢。全部是算式，没有素材。
import { gl, NOISE } from '/kit/gl.js';
import { seg, ease, keys } from '/kit/lib.js';
const W = 1920, H = 1080, DUR = 9;
const BLUR = `uniform sampler2D A; uniform vec2 R,D; out vec4 o; void main(){vec2 u=gl_FragCoord.xy/R;vec3 c=vec3(0);float s=0.;for(int i=-12;i<=12;i++){float w=exp(-float(i*i)/50.);c+=textureLod(A,u+D*float(i)/R,0.).rgb*w;s+=w;}o=vec4(c/s,1.);}`;

const CAM = `uniform vec3 cP,cX,cY,cZ; uniform float foc,tau; uniform vec4 b0,b1,b2; uniform vec3 lit; `;
// ---------- 火花：每一粒的位置只由编号和时间算出 ----------
const SV = `#version 300 es
precision highp float; precision highp int; uniform vec2 R; ${CAM} uniform float mirror,dt; uniform int N; out vec4 v; out vec2 q;
uint hs(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;} float h(int i,int k){return float(hs(uint(i)*31u+uint(k)*7919u+17u))/4294967295.;}
const float C=.62,Gv=9.8;
vec3 fly(vec3 o,vec3 u,float t){float e=(1.-exp(-C*t))/C;return o+vec3(u.x*e,(u.y+Gv/C)*e-Gv*t/C,u.z*e);}
vec3 land(vec3 o,vec3 u,float t,int i){ vec3 p=fly(o,u,t); if(p.y>0.) return p; float a=0.,b=t; for(int k=0;k<12;k++){float m=(a+b)*.5; if(fly(o,u,m).y<0.) b=m; else a=m;} vec3 s=fly(o,u,a); float r=t-a; vec3 w=(fly(o,u,a+.01)-s)/.01; vec3 n=vec3(w.x*.45+(h(i,30)-.5)*2.4,min(abs(w.y)*.34,3.2)*(.4+h(i,31)),w.z*.45+(h(i,32)-.5)*2.4); vec3 z=s+n*r-vec3(0.,4.9*r*r,0.); if(z.y<0.){float f=n.y/4.9; z=s+n*f; z.y=.004;} z.y=max(z.y,.004); return z; }
void dirv(int i,float pw,out vec3 u){ float a=h(i,1)*6.2832,c=mix(-.25,1.,pow(h(i,2),.75)),s=sqrt(1.-c*c); float sp=pw*(.10+.90*pow(h(i,3),.72))*(.86+.28*h(i/97,21)); u=vec3(cos(a)*s*1.18,c*.92+.12,sin(a)*s)*sp; }
vec3 pos(int i,vec4 b,float pw,float t,out float heat){ vec3 u; bool kid=(i%5)>2; int j=kid?(i/30)*30+(i%3):i; dirv(j,pw,u); float life=.75+1.9*h(j,4); heat=0.;
  if(!kid){ heat=1.-t/life; return land(b.xyz,u,t,j); }
  float ta=life*(.25+.5*h(j,9)); float s=t-ta; if(s<0.) return vec3(0,-99,0); vec3 o=land(b.xyz,u,ta,j); float a=h(i,11)*6.2832,c=h(i,12)*2.-1.,r=sqrt(1.-c*c); vec3 w=(land(b.xyz,u,ta,j)-land(b.xyz,u,ta-.01,j))/.01*.35+vec3(cos(a)*r,c,sin(a)*r)*(1.2+2.6*h(i,13)); float l2=.22+.42*h(i,14); heat=(1.-s/l2)*.95; vec3 p=o+w*s-vec3(0.,4.9*s*s,0.); p.y=max(p.y,.004); return p; }
void main(){ int i=gl_VertexID/6,c=gl_VertexID%6; vec2 k=vec2(c==1||c==2||c==4?1.:0.,c==2||c==4||c==5?1.:0.); vec4 b=b2; float pw=9.6; int n=i; float grp=float(i)/float(N); if(grp<.18){b=b0;pw=5.2;} else if(grp<.46){b=b1;pw=6.9;}
  float t=tau-b.w; if(t<0.||b.w<0.){gl_Position=vec4(9);return;} float he,h2; float d=min(dt,t); vec3 A=pos(i,b,pw,t,he),B=pos(i,b,pw,max(t-d,0.),h2); if(B.y<-50.) B=A; if(he<=0.||A.y<-50.){gl_Position=vec4(9);return;}
  if(mirror>.5){A.y=-A.y;B.y=-B.y;}
  vec3 x=A-cP,y=B-cP; float za=dot(x,cZ),zb=dot(y,cZ); if(za<.25||zb<.25){gl_Position=vec4(9);return;} float asp=R.x/R.y; vec2 sa=vec2(dot(x,cX),dot(x,cY))*foc/za,sb=vec2(dot(y,cX),dot(y,cY))*foc/zb; vec2 e=sa-sb; float L=length(e); e=L>1e-5?e/L:vec2(1,0); vec2 nn=vec2(-e.y,e.x);
  float wpx=max((.0055+.010*pow(h(i,5),6.))*foc/za*R.y*.5,.75),w=wpx*2./R.y; vec2 s=mix(sb-e*w,sa+e*w,k.x)+nn*w*(k.y*2.-1.); gl_Position=vec4(s.x/asp,s.y,0.,1.); q=vec2(k.x,k.y*2.-1.);
  float fl=.55+.9*h(i,int(floor(tau*30.))+40); vec3 col=mix(vec3(.75,.10,.012)*1.2,vec3(1.,.42,.08)*5.,smoothstep(.0,.45,he)); col=mix(col,vec3(1.,.74,.36)*7.,smoothstep(.45,.95,he)); float rad=length(A-b.xyz); float dn=clamp(pow(rad/(pw*.34),1.7),.012,1.); float big=pow(h(i,6),3.); float dim=min(1.,(wpx/.75)*.9)*smoothstep(0.,.12,he)*dn*mix(.22,1.5,big); v=vec4(col*fl*dim*min(1.,.012/max(L*.5,.012)+.35),1.); }`;
const SF = `in vec4 v; in vec2 q; out vec4 o; void main(){ float a=exp(-q.y*q.y*2.2)*smoothstep(0.,.55,q.x); o=vec4(v.rgb*a,0.); }`;

// ---------- 场地：城墙、石板地、烟、打花的人 ----------
const SCENE = `uniform vec2 R; ${CAM} uniform sampler3D N; uniform sampler2D M; uniform vec4 arm; uniform vec3 blob; uniform float T; out vec4 o;
float cap(vec2 p,vec2 a,vec2 b,float r,float r2){vec2 e=b-a,w=p-a;float h=clamp(dot(w,e)/dot(e,e),0.,1.);return length(w-e*h)-mix(r,r2,h);}
float man(vec2 p){ p.x+=1.35; float n=textureLod(N,vec3(p*vec2(1.6,.5),.3),0.).b; float y=p.y;
  vec2 hp=p-vec2(.02,1.60); float hat=max(dot(vec2(abs(hp.x),hp.y-.235),normalize(vec2(.235,.43))),-hp.y-.03*cos(hp.x*3.6)); float d=hat; d=min(d,length((p-vec2(0.,1.545))*vec2(1.,.9))-.105);
  float w=.43-.33*pow(clamp((y-.58)/.88,0.,1.),2.3)+.05*(n-.5)*smoothstep(1.4,.8,y); float coat=max(abs(p.x)-w,max(y-1.47,.60+.10*(textureLod(N,vec3(p.x*3.1,.2,.7),0.).b)-y)); d=min(d,coat);
  d=min(d,cap(p,vec2(-.13,.7),vec2(-.20,.05),.085,.06)); d=min(d,cap(p,vec2(.13,.7),vec2(.25,.05),.085,.06)); d=min(d,cap(p,vec2(-.20,.03),vec2(-.10,.03),.045,.04)); d=min(d,cap(p,vec2(.25,.03),vec2(.37,.03),.045,.04));
  vec2 s=vec2(.17,1.33),e=s+.30*vec2(cos(arm.x),sin(arm.x)),k=e+.29*vec2(cos(arm.y),sin(arm.y)); d=min(d,cap(p,s,e,.075,.06)); d=min(d,cap(p,e,k,.058,.045)); vec2 tdir=vec2(cos(arm.z),sin(arm.z)); d=min(d,cap(p,k-tdir*.22,k+tdir*.72,.019,.022)); d=min(d,cap(p,k+tdir*.70,k+tdir*.86,.055,.06)); return d; }
float wall(vec2 p){ float d=p.y-5.4-.75*step(.42,fract(p.x*.42)); // 垛口
  vec2 q=vec2(abs(p.x-5.),p.y); float tw=max(q.x-5.6,q.y-9.4); float r1=max(q.y-9.4-.42*max(7.8-q.x,0.)*.36-.5*pow(q.x/7.8,4.),max(q.x-7.8,9.2-q.y)); float t2=max(q.x-4.3,max(q.y-12.6,9.-q.y)); float r2=max(q.y-12.4-.52*max(6.3-q.x,0.)*.55-.5*pow(q.x/6.3,4.),max(q.x-6.3,12.2-q.y)); return min(min(d,tw),min(r1,min(t2,r2))); }
vec3 light(vec3 p){ vec3 c=vec3(0); vec4 b[3]=vec4[3](b0,b1,b2); for(int i=0;i<3;i++){ vec3 d=b[i].xyz-p; c+=lit[i]/(1.+dot(d,d)*.16); } return c.r*vec3(0)+ (c.x)*vec3(1.,.50,.17); }
void main(){ vec2 uv=(gl_FragCoord.xy*2.-R)/R.y; vec3 rd=normalize(cX*uv.x+cY*uv.y+cZ*foc); vec3 col; vec3 ro=cP; vec3 ld=b2.w>=0.&&tau>b2.w?b2.xyz:(tau>b1.w?b1.xyz:b0.xyz);
  // 天和城墙
  float tw=(34.-ro.z)/rd.z; vec3 pw=ro+rd*tw; col=mix(vec3(.040,.050,.085),vec3(.008,.012,.028),clamp((pw.y-3.)/17.,0.,1.)); float wd=wall(pw.xy); if(wd<0.){ vec2 br=pw.xy*vec2(1.1,2.6); br.x+=.5*mod(floor(br.y),2.); vec2 f=abs(fract(br)-.5); float mo=smoothstep(.46,.40,max(f.x,f.y)); float n=textureLod(N,vec3(pw.xy*.09,.2),0.).g; vec3 al=vec3(.16,.135,.12)*(.45+.55*mo)*(.35+n); col=al*(light(vec3(pw.xy,30.))*4.6+vec3(.018,.022,.036)); }
  // 石板地
  if(rd.y<0.){ float t=-ro.y/rd.y; vec3 p=ro+rd*t; if(p.z<34.){ vec2 g=p.xz*vec2(.62,.95); g.x+=.5*mod(floor(g.y),2.); vec2 f=abs(fract(g)-.5); float jo=smoothstep(.485,.455,max(f.x,f.y)); float n=textureLod(N,vec3(p.xz*.21,.4),0.).g,n2=textureLod(N,vec3(p.xz*1.7,.4),0.).b; float wet=smoothstep(.38,.62,textureLod(N,vec3(p.xz*.055,.8),0.).r+.12*n); vec3 al=vec3(.12,.105,.10)*(.4+.8*n)*(.7+.3*n2)*mix(.35,1.,jo); vec3 dl=light(p); vec3 lv=normalize(ld-p); col=al*dl*(.35+.65*max(lv.y,0.))*1.7; float fr=mix(.05,.85,pow(1.-max(-rd.y,0.),3.)); vec2 su=gl_FragCoord.xy/R+(vec2(n2,n)-.5)*vec2(.010,.030)*mix(1.,.35,wet)*jo; col+=textureLod(M,su,0.).rgb*fr*mix(.22,.95,wet)*mix(.4,1.,jo); 
      float sh=0.; { vec2 a=p.xz-vec2(-1.35,0.); vec2 l=normalize(a+1e-4), k=normalize(vec2(-1.35,0.)-ld.xz+1e-3); sh=smoothstep(.93,.99,dot(l,k))*smoothstep(5.,.4,length(a)); } col*=1.-.75*sh; col+=al*vec3(.05,.065,.11)*2.2*fr; col=mix(col,vec3(.020,.025,.042),1.-exp(-t*.022)); } }
  // 烟：被火光照亮
  { float t=(2.2-ro.z)/rd.z; vec3 p=ro+rd*t; vec2 q=p.xy*.10+vec2(-T*.012,-T*.03); float a=textureLod(N,vec3(q,.1+T*.01),0.).r*.6+textureLod(N,vec3(q*2.3+.3,.5+T*.02),0.).r*.4; float de=smoothstep(.36,.86,a)*smoothstep(-.2,2.,p.y)*smoothstep(13.,5.,p.y); col+=light(p)*vec3(1.,.82,.66)*de*.30; }
  // 人：黑影，朝火光的边亮
  { float t=-ro.z/rd.z; vec3 p=ro+rd*t; if(p.y>-.05&&p.y<3.2&&abs(p.x+1.2)<2.){ float d=man(p.xy),e=.006; float px=2.*t/(foc*R.y); float in_=smoothstep(px,-px,d); if(in_>0.){ vec2 n=normalize(vec2(man(p.xy+vec2(e,0))-d,man(p.xy+vec2(0,e))-d)+1e-6); vec3 s=ld-p; s=normalize(s); float ri=smoothstep(-.020,-.002,d)*max(dot(n,s.xy),0.); float st=textureLod(N,vec3(p.xy*vec2(7.,1.1),.6),0.).b; vec3 c=vec3(.006,.006,.009)+light(p)*ri*1.1*(.35+st); vec3 bl=blob-p; c+=vec3(1.,.42,.10)*ri*0.+vec3(1.,.45,.12)*smoothstep(-.03,-.002,d)*max(dot(n,normalize(bl.xy)),0.)*.8/(1.+dot(bl,bl)*2.); col=mix(col,c,in_); } }
    // 花棒头上那一勺铁水，和飞上去的那一道
    float z=length(p.xy-blob.xy); col+=vec3(1.,.55,.20)*(9.*smoothstep(.075,.045,z)+.05/(z*z+.03)*arm.w)*step(.01,arm.w); }
  o=vec4(col,1.); }`;
const BRIGHT = `uniform sampler2D A; uniform vec2 R; out vec4 o; void main(){vec2 u=gl_FragCoord.xy/R,e=1./R;vec3 c=vec3(0);for(int i=-1;i<2;i+=2)for(int j=-1;j<2;j+=2)c+=min(textureLod(A,u+e*vec2(i,j)*.5,0.).rgb,vec3(18.));c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.7,2.4,l),1.);}`;
const POST = `uniform sampler2D A,B,C; uniform vec2 R; uniform float T,ex,fade; uniform vec4 ring; out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);vec3 v=a*x;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(b*v,0.,1.);}
void main(){ vec2 u=gl_FragCoord.xy/R,q=u-.5; vec2 d=(u-ring.xy)*vec2(R.x/R.y,1.); float r=length(d); float w=exp(-pow((r-ring.z)/.045,2.))*ring.w; vec2 s=u-d/max(r,1e-3)*w*.030; float ca=.0008+w*.004; vec3 c=vec3(textureLod(A,s+q*ca,0.).r,textureLod(A,s,0.).g,textureLod(A,s-q*ca,0.).b);
  c+=textureLod(B,s,0.).rgb*.30+textureLod(C,s,0.).rgb*.42; c*=ex*(1.-.5*dot(q,q)); c=pow(aces(c),vec3(1./2.2)); c+=(h(gl_FragCoord.xy+fract(T)*917.)-.5)*.022; o=vec4(c*fade,1.);}`;

// ---------- 节奏：蓄力 → 撞击 → 余波，三次，一次比一次大 ----------
const HIT = [1.55, 3.05, 4.95], AT = [[-0.1, 3.5, 0.3], [0.45, 3.9, 0.1], [0.2, 4.4, 0]], SLOW = [5.62, 7.25];
// 最后一次在最高处放慢到两成，再放开
const speed = (t) => keys(t, [[SLOW[0] - 0.16, 1], [SLOW[0], 0.17, ease.arrive], [SLOW[1], 0.17], [SLOW[1] + 0.3, 1.05, ease.leave]]);
const TAU = [0]; for (let i = 1; i <= 2400; i++) TAU[i] = TAU[i - 1] + speed((i - 0.5) / 240) / 240;
const sim = (t) => { const x = Math.max(0, Math.min(2399, t * 240)), i = Math.floor(x); return TAU[i] + (TAU[i + 1] - TAU[i]) * (x - i); };
const HT = HIT.map(sim), N = 96000;
const norm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
// 花棒：先往下沉（蓄力 0.4 秒），0.1 秒抡上去，再慢慢放下
function pose(t) {
  const k = HIT.map((h) => keys(t, [[h - 0.75, 0], [h - 0.28, -0.55, ease.glide], [h - 0.13, 1.25, ease.leave], [h + 0.25, 1.12, ease.arrive], [h + 1.0, 0, ease.glide]])), a = k.reduce((s, x) => (Math.abs(x) > Math.abs(s) ? x : s), 0);
  return [-0.35 + 1.1 * a, 0.15 + 1.05 * a, 0.42 + 0.95 * a];
}
let G, prog, tex, buf;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底', audio: { music: 'assets/声音.wav', musicGain: 0 },
  shots: [{ id: '一镜', from: 0, to: DUR, what: '黑夜里一个戴斗笠的人把铁水打上天，三次，一次比一次大', hero: '火花，最后一次铺满画面', cam: '低机位慢推，撞击时震', why: '人越小，火花越大' }],
  events: HIT.flatMap((t) => [{ t: t - 0.4, what: '沉棒蓄力' }, { t, what: '撞击' }]).concat([{ t: SLOW[0], what: '放慢' }, { t: SLOW[1], what: '放开' }]),
  async load() {
    G = gl(W, H); prog = { scene: G.program(SCENE), spark: G.program(SF, SV), bright: G.program(BRIGHT), blur: G.program(BLUR), post: G.program(POST) }; tex = G.noise3(NOISE, 128);
    buf = { hdr: G.target(), m: G.target(W / 2, H / 2), m2: G.target(W / 2, H / 2), b1: G.target(W / 4, H / 4), b2: G.target(W / 4, H / 4), c1: G.target(W / 16, H / 16), c2: G.target(W / 16, H / 16) };
  },
  shutter: () => 3,
  draw(ctx, t) {
    const tau = sim(t), k = seg(t, 0, DUR, (x) => x), hit = HT.map((h) => tau - h), amp = [0.035, 0.05, 0.10], sh = [0, 1].map((a) => hit.reduce((s, d, i) => s + (d > 0 ? amp[i] * Math.exp(-d * 6.5) * Math.sin(d * 58 + a * 1.9 + i) : 0), 0));
    const push = seg(t, HIT[2] - 0.2, 7.6, ease.glide), cP = [0.55 - 0.35 * k + sh[0], 0.62 + sh[1], -8.6 + 1.0 * k - 0.6 * push], cZ = norm([0.12 + sh[0] * 1.6 - cP[0], 2.35 + 0.38 * push + sh[1] * 1.6 - cP[1], -cP[2]]), cX = norm(cross([0, 1, 0], cZ)), cY = cross(cZ, cX), foc = 1.72;
    const a = pose(t), tip = (() => { const s = [-1.35 + 0.17, 1.33], e = [s[0] + 0.3 * Math.cos(a[0]), s[1] + 0.3 * Math.sin(a[0])], h = [e[0] + 0.29 * Math.cos(a[1]), e[1] + 0.29 * Math.sin(a[1])]; return [h[0] + 0.8 * Math.cos(a[2]), h[1] + 0.8 * Math.sin(a[2])]; })();
    // 铁水：在棒头上，抡起后 0.14 秒飞到撞击点
    let blob = [tip[0], tip[1], 0], on = 0; HIT.forEach((h, i) => { if (t > h - 1.25 && t <= h) { on = seg(t, h - 1.25, h - 0.7); const f = seg(t, h - 0.14, h, (x) => x); blob = [tip[0] + (AT[i][0] - tip[0]) * f, tip[1] + (AT[i][1] - tip[1]) * f, 0]; } });
    const lit = hit.map((d, i) => (d < 0 ? 0 : [2.6, 3.6, 5.6][i] * (0.7 * Math.exp(-d * 16) + Math.exp(-d * [1.7, 1.5, 1.1][i])))), sum = lit[0] + lit[1] + lit[2], last = hit[2] >= 0 ? 2 : hit[1] >= 0 ? 1 : 0;
    const cam = { cP, cX, cY, cZ, foc, tau, b0: [...AT[0], HT[0]], b1: [...AT[1], HT[1]], b2: [...AT[2], HT[2]], lit: [sum, 0, 0] };
    const add = (n) => (g) => { g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.drawArrays(g.TRIANGLES, 0, n * 6); g.disable(g.BLEND); }, clear = (g) => { g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); };
    G.pass(prog.spark, buf.m, { ...cam, mirror: 1, dt: 0.03, N }, (g) => { clear(g); add(N)(g); }); G.pass(prog.blur, buf.m2, { A: buf.m, D: [0, 1.6] }); G.pass(prog.blur, buf.m, { A: buf.m2, D: [0.45, 0] });
    G.pass(prog.scene, buf.hdr, { ...cam, N: tex, M: buf.m, arm: [...a, on], blob, T: tau });
    G.pass(prog.spark, buf.hdr, { ...cam, mirror: 0, dt: 0.026, N }, add(N));
    G.pass(prog.bright, buf.b1, { A: buf.hdr }); G.pass(prog.blur, buf.b2, { A: buf.b1, D: [1, 0] }); G.pass(prog.blur, buf.b1, { A: buf.b2, D: [0, 1] }); G.pass(prog.blur, buf.c2, { A: buf.b1, D: [1, 0] }); G.pass(prog.blur, buf.c1, { A: buf.c2, D: [0, 1] });
    const o = AT[last].map((x, i) => x - cP[i]), z = dot(o, cZ), rt = Math.max(0, hit[last]), flash = hit.reduce((s, d, i) => s + (d >= 0 ? [0.4, 0.6, 1.1][i] * Math.exp(-d * 30) : 0), 0);
    G.pass(prog.post, null, { A: buf.hdr, B: buf.b1, C: buf.c1, T: t, ex: 0.92 + flash, fade: seg(t, 0, 0.4) * (1 - seg(t, DUR - 0.5, DUR)), ring: [0.5 + (dot(o, cX) * foc) / z / (W / H) / 2, 0.5 + (dot(o, cY) * foc) / z / 2, 0.03 + 1.7 * rt, hit[last] > 0 ? [0.5, 0.7, 1.2][last] * Math.exp(-rt * 6) * Math.min(1, Math.max(0, rt - 0.05) * 12) : 0] });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
