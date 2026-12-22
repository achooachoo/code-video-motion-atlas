// 141 三维相机匹配：黄昏屋顶手持镜头 → 跟踪点咬住静止特征 → 解出地面网格和原点 → 一枚虚拟小火箭落进这个解出来的空间
import { gl, NOISE, lens } from '/kit/gl.js';
import { seg, ease, clamp, lerp, hash, noise, spring, keys } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 7.0, SAMPLES = 40;
const LAND = 3.45;                 // 脚掌触地
const FOV = 40, TILE = 1.2, FOOT_R = 2.05;
const FEET = [65, 185, 305].map((d) => [FOOT_R * Math.cos((d * Math.PI) / 180), 0, FOOT_R * Math.sin((d * Math.PI) / 180)]);
const rad = (d) => (d * Math.PI) / 180;

// ── 随时间走的量 ───────────────────────────────
function camera(t) {
  const u = clamp(t / DUR);
  const az = rad(-25 + 44 * (0.45 * u + 0.55 * Math.sin((u * Math.PI) / 2)));
  const dist = lerp(17.0, 13.3, seg(t, 0.3, 5.6, ease.glide));
  const hgt = lerp(5.6, 3.7, seg(t, 0.8, 5.8, ease.glide));
  const tau = t - LAND;
  const jolt = tau > 0 ? Math.exp(-5.5 * tau) * Math.sin(36 * tau) * 1.8 : 0;
  const hx = noise(t * 1.7, 0.3, 4) * 0.055 + noise(t * 6.1, 2.2, 5) * 0.012;
  const hy = noise(t * 1.9, 5.3, 6) * 0.05 + noise(t * 7.3, 1.2, 7) * 0.012;
  const eye = [dist * Math.sin(az) + hx, hgt + hy + jolt * 0.11, dist * Math.cos(az)];
  const at = [hx * 0.4 + noise(t * 1.3, 8, 9) * 0.06, lerp(2.3, 3.0, seg(t, 1.4, 4.2, ease.glide)) + hy * 0.3 - jolt * 0.16, 0];
  return { eye, at, az, ...lens(eye, at, FOV) };
}
function rocket(t) {
  const u = clamp((t - 1.55) / (LAND - 1.55));
  const alt = 17 * (1 - u) ** 1.75;
  const tau = t - LAND;
  const squash = tau > 0 ? 0.42 * Math.exp(-4.4 * tau) * Math.sin(12.5 * tau) : 0;
  const sway = (1 - u) ** 1.2;
  const throttle = t < 1.55 ? 0 : tau < 0 ? 0.85 + 0.35 * seg(t, LAND - 0.6, LAND) : Math.max(0, 1.2 - tau / 0.13);
  return { x: Math.sin(t * 5.1) * 0.22 * sway, y: alt, z: Math.cos(t * 4.3) * 0.12 * sway, squash, tiltX: Math.sin(t * 6.3) * 0.045 * sway, tiltZ: Math.sin(t * 5.1 + 1) * 0.055 * sway, throttle, on: t >= 1.55 ? 1 : 0 };
}
// 鸽子：发动机声一到就惊飞
const BIRDS = [
  [-3.9, 0, 2.3, -1, 0.3, 2.05], [-3.2, 0, 3.0, -0.7, 0.8, 2.2], [3.7, 0, 2.6, 1, 0.5, 2.12], [4.3, 0, 1.7, 0.9, -0.2, 2.34],
  [-7.6, 3.42, -6.9, -0.8, 0.5, 2.5], [-9.4, 3.42, -7.2, -1, -0.1, 2.62],
];
function birds(t) {
  const pos = [], dir = [];
  BIRDS.forEach(([x, y, z, dx, dz, go], i) => {
    const s = Math.max(0, t - go), n = Math.hypot(dx, dz);
    const vx = dx / n, vz = dz / n;
    const run = s * 2.6 + s * s * 2.2, up = s * 2.3 + s * s * 0.9;
    const peck = s === 0 ? Math.max(0, Math.sin(t * (5 + i) + i * 2.1)) ** 6 : 0;
    const flap = s > 0 ? Math.sin(s * 31 + i) : 0;
    pos.push(x + vx * run, y + up + (s > 0 ? 0.05 * flap : 0), z + vz * run, s > 0 ? 1 : 0);
    const turn = s === 0 ? Math.sin(Math.floor(t * 2.2 + i) * 2.7) * 0.6 : 0;
    const a = Math.atan2(vz, vx) + turn;
    dir.push(Math.cos(a), Math.sin(a), flap, peck);
  });
  return { pos, dir };
}
const gridState = (t) => {
  const tau = t - LAND;
  return {
    r: 10.5 * seg(t, 1.2, 2.15, ease.glide),
    a: t < 1.2 ? 0 : lerp(1, 0.34, seg(t, LAND + 0.5, 5.3)),
    foot: seg(t, 1.75, 2.1) * (tau > 0 ? 1 + 1.6 * Math.exp(-5 * tau) : 1),
    ripple: tau > 0 ? tau : -1,
  };
};

