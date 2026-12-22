// 129 运动模糊：下午窗边的浅色木地板，一只彩绘木陀螺。转得快时花纹糊成一圈圈色环，
// 慢下来星星、圆点和旋纹一样样冒出来，最后歪倒、滚半圈停住。旁边躺着一只同样花纹的不动陀螺作对照。
// 模糊是真的曝光：每个采样取快门里的一个时刻，转角跟着那个时刻走。
import { tracer } from './pt.js';
import { keys, ease, seg, clamp } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.0, TAU = Math.PI * 2;

// 自转角速度（圈/秒）和进动角速度，积分成转角
const spinRate = (t) => keys(t, [[0, 17], [1.5, 14], [2.6, 7], [3.4, 2.6], [4.2, 1.1], [5.0, 0.55], [5.7, 0], [DUR, 0]]);
const precRate = (t) => keys(t, [[0, 0.55], [2.5, 0.8], [3.8, 1.25], [4.7, 1.55], [5.2, 0.8], [5.8, 0], [DUR, 0]]);
const DT = 1 / 480, table = [[0, 0]];
for (let i = 1; i <= (DUR + 0.2) / DT; i++) { const t = (i - 0.5) * DT, [a, b] = table[i - 1]; table.push([a + spinRate(t) * TAU * DT, b + precRate(t) * TAU * DT]); }
const angles = (t) => table[Math.round(clamp(t, 0, DUR + 0.2) / DT)];
function pose(t) {
  const [spin, prec] = angles(t);
  const tilt = keys(t, [[0, 0.05], [2.4, 0.06], [3.5, 0.12, ease.move], [4.4, 0.25, ease.move], [5.0, 0.555, ease.leave], [5.16, 0.48, ease.glide], [5.32, 0.555, ease.leave], [5.42, 0.535], [5.52, 0.555], [DUR, 0.555]]);
  const hop = t < 0.34 ? 1.25 * (1 - (t / 0.34) ** 2) : t < 0.52 ? 0.09 * Math.sin(((t - 0.34) / 0.18) * Math.PI) : 0;
  const c = angles(t)[1] * 0.22, rad = 0.34 * (1 - seg(t, 4.2, 5.4));
  return { spin: spin + 0.6, prec, tilt, pos: [-0.35 + Math.cos(c) * rad, hop, 0.15 + Math.sin(c) * rad] };
}

