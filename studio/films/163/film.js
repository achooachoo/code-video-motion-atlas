// 163 水面涟漪与波纹叠加：盛夏正午的浅水池，两个柠檬先后落水当振源，两只纸船一只颠、一只稳
import { gl } from '/kit/gl.js';
import { seg, ease, lerp, clamp, hash } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, T = 6;
const LAM = 0.5, PER = 0.42, C = LAM / PER;          // 波长、周期、波速
const HIT = [0.55, 0.55 + PER * 2];                  // 两次落水隔整两个周期，两源同相
const SRC = [[-0.66, 0.12], [0.6, -0.24]];           // 落点，相距 2.6 个波长
const AMP = 0.025;
const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

// 单个振源在距离 r、时刻 t 的波高（JS 和着色器里是同一条式子）
function wave(i, r, t) {
  const a = t - HIT[i] - r / C;                      // 波到达后经过的时间
  if (a <= 0) return 0;
  return -AMP * Math.sin((2 * Math.PI * a) / PER) * smooth(a / (PER * 0.6)) * Math.exp(-a / 7) * (1.25 / (0.75 + r));
}
const height = (x, z, t) => SRC.reduce((s, c, i) => s + wave(i, Math.hypot(x - c[0], z - c[1]), t), 0);

const FRAG = `
uniform vec2 R, jit; uniform float T, wt; uniform vec3 cP, cX, cY, cZ; uniform float foc;
uniform vec4 lem[2], lemA[2], boat[2], tilt[2], drop[20];
out vec4 o;
const float D=0.62, WZ=-1.86, LAM=${LAM}, PER=${PER}, C=${C.toFixed(5)}, AMP=${AMP};
const vec3 SUN=normalize(vec3(-.58,.78,.16));
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float wave(float hit,float r){float a=T-hit-r/C;if(a<=0.)return 0.;return -AMP*sin(6.28318*a/PER)*smoothstep(0.,1.,a/(PER*.6))*exp(-a/7.)*(1.25/(.75+r));}
float H(vec2 p){
 float h=wave(${HIT[0].toFixed(3)},length(p-vec2(${SRC[0]})))+wave(${HIT[1].toFixed(3)},length(p-vec2(${SRC[1]})));
 // 平时也有的一点细碎晃动
 h+=.0016*sin(dot(p,vec2(5.1,2.3))+T*2.1)+.0011*sin(dot(p,vec2(-2.7,7.4))-T*2.6)+.0008*sin(dot(p,vec2(9.3,-4.1))+T*3.3);
 return h;}
// 物体：柠檬（带两头小尖的椭球）和纸船
float sdEll(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
vec3 loc(vec3 p,vec4 pos,vec4 rot){ // 世界到物体：先转朝向，再去掉倾斜
 p-=pos.xyz;float c=cos(rot.x),s=sin(rot.x);p.xz=mat2(c,-s,s,c)*p.xz;
 c=cos(rot.y);s=sin(rot.y);p.xy=mat2(c,-s,s,c)*p.xy;
 c=cos(rot.z);s=sin(rot.z);p.yz=mat2(c,-s,s,c)*p.yz;return p;}
float lemon(vec3 p){float d=sdEll(p,vec3(.232,.168,.170));
 d=smin(d,length(p-vec3(.228,0,0))-.030,.05);d=smin(d,length(p+vec3(.226,0,0))-.020,.05);return d;}
float tri(vec2 p,float w,float h){ // 二维三角帆：底边半宽 w，高 h
 p.x=abs(p.x);vec2 n=normalize(vec2(h,w));return max(dot(p-vec2(0,h),n),-p.y);}
float boatSDF(vec3 p){
 float L=.46,Wd=.19; // 半长、半宽
 float u=clamp(abs(p.x)/L,0.,1.);
 float w=Wd*(1.-pow(u,1.5))*clamp(.5+p.y*4.5,0.,1.2);
 float top=.085+.13*u*u*u;                       // 船头船尾翘起来
 float out_=max(max(abs(p.z)-w,abs(p.x)-L),max(-p.y-.04,p.y-top));
 float inn=max(abs(p.z)-(w-.017),-p.y+.0);
 float hull=max(out_,-inn)*.7;
 // 中间的尖帽：四面收到一个顶点
 float H=.46;float px=abs(p.x),pz=abs(p.z);
 float cap=max(max((px*H+p.y*.24-.24*H)/length(vec2(H,.24)),(pz*H+p.y*.115-.115*H)/length(vec2(H,.115))),-p.y);
 return min(hull,cap*.9);}
float objD(vec3 p,int k){return k<2?lemon(loc(p,lem[k],lemA[k])):boatSDF(loc(p,boat[k-2],tilt[k-2]));}
vec3 ctr(int k){return k<2?lem[k].xyz:boat[k-2].xyz+vec3(0,.15,0);}
float rad(int k){return k<2?.29:.56;}
// 阳光下的软影：把物体当椭球算
float ellShadow(vec3 ro,vec3 c,vec3 r,float yaw){vec3 p=ro-c,d=SUN;float cs=cos(yaw),sn=sin(yaw);
 p.xz=mat2(cs,-sn,sn,cs)*p.xz;d.xz=mat2(cs,-sn,sn,cs)*d.xz;p/=r;d/=r;d=normalize(d);
 float b=dot(p,d);if(b>0.)return 1.;float q=length(p-d*b);return smoothstep(.72,1.3,q);}
float sunVis(vec3 q){float s=1.;
 for(int k=0;k<2;k++){s*=ellShadow(q,lem[k].xyz,vec3(.245,.17,.17),lemA[k].x);
  s*=ellShadow(q,boat[k].xyz+vec3(0,.04,0),vec3(.42,.09,.17),tilt[k].x);}
 // 池沿投下的影子
 float t=(WZ-q.z)/SUN.z;if(t>0.){float y=q.y+SUN.y*t;s*=smoothstep(.10,.16,y);}
 return mix(.34,1.,s);}
vec3 grad(vec2 p){float e=.012;float h0=H(p),hx=H(p+vec2(e,0)),hz=H(p+vec2(0,e));return vec3((hx-h0)/e,(hz-h0)/e,h0);}
// 焦散：水面二阶导把阳光聚拢或摊开
float caustic(vec2 p,float k){float e=.022;float h0=H(p);
 float hxx=(H(p+vec2(e,0))-2.*h0+H(p-vec2(e,0)))/(e*e),hzz=(H(p+vec2(0,e))-2.*h0+H(p-vec2(0,e)))/(e*e);
 float hxz=(H(p+vec2(e,e))-H(p+vec2(e,-e))-H(p+vec2(-e,e))+H(p-vec2(e,e)))/(4.*e*e);
 float det=(1.+k*hxx)*(1.+k*hzz)-k*k*hxz*hxz;return clamp(1./max(abs(det),.28),.45,3.2);}
// 瓷砖：uv 以米计
vec3 tiles(vec2 uv,float blue){vec2 g=uv/.30,id=floor(g),f=fract(g)-.5;
 float e=max(abs(f.x),abs(f.y));float grout=smoothstep(.458,.478,e);
 float v=h21(id+7.3);
 vec3 c=mix(vec3(.40,.80,.78),vec3(.64,.92,.87),v);
 if(v>.86)c=vec3(.30,.70,.74);
 if(blue>.5)c=mix(vec3(.02,.17,.36),vec3(.05,.27,.47),v);
 c*=.95+.09*vn(uv*38.)+.05*(.5-max(f.x,f.y));
 return mix(c,vec3(.86,.88,.84),grout);}
vec3 sky(vec3 r){return mix(vec3(.55,.74,.95),vec3(.16,.40,.85),clamp(r.y,0.,1.))+vec3(.5)*smoothstep(.55,.8,vn(r.xz/(r.y+.25)*2.3));}
vec3 floorShade(vec3 ro,vec3 rd,vec2 sp,out float len){
 float tf=(-D-ro.y)/rd.y,tw=rd.z<0.?(WZ-ro.z)/rd.z:1e9;vec3 q=ro+rd*min(tf,tw);len=min(tf,tw);
 vec3 alb,n;
 if(tf<tw){n=vec3(0,1,0);float blue=step(abs(q.z+1.33),.15);alb=tiles(q.xz+vec2(.11,.07),blue);}
 else{n=vec3(0,0,1);alb=tiles(q.xy+vec2(.11,-.02),step(-.17,q.y));}
 vec2 src=q.xz-SUN.xz/SUN.y*(-q.y)*.6;
 float vis=sunVis(q);
 vec3 ca=vec3(caustic(src,.182),caustic(src,.198),caustic(src,.214));
 if(tf>=tw)ca=mix(vec3(1),ca,.45);
 float ao=tf<tw?smoothstep(0.,.45,q.z-WZ)*.3+.7:smoothstep(-D,-D+.4,q.y)*.35+.65;
 return alb*ao*(vec3(.34,.46,.60)+vec3(1.30,1.20,1.02)*vis*ca*max(dot(n,SUN),0.3));}
vec3 lemonCol(vec3 p,vec3 n,vec3 rd,int k){
 vec3 l=loc(p,lem[k],lemA[k]);
 vec3 pits=vec3(vn(l.xy*95.+l.z*40.),vn(l.yz*95.+l.x*40.),vn(l.zx*95.+l.y*40.))-.5;
 n=normalize(n+pits*.34);
 vec3 alb=mix(vec3(.93,.60,.01),vec3(1.0,.79,.03),vn(l.xy*11.+l.z*7.+float(k)*3.));
 if(l.x>.243)alb=vec3(.45,.42,.05);
 float nl=dot(n,SUN);
 vec3 c=alb*(vec3(1.35,1.26,1.05)*max(nl*.8+.2,0.)+vec3(.30,.36,.46)*(.6+.4*n.y)+vec3(.18,.22,.10)*max(-n.y,0.));
 c+=vec3(1.,.97,.88)*pow(max(dot(reflect(rd,n),SUN),0.),36.)*.55;
 return c;}
vec3 boatCol(vec3 p,vec3 n,vec3 rd,int k){
 vec3 l=loc(p,boat[k],tilt[k]);
 vec3 alb=k==0?vec3(.97,.95,.90):vec3(.95,.15,.07);
 alb*=.94+.06*vn(l.xy*70.+l.z*31.);
 // 折痕：帽尖往下一道中线、两道斜线，船帮一道横线
 float cr=smoothstep(.006,.001,abs(l.x))*step(.05,l.y)+smoothstep(.006,.001,abs(l.y-.25+abs(l.x)*1.4))*step(.09,l.y)+smoothstep(.004,.001,abs(l.y-.04))*step(abs(l.x),.40);
 alb*=1.-.24*min(cr,1.);
 float nl=dot(n,SUN);
 float sh=l.y<.085&&abs(l.z)<.15?.74+.26*smoothstep(.0,.085,l.y):1.;
 return alb*sh*(vec3(1.05,.99,.88)*max(nl,0.)+vec3(.60,.65,.74)*(.72+.28*n.y)+vec3(.30,.27,.22)*max(dot(n,-rd),0.)+vec3(.25,.24,.2)*abs(nl)*step(.09,l.y));}
void main(){
 vec2 uv=(gl_FragCoord.xy+jit-.5*R)/(.5*R.y);
 vec3 ro=cP,rd=normalize(cX*uv.x+cY*uv.y+cZ*foc);
 vec3 col;float tSurf;
 float tc=(.13-ro.y)/rd.y;vec3 pc=ro+rd*tc;
 float tz=(WZ-ro.z)/rd.z;vec3 pz=ro+rd*tz;
 if(pc.z<WZ){ // 池沿石头
  vec2 g=pc.xz/vec2(1.45,.62);float st=floor(g.y);g.x+=st*.5;vec2 id=floor(g),f=fract(g);
  float joint=smoothstep(.0,.014,min(min(f.x,1.-f.x)*1.45,min(f.y,1.-f.y)*.62));
  float n=vn(pc.xz*9.)*.5+vn(pc.xz*31.)*.3+vn(pc.xz*90.)*.2;
  vec3 alb=mix(vec3(.60,.44,.30),vec3(.78,.64,.47),h21(id)*.6+n*.5)*(.82+.3*n)*(.55+.45*joint);
  float edge=smoothstep(.09,.0,WZ-pc.z);alb*=1.+.3*edge;
  col=alb*(vec3(1.25,1.15,.96)*.95+vec3(.3,.36,.48));tSurf=tc;}
 else if(tz>0.&&pz.y>0.&&pz.y<.13){col=vec3(.72,.58,.43)*(.55+.3*vn(pz.xy*40.));tSurf=tz;}
 else{
  float tp=-ro.y/rd.y;tp-=H((ro+rd*tp).xz)/rd.y;vec3 p=ro+rd*tp;tSurf=tp;
  vec3 g=grad(p.xz);vec3 n=normalize(vec3(-g.x,1.,-g.y));
  vec3 tr=refract(rd,n,1./1.333);float len;
  vec3 under=floorShade(p,tr,p.xz,len);
  vec3 ab=exp(-len*vec3(.80,.095,.095));
  under=under*ab+vec3(.012,.19,.22)*(1.-ab.r);
  vec3 rf=reflect(rd,n);
  float fr=.02+.98*pow(1.-max(dot(n,-rd),0.),5.);
  col=mix(under,sky(rf),clamp(fr*2.2,0.,1.));
  // 波峰波谷：朝着阳光的坡提亮，背着的压暗，让一圈圈看得清
  float slope=dot(n.xz,SUN.xz);
  col*=1.+clamp(slope*1.9,-.32,.42);
  col+=vec3(.55,.80,.95)*clamp(-n.z*1.0-n.x*.3,0.,.3)*.5;
  float spec=max(dot(rf,SUN),0.);col+=vec3(1.,.95,.82)*(pow(spec,900.)*14.+pow(spec,120.)*.55);
  // 物体贴水处的一圈弯月面
  for(int k=0;k<2;k++){float e1=abs(sdEll(loc(vec3(p.x,0,p.z),vec4(lem[k].x,0,lem[k].z,0),lemA[k]),vec3(.232,.13,.170)));
   col+=vec3(.5,.62,.6)*smoothstep(.022,.0,abs(e1-.012))*step(lem[k].y,.09)*.55;}
 }
 // 水面以上的物体和水花
 float best=tSurf;int hit=-1;
 for(int k=0;k<4;k++){
  vec3 oc=ro-ctr(k);float b=dot(oc,rd),c=dot(oc,oc)-rad(k)*rad(k),d=b*b-c;if(d<0.)continue;
  float t=-b-sqrt(d),t1=-b+sqrt(d);
  for(int i=0;i<48;i++){if(t>t1||t>best)break;vec3 p=ro+rd*t;float s=objD(p,k);
   if(s<.0012){if(t<best){best=t;hit=k;}break;}t+=s*.85;}}
 if(hit>=0){vec3 p=ro+rd*best;vec2 e=vec2(.002,-.002);
  vec3 n=normalize(e.xyy*objD(p+e.xyy,hit)+e.yyx*objD(p+e.yyx,hit)+e.yxy*objD(p+e.yxy,hit)+e.xxx*objD(p+e.xxx,hit));
  vec3 oc=hit<2?lemonCol(p,n,rd,hit):boatCol(p,n,rd,hit-2);
  float wet=H(p.xz);if(hit<2&&p.y<wet)oc=mix(col,oc*vec3(.45,.85,.85),.45*exp((p.y-wet)*16.));
  col=oc;}
 for(int i=0;i<20;i++){ if(drop[i].w<=0.)continue;
  vec3 oc=ro-drop[i].xyz;float b=dot(oc,rd),r=drop[i].w,d=b*b-dot(oc,oc)+r*r;if(d<=0.||-b>best)continue;
  vec3 n=normalize(oc+rd*(-b-sqrt(d)));float rim=pow(1.-max(dot(n,-rd),0.),2.);
  vec3 dc=col*vec3(.85,.98,1.)*(1.-.45*rim)+vec3(.5,.75,.9)*rim*.55+vec3(5.)*pow(max(dot(reflect(rd,n),SUN),0.),18.)+vec3(.7,.9,1.)*pow(max(dot(n,normalize(-SUN+vec3(0,1.2,0))),0.),6.)*.45;
  col=mix(col,dc,smoothstep(0.,.35,sqrt(d)/r));}
 o=vec4(col*wt,wt);}
`;