// ── 着色器 ─────────────────────────────────────
const COMMON = `
uniform vec3 uRk; uniform vec4 uRkA; uniform float uT, uAz;
uniform vec4 uBp[6], uBd[6]; uniform int uZero;
const float PI=3.14159265;
float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float cy(vec3 p,float r,float h){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float cone(vec3 p,float h,float r1,float r2){vec2 q=vec2(length(p.xz),p.y),k1=vec2(r2,h),k2=vec2(r2-r1,2.*h);
 vec2 ca=vec2(q.x-min(q.x,(q.y<0.)?r1:r2),abs(q.y)-h),cb=q-k1+k2*clamp(dot(k1-q,k2)/dot(k2,k2),0.,1.);
 float s=(cb.x<0.&&ca.y<0.)?-1.:1.;return s*sqrt(min(dot(ca,ca),dot(cb,cb)));}
float finShape(vec2 p){
 vec2 v[7]=vec2[7](vec2(.66,2.75),vec2(1.45,2.12),vec2(2.06,1.12),vec2(2.3,.13),vec2(1.86,.13),vec2(1.52,.86),vec2(.74,1.2));
 float d=dot(p-v[0],p-v[0]),s=1.;
 for(int i=0,j=6;i<7;j=i,i++){vec2 e=v[j]-v[i],w=p-v[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));
  bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s*=-1.;}
 return s*sqrt(d);}
#define U(dd,mm) {float _d=dd; if(_d<res.x) res=vec2(_d,mm);}
vec3 rkLocal(vec3 p){vec3 q=p-uRk;float a=uRkA.y,b=uRkA.z;q.y-=3.;q.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.yz;q.xy=mat2(cos(b),-sin(b),sin(b),cos(b))*q.xy;q.y+=3.;return q;}
vec2 sdRocket(vec3 p,vec2 res){
 vec3 q0=rkLocal(p);
 vec3 q=q0;q.y+=uRkA.x;
 float y=q.y,r=length(q.xz);
 {float e=(y-2.75)/3.55,R=1.17*(1.-e*e),sl=-2.34*e/3.55;float d=max((r-R)/sqrt(1.+sl*sl),1.08-y)*.92;
  float m=1.; if(y>5.02||(y>1.52&&y<1.86))m=2.; if((y>4.9&&y<=5.02)||(y>1.86&&y<1.95)||(y>1.43&&y<=1.52))m=4.; U(d,m);}
 U(cap(q,vec3(0,6.2,0),vec3(0,6.72,0),.035),4.); U(length(q-vec3(0,6.78,0))-.09,2.);
 U(cone(q-vec3(0,.84,0),.27,.66,.45),5.);
 {float a=uAz-.22;vec2 n=vec2(sin(a),cos(a));float w=dot(q.xz,n),u=dot(q.xz,vec2(n.y,-n.x)),v=y-3.5,rr=length(vec2(u,v));
  U((length(vec2(rr-.45,w-1.12))-.11)*.9,4.);
  U(max(rr-.42,abs(w-1.115)-.03),6.);}
 for(int k=uZero;k<3;k++){float a=(65.+120.*float(k))*PI/180.;vec2 dir=vec2(cos(a),sin(a));
  float ra=dot(q0.xz,dir),tn=dot(q0.xz,vec2(-dir.y,dir.x));
  float yy=q0.y+uRkA.x*smoothstep(.15,1.6,q0.y);
  vec2 w=vec2(finShape(vec2(ra,yy)),abs(tn)-.05);
  U(min(max(w.x,w.y),0.)+length(max(w,0.))-.025,2.);
  vec3 f=q0-vec3(dir.x*2.07,0,dir.y*2.07);
  U(cy(f-vec3(0,.07,0),.3,.05)-.02,5.); U(length(f-vec3(0,.17,0))-.12,4.);}
 return res;}
vec2 sdBird(vec3 p,int i,vec2 res){
 vec3 q=(p-uBp[i].xyz-vec3(0,.24,0))/1.25;
 float bd=length(q)*1.25-.95; if(bd>res.x) return res; if(bd>.2){U(bd,22.);return res;}
 float was=res.x; res.x=was/1.25;
 vec2 c=uBd[i].xy; q=vec3(c.x*q.x+c.y*q.z,q.y,-c.y*q.x+c.x*q.z);
 float fly=uBp[i].w,fl=uBd[i].z,pk=uBd[i].w;
 float body=ell(q,vec3(.25,.15,.13));
 vec3 hp=q-vec3(.2+.05*pk,.15-.22*pk,0);
 U(body,21.);
 U(cap(q,vec3(.13,.04,0),vec3(.2+.05*pk,.14-.22*pk,0),.06),23.);
 U(length(hp)-.072,23.); U(cap(hp,vec3(.05,0,0),vec3(.13,-.02,0),.018),24.);
 U(ell(q-vec3(-.27,.0,0),vec3(.17,.025,.09)),22.);
 if(fly>.5){ for(int s=-1;s<2;s+=2){vec3 w=q-vec3(-.02,.06,float(s)*.09);float a=fl*1.05;float z=w.z*float(s);
    vec2 yz=mat2(cos(a),sin(a),-sin(a),cos(a))*vec2(z,w.y);
    U(ell(vec3(w.x+yz.x*.18,yz.y,yz.x-.27),vec3(.13-.05*clamp(yz.x*1.4,0.,1.),.02,.3)),22.);} }
 else { U(ell(q-vec3(-.05,.035,.1),vec3(.2,.085,.05)),22.); U(ell(q-vec3(-.05,.035,-.1),vec3(.2,.085,.05)),22.);
   U(cap(q,vec3(0,-.1,.05),vec3(0,-.2,.05),.015),24.); U(cap(q,vec3(0,-.1,-.05),vec3(0,-.2,-.05),.015),24.); }
 res.x*=1.25; return res;}
vec2 mapScene(vec3 p){
 vec2 res=vec2(1e5,0.);
 U(bx(p-vec3(0,-20,-2),vec3(14,20,14)),10.);
 /* 女儿墙和压顶 */
 U(bx(p-vec3(0,.45,-15.8),vec3(14,.45,.18)),13.); U(bx(p-vec3(0,.95,-15.8),vec3(14.1,.07,.28))-.015,12.);
 {vec3 q=p;q.x=abs(q.x);U(bx(q-vec3(13.82,.45,-2),vec3(.18,.45,13.9)),13.); U(bx(q-vec3(13.82,.95,-2),vec3(.28,.07,14.))-.015,12.);}
 /* 楼梯间 */
 if(bx(p-vec3(-8.6,1.8,-8),vec3(2.3,2.,2.1))<res.x){
  U(bx(p-vec3(-8.6,1.6,-8),vec3(1.85,1.65,1.55)),13.); U(bx(p-vec3(-8.6,3.33,-8),vec3(2.05,.09,1.75))-.02,12.);
  U(bx(p-vec3(-8.2,1.06,-6.46),vec3(.55,1.05,.04))-.01,14.); U(bx(p-vec3(-8.2,2.2,-6.4),vec3(.68,.05,.13)),16.);
  U(length(p-vec3(-7.82,1.05,-6.39))-.05,4.); U(length(p-vec3(-8.2,2.5,-6.38))-.13,25.);
  U(bx(p-vec3(-8.2,.07,-6.2),vec3(.75,.07,.28)),12.);
 } else U(bx(p-vec3(-8.6,1.8,-8),vec3(2.3,2.,2.1)),13.);
 /* 水塔 */
 {float bd=bx(p-vec3(7.3,3.9,-10),vec3(2.4,4.1,2.4));
  if(bd<.3){vec3 q=p-vec3(7.3,0,-10);vec3 a=vec3(abs(q.x),q.y,abs(q.z));
   U(bx(a-vec3(1.35,1.55,1.35),vec3(.09,1.55,.09)),16.);
   U(cap(vec3(a.x,q.y,q.z),vec3(1.35,.2,-1.35),vec3(1.35,3.,1.35),.04),16.); U(cap(vec3(q.x,q.y,a.z),vec3(-1.35,.2,1.35),vec3(1.35,3.,1.35),.04),16.);
   U(cap(vec3(a.x,q.y,q.z),vec3(1.35,.2,1.35),vec3(1.35,3.,-1.35),.04),16.); U(cap(vec3(q.x,q.y,a.z),vec3(1.35,.2,1.35),vec3(-1.35,3.,1.35),.04),16.);
   U(bx(q-vec3(0,3.12,0),vec3(1.75,.1,1.75)),16.);
   U(cy(q-vec3(0,4.65,0),1.9,1.42)-.02,15.);
   {float yy=q.y-3.5;yy-=.62*clamp(floor(yy/.62+.5),0.,3.);U(length(vec2(length(q.xz)-1.93,yy))-.04,16.);}
   U(cone(q-vec3(0,6.65,0),.56,2.12,.06),17.); U(cap(q,vec3(0,7.2,0),vec3(0,7.55,0),.04),16.);
   U(cap(q,vec3(-1.0,0,2.02),vec3(-1.0,6.3,2.02),.03),16.); U(cap(q,vec3(-.55,0,2.02),vec3(-.55,6.3,2.02),.03),16.);
   {float yy=q.y-clamp(floor(q.y/.34+.5),1.,17.)*.34;U(cap(vec3(q.x,yy,q.z),vec3(-1.,0,2.02),vec3(-.55,0,2.02),.022),16.);}
  } else U(bd,16.);}
 /* 空调外机和管子 */
 if(bx(p-vec3(6.9,.8,-2.6),vec3(1.4,1.,1.1))<res.x){vec3 q=p-vec3(6.9,0,-2.6);
  U(bx(q-vec3(0,.72,0),vec3(1.12,.55,.8))-.04,18.);
  U(bx(vec3(abs(q.x)-.85,q.y-.08,q.z),vec3(.12,.09,.75)),16.);
  U(length(vec2(length(q.xz-vec2(.35,0))-.55,q.y-1.36))-.06,18.);
  U(max(cy(q-vec3(.35,1.33,0),.53,.03),-(abs(fract(q.x*7.)-.5)/7.-.028)),16.);
 } else U(bx(p-vec3(6.9,.8,-2.6),vec3(1.4,1.,1.1)),18.);
 U(cap(p,vec3(-13.6,.2,-11.6),vec3(13.6,.2,-11.6),.13),16.);
 U(cap(p,vec3(6.6,.16,-3.4),vec3(6.6,.16,-11.6),.09),18.);
 U(cap(p,vec3(7.2,.16,-3.4),vec3(7.2,.16,-11.6),.06),16.);
 /* 通风帽 */
 {vec3 q=p-vec3(-5.2,0,-3.);U(cy(q-vec3(0,.4,0),.17,.4),18.);U(cone(q-vec3(0,.92,0),.11,.4,.08),18.);}
 {vec3 q=p-vec3(4.4,0,-6.);U(cy(q-vec3(0,.4,0),.17,.4),18.);U(cone(q-vec3(0,.92,0),.11,.4,.08),18.);}
 {vec3 q=p-vec3(-10.8,0,-1.6);U(cy(q-vec3(0,.55,0),.24,.55),16.);U(cy(q-vec3(0,1.16,0),.34,.07),16.);}
 /* 天窗 */
 {vec3 q=p-vec3(-7.3,0,.4);U(bx(q-vec3(0,.2,0),vec3(1.15,.2,1.55))-.02,12.);
  vec3 g=q-vec3(0,.52,0);g.xy=mat2(.958,.287,-.287,.958)*g.xy;U(bx(g,vec3(1.08,.045,1.48)),6.);
  vec3 f=g;f.z=abs(f.z-.0)-.74;U(bx(f-vec3(0,.055,0),vec3(1.1,.02,.03)),16.);}
 /* 近处的天线杆：从镜头和火箭之间扫过去 */
 {vec3 q=p-vec3(-5.5,0,8.3);if(bx(q-vec3(0,1.9,0),vec3(.6,2.,.3))<res.x){
   U(cap(q,vec3(0,0,0),vec3(0,3.75,0),.032),16.); U(bx(q-vec3(0,.09,0),vec3(.2,.09,.2)),12.);
   U(cap(q,vec3(-.42,2.95,0),vec3(.42,2.95,0),.017),18.); U(cap(q,vec3(-.34,3.32,0),vec3(.34,3.32,0),.017),18.); U(cap(q,vec3(-.26,3.69,0),vec3(.26,3.69,0),.017),18.);
  } else U(bx(q-vec3(0,1.9,0),vec3(.6,2.,.3)),16.);}
 /* 右下近景：风箱和弯管 */
 {vec3 q=p-vec3(6.1,0,6.3);if(bx(q-vec3(0,.8,0),vec3(1.,.9,.8))<res.x){U(bx(q-vec3(0,.42,0),vec3(.62,.42,.5))-.03,18.);U(cy(q-vec3(0,1.06,0),.15,.24),16.);U(cone(q-vec3(0,1.42,0),.1,.32,.07),18.);}else U(bx(q-vec3(0,.8,0),vec3(1.,.9,.8)),16.);}
 /* 近左矮烟囱 */
 {vec3 q=p-vec3(-6.6,0,6.4);U(bx(q-vec3(0,.65,0),vec3(.55,.65,.45)),13.);U(bx(q-vec3(0,1.34,0),vec3(.64,.06,.54))-.015,12.);
  U(cy(q-vec3(-.2,1.6,0),.14,.22),26.);U(cy(q-vec3(.22,1.55,0),.12,.18),26.);}
 for(int i=uZero;i<6;i++) res=sdBird(p,i,res);
 if(uRkA.w>.5){float bd=length(p-uRk-vec3(0,3.2,0))-4.1; if(bd<res.x){ if(bd>.4) {U(bd,1.);} else res=sdRocket(p,res);}}
 return res;}
`;

