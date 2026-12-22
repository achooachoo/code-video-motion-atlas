// 128 镜头光斑：正午球场，仰拍篮筐，太阳正对镜头。一记投篮从太阳前面飞过：
// 球盖住太阳，连线上的六边形鬼影和眩光跟着熄掉；球过去，光斑又亮起来，接着空心入网。
// 球、筐、网是路径追踪；光斑在画面上叠加，强弱按太阳被球挡住的面积算。
import { tracer } from './pt.js';
import { keys, ease, seg, clamp } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5.5;
const BR = 0.43, RIM = [1.05, 3.0, 0.0], RR = 0.64;
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// 球的弧线：起手、过太阳时放慢、落进筐、穿网掉下
const APEX = [-0.55, 3.96, 0.25];
function ballPos(t) {
  return keys(t, [
    [0, [-2.75, 2.5, 0.9]], [0.9, [-1.55, 3.62, 0.55], ease.glide], [1.5, [-0.77, 3.93, 0.3], ease.linear], [2.3, [-0.34, 3.98, 0.2], ease.linear],
    [2.7, [0.45, 4.12, 0.06], ease.linear], [3.0, [0.98, 3.62, 0.0], ease.linear], [3.2, [1.05, 3.0, 0], ease.linear], [3.5, [1.05, 2.55, 0], ease.linear],
    [3.8, [1.03, 1.95, 0.02], ease.leave], [4.35, [0.9, -0.4, 0.1], ease.leave], [6, [0.9, -0.4, 0.1]],
  ]);
}
const camera = (t) => {
  const u = seg(t, 0, DUR, ease.glide), v = seg(t, 3.0, 5.2, ease.move);
  return { eye: [-0.2 + 0.6 * u, 1.35, 6.3 - 0.35 * u], at: [0.55 + 0.3 * v + 0.08 * u, 3.0 - 0.1 * v, 0], fov: 31 - 1.2 * u };
};
const SUN = norm(sub(APEX, camera(1.75).eye));