let G, prog, A, out, ctx2;
const FALL = 0.5;
function lemonState(i, t) {
  const [x, z] = SRC[i], u = t - HIT[i];
  const yaw0 = [0.55, -0.75][i];
  if (u < -FALL) return { pos: [x, 40, z, 0], rot: [yaw0, 0, 0, 0] };
  if (u < 0) {                                      // 下落：越落越快，边落边翻
    const k = -u / FALL, y = 0.04 + 3.1 * (1 - (1 - k) * (1 - k));
    return { pos: [x - 0.12 * k, y, z, 0], rot: [yaw0 + k * 1.8, k * 2.6, k * 1.1, 0] };
  }
  const own = -Math.cos((2 * Math.PI * u) / PER) * Math.exp(-u / 0.75) * 0.1;      // 入水后上下浮沉，就是振源
  const other = height(x, z, t) - wave(i, 0, t);
  const spin = Math.exp(-u / 0.9);
  return { pos: [x, 0.04 + own + other * 1.6, z, 0], rot: [yaw0 + (1 - spin) * 0.5 * (i ? -1 : 1), 0.55 * Math.sin(u * 9) * Math.exp(-u / 0.5), 0.45 * Math.sin(u * 7.3) * Math.exp(-u / 0.6), 0] };
}
function boatState(i, t) {
  // 0 号白船在两源正中线上（叠加增强），1 号红船在相消线上
  const [x, z] = [[0.26, 0.86], [1.52, 1.1]][i];
  const e = 0.14, h = height(x, z, t);
  const gx = (height(x + e, z, t) - height(x - e, z, t)) / (2 * e), gz = (height(x, z + e, t) - height(x, z - e, t)) / (2 * e);
  const yaw = [0.12, -0.2][i] + Math.sin(t * 0.7 + i * 2) * 0.04;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const roll = Math.atan(gx * c - gz * s) * 1.3, pitch = Math.atan(gx * s + gz * c) * 1.3;
  return { pos: [x + gx * 0.25, h * 3.0 + 0.04, z + gz * 0.25, 0], rot: [yaw, -roll, pitch, 0] };
}
function drops(t) {
  const d = new Float32Array(80);
  for (let i = 0; i < 2; i++) {
    const u = t - HIT[i];
    for (let k = 0; k < 10; k++) {
      const n = i * 10 + k, a = (k / 10) * Math.PI * 2 + hash(n * 3 + 1) * 0.5, big = k < 7;
      const vr = big ? 0.55 + hash(n * 3 + 2) * 0.55 : 0.06 + hash(n) * 0.1, vy = big ? 1.6 + hash(n * 3 + 3) * 1.2 : 2.3 + hash(n + 9) * 1.1;
      const y = vy * u - 4.6 * u * u;
      if (u <= 0 || y < -0.02) continue;
      const r0 = 0.17 + vr * u;
      d.set([SRC[i][0] + Math.cos(a) * r0 * (big ? 1 : 0.4), y + 0.05, SRC[i][1] + Math.sin(a) * r0 * (big ? 1 : 0.4), (big ? 0.032 + hash(n + 4) * 0.028 : 0.05) * (1 - u * 0.6)], n * 4);
    }
  }
  return d;
}

