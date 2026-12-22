// 123 反应扩散：白瓷砖上一块糖霜饼干，滴管点上五滴莓红，五个圆点各自伸出枝杈，长成一整块迷宫。
// 花纹是 Gray–Scott 反应扩散，一次在 load() 里连续推进算完、逐帧存下，画面只取用。
import { tracer } from './pt.js';
import { keys, ease, seg, rng, clamp } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5.25, NF = Math.round(DUR * FPS);
const N = 232, RI = 1.93, CELL = (RI * 2) / N;          // 模拟网格、糖霜半径
// 五滴的落点（世界坐标 x,z）和落下时刻
const DROPS = [[-0.92, -0.45, 0.34], [0.78, -0.82, 0.62], [0.12, 0.1, 0.88], [-0.55, 0.98, 1.12], [1.05, 0.62, 1.36]];

function simulate() {
  const n = N * N, mask = new Uint8Array(n), rand = rng(123);
  let U = new Float32Array(n).fill(1), V = new Float32Array(n), U2 = new Float32Array(n).fill(1), V2 = new Float32Array(n);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) mask[y * N + x] = Math.hypot(x - N / 2 + 0.5, y - N / 2 + 0.5) < N / 2 - 3 ? 1 : 0;
  const F = 0.037, k = 0.06, Du = 0.21, Dv = 0.105;
  const frames = [], per = (t) => Math.round(keys(t, [[0, 3], [1.4, 8], [2.2, 30], [4.4, 66], [4.9, 60], [DUR, 30]]));
  for (let f = 0; f < NF; f++) {
    const t = f / FPS;
    for (const [dx, dz, at] of DROPS) if (Math.round(at * FPS) === f) {
      const cx = dx / CELL + N / 2, cy = dz / CELL + N / 2;
      for (let y = Math.floor(cy - 9); y <= cy + 9; y++) for (let x = Math.floor(cx - 9); x <= cx + 9; x++) {
        const ang = Math.atan2(y - cy, x - cx), r = 6.4 + Math.sin(ang * 3 + dx * 9) * 1.3 + Math.sin(ang * 5 + dz * 7) * 0.8;
        if (Math.hypot(x - cx, y - cy) < r) { const i = y * N + x; V[i] = 0.42 + rand() * 0.08; U[i] = 0.35; }
      }
    }
    for (let s = per(t); s > 0; s--) {
      for (let y = 1; y < N - 1; y++) for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        if (!mask[i]) continue;
        const u = U[i], v = V[i];
        // 九点拉普拉斯：花纹不偏向格子方向
        const lu = 0.2 * (U[i - 1] + U[i + 1] + U[i - N] + U[i + N]) + 0.05 * (U[i - N - 1] + U[i - N + 1] + U[i + N - 1] + U[i + N + 1]) - u;
        const lv = 0.2 * (V[i - 1] + V[i + 1] + V[i - N] + V[i + N]) + 0.05 * (V[i - N - 1] + V[i - N + 1] + V[i + N - 1] + V[i + N + 1]) - v;
        const uvv = u * v * v;
        U2[i] = u + Du * lu * 4.75 - uvv + F * (1 - u);
        V2[i] = v + Dv * lv * 4.75 + uvv - (F + k) * v;
      }
      [U, U2] = [U2, U]; [V, V2] = [V2, V];
    }
    const out = new Uint8Array(n);
    for (let i = 0; i < n; i++) out[i] = clamp(V[i] * 2.6) * 255;
    // 轻轻磨一下，边缘圆润
    const soft = new Uint8Array(n);
    for (let y = 1; y < N - 1; y++) for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) soft[i] = (out[i] * 4 + (out[i - 1] + out[i + 1] + out[i - N] + out[i + N]) * 2 + out[i - N - 1] + out[i - N + 1] + out[i + N - 1] + out[i + N + 1]) / 16;
    frames.push(soft);
  }
  return frames;
}