const MAIN = `
uniform sampler3D N;
uniform vec3 cP,cX,cY,cZ; uniform float foc, uAper, uFocus, uN, uThr, uGridR, uGridA, uFoot, uRip, uPort, uHead, uDustT;
uniform vec2 uJit, uLensJ; uniform vec2 R;
out vec4 o;
${'${COMMON}'}
const vec3 SUN=normalize(vec3(-.80,.36,.34));
const vec3 SUNC=vec3(1.0,.62,.30)*3.6;
vec3 nozzle(){return uRk+vec3(0,.55,0);}
vec3 sky(vec3 d){
 float y=max(d.y,0.), s=max(dot(d,SUN),0.);
 vec3 c=mix(vec3(.95,.52,.30),vec3(.42,.42,.58),smoothstep(0.,.16,y)); c=mix(c,vec3(.075,.15,.34),smoothstep(.1,.55,y));
 vec2 hd=normalize(d.xz+1e-4); float side=max(dot(hd,normalize(SUN.xz)),0.);
 c+=vec3(.75,.30,.06)*pow(side,3.)*exp(-y*7.)*1.1;
 c+=SUNC*(pow(s,900.)*4.+pow(s,30.)*.10);
 if(d.y>.015){vec2 uv=d.xz/(d.y+.16); uv=vec2(uv.x*.62+uv.y*.2,uv.y*1.55)+vec2(uT*.012,0);
  float n=fb(uv*1.35), w=fb(uv*3.9+7.); float cv=smoothstep(.50,.80,n+(w-.5)*.32);
  float edge=clamp((n-fb((uv+SUN.xz*.12)*1.35))*4.+.5,0.,1.);
  vec3 cc=mix(vec3(.23,.17,.30),vec3(1.25,.55,.30),edge*(.45+.55*side)); cc=mix(cc,vec3(1.6,.9,.45),pow(s,6.)*.6);
  c=mix(c,cc,cv*smoothstep(.015,.12,d.y)*.9);}
 float az=atan(d.x,-d.z);
 float h1=.012+.03*fb(vec2(az*3.1,1.)), h2=.002+.022*fb(vec2(az*6.3,9.));
 if(d.y<h1) c=mix(c,vec3(.30,.22,.33)+vec3(.3,.1,0)*pow(side,4.),.85);
 if(d.y<h2) c=mix(c,vec3(.20,.15,.25)+vec3(.2,.07,0)*pow(side,4.),.85);
 return c;}
vec3 haze(vec3 c,vec3 d,float t){vec3 f=sky(normalize(vec3(d.x,.012,d.z)));return mix(c,f*.82,1.-exp(-max(t-18.,0.)*.0042));}
/* 城市：按格子走，每格一栋楼 */
vec2 boxHit(vec3 ro,vec3 rd,vec3 c,vec3 b,out vec3 n){vec3 m=1./rd,q=m*(ro-c),k=abs(m)*b,t1=-q-k,t2=-q+k;float tN=max(max(t1.x,t1.y),t1.z),tF=min(min(t2.x,t2.y),t2.z);
 if(tN>tF||tF<0.) return vec2(1e6,0.);n=-sign(rd)*step(t1.yzx,t1.xyz)*step(t1.zxy,t1.xyz);return vec2(tN,1.);}
vec3 facade(vec3 p,vec3 n,vec3 base,float id){
 float u=abs(n.x)>.5?p.z:p.x; vec3 col=base;
 float diff=max(dot(n,SUN),0.);
 vec3 lit=SUNC*diff*.8+vec3(.22,.25,.42)*(.75+.35*n.y);
 if(n.y>.5){col=base*.7*(.8+.4*vn(p.xz*.7));return col*lit;}
 vec2 g=vec2(u/2.1,p.y/2.6); vec2 f=fract(g),i=floor(g);
 float win=step(.24,f.x)*step(f.x,.76)*step(.28,f.y)*step(f.y,.80);
 float hr=hh(i+id*13.);
 vec3 c=col*lit*(.85+.3*vn(vec2(u,p.y)*.4));
 c*=1.-.25*step(.93,f.y);
 vec3 glass=vec3(.035,.045,.07)+vec3(.5,.32,.2)*diff*step(.55,hr)*.9;
 if(hr>.91) glass=vec3(1.05,.6,.26)*(.6+.7*hh(i+5.));
 return mix(c,glass,win);}
vec4 city(vec3 ro,vec3 rd){
 float best=1e6;vec3 bn=vec3(0),n;float bid=0.;
 /* 三座远处的高楼，跟踪点落在它们的楼角上 */
 vec3 TC[3]=vec3[3](vec3(-46,-13,-92),vec3(30,-12,-118),vec3(66,-15,-76));
 vec3 TB[3]=vec3[3](vec3(6,27,6),vec3(7,30,7),vec3(5,23,5));
 for(int k=0;k<3;k++){vec2 h=boxHit(ro,rd,TC[k],TB[k],n);if(h.y>0.&&h.x<best){best=h.x;bn=n;bid=float(k)+.3;}}
 const float S=17.;
 vec2 rxz=rd.xz; rxz=mix(rxz,vec2(1e-4),step(abs(rxz),vec2(1e-4)));
 vec2 cell=floor(ro.xz/S), stp=sign(rxz), dT=abs(S/rxz), tm=((cell+max(stp,0.))*S-ro.xz)/rxz;
 for(int i=0;i<34;i++){
  vec2 cc=(cell+.5)*S;
  if(!(abs(cc.x)<25.&&cc.y>-30.&&cc.y<26.)){
   float h1=hh(cell+3.1),h2=hh(cell+7.7),h3=hh(cell+1.9);
   float far=smoothstep(40.,200.,length(cc));
   float top=-24.+h1*19.+far*h2*h2*16.;
   if(cc.y>-55.&&cc.y<0.&&abs(cc.x)<45.) top=min(top,-5.);
   vec3 c=vec3(cc.x+(h2-.5)*3.,(top-40.)*.5,cc.y+(h3-.5)*3.), b=vec3(4.2+h3*3.4,(top+40.)*.5,4.2+h2*3.4);
   vec2 h=boxHit(ro,rd,c,b,n); if(h.y>0.&&h.x<best){best=h.x;bn=n;bid=h1*37.;}
   vec2 h4=boxHit(ro,rd,c+vec3((h2-.5)*4.,b.y+.8,(h1-.5)*4.),vec3(1.2,.9,1.2),n); if(h4.y>0.&&h4.x<best){best=h4.x;bn=n;bid=h1*37.+.5;}
  }
  float tc=min(tm.x,tm.y); if(best<tc) break;
  if(tm.x<tm.y){tm.x+=dT.x;cell.x+=stp.x;}else{tm.y+=dT.y;cell.y+=stp.y;}
 }
 if(rd.y<0.){float tg=(-40.-ro.y)/rd.y; if(tg>0.&&tg<best){vec3 p=ro+rd*tg;return vec4(haze(vec3(.05,.04,.06)+vec3(1.2,.6,.2)*step(.965,vn(p.xz*.6))*.5,rd,tg),tg);}}
 if(best>9e5) return vec4(sky(rd),1e6);
 vec3 p=ro+rd*best; float k=hh(vec2(floor(bid),4.));
 vec3 base=k<.3?vec3(.33,.17,.11):k<.55?vec3(.42,.34,.26):k<.78?vec3(.22,.23,.27):vec3(.36,.24,.2);
 return vec4(haze(facade(p,bn,base,floor(bid)),rd,best),best);}

float trace(vec3 ro,vec3 rd,float tmax,int steps,out float mat){
 float t=.05;mat=0.;
 for(int i=uZero;i<200;i++){if(i>=steps)break;vec2 h=mapScene(ro+rd*t);if(h.x<.0006*t){mat=h.y;return t;}t+=h.x*.9;if(t>tmax)break;}
 return -1.;}
vec3 normal(vec3 p){vec3 n=vec3(0);for(int i=uZero;i<4;i++){vec3 e=.5773*(2.*vec3(((i+3)>>1)&1,(i>>1)&1,i&1)-1.);n+=e*mapScene(p+e*.004).x;}return normalize(n);}
float shadow(vec3 ro,vec3 rd){float r=1.,t=.04;for(int i=uZero;i<90;i++){float h=mapScene(ro+rd*t).x;r=min(r,22.*h/t);if(r<.004)return 0.;t+=clamp(h,.02,1.1);if(t>36.)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float ao(vec3 p,vec3 n){float s=0.,w=1.;for(int i=uZero+1;i<=5;i++){float h=.04+.17*float(i);s+=(h-min(mapScene(p+n*h).x,h))*w;w*=.68;}return clamp(1.-.95*s,0.,1.);}

/* 地面：方砖，接缝就是解算网格要对上的那些线 */
vec3 roofAlbedo(vec3 p,float t){
 vec2 g=p.xz/${TILE.toFixed(2)}; vec2 id=floor(g),f=fract(g);
 float k=hh(id+11.);
 vec3 c=mix(vec3(.34,.20,.135),vec3(.42,.29,.20),k); if(hh(id+31.)>.88)c=vec3(.27,.22,.19); if(hh(id+57.)>.93)c=vec3(.48,.38,.28);
 c*=.78+.4*fb(p.xz*1.7)+.16*(vn(p.xz*23.)-.5);
 c*=1.-.35*smoothstep(.55,.85,fb(p.xz*.33+3.));
 float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*${TILE.toFixed(2)};
 float w=max(.016,t*.0006);
 c=mix(vec3(.075,.052,.042),c,smoothstep(w*.5,w*1.5,e));
 c*=1.+.22*(smoothstep(w*1.5,w*2.2,e)-smoothstep(w*2.2,w*4.5,e))*step(f.x,.5);
 float wet=smoothstep(.62,.70,fb(p.xz*.42+21.));c*=1.-.45*wet;
 return c;}

void material(int m,vec3 p,vec3 n,float t,out vec3 alb,out float spec,out float pw,out float refl){
 spec=.04;pw=20.;refl=0.;alb=vec3(.4);
 if(m==10){ if(n.y>.5){alb=roofAlbedo(p,t); float wet=smoothstep(.62,.70,fb(p.xz*.42+21.)); refl=.55*wet; spec=.3*wet;pw=60.;} else {alb=vec3(.20,.10,.07);} }
 else if(m==12){alb=vec3(.46,.39,.31)*(.8+.35*fb(p.xz*3.+p.y));}
 else if(m==13){vec2 uv=vec2(abs(n.x)>.5?p.z:p.x,p.y);vec2 g=vec2(uv.x/.34,uv.y/.115);g.x+=mod(floor(g.y),2.)*.5;vec2 f=fract(g);
   float mortar=step(f.x,.06)+step(f.y,.16);alb=mix(vec3(.34,.12,.07)*(.65+.7*hh(floor(g))),vec3(.38,.31,.25),clamp(mortar,0.,1.));alb*=.8+.4*fb(uv*.9);}
 else if(m==14){alb=vec3(.045,.19,.20)*(.8+.4*fb(vec2(p.x*3.,p.y)));float fr=step(.4,abs(p.x+8.2))+step(.88,abs(p.y-1.06));alb*=1.-.25*clamp(fr,0.,1.);spec=.3;pw=40.;}
 else if(m==15){float a=atan(p.z+10.,p.x-7.3)*1.9/.24;float k=hh(vec2(floor(a),2.));alb=mix(vec3(.23,.12,.06),vec3(.38,.22,.11),k)*(.7+.6*fb(vec2(a*4.,p.y*1.3)));alb*=smoothstep(0.,.09,fract(a))*.6+.4;}
 else if(m==16){alb=vec3(.075,.062,.058)+vec3(.12,.04,0)*smoothstep(.55,.75,fb(p.xy*3.+p.z));spec=.35;pw=30.;}
 else if(m==17){float a=atan(p.z+10.,p.x-7.3)*9.;alb=vec3(.085,.11,.125)*(.8+.4*hh(vec2(floor(a),floor(p.y*5.))));spec=.4;pw=30.;}
 else if(m==18){alb=vec3(.36,.37,.39)*(.75+.45*fb(p.xz*5.+p.y*3.));spec=.6;pw=40.;refl=.12;}
 else if(m==26){alb=vec3(.42,.15,.07)*(.8+.4*vn(p.xy*9.));}
 else if(m==25){alb=vec3(.5,.4,.2);spec=.8;pw=60.;}
 else if(m==21){alb=vec3(.36,.38,.46);spec=.25;}
 else if(m==22){alb=vec3(.21,.22,.28);spec=.2;}
 else if(m==23){alb=vec3(.13,.26,.27);spec=.7;pw=30.;}
 else if(m==24){alb=vec3(.55,.18,.10);}
 if(m<=6){vec3 q=rkLocal(p);q.y+=uRkA.x;float a=atan(q.x,q.z);
   float seam=smoothstep(.006,.014,abs(q.y-2.35))*smoothstep(.006,.014,abs(q.y-4.42))*smoothstep(.004,.011,abs(fract(a*6./6.2831853+.13)-.5)*1.1);
   float riv=0.;for(int k=0;k<2;k++){float yy=k==0?2.44:4.33;vec2 d=vec2((fract(a*42./6.2831853)-.5)*.15,q.y-yy);riv=max(riv,1.-smoothstep(.022,.032,length(d)));}
   if(m==1){alb=vec3(.74,.66,.50)*(.94+.1*fb(vec2(a*3.,q.y*2.)));alb*=mix(.45,1.,seam);alb=mix(alb,vec3(.30,.27,.22),riv);spec=.5;pw=90.;refl=.07;}
   else if(m==2){alb=vec3(.46,.028,.012)*(.9+.2*fb(vec2(a*3.,q.y*2.)));spec=.6;pw=110.;refl=.07;}
   else if(m==4){alb=vec3(.35,.30,.22);spec=1.4;pw=160.;refl=.75;}
   else if(m==5){alb=vec3(.07,.065,.06);spec=.7;pw=70.;refl=.22;}
   else if(m==6){alb=vec3(.008,.012,.02);spec=1.2;pw=250.;refl=.07;} }
}

vec3 simpleEnv(vec3 ro,vec3 rd){
 if(rd.y<.02){vec3 g=vec3(.20,.12,.085)*(.9+.3*fb(rd.xz*5.));return mix(sky(normalize(vec3(rd.x,.02,rd.z)))*.6,g,smoothstep(.02,-.08,rd.y));}
 return sky(rd);}

/* 只返回附加在表面上的东西：轮廓光、舷窗里的灯和人、解算网格 */
vec3 extras(vec3 p,vec3 n,vec3 rd,float t,int m){
 vec3 col=vec3(0);
 if(m<=4){float rim=pow(1.-max(dot(-rd,n),0.),3.);col+=vec3(1.1,.52,.24)*rim*max(dot(n,normalize(vec3(.6,.15,-.78))),0.)*.9;}
 if(m==6){vec3 q=rkLocal(p);q.y+=uRkA.x;float a=uAz-.22;vec2 nn=vec2(sin(a),cos(a));float u=dot(q.xz,vec2(nn.y,-nn.x)),v=q.y-3.5;
   if(length(rkLocal(p).xz)<1.3){float rr=length(vec2(u,v));vec3 in_=mix(vec3(.02,.028,.05)+vec3(.10,.06,.03)*smoothstep(.1,-.4,v),vec3(1.9,1.05,.42)*(1.-.55*rr/.42),uPort);
     vec2 c=vec2(u,v-(-.72+.66*uHead));
     float head=(length(c*vec2(.88,1.05))-.215);
     vec2 e=vec2(abs(c.x)-.155,c.y-.175);float ear=max(max(dot(e,vec2(.83,.55))-.05,dot(e,vec2(-.91,.42))-.07),-e.y-.08);
     float body=length((c+vec2(0,.36))*vec2(1.,1.25))-.27;
     float pw=length(c-vec2(.27+.035*sin(uT*15.),.0+.02*cos(uT*15.)))-.075;
     vec2 q0_=c-vec2(.15,-.22),q1_=vec2(.12+.035*sin(uT*15.),.22);float arm=length(q0_-q1_*clamp(dot(q0_,q1_)/dot(q1_,q1_),0.,1.))-.052;
     float d=min(min(head,ear),min(body,uHead>.7?min(pw,arm):9.));
     float sil=1.-smoothstep(-.006,.006,d);
     vec3 who=vec3(.78,.30,.05)*(1.-.35*smoothstep(.3,.9,sin(c.x*52.))*step(.07,c.y));
     float muz=1.-smoothstep(-.008,.008,length((c-vec2(0,-.075))*vec2(.8,1.15))-.095); who=mix(who,vec3(1.05,.9,.7),max(muz,1.-smoothstep(-.01,.01,pw)));
     if(uHead>.7){for(int k=-1;k<2;k++){vec2 toe=c-vec2(.27+.035*sin(uT*15.),.0+.02*cos(uT*15.))-vec2(float(k)*.036,.026);who=mix(who,vec3(.75,.28,.26),1.-smoothstep(-.004,.004,length(toe)-.017));}
       who=mix(who,vec3(.75,.28,.26),1.-smoothstep(-.004,.004,length(c-vec2(.27+.035*sin(uT*15.),-.018+.02*cos(uT*15.)))-.03));}
     float blink=1.-.85*step(.5,uHead)*smoothstep(.06,0.,abs(uT-6.62));
     vec2 ey=vec2(abs(c.x)-.085,(c.y-.022)/blink);
     who=mix(who,vec3(.02,.015,.01),1.-smoothstep(-.005,.005,length(ey*vec2(1.15,1.))-.043));
     who=mix(who,vec3(1.4),1.-smoothstep(-.004,.004,length(ey-vec2(.014,.016))-.014));
     who=mix(who,vec3(.55,.12,.10),1.-smoothstep(-.005,.005,length((c-vec2(0,-.048))*vec2(1.,1.5))-.026));
     who*=mix(1.,.82,smoothstep(.1,-.15,c.y));
     col+=mix(in_,who,sil*step(.01,uHead))*1.;
     col=mix(col,col*.55,(1.-smoothstep(0.,.012,abs(d)))*step(.01,uHead));
     col+=vec3(.8,.85,1.)*smoothstep(.07,0.,abs(u+v*.7-.2))*.14*step(rr,.4);}
   else {float gx=abs(fract((p.z-.4)*1.35)-.5);col+=vec3(.7,.35,.16)*.10*smoothstep(.45,.5,gx);}
 }
 if(m==25) col+=vec3(2.6,1.5,.6);
 /* 解算结果：网格压在砖缝上，三个落脚圈 */
 if(m==10&&n.y>.5){
   float w=max(.011,t*.00075);
   vec2 g=p.xz/${TILE.toFixed(2)};vec2 d=abs(g-floor(g+.5))*${TILE.toFixed(2)};
   float line=1.-smoothstep(w*.7,w*1.6,min(d.x,d.y));
   float r=length(p.xz);
   float mask=smoothstep(uGridR,uGridR-.5,r)*smoothstep(10.5,6.,r);
   float front=exp(-pow((r-uGridR)*2.6,2.))*smoothstep(10.4,8.,uGridR);
   float rip=uRip>=0.?exp(-pow((r-2.-uRip*9.)*1.3,2.))*exp(-uRip*2.2)*3.:0.;
   vec3 cyan=vec3(.16,1.35,1.2);
   col+=cyan*(line*mask*uGridA*(.62+rip)+front*(.25+line)*1.3*step(.01,uGridR));
   if(uFoot>0.){float ring=0.,tri=9.;
     vec2 F[3]=vec2[3](vec2(${FEET[0][0].toFixed(4)},${FEET[0][2].toFixed(4)}),vec2(${FEET[1][0].toFixed(4)},${FEET[1][2].toFixed(4)}),vec2(${FEET[2][0].toFixed(4)},${FEET[2][2].toFixed(4)}));
     for(int k=0;k<3;k++){float dd=length(p.xz-F[k]);ring=max(ring,1.-smoothstep(w,w*2.,abs(dd-.48)));ring=max(ring,(1.-smoothstep(w*.6,w*1.3,min(abs(p.x-F[k].x),abs(p.z-F[k].y))))*step(dd,.72)*step(.34,dd));
       vec2 a=F[k],b=F[(k+1)%3],pa=p.xz-a,ba=b-a;tri=min(tri,length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.)));}
     col+=cyan*(ring*1.5+(1.-smoothstep(w*.5,w*1.2,tri))*.55*uGridA)*uFoot;}
 }
 return col;}
vec3 surfaces(vec3 ro,vec3 rd,out float tFirst){
 vec3 acc=vec3(0),thr=vec3(1);tFirst=-1.;vec3 o0=ro,d0=rd;
 for(int b=uZero;b<2;b++){
   float mf;float t=trace(ro,rd,b==0?90.:30.,b==0?200:80,mf);int m=int(mf);
   if(t<0.){ if(b==1) acc+=thr*simpleEnv(ro,rd); break; }
   if(b==0) tFirst=t;
   vec3 p=ro+rd*t,n=normal(p);
   vec3 alb;float spec,pw,refl;material(m,p,n,t,alb,spec,pw,refl);
   bool side=m==10&&p.y<-.05;
   if(side&&b==0){acc+=facade(p,n,vec3(.30,.16,.10),3.);break;}
   float sh=dot(n,SUN)>0.?shadow(p+n*.02,SUN):0.;
   float oc=ao(p,n);
   float nl=max(dot(n,SUN),0.);
   vec3 lig=SUNC*nl*sh;
   lig+=vec3(.24,.30,.55)*(.62+.38*n.y)*oc*1.05;
   lig+=vec3(.55,.28,.13)*clamp(.5-.5*n.y,0.,1.)*oc*.65;
   lig+=vec3(.9,.42,.2)*pow(clamp(dot(n,normalize(vec3(.75,.25,-.6))),0.,1.),2.)*.55*oc;
   if(uThr>0.){vec3 lv=nozzle()-p;float d2=dot(lv,lv);vec3 l=lv/sqrt(d2);float fl=.86+.14*sin(uT*53.)*sin(uT*31.);
     lig+=vec3(1.,.45,.12)*uThr*fl*26.*(max(dot(n,l),0.)*.9+.1)/(3.+d2);}
   vec3 col=alb*lig;
   vec3 hv=normalize(SUN-rd);
   col+=SUNC*sh*pow(max(dot(n,hv),0.),pw)*spec*(pw+8.)/80.;
   if(b==1){acc+=thr*col;break;}
   vec3 ex=extras(p,n,rd,t,m);
   if(refl>0.){float fr=pow(1.-max(dot(-rd,n),0.),4.);
     float k=m==4?.78:m==5?.3:clamp(refl+(1.-refl)*fr*.55,0.,1.);
     vec3 tint=m==4?vec3(1.,.86,.62):m==5?vec3(.8,.75,.7):vec3(1.);
     acc+=col*((m==4||m==5)?.35:1.-k)+ex;thr=tint*k;ro=p+n*.03;rd=reflect(rd,n);continue;}
   acc+=col+ex;break;
 }
 return tFirst>0.?haze(acc,d0,tFirst):acc;}

float n3(vec3 p){return texture(N,p).g*.65+texture(N,p*2.7+.31).b*.35;}
/* 尘土：落地冲出去的一圈，加上落地前被气流掀起的一层 */
vec4 dust(vec3 ro,vec3 rd,float tmax,float seed){
 float pre=uThr>0.?smoothstep(7.,0.,uRk.y):0.;
 float tau=uDustT;
 if(pre<=0.&&tau<0.) return vec4(0,0,0,1);
 float Rr=tau>=0.?1.7+5.0*(1.-exp(-2.6*tau)):2.+pre*1.5;
 float Hh=tau>=0.?.7+1.3*(1.-exp(-1.6*tau)):.7;
 float Rm=Rr+1.6;
 float a=dot(rd.xz,rd.xz),b=dot(ro.xz,rd.xz),c=dot(ro.xz,ro.xz)-Rm*Rm,h=b*b-a*c; if(h<0.) return vec4(0,0,0,1);
 h=sqrt(h);float t0=(-b-h)/a,t1=(-b+h)/a;
 float ya=(0.-ro.y)/rd.y,yb=(Hh*1.7-ro.y)/rd.y;t0=max(t0,max(min(ya,yb),0.));t1=min(t1,min(max(ya,yb),tmax));
 if(t1<=t0) return vec4(0,0,0,1);
 float ds=(t1-t0)/36.,T=1.;vec3 acc=vec3(0);
 for(int i=0;i<36;i++){vec3 p=ro+rd*(t0+ds*(float(i)+seed));
   float r=length(p.xz);vec2 dir=p.xz/max(r,.01);
   vec3 q=vec3(dir.x*(r-Rr*.75),p.y-uT*.25,dir.y*(r-Rr*.75));
   float nz=n3(q*.36+vec3(0,uT*.03,0))*.7+n3(q*1.15-vec3(0,uT*.05,0))*.3;
   float dens=0.;
   if(tau>=0.){float ring=exp(-pow((r-Rr+.5)/(.55+tau*.55),2.))+.28*smoothstep(Rr,0.,r)*exp(-tau*1.1);
     dens=ring*exp(-p.y/(Hh*.55*(1.+exp(-tau*3.))))*smoothstep(.46-.14*exp(-tau*3.),.72,nz)*9.*(1.+1.8*exp(-tau*3.5))*exp(-tau*1.05)*smoothstep(0.,.06,tau+.02);}
   dens+=pre*exp(-pow((r-1.9-pre)/1.,2.))*exp(-p.y/.35)*smoothstep(.4,.75,nz)*1.6*(tau<0.?1.:exp(-tau*3.));
   if(dens>.004){float l=clamp(1.-(n3((q+SUN*.5)*.36+vec3(0,uT*.03,0))-.45)*3.2,.15,1.35);
     vec3 lc=vec3(.52,.43,.36)*(SUNC*.36*l+vec3(.34,.38,.56)*1.05);
     if(uThr>0.){vec3 lv=nozzle()-p;lc+=vec3(1.,.4,.1)*uThr*5./(1.+dot(lv,lv));}
     float al=1.-exp(-dens*ds);acc+=T*al*lc;T*=1.-al;if(T<.03)break;}}
 return vec4(acc,T);}
/* 尾焰 */
vec3 flame(vec3 ro,vec3 rd,float tmax,float seed){
 if(uThr<=0.) return vec3(0);
 vec3 nz=nozzle();float L=3.2*uThr; float yb=max(nz.y-L,0.);
 vec3 c=vec3(nz.x,(nz.y+yb)*.5,nz.z); float rad_=2.4;
 float a=dot(rd.xz,rd.xz),oc=dot(ro.xz-c.xz,rd.xz),cc=dot(ro.xz-c.xz,ro.xz-c.xz)-rad_*rad_,h=oc*oc-a*cc;if(h<0.)return vec3(0);
 h=sqrt(h);float t0=max((-oc-h)/a,0.),t1=min((-oc+h)/a,tmax);
 float ya=(nz.y+.1-ro.y)/rd.y,ybb=(yb-.05-ro.y)/rd.y;t0=max(t0,min(ya,ybb));t1=min(t1,max(ya,ybb));
 if(t1<=t0)return vec3(0);
 float ds=(t1-t0)/48.;vec3 acc=vec3(0);
 float ground=smoothstep(2.6,0.,uRk.y);
 for(int i=0;i<48;i++){vec3 p=ro+rd*(t0+ds*(float(i)+seed));
   float s=clamp((nz.y-p.y)/L,0.,1.);
   float n=n3(vec3((p.x-nz.x)*.55,p.y*.32+uT*2.6,(p.z-nz.z)*.55));
   float splash=ground*smoothstep(.75,0.,p.y);
   float w=.44*(1.-s*.72)*(.65+.7*n)+splash*1.7*n;
   float r=length(p.xz-nz.xz);
   float d=smoothstep(w,w*.25,r)*(1.-s*s)*(1.-splash*.55);
   if(d>0.){vec3 col=mix(vec3(9.,7.5,4.8),vec3(5.,1.7,.25),smoothstep(0.,.35,s+r*.5));col=mix(col,vec3(1.4,.22,.05),smoothstep(.45,1.,s+r*.2+splash*r*.5));
     acc+=col*d*ds*2.1;}}
 return acc*min(uThr,1.15);}

void main(){
 vec2 fc=gl_FragCoord.xy+uJit;
 vec2 uv=(2.*fc-R)/R.y;
 vec3 rd=normalize(uv.x*cX+uv.y*cY+foc*cZ);
 vec3 fp=cP+rd*(uFocus/dot(rd,cZ));
 vec2 dj=fract(uLensJ+vec2(hh(floor(gl_FragCoord.xy)),hh(floor(gl_FragCoord.xy).yx+9.)));
 vec2 disk=sqrt(dj.x)*vec2(cos(6.2831853*dj.y),sin(6.2831853*dj.y))*uAper;
 vec3 ro=cP+cX*disk.x+cY*disk.y; rd=normalize(fp-ro);
 float seed=fract(hh(gl_FragCoord.xy)+uLensJ.x*7.31);
 float t;vec3 col=surfaces(ro,rd,t);float tmax=t;
 if(t<0.){ vec4 c=city(ro,rd);col=c.rgb;tmax=c.w; }
 vec4 du=dust(ro,rd,tmax,seed);col=col*du.a+du.rgb;
 col+=flame(ro,rd,tmax,seed)*mix(1.,du.a,.5);
 o=vec4(col/uN,1./uN);
}`;