const SCENE = `
uniform vec4 uPos0, uPos1, uRot0, uRot1;   // 位置；转角：自转、进动、倾角
mat3 M, M2; vec3 T, T2;
mat3 ry(float a){ float c=cos(a),s=sin(a); return mat3(c,0,-s, 0,1,0, s,0,c); }
mat3 rz(float a){ float c=cos(a),s=sin(a); return mat3(c,s,0, -s,c,0, 0,0,1); }
void setup(){
  vec4 r=mix(uRot0,uRot1,S); T=mix(uPos0,uPos1,S).xyz;
  // 世界 → 陀螺自身：先反进动，再反倾斜，最后反自转
  M=ry(-r.x)*rz(-r.z)*ry(-r.y);
  M2=ry(-.9)*rz(-.5555)*ry(-.35); T2=vec3(2.75,0.,-1.9);
}
float poly(vec2 p){
  // 陀螺剖面（半径, 高度），尖在原点
  vec2 v[10]; v[0]=vec2(0.,0.); v[1]=vec2(.07,.04); v[2]=vec2(.12,.17); v[3]=vec2(.93,.56); v[4]=vec2(.99,.66); v[5]=vec2(.90,.75); v[6]=vec2(.55,.90); v[7]=vec2(.20,.98); v[8]=vec2(.11,1.0); v[9]=vec2(0.,1.0);
  float d=dot(p-v[0],p-v[0]), s=1.;
  for(int i=uZero,j=9;i<10;j=i,i++){ vec2 e=v[j]-v[i], w=p-v[i]; vec2 b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.); d=min(d,dot(b,b));
    bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s*=-1.; }
  return s*sqrt(d);
}
float topSd(vec3 q){
  float r=length(q.xz);
  float d=poly(vec2(r,q.y))-.012;
  d=min(d,sdCap(q,vec3(0,.95,0),vec3(0,1.38,0),.085));
  d=min(d,sdEll(q-vec3(0,1.46,0),vec3(.16,.12,.16)));
  return d;
}
float winD(vec3 p){
  // 只挡阳光用的窗墙：太阳方向上远处一扇带十字棂的窗
  vec3 n=uSunDir, u=normalize(cross(vec3(0,1,0),n)), v=cross(n,u); vec3 q=p-n*7.; float a=dot(q,u)-.25, b=dot(q,v)+.05;
  float pane=max(max(abs(a)-2.7,abs(b)-2.1),-min(abs(a+.95)-.085,abs(b-.62)-.085));
  return max(abs(dot(q,n))-.04,-pane);
}
vec2 map(vec3 p){
  vec2 res=vec2(p.y,1.);
  float bb=length(p-T-vec3(0,.7,0))-1.55;
  if(bb<.1){ float d=topSd(M*(p-T)); if(d<res.x) res=vec2(d,2.); } else res.x=min(res.x,bb+.05);
  bb=length(p-T2-vec3(0,.5,0))-1.6;
  if(bb<.1){ float d=topSd(M2*(p-T2))*1.; if(d<res.x) res=vec2(d,3.); } else res.x=min(res.x,bb+.05);
  // 两块积木
  vec3 a=p-vec3(-3.35,.45,-1.9); a.xz=rot(.45)*a.xz; float c=sdBox(a,vec3(.40))-.05; if(c<res.x) res=vec2(c,4.);
  a=p-vec3(-2.62,.34,-2.75); a.xz=rot(-.3)*a.xz; c=sdBox(a,vec3(.29))-.05; if(c<res.x) res=vec2(c,5.);
  // 墙和踢脚线；朝太阳的影子光线不算墙，改算左后方那扇窗
  if(!gShadow){ float wall=p.z+4.2; if(wall<res.x) res=vec2(wall,6.);
    c=sdBox(vec3(p.x,p.y-.24,p.z+4.16),vec3(30.,.24,.06))-.015; if(c<res.x) res=vec2(c,7.); }
  else { float w=winD(p)*.9; if(w<res.x) res=vec2(w,8.); }
  return res;
}
Mat paint(vec3 q){
  float r=length(q.xz), a=atan(q.z,q.x)/6.28318;
  vec3 red=vec3(.62,.022,.014), yel=vec3(.93,.55,.012), blu=vec3(.008,.085,.40), wht=vec3(.86,.83,.74), grn=vec3(.012,.30,.12);
  vec3 c;
  if(q.y>1.34) c=yel;
  else if(q.y>1.02) c=fract(q.y*9.)<.5?red:wht;
  else if(q.y<.17) c=vec3(.42,.25,.11);
  else if(q.y<.55) c=fract(a*4.)<.5?red:wht;
  else if(q.y<.71){ c=blu; vec2 d=vec2((fract(a*10.)-.5)*r*.628,q.y-.64); if(length(d)<.052) c=wht; }
  else {
    if(r>.70){ c=fract(a*6.+r*2.6)<.5?red:yel; }
    else if(r>.40){ c=wht; float k=(fract(a*5.)-.5)*6.28318*.55/5.; vec2 s=vec2(k,r-.55); float an=atan(s.x,s.y); float m=cos(3.14159*.4)/cos(mod(an,1.25664)-.62832); if(length(s)<.135*m/.55*1.0) c=blu; }
    else if(r>.17){ c=fract(a*3.)<.5?grn:yel; }
    else c=red;
    if(abs(r-.70)<.016||abs(r-.40)<.016||abs(r-.17)<.012) c=vec3(.03,.02,.015);
  }
  if(q.y>.17&&q.y<1.02&&(abs(q.y-.55)<.012||abs(q.y-.71)<.012)) c=vec3(.03,.02,.015);
  return Mat(c,.16,0.,.045,vec3(0));
}
Mat material(int id, vec3 p, vec3 n){
  if(id==1){ float w=.62, row=floor(p.z/w), x=p.x+hash21(vec2(row,2.))*7., seg=floor(x/3.4);
    float h=hash21(vec2(row,seg)); float g=noise3(vec3(x*.55+noise3(vec3(x*1.3,p.z*6.,h))*1.4,p.z*24.,h*9.));
    vec3 c=mix(vec3(.66,.45,.245),vec3(.45,.27,.125),smoothstep(.35,.8,g)); c*=.86+.3*h; c*=1.+.12*noise3(vec3(x*14.,p.z*90.,h));
    float gap=min(fract(p.z/w)*w,fract(x/3.4)*3.4); c*=.45+.55*smoothstep(.0,.016,gap);
    return Mat(c,.2,0.,.04,vec3(0)); }
  if(id==2) return paint(M*(p-T));
  if(id==3) return paint(M2*(p-T2));
  if(id==4||id==5){ vec3 a=p-(id==4?vec3(-3.35,.45,-1.9):vec3(-2.62,.34,-2.75)); a.xz=rot(id==4?.45:-.3)*a.xz; float h=id==4?.40:.29;
    vec3 q=abs(a); vec2 f=q.x>q.y&&q.x>q.z?a.zy:(q.y>q.z?a.xz:a.xy);
    vec3 c=id==4?vec3(.02,.22,.34):vec3(.66,.10,.03); if(max(abs(f.x),abs(f.y))<h*.74) c=vec3(.82,.74,.56); if(length(f)<h*.45) c=id==4?vec3(.02,.22,.34):vec3(.66,.10,.03);
    return Mat(c,.3,0.,.04,vec3(0)); }
  if(id==6) return Mat(vec3(.52,.62,.56)*(1.+.03*noise3(p*9.)),.85,0.,.02,vec3(0));
  return Mat(vec3(.80,.77,.70),.4,0.,.04,vec3(0));
}
vec3 sky(vec3 d){
  vec3 c=mix(vec3(.42,.33,.24),vec3(.60,.66,.74),smoothstep(-.2,.6,d.y));
  c+=vec3(1.6,1.55,1.45)*smoothstep(.80,.93,dot(d,normalize(vec3(-.75,.5,-.2))));
  return c*.78;
}
vec3 backdrop(vec3 d){ return sky(d); }
`;