const SCENE = `
uniform sampler2D uV; uniform float uT; uniform vec4 uDrop, uDrop2; uniform vec3 uPip, uPipB;
vec3 pip;
void setup(){ pip=mix(uPip,uPipB,S); }
float pat(vec2 x){ vec2 uv=x/${(RI * 2).toFixed(3)}+.5; if(any(lessThan(uv,vec2(0)))||any(greaterThan(uv,vec2(1)))) return 0.; return textureLod(uV,uv,0.).r; }
float wob(vec2 x){ float a=atan(x.y,x.x); return .055*sin(a*16.)+.02*noise3(vec3(x*3.,1.)); }
float cookie(vec3 p){
  float r=length(p.xz);
  float R=2.16+wob(p.xz);
  vec2 d=vec2(r-R+.10, abs(p.y-.21)-.21+.10);
  float c=min(max(d.x,d.y),0.)+length(max(d,0.))-.10;
  c+=(noise3(p*9.)-.5)*.016;
  return c;
}
float icing(vec3 p){
  float r=length(p.xz), a=atan(p.z,p.x);
  float R=${RI.toFixed(3)}+.025*sin(a*7.+1.)+.018*sin(a*13.);
  float q=clamp((R-r)/.22,0.,1.);
  float top=.40+.09*sqrt(q*(2.-q));
  float v=pat(p.xz);
  top+=.045*smoothstep(.22,.62,v);
  return max((p.y-top)*.55, r-R);
}
float raspberry(vec3 p,float s){
  float d=sdEll(p,vec3(.30,.34,.30)*s); if(d>.2*s) return d;
  for(int k=uZero;k<18;k++){ float fk=float(k); float y=1.-(fk+.5)/10.; float rr=sqrt(max(0.,1.-y*y)); float an=fk*2.39996;
    d=smin(d,length(p-vec3(cos(an)*rr*.27,y*.30,sin(an)*rr*.27)*s)-.105*s,.015); }
  return d;
}
vec2 map(vec3 p){
  // 瓷砖台面：方砖之间一道矮缝
  vec2 cell=abs(fract((p.xz+vec2(.55,.2))/2.6)-.5)*2.6;
  float edge=1.3-max(cell.x,cell.y);
  float tile=p.y+.001-.035*smoothstep(.0,.09,edge)+.035;
  vec2 res=vec2(tile*.8,1.);
  float bb=length(p.xz)-2.45;
  if(bb<0.3 && p.y<1.){
    float c=cookie(p); if(c<res.x) res=vec2(c,2.);
    float ic=icing(p); if(ic<res.x) res=vec2(ic,3.);
  } else if(p.y<.7) res.x=min(res.x,max(bb,.12));
  // 右上角一小堆树莓
  vec3 q=p-vec3(3.25,.30,-1.35);
  float bound=length(q)-1.2;
  if(bound<.1){ float d=raspberry(q,1.05); vec3 q2=q-vec3(-.15,-.03,.68); q2.xy=rot(1.1)*q2.xy; d=min(d,raspberry(q2,.95)); vec3 q3=q-vec3(.55,0.,.38); q3.yz=rot(1.4)*q3.yz; d=min(d,raspberry(q3,1.));
    if(d<res.x) res=vec2(d,4.); }
  else res.x=min(res.x,bound+.02);
  // 左上角一块做好的小饼干
  vec3 c2=p-vec3(-3.95,.0,-1.75);
  float d2=length(vec2(max(length(c2.xz)-1.05,0.),max(abs(c2.y-.18)-.12,0.)))-.07;
  if(d2<res.x) res=vec2(d2,5.);
  // 滴管：玻璃管里装着莓红色素，上头一个胶头
  vec3 d=p-pip;
  if(length(d-vec3(0,1.2,0))<2.2){
    d.xy=rot(.42)*d.xy;
    float tip=sdCap(d,vec3(0,.0,0),vec3(0,.45,0),.035+.085*clamp(d.y/.45,0.,1.));
    float body=sdCap(d,vec3(0,.5,0),vec3(0,1.45,0),.135);
    float liq=min(tip,body); if(liq<res.x) res=vec2(liq,6.);
    float collar=sdCyl(d-vec3(0,1.62,0),.17,.11)-.015; if(collar<res.x) res=vec2(collar,7.);
    float bulb=sdEll(d-vec3(0,2.02,0),vec3(.21,.34,.21)); if(bulb<res.x) res=vec2(bulb,8.);
  } else res.x=min(res.x,length(d-vec3(0,1.2,0))-2.1);
  // 下落中的液滴
  for(int i=uZero;i<2;i++){ vec4 dr=i==0?uDrop:uDrop2; if(dr.w<=0.) continue;
    float dd=sdEll(p-dr.xyz,vec3(dr.w,dr.w*1.35,dr.w)); if(dd<res.x) res=vec2(dd,6.); }
  return res;
}
const vec3 RASP=vec3(.50,.006,.055);
Mat material(int id, vec3 p, vec3 n){
  if(id==1){ vec2 cell=abs(fract((p.xz+vec2(.55,.2))/2.6)-.5)*2.6; float edge=1.3-max(cell.x,cell.y);
    if(edge<.045) return Mat(vec3(.36,.34,.31)*(.85+.3*noise3(p*14.)),.8,0.,.03,vec3(0));
    return Mat(vec3(.80,.81,.80)*(1.+.03*noise3(p*1.3)),.09,0.,.05,vec3(0)); }
  if(id==2){ float n1=noise3(p*5.), n2=noise3(p*17.);
    vec3 c=mix(vec3(.66,.36,.11),vec3(.82,.54,.22),n1); c*=.85+.3*n2;
    c=mix(c,vec3(.36,.15,.04),smoothstep(.28,.02,p.y)*.7+smoothstep(2.02,2.2,length(p.xz))*.35);
    if(noise3(p*28.)>.78) c*=.6;
    return Mat(c,.72,0.,.03,vec3(0)); }
  if(id==3){ float v=pat(p.xz)+(noise3(p*26.)-.5)*.02; float m=smoothstep(.34,.46,v);
    vec3 white=vec3(.83,.80,.74)*(.97+.05*noise3(p*4.));
    vec3 c=mix(white,RASP,m); c=mix(c,vec3(.72,.18,.25),smoothstep(.16,.34,v)*(1.-m)*.7);
    return Mat(c,mix(.24,.12,m),0.,.045,vec3(0)); }
  if(id==4) return Mat(vec3(.45,.004,.05),.28,0.,.045,vec3(0));
  if(id==5){ float r=length(p.xz-vec2(-3.95,-1.75)); if(p.y>.33 && r<.88){ float m=step(.0,sin(p.x*13.+2.*sin(p.z*7.))+sin(p.z*11.+1.7*sin(p.x*8.))*.8-.55); return Mat(mix(vec3(.80,.76,.70),RASP,m),.2,0.,.04,vec3(0)); } return Mat(vec3(.70,.41,.14)*(.8+.4*noise3(p*15.)),.75,0.,.03,vec3(0)); }
  if(id==6) return Mat(RASP*1.1,.04,0.,.07,vec3(0));
  if(id==7) return Mat(vec3(.72,.74,.76),.2,1.,.9,vec3(0));
  return Mat(vec3(.018,.018,.022),.3,0.,.045,vec3(0));
}
vec3 sky(vec3 d){
  vec3 c=mix(vec3(.55,.46,.34),vec3(.62,.72,.90),smoothstep(-.1,.7,d.y))*.85;
  // 一扇大窗
  float k=dot(d,normalize(vec3(.55,.62,-.56))); c+=vec3(2.2,2.1,1.9)*smoothstep(.90,.93,k);
  k=dot(d,normalize(vec3(-.8,.45,.35))); c+=vec3(.7,.75,.85)*smoothstep(.82,.95,k);
  return c;
}
vec3 backdrop(vec3 d){ return sky(d); }
`;