// 哪些跟踪点此刻被东西挡住（挡住的要灭掉，像真的跟踪器丢点）
const VIS = `
uniform vec3 cP, uPts[48]; out vec4 o;
${'${COMMON}'}
void main(){int i=int(gl_FragCoord.x);vec3 d=uPts[i]-cP;float L=length(d);d/=L;float t=.3,v=1.;
 for(int k=0;k<260;k++){if(t>L-.2||t>60.)break;float h=mapScene(cP+d*t).x;if(h<.004){v=0.;break;}t+=max(h*.9,.004);}
 o=vec4(v);}`;

// ── 跟踪点：全部落在静止物体的角上 ───────────────
const PTS = [
  [-3.6, 0, 3.6], [2.4, 0, 4.8], [4.8, 0, 0], [-4.8, 0, -2.4], [1.2, 0, -4.8], [-1.2, 0, 6.0], [3.6, 0, 2.4], [-2.4, 0, -6.0],
  [-6.75, 3.45, -6.2], [-10.55, 3.45, -6.2], [-8.75, 2.1, -6.4], [-7.65, 0.05, -6.4],
  [5.95, 3.12, -8.65], [8.65, 3.12, -8.65], [7.3, 7.55, -10], [5.4, 4.74, -8.57],
  [5.75, 1.3, -1.78], [8.02, 1.3, -1.78], [-5.2, 1.04, -3.0], [4.4, 1.04, -6.0],
  [-4.0, 1.04, -15.55], [3.6, 1.04, -15.55], [-13.6, 1.04, -15.55], [13.6, 1.04, -15.55],
  [-6.15, 0.4, 1.95], [-5.5, 3.75, 8.3], [-6.0, 1.4, 6.85],
  [0, 0, 7.2], [-3.6, 0, 7.2], [3.6, 0, 7.2], [-7.2, 0, 2.4], [7.2, 0, 2.4], [-2.4, 0, 1.2], [6.0, 0, -6.0], [-4.8, 0, -9.6], [2.4, 0, -10.8], [-10.8, 1.28, -1.6],
  [-40, 14, -86], [-52, 14, -86], [37, 18, -111], [23, 18, -111], [61, 8, -71],
];
const popAt = PTS.map((_, i) => 0.06 + 1.05 * ((i * 7) % PTS.length) / PTS.length + hash(i, 3) * 0.06);

