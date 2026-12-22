// 154 视角对位成形：正午的白色台阶院子，走到正位时，散在柱子、横梁、台阶和墙上的颜料拼成一只热气球
import { keys, ease, clamp, lerp, hash } from '/kit/lib.js';
import { R3, geo, m4, lin, norm } from './ren.js';

const W = 1920, H = 1080, DUR = 6.2;
const T = [0, 2.2, -2], DIST = 11, FOV = 40;
const camAt = (deg, k = 1) => { const a = (deg * Math.PI) / 180; return { eye: [T[0] + Math.sin(a) * DIST * k, 2.2 + (1 - k) * 0.4, T[2] + Math.cos(a) * DIST * k], at: T, fov: FOV }; };
const yaw = (t) => keys(t, [[0, -19], [0.35, -18, ease.glide], [2.75, 0, ease.move], [3.05, 0], [5.5, 17.5, ease.move], [DUR, 19, ease.glide]]);

const surfaceHook = `
vec4 balloon(vec2 p){
  const float R=.64; float y=p.y-.2;
  vec3 navy=vec3(.012,.025,.09), red=vec3(.72,.045,.012), gold=vec3(.93,.52,.03), blue=vec3(.012,.13,.36), cream=vec3(.9,.78,.5);
  // 吊篮和绳子
  if(p.y<-.5){
    float by=p.y+.79, bx=abs(p.x);
    if(bx<.125 && abs(by)<.075){ vec3 c=mix(vec3(.24,.085,.02),vec3(.48,.22,.055), step(.5,fract(p.x*28.+floor(p.y*46.)*.5))); if(bx>.108||abs(by)>.058) c=navy; return vec4(c,1); }
    float u=(-.5-p.y)/.215; if(u>0.&&u<1.){ for(int i=0;i<3;i++){ float x=float(i-1); if(abs(p.x-mix(x*.12,x*.1,u))<.008) return vec4(navy,1); } }
  }
  if(y>R||y<-.72) return vec4(0);
  float w; if(y>=0.) w=sqrt(max(0.,R*R-y*y)); else { float u=clamp(-y/.72,0.,1.); w=mix(R,.135,mix(u*u*(3.-2.*u),u,.35)); }
  float edge = y>=0. ? R-length(vec2(p.x,y)) : w-abs(p.x);
  if(edge<0.) return vec4(0);
  float a=asin(clamp(p.x/max(w,1e-4),-1.,1.))/3.14159+.5, k=floor(a*7.);
  vec3 c = mod(k,2.)<.5 ? red : (k==3. ? blue : gold);
  c*= .86+.28*sin(fract(a*7.)*3.14159);
  if(min(fract(a*7.),1.-fract(a*7.))*w<.012) c=navy;
  float bandY=y+.02+.035*(1.-pow(p.x/R,2.));
  if(abs(bandY)<.072){ c=blue; float z=abs(fract(p.x*11.)-.5)*2.; if(abs(bandY)<.042*(1.-z)+.006) c=cream; if(abs(bandY)>.06) c=navy; }
  if(y<-.68) c=navy;
  if(edge<.022) c=navy;
  return vec4(c,1);
}
void surface(inout vec3 alb, inout float rough, inout float metal, inout vec3 emit, inout vec3 N, vec3 P){
  float m=fbm(P*2.3);
  if(prm.w>.5){
    alb*=.93+.12*m; N=normalize(N+.05*(vec3(vn(P*9.),vn(P*9.+5.),vn(P*9.+9.))-.5));
    if(prm.w>1.5){ vec2 q=P.xz*1.6; q.x+=mod(floor(q.y),2.)*.5; alb*=.86+.2*h2(floor(q)); if(min(fract(q.x),fract(q.y))<.035) alb*=.72; }
    vec4 s4=PM*vec4(P,1); vec3 s=s4.xyz/s4.w*.5+.5;
    if(s4.w>0.&&all(greaterThan(s.xy,vec2(0)))&&all(lessThan(s.xy,vec2(1)))){
      float bias=.00003/max(abs(dot(N,normalize(vec3(0.,2.2,9.)-P))),.08); float vis=0.; for(int i=0;i<4;i++){ vec2 o=vec2(i&1,i>>1)-.5; vis+=step(s.z-bias, texture(PD,s.xy+o/1400.).r); }
      vec4 pt=balloon((s.xy-.5)*vec2(3.55556,2.));
      alb=mix(alb, pt.rgb*(.9+.2*m), pt.a*smoothstep(0.,3.,vis));
    }
  } else alb*=.85+.3*m;
}`;
const bg = `vec3 bg(vec3 ro, vec3 rd){
  float h=rd.y; vec3 c=mix(vec3(.34,.58,.86), vec3(.012,.11,.45), smoothstep(0.,.42,h));
  if(h<0.){ c=mix(vec3(.02,.22,.42), vec3(.008,.09,.24), clamp(-h*7.,0.,1.)); c+=vec3(.6,.7,.75)*step(.985, vn(vec3(rd.x*260.,rd.y*900.,t*1.5))); }
  return c; }`;