let P, tex, frames;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: '点种', from: 0, to: 1.6, what: '滴管在白糖霜上点五滴莓红', hero: '饼干占画面高八成', cam: '慢推', why: '认出五个种子' },
    { id: '分枝', from: 1.6, to: 4.4, what: '圆点伸长、分叉，长成迷宫', hero: '花纹', cam: '慢推', carry: '同一批圆点', why: '盯着一条枝看它分叉' },
    { id: '长满', from: 4.4, to: DUR, what: '迷宫连满整块饼干', hero: '饼干', cam: '停', carry: '同一张花纹', why: '结果' },
  ],
  events: [{ t: 0.34, what: '第一滴' }, { t: 1.36, what: '第五滴' }, { t: 2.2, what: '分叉' }, { t: 4.3, what: '长满' }],
  async load() {
    frames = simulate();
    P = tracer(W, H, SCENE, { bounces: 3, steps: 170, shadowSteps: 70, eps: 0.0022, stepK: 0.9, far: 30 });
    const g = P.G.g; tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex);
    for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b);
    g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texStorage2D(g.TEXTURE_2D, 1, g.R8, N, N);
  },
  draw(ctx, t) {
    const g = P.G.g, f = Math.min(NF - 1, Math.floor(t * FPS + 1e-4));
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tex); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, N, N, g.RED, g.UNSIGNED_BYTE, frames[f]);
    // 滴管依次移到每个落点上方，最后抬走
    const track = (i) => {
      const k = [[0, [DROPS[0][0], 1.35, DROPS[0][1]]]];
      DROPS.forEach(([x, z, at]) => { k.push([at - 0.14, [x, 1.2, z], ease.move], [at - 0.07, [x, 1.06, z], ease.glide], [at + 0.04, [x, 1.22, z], ease.glide]); });
      k.push([2.05, [3.6, 2.6, 2.2], ease.leave], [DUR, [3.6, 2.6, 2.2]]);
      return keys(i, k);
    };
    const drop = (i) => { const [x, z, at] = DROPS[i], u = seg(t, at - 0.13, at, ease.leave); return t > at - 0.13 && t < at ? [x, 1.02 - 0.55 * u, z, 0.085] : [0, -5, 0, 0]; };
    const live = DROPS.map((_, i) => drop(i)).filter((d) => d[3] > 0);
    const m = seg(t, 0, DUR, ease.glide), turn = -0.16 + 0.3 * m, D = 9.6 - 0.9 * m;
    const eye = [Math.sin(turn) * D * 0.50, D * 0.866, Math.cos(turn) * D * 0.50];
    P.draw(ctx, {
      t, spp: 64, eye, at: [0.05, 0.2, 0.02], fov: 29, aper: 0.085, focus: D - 0.25,
      sunDir: [0.66, 0.62, -0.28], sunCol: [2.3, 2.12, 1.82], sunSize: 0.035,
      vars: { uV: { tex, kind: g.TEXTURE_2D }, uT: t, uDrop: live[0] || [0, -5, 0, 0], uDrop2: live[1] || [0, -5, 0, 0], uPip: track(t - 0.01), uPipB: track(t + 0.01) },
      exposure: 0.92, bloom: 0.08, cut: 1.7, vignette: 0.3, sat: 1.06,
    });
  },
};