let P;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: '急转', from: 0, to: 2.4, what: '陀螺落地急转，花纹糊成色环，旁边不动的那只花纹清清楚楚', hero: '陀螺占画面高一半', cam: '慢推', why: '一静一动对照出模糊' },
    { id: '现形', from: 2.4, to: 4.6, what: '转慢，星星、圆点、旋纹一样样显出来，身子开始摇', hero: '同一只陀螺', cam: '慢推', carry: '同一只陀螺', why: '糊的东西是什么，揭晓' },
    { id: '停住', from: 4.6, to: DUR, what: '歪倒在边沿上滚半圈，停住', hero: '陀螺', cam: '停稳', carry: '同一只陀螺', why: '结果' },
  ],
  events: [{ t: 0.34, what: '落地' }, { t: 2.6, what: '星星显出来' }, { t: 5.0, what: '边沿触地' }],
  async load() { P = tracer(W, H, SCENE, { bounces: 3, steps: 180, shadowSteps: 90, eps: 0.0016, stepK: 0.85, far: 30 }); },
  draw(ctx, t) {
    // 快门开半帧多一点：转角在开关两端之间连续扫过
    const half = 0.34 / FPS, a = pose(Math.max(0, t - half)), b = pose(t + half);
    const m = seg(t, 0, DUR, ease.glide);
    const eye = [0.45 - 0.45 * m, 3.35 - 0.3 * m, 5.5 - 0.75 * m], at = [0.2 - 0.4 * m, 0.55, 0.0];
    P.draw(ctx, {
      t, spp: 72, eye, at, fov: 30, aper: 0.05, focus: Math.hypot(at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]) - 0.1,
      sunDir: [-0.62, 0.66, -0.43], sunCol: [3.0, 2.45, 1.75], sunSize: 0.012,
      lights: [{ pos: [3.8, 3.0, 4.2], col: [7, 7.6, 8.6], size: 1.0 }],
      vars: { uPos0: [...a.pos, 0], uPos1: [...b.pos, 0], uRot0: [a.spin, a.prec, a.tilt, 0], uRot1: [b.spin, b.prec, b.tilt, 0] },
      exposure: 0.95, bloom: 0.07, cut: 1.6, vignette: 0.28, sat: 1.06,
    });
  },
};