let R, DRAWS;
function build() {
  const C = (h) => lin(h), white = C('#f4f0e6'), D = [];
  const box = (w, h, d, x, y, z, c = white, mat = 1, r = 0.03, extra = {}) => D.push({ mesh: R.mesh(geo.box(w, h, d, r, 3)), m: m4.t(x, y + h / 2, z), c, rough: 0.85, mat, ...extra });
  // 地面与台阶
  box(16, 0.5, 14, 0, -0.5, 1.5, C('#d9ccb2'), 2);
  for (let i = 0; i < 8; i++) box(3.3, 0.2 * (i + 1), 0.42, 0, 0, -1.3 - i * 0.42, C('#eee6d6'), 1, 0.025);
  box(3.3, 1.6, 0.9, 0, 0, -4.95, white);
  // 不同远近的几件白墙：近柱、横梁、右柱、矮台、左侧拱墙、后楼
  box(0.92, 6.2, 0.9, -1.62, 0, 2.3);
  box(1.2, 1.45, 0.8, 1.02, 0, 2.0);
  box(0.82, 5.3, 0.82, 1.95, 0, -1.7);
  box(4.6, 0.46, 0.5, 0.15, 4.45, -0.7);
  box(0.5, 4.45, 0.5, -2.45, 0, -0.7);
  box(8.6, 7.4, 0.6, 0, 0, -5.9);
  box(9.0, 0.28, 0.9, 0, 7.4, -5.9, C('#e9e2d2'));
  box(1.7, 3.3, 1.2, -3.55, 0, -3.3);
  // 两侧的房子、蓝门蓝窗
  for (const s of [-1, 1]) {
    box(3.0, s < 0 ? 5.0 : 4.1, 3.4, s * 6.3, 0, -3.6);
    box(3.2, 0.22, 3.6, s * 6.3, s < 0 ? 5.0 : 4.1, -3.6, C('#e9e2d2'));
    D.push({ mesh: R.mesh(geo.sphere(40)), m: m4.mul(m4.t(s * 6.3, s < 0 ? 5.2 : 4.3, -3.6), m4.s(1.1, 0.95, 1.1)), c: C('#1c5fb8'), rough: 0.3, mat: 0 });
    box(0.9, 1.9, 0.1, s * 5.9, 0, -1.86, C('#1a66a8'), 0, 0.02);
    for (const x of [-0.8, 0.8]) box(0.6, 0.8, 0.1, s * 6.3 + x, 2.6, -1.86, C('#1a66a8'), 0, 0.02);
  }
  // 陶盆、天竺葵、柏树
  const pot = R.mesh(geo.lathe([[0, 0], [0.62, 0], [0.9, 0.75], [1.06, 0.8], [1.06, 1], [0.92, 1], [0.9, 0.86], [0, 0.86]], 32)), ball = R.mesh(geo.sphere(16));
  const pots = [[-3.35, 1.6, 0.5], [-4.2, 0.2, 0.36], [3.35, 1.2, 0.54], [4.25, -0.4, 0.38], [2.9, 3.1, 0.3]];
  D.push({ mesh: pot, c: C('#c4623a'), rough: 0.75, list: pots.map(([x, z, r]) => ({ m: m4.mul(m4.t(x, 0, z), m4.s(r, r * 1.15, r)) })) });
  const leaves = [], blooms = [];
  pots.forEach(([x, z, r], p) => { for (let i = 0; i < 90; i++) { const a = hash(p, i) * Math.PI * 2, u = hash(p, i, 2), e = Math.acos(1 - u), q = r * 1.05, pos = [x + Math.cos(a) * Math.sin(e) * q, r * 1.1 + Math.cos(e) * q * 1.1, z + Math.sin(a) * Math.sin(e) * q], s = r * (0.13 + 0.12 * hash(p, i, 3)); (i % 6 === 0 ? blooms : leaves).push({ m: m4.mul(m4.t(...pos), m4.s(s, s * 0.7, s)) }); } });
  D.push({ mesh: ball, c: C('#3f7d34'), rough: 0.7, list: leaves }, { mesh: ball, c: C('#e0243c'), rough: 0.6, list: blooms });
  const cy = R.mesh(geo.lathe([[0, 0], [0.5, 0.06], [0.9, 0.25], [1, 0.45], [0.75, 0.7], [0.35, 0.9], [0, 1]], 20));
  D.push({ mesh: cy, c: C('#24492f'), rough: 0.9, list: [[-8.6, -6, 0.6, 7], [8.3, -5.5, 0.55, 6.2], [-4.9, -7.4, 0.5, 9.2], [5.2, -7.6, 0.55, 8.4]].map(([x, z, r, h]) => ({ m: m4.mul(m4.t(x, 0, z), m4.s(r, h, r)) })) });
  return D;
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '一镜', from: 0, to: DUR, what: '从侧面绕到正位，散开的色块拼成热气球，越过后又拆开', view: '全场', hero: '热气球占画面高八成', cam: '横移', why: '对位只能靠机位移动看出来' }],
  events: [{ t: 2.75, what: '对位' }],
  load() {
    R = R3(W, H, { bg, hook: surfaceHook });
    DRAWS = build();
    R.projector(camAt(0), DRAWS);
  },
  draw(ctx, t) {
    const k = keys(t, [[0, 1.02], [2.75, 1, ease.move], [3.05, 1], [DUR, 1.02, ease.glide]]);
    const cam = k === 1 ? camAt(yaw(t)) : camAt(yaw(t), k);
    ctx.drawImage(R.frame({
      cam, draws: DRAWS, t,
      sun: [-0.42, 0.78, 0.46], sunCol: [1.45, 1.36, 1.18], sky: [0.3, 0.42, 0.66], ground: [0.34, 0.26, 0.17],
      box: { c: [0, 2.5, -1.5], r: 9 }, soft: 0.0012, ex: 0.98, vg: 0.25, sat: 1.06, aoR: 0.4, aoK: 0.85,
    }), 0, 0);
  },
};