const SCENE = `
uniform vec3 uA, uB, uSunP; uniform float uSpin, uSwish, uWob, uT;
vec3 C;
void setup(){ C=mix(uA,uB,S); }
const vec3 RIM=vec3(${RIM.join(',')}); const float RR=${RR.toFixed(3)}, BR=${BR.toFixed(3)};
vec2 map(vec3 p){
  vec2 res=vec2(1e3,0.);
  // 球
  float bd=length(p-C)-BR;
  if(bd<.08){ vec3 q=(p-C)/BR; q.xy=rot(uSpin)*q.xy; q.xz=rot(.5)*q.xz;
    float seam=min(min(abs(q.x),abs(q.y)),abs(abs(q.z)-.62*(1.-.55*q.x*q.x)-.04));
    bd+=.0075*smoothstep(.055,.012,seam)-.0022*noise3(q*26.); bd*=.85; }
  res=vec2(bd,1.);
  vec3 q=p-RIM;
  // 筐
  float d=sdTorus(q,vec2(RR,.026)); if(d<res.x) res=vec2(d,2.);
  // 网：两组斜绳在收口的圆筒上交叉
  float depth=.82+.22*uSwish;
  if(q.y<.02 && q.y>-depth-.1 && length(q.xz)<RR+.3){
    float k=clamp(-q.y/depth,0.,1.);
    float rr=RR*(1.-.42*k+.10*k*k)+uSwish*.12*exp(-pow((k-.62)/.22,2.));
    vec2 xz=q.xz-vec2(uWob*k*k*.16,0.);
    float a=atan(xz.y,xz.x), shell=length(xz)-rr;
    float u=a*12./6.28318, v=k*3.6;
    float c=min(abs(fract(u+v)-.5),abs(fract(u-v)-.5)); c=(.5-c);
    float cd=min(abs(fract(u+v+.5)-.5),abs(fract(u-v+.5)-.5))*(6.28318*rr/12.)*.72;
    float net=length(vec2(shell,cd))-.0125;
    net=max(net,max(q.y+.01,-q.y-depth));
    if(net*.6<res.x) res=vec2(net*.6,3.);
    float hem=sdTorus(q+vec3(-uWob*.16,depth,0),vec2(RR*.68+uSwish*.015,.012)); if(hem<res.x) res=vec2(hem,3.);
  } else if(length(q.xz)<RR+.6 && q.y<0.) res.x=min(res.x,max(length(q.xz)-RR-.25,-q.y-depth-.05)+.02);
  // 篮板、支架和立柱
  vec3 b=q-vec3(RR+.34,.42,0.); b.xz=rot(-.62)*b.xz;
  float board=sdBox(b,vec3(.035,.66,.98))-.02; if(board<res.x) res=vec2(board,4.);
  float arm=sdCap(q,vec3(RR+.02,-.02,0.),vec3(RR+.34,-.05,0.),.035); if(arm<res.x) res=vec2(arm,2.);
  float pole=sdCap(q,vec3(RR+.62,-.02,-.05),vec3(RR+1.0,-3.2,-.45),.085); pole=min(pole,sdCap(q,vec3(RR+.40,.15,0.),vec3(RR+.66,-.2,-.07),.05)); if(pole<res.x) res=vec2(pole,5.);
  return res;
}
Mat material(int id, vec3 p, vec3 n){
  if(id==1){ vec3 q=(p-C)/BR; q.xy=rot(uSpin)*q.xy; q.xz=rot(.5)*q.xz;
    float seam=min(min(abs(q.x),abs(q.y)),abs(abs(q.z)-.62*(1.-.55*q.x*q.x)-.04));
    vec3 c=vec3(.78,.19,.018)*(.82+.34*noise3(q*30.));
    float m=smoothstep(.045,.028,seam); c=mix(c,vec3(.012,.009,.008),m);
    return Mat(c,.42,0.,.035,vec3(0)); }
  if(id==2) return Mat(vec3(.82,.10,.015),.3,0.,.05,vec3(0));
  if(id==3) return Mat(vec3(.86,.86,.84),.55,0.,.04,vec3(.04,.045,.055));
  if(id==4){ vec3 b=p-RIM-vec3(RR+.34,.42,0.); b.xz=rot(-.62)*b.xz;
    float edge=max(abs(b.y)-.60,abs(b.z)-.92); float inner=max(abs(b.y+.2)-.27,abs(b.z)-.36);
    vec3 c=vec3(.80,.82,.84); if(edge>0.) c=vec3(.05,.07,.10); if(abs(inner)<.03) c=vec3(.75,.06,.015);
    return Mat(c,.12,0.,.05,vec3(0)); }
  return Mat(vec3(.10,.12,.15),.35,.8,.5,vec3(0));
}
vec3 skyCol(vec3 d){
  float y=d.y;
  vec3 c=mix(vec3(.36,.60,.90),vec3(.012,.085,.40),pow(clamp(y/.72,0.,1.),.7));
  // 几团云
  vec2 cu=d.xz/(max(y,.02)+.22); float n=vnoise(cu*2.1)*.55+vnoise(cu*4.7+3.)*.3+vnoise(cu*11.)*.15;
  c=mix(c,vec3(.93,.95,.99),smoothstep(.60,.86,n)*.9*smoothstep(.0,.12,y)*(1.-smoothstep(.4,.62,y)));
  float a=max(dot(d,uSunP),0.);
  c+=vec3(1.,.86,.62)*(pow(a,60.)*.22+pow(a,600.)*.8);
  return c;
}
vec3 sky(vec3 d){
  if(d.y<0.) return vec3(.42,.21,.10)*.9;
  return skyCol(d)*1.05;
}
vec3 backdrop(vec3 d){
  float a=atan(d.x,-d.z);
  // 远处的树梢和场边围网
  float tree=.028+.03*vnoise(vec2(a*14.,0.))+.014*vnoise(vec2(a*47.,3.));
  tree+=.012*vnoise(vec2(a*130.,d.y*60.));
  if(d.y<tree){ vec2 w=vec2(a*55.,d.y*75.); w+=vec2(vnoise(w*1.7),vnoise(w*1.7+9.))*1.3; return mix(vec3(.012,.040,.016),vec3(.085,.17,.045),smoothstep(.25,.8,vnoise(w)*.6+vnoise(w*2.6)*.4))*(.7+.6*smoothstep(0.,tree,d.y)); }
  vec3 c=skyCol(d);
  float disc=smoothstep(.99989,.99995,dot(d,uSunP));
  return c+vec3(1.,.93,.76)*disc*22.;
}
`;