function scene(t, jit, wt) {
  const k = seg(t, 0, T);
  const dist = lerp(6.75, 6.15, k), el = (lerp(52, 56, k) * Math.PI) / 180, look = [lerp(0.1, 0.02, k), 0, -0.18];
  const eye = [look[0], look[1] + dist * Math.sin(el), look[2] + dist * Math.cos(el)];
  const n = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
  const x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const cZ = n(look.map((v, i) => v - eye[i])), cX = n(x(cZ, [0, 1, 0])), cY = x(cX, cZ);
  const L = [lemonState(0, t), lemonState(1, t)], B = [boatState(0, t), boatState(1, t)];
  const vars = { T: t, wt, jit, cP: eye, cX, cY, cZ, foc: 1 / Math.tan((30 * Math.PI) / 360) };
  const flat = (arr) => Float32Array.from(arr.flat());
  const arrays = { 'lem[0]': flat(L.map((s) => s.pos)), 'lemA[0]': flat(L.map((s) => s.rot)), 'boat[0]': flat(B.map((s) => s.pos)), 'tilt[0]': flat(B.map((s) => s.rot)), 'drop[0]': drops(t) };
  return { vars, arrays };
}

export default {
  w: W, h: H, fps: FPS, dur: T, kind: '水面俯视',
  shots: [{ t: 0, name: '两个柠檬落水，两组波叠加' }],
  events: [{ t: HIT[0], name: '第一个柠檬落水' }, { t: HIT[1], name: '第二个柠檬落水' }, { t: 2.4, name: '两组波交会' }],
  async load() { G = gl(W, H); prog = G.program(FRAG); A = G.target(); },
  draw(ctx, t) {
    const g = G.g;
    g.bindFramebuffer(g.FRAMEBUFFER, A.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    // 时间上分 3 份做运动模糊，每份错开半像素抗锯齿
    const sub = [[-0.17, [-0.25, 0.17]], [0, [0.2, 0.3]], [0.17, [0.05, -0.33]]];
    for (const [dt, jit] of sub) {
      const { vars, arrays } = scene(t + dt / FPS, jit, 1 / 3);
      G.pass(prog, A, vars, (g) => { for (const [k, v] of Object.entries(arrays)) g.uniform4fv(prog.u[k].at, v); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.BLEND); });
    }
    G.finish(A, { t, exposure: 0.88, bloom: 0.16, cut: 1.5, vignette: 0.28, grain: 0.012 });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