function project(cam, p) {
  const d = [p[0] - cam.eye[0], p[1] - cam.eye[1], p[2] - cam.eye[2]];
  const dot = (a) => d[0] * a[0] + d[1] * a[1] + d[2] * a[2];
  const z = dot(cam.cZ);
  if (z < 0.2) return null;
  return [W / 2 + (dot(cam.cX) / z) * cam.foc * (H / 2), H / 2 - (dot(cam.cY) / z) * cam.foc * (H / 2), z];
}
const line = (ctx, a, b, color, w) => {
  if (!a || !b) return;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
  ctx.strokeStyle = 'rgba(8,10,20,.55)'; ctx.lineWidth = w + 3; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
};
const TRACK = '#7dffd6';

function overlay(ctx, t, cam, vis) {
  const solve = seg(t, 1.2, 1.55, ease.glide);
  const dim = lerp(1, 0.75, seg(t, LAND + 0.6, 5.2));
  PTS.forEach((p, i) => {
    const born = t - popAt[i];
    if (born <= 0) return;
    const q = project(cam, p);
    if (!q) return;
    const seen = vis[i];
    const a = dim * (seen > 0.5 ? 1 : 0);
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    // 二维轨迹：同一个点在前面几帧画面上的位置。近处拖得长，远处几乎不动，这就是视差
    const tail = 1 - seg(t, 2.2, 2.9);
    if (tail > 0) {
      const n = Math.min(26, Math.floor(t * FPS));
      let prev = q;
      for (let k = 1; k <= n; k++) {
        const c = camera(t - k / FPS), r = project(c, p);
        if (!r) break;
        ctx.globalAlpha = a * tail * (1 - k / 28);
        ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(r[0], r[1]);
        ctx.strokeStyle = 'rgba(8,10,20,.5)'; ctx.lineWidth = 11; ctx.stroke(); ctx.strokeStyle = '#ffd23a'; ctx.lineWidth = 7; ctx.stroke();
        prev = r;
      }
      ctx.globalAlpha = a;
    }
    if (solve < 1) {                      // 二维跟踪框：弹出、收紧
      const s = (23 + 46 * (1 - spring(born, 3.2, 0.62))) * (1 - solve * 0.55);
      ctx.globalAlpha = a * (1 - solve);
      const c = [[q[0] - s, q[1] - s], [q[0] + s, q[1] - s], [q[0] + s, q[1] + s], [q[0] - s, q[1] + s]];
      for (let k = 0; k < 4; k++) line(ctx, c[k], c[(k + 1) % 4], TRACK, 5);
      line(ctx, [q[0] - 7, q[1]], [q[0] + 7, q[1]], TRACK, 2.6);
      line(ctx, [q[0], q[1] - 7], [q[0], q[1] + 7], TRACK, 2.6);
    }
    if (solve > 0) {                      // 解出来的三维定位点
      ctx.globalAlpha = a * solve * lerp(1, 0.85, seg(t, 3, 4));
      const h = Math.min(q[2] * 0.0165, 0.75) * (0.6 + 0.4 * spring(t - 1.2, 2.6, 0.6));
      for (const ax of [[h, 0, 0], [0, h, 0], [0, 0, h]]) {
        line(ctx, project(cam, [p[0] - ax[0], p[1] - ax[1], p[2] - ax[2]]), project(cam, [p[0] + ax[0], p[1] + ax[1], p[2] + ax[2]]), TRACK, 3.2);
      }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(q[0], q[1], 4.2, 0, 7); ctx.fill();
    }
    ctx.restore();
  });
  // 原点和三根轴：定原点、尺度、竖直方向。火箭压下来前收掉
  const ax = seg(t, 1.3, 1.75, ease.glide), out = 1 - seg(t, 2.55, 2.95);
  if (ax > 0 && out > 0) {
    ctx.save(); ctx.globalAlpha = out;
    const o = project(cam, [0, 0.02, 0]);
    for (const [v, c] of [[[3, 0, 0], '#ff4a3a'], [[0, 3, 0], '#7dff48'], [[0, 0, 3], '#4a9cff']]) {
      const e = project(cam, v.map((x) => x * ax)), m = project(cam, v.map((x) => x * ax * 0.84));
      line(ctx, o, e, c, 9);
      if (o && e && m) { const dx = e[0] - m[0], dy = e[1] - m[1]; line(ctx, e, [m[0] - dy * 0.45, m[1] + dx * 0.45], c, 7); line(ctx, e, [m[0] + dy * 0.45, m[1] - dx * 0.45], c, 7); }
    }
    ctx.restore();
  }
}