// 画面上的坐标
function project(cam, P) {
  const ww = norm(sub(cam.at, cam.eye)), uu = norm(cross(ww, [0, 1, 0])), vv = cross(uu, ww), foc = 1 / Math.tan((cam.fov * Math.PI) / 360);
  const d = sub(P, cam.eye), z = dot(d, ww);
  return [W / 2 + ((dot(d, uu) / z) * foc * H) / 2, H / 2 - ((dot(d, vv) / z) * foc * H) / 2, (foc * H) / 2 / z];
}
// 太阳露出几成
function visible(cam, t) {
  const [sx, sy] = project(cam, cam.eye.map((v, i) => v + SUN[i] * 100)), [bx, by, s] = project(cam, ballPos(t)), br = BR * s, rs = 30;
  let seen = 0, n = 0;
  for (let i = 0; i < 90; i++) { const r = rs * Math.sqrt((i + 0.5) / 90), a = i * 2.39996; n++; if (Math.hypot(sx + r * Math.cos(a) - bx, sy + r * Math.sin(a) - by) > br) seen++; }
  return { v: seen / n, sx, sy };
}
function flare(ctx, sx, sy, v) {
  if (v <= 0.001) return;
  const cx = W / 2, cy = H / 2, dx = cx - sx, dy = cy - sy;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const glow = (x, y, r, col, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.35, `rgba(${col},${a * 0.35})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  glow(sx, sy, 920, '255,214,150', 0.34 * v);      // 整幅发白的眩光
  glow(sx, sy, 250, '255,238,200', 0.8 * v);
  // 星芒
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.11, len = (i % 2 ? 190 : 420) * (0.4 + 0.6 * v);
    const g = ctx.createLinearGradient(sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len); g.addColorStop(0, `rgba(255,246,220,${0.75 * v})`); g.addColorStop(1, 'rgba(255,220,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a + 1.57) * 3.4, sy + Math.sin(a + 1.57) * 3.4); ctx.lineTo(sx + Math.cos(a) * len, sy + Math.sin(a) * len); ctx.lineTo(sx + Math.cos(a - 1.57) * 3.4, sy + Math.sin(a - 1.57) * 3.4); ctx.fill();
  }
  // 连线上的鬼影：位置 k 是太阳到画面中心距离的倍数
  const ghosts = [[0.55, 36, '255,150,30', 0.55], [0.86, 74, '20,235,170', 0.30], [1.30, 34, '255,70,110', 0.55], [1.66, 122, '255,170,20', 0.30], [2.08, 62, '30,170,255', 0.46], [2.45, 170, '60,240,130', 0.21], [2.85, 46, '255,190,70', 0.55]];
  ctx.globalCompositeOperation = 'source-over';
  for (const [k, r, col, a0] of ghosts) {
    const a = Math.min(0.85, a0 * 1.15);
    const x = sx + dx * k, y = sy + dy * k, al = a * v;
    const hex = (rr) => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const an = (i / 6) * Math.PI * 2 + 0.26; const px = x + Math.cos(an) * rr, py = y + Math.sin(an) * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); };
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${al * 0.45})`); g.addColorStop(1, `rgba(${col},${al})`);
    ctx.filter = 'blur(2px)'; ctx.fillStyle = g; hex(r); ctx.fill(); ctx.strokeStyle = `rgba(${col},${al * 0.8})`; ctx.lineWidth = 2; ctx.stroke(); ctx.filter = 'none';
  }
  // 大光环
  ctx.globalCompositeOperation = 'screen';
  ctx.lineWidth = 10; ctx.strokeStyle = `rgba(150,210,255,${0.10 * v})`; ctx.beginPath(); ctx.arc(sx, sy, 330, 0, 7); ctx.stroke();
  ctx.lineWidth = 8; ctx.strokeStyle = `rgba(255,170,110,${0.11 * v})`; ctx.beginPath(); ctx.arc(sx, sy, 345, 0, 7); ctx.stroke();
  ctx.restore();
}

let P;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: '出手', from: 0, to: 1.4, what: '仰拍篮筐和正午太阳，橙球从左下飞上来，画面满是眩光和鬼影', hero: '篮球与太阳', cam: '慢移', why: '认出光斑都指着太阳' },
    { id: '遮日', from: 1.4, to: 2.4, what: '球慢慢盖过太阳，鬼影一个不剩，再露出来', hero: '篮球', cam: '慢移', carry: '同一只球', why: '光斑跟着太阳灭和亮' },
    { id: '入网', from: 2.4, to: DUR, what: '球空心落进网，网兜甩开又收回', hero: '篮筐', cam: '向右摇', carry: '同一只球', why: '结果' },
  ],
  events: [{ t: 1.75, what: '球挡住太阳' }, { t: 2.4, what: '光斑回来' }, { t: 3.3, what: '入网' }],
  async load() { P = tracer(W, H, SCENE, { bounces: 3, steps: 170, shadowSteps: 60, eps: 0.0015, stepK: 0.9, far: 30 }); },
  draw(ctx, t) {
    const cam = camera(t);
    const sw = keys(t, [[3.15, 0], [3.42, 1, ease.move], [3.62, 0.85], [3.95, -0.35, ease.move], [4.3, 0.18, ease.move], [4.65, -0.07, ease.move], [5.0, 0, ease.move]]);
    const wob = t < 3.15 ? 0 : Math.sin((t - 3.15) * 9.5) * Math.exp(-(t - 3.15) * 1.5);
    P.draw(ctx, {
      t, spp: 40, ...cam, aper: 0.012,
      sunDir: SUN, sunCol: [3.4, 2.9, 2.2], sunSize: 0.012,
      lights: [{ pos: [-3.5, 3.2, 6.5], col: [62, 55, 46], size: 1.2 }],
      vars: { uA: ballPos(Math.max(0, t - 0.01)), uB: ballPos(t + 0.01), uSunP: SUN, uSpin: t * 5.2, uSwish: sw, uWob: wob, uT: t },
      exposure: 0.98, bloom: 0.22, cut: 1.6, vignette: 0.28, sat: 1.1,
    });
    const s = visible(cam, t);
    flare(ctx, s.sx, s.sy, s.v);
  },
};