// ── 解算视图里的线框火箭：和渲染出来的那枚同一套尺寸 ─
const bodyR = (y) => 1.17 * (1 - ((y - 2.75) / 3.55) ** 2);
function wireframe(ctx, cam) {
  const P3 = (r, a, y) => [r * Math.cos(a), y, r * Math.sin(a)];
  const path = (pts, w, alpha) => {
    ctx.globalAlpha = alpha;
    for (let i = 1; i < pts.length; i++) line(ctx, project(cam, pts[i - 1]), project(cam, pts[i]), '#8ffcff', w * 1.3);
  };
  const facing = (a) => Math.cos(a) * cam.eye[0] + Math.sin(a) * cam.eye[2] > 0.3;
  ctx.save();
  const ys = [1.08, 1.5, 1.86, 2.35, 2.9, 3.5, 4.42, 5.02, 5.6, 6.05];
  for (let k = 0; k < 20; k++) {
    const a = (k / 20) * Math.PI * 2;
    const pts = Array.from({ length: 19 }, (_, i) => { const y = 1.08 + (5.22 * i) / 18; return P3(Math.max(0, bodyR(y)), a, Math.min(y, 6.25)); });
    path(pts, 2, facing(a) ? 0.95 : 0.22);
  }
  for (const y of ys) for (let k = 0; k < 40; k++) {
    const a = (k / 40) * Math.PI * 2, b = ((k + 1) / 40) * Math.PI * 2;
    path([P3(bodyR(y), a, y), P3(bodyR(y), b, y)], 2, facing((a + b) / 2) ? 0.95 : 0.22);
  }
  const fin = [[0.66, 2.75], [1.45, 2.12], [2.06, 1.12], [2.3, 0.13], [1.86, 0.13], [1.52, 0.86], [0.74, 1.2], [0.66, 2.75]];
  for (const d of [65, 185, 305]) {
    const a = rad(d);
    path(fin.map(([r, y]) => P3(r, a, y)), 3.4, 1);
    path([fin[1], fin[5]].map(([r, y]) => P3(r, a, y)), 2, 0.8);
    const f = P3(2.07, a, 0.07);
    path(Array.from({ length: 21 }, (_, i) => [f[0] + 0.3 * Math.cos(i * 0.3142), 0.1, f[2] + 0.3 * Math.sin(i * 0.3142)]), 2.4, 1);
  }
  path([[0, 6.25, 0], [0, 6.78, 0]], 2.4, 1);
  const n = [Math.sin(cam.az - 0.22), Math.cos(cam.az - 0.22)];
  for (const rr of [0.42, 0.54]) path(Array.from({ length: 29 }, (_, i) => { const q = (i / 28) * Math.PI * 2, u = rr * Math.cos(q), w = 1.13; return [n[0] * w + n[1] * u, 3.5 + rr * Math.sin(q), n[1] * w - n[0] * u]; }), 2.6, 1);
  ctx.restore();
}
// 划像停在火箭正中偏右一点：左半线框，右半成片
const wipeX = (t) => {
  const mid = project(camera(t), [0, 3, 0])[0] + 28;
  return keys(t, [[0, -40], [4.45, -40], [5.0, mid, ease.glide], [5.55, mid], [6.02, -40, ease.glide]]);
};

// ── 出图 ───────────────────────────────────────
let G, P, V, N, ACC, VT;
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
function sceneVars(t, cam) {
  const rk = rocket(t), b = birds(t);
  return { uRk: [rk.x, rk.y, rk.z], uRkA: [rk.squash, rk.tiltX, rk.tiltZ, rk.on], uT: t, uAz: cam.az, 'uBp[0]': { list: b.pos, n: 4 }, 'uBd[0]': { list: b.dir, n: 4 } };
}
function setArrays(prog, arrays) {
  const g = G.g; g.useProgram(prog.p);
  for (const [name, { list, n }] of Object.entries(arrays)) {
    const loc = g.getUniformLocation(prog.p, name);
    if (loc) g['uniform' + n + 'fv'](loc, new Float32Array(list));
  }
}
function run(prog, to, vars) {
  const plain = {}, arrays = {};
  for (const [k, v] of Object.entries(vars)) (v && v.list ? arrays : plain)[k] = v && v.list ? v : v;
  setArrays(prog, arrays);
  G.pass(prog, to, plain);
}

export default {
  w: W, h: H, fps: FPS, dur: DUR,
  shots: [{ id: '一镜到底', from: 0, to: DUR, what: '跟踪屋顶静止特征，解出地面，虚拟火箭落在解出的地面上', cam: '手持环绕推近', why: '视差要靠同一个连续镜头看出来', hero: '火箭，占画面高六成', view: '全场' }],
  events: [{ t: 0.1, what: '跟踪点逐个咬住' }, { t: 1.2, what: '解出网格和原点' }, { t: 1.9, what: '火箭下降' }, { t: LAND, what: '触地' }, { t: 5.0, what: '划像露出解算视图和线框' }, { t: 6.1, what: '舷窗里探出脑袋' }],
  async load() {
    G = gl(W, H);
    P = G.program(MAIN.replace('${COMMON}', COMMON));
    V = G.program(VIS.replace('${COMMON}', COMMON));
    N = G.noise3(NOISE, 96);
    ACC = G.target(W, H);
    VT = G.target(48, 1);
  },
  // plate = true 时只拍底片：没有火箭、尘土和尾焰，网格全开
  shoot(t, plate) {
    const g = G.g, rk = rocket(t), gs = gridState(t);
    g.bindFramebuffer(g.FRAMEBUFFER, ACC.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
    const n = this.samples || SAMPLES;
    for (let k = 0; k < n; k++) {
      const ts = t + ((k + 0.5) / n - 0.5) * (0.5 / FPS);          // 180 度快门
      const c = camera(ts);
      const focus = Math.hypot(...c.eye.map((v, i) => v - [0, 2.8, 0][i])) - 0.8;
      const vars = sceneVars(ts, c);
      if (plate) vars.uRkA = [0, 0, 0, 0];
      run(P, ACC, {
        ...vars, N, cP: c.cP, cX: c.cX, cY: c.cY, cZ: c.cZ, foc: c.foc, uN: n, uAper: 0.045, uFocus: focus,
        uJit: [halton(k + 1, 2) - 0.5, halton(k + 1, 3) - 0.5], uLensJ: [halton(k + 1, 5), halton(k + 1, 7)],
        uThr: plate ? 0 : rocket(ts).throttle, uGridR: gs.r, uGridA: plate ? 1 : gs.a, uFoot: plate ? 1 : gs.foot, uRip: plate ? -1 : gs.ripple, uDustT: plate ? -1 : ts - LAND,
        uPort: 0.12 * rk.on + 0.88 * seg(t, 5.95, 6.1), uHead: clamp(spring(t - 6.1, 2.4, 0.6), 0, 1.15),
      });
      g.flush();
    }
    g.disable(g.BLEND);
    G.finish(ACC, { t, exposure: 0.92, bloom: 0.22, cut: 1.35, vignette: 0.55, grain: 0.018 });
  },
  // 哪些点被挡住
  look(t, cam, plate) {
    const g = G.g, list = [];
    for (let i = 0; i < 48; i++) list.push(...(PTS[i] || [0, 50, 0]));
    const vars = sceneVars(t, cam);
    if (plate) vars.uRkA = [0, 0, 0, 0];
    run(V, VT, { ...vars, cP: cam.cP, 'uPts[0]': { list, n: 3 } });
    const buf = new Float32Array(192);
    g.bindFramebuffer(g.FRAMEBUFFER, VT.fb); g.readPixels(0, 0, 48, 1, g.RGBA, g.FLOAT, buf);
    return PTS.map((_, i) => buf[i * 4]);
  },
  draw(ctx, t) {
    const cam = camera(t), x = wipeX(t);
    this.shoot(t, false);
    ctx.drawImage(G.canvas, 0, 0);
    overlay(ctx, t, cam, this.look(t, cam, false));
    if (x <= 0) return;
    // 划像左边：同一机位的解算视图——干净底片、网格、定位点、线框
    this.shoot(t, true);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, x, H); ctx.clip();
    ctx.drawImage(G.canvas, 0, 0);
    overlay(ctx, t, cam, this.look(t, cam, true));
    wireframe(ctx, cam);
    ctx.restore();
    ctx.save();
    ctx.fillStyle = 'rgba(8,10,20,.5)'; ctx.fillRect(x - 5, 0, 10, H);
    ctx.fillStyle = '#fff'; ctx.fillRect(x - 2, 0, 4, H);
    ctx.beginPath(); ctx.arc(x, 960, 30, 0, 7); ctx.fill();
    ctx.fillStyle = '#1b2030';
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * 20, 960); ctx.lineTo(x + d * 7, 949); ctx.lineTo(x + d * 7, 971); ctx.fill(); }
    ctx.restore();
  },
};
