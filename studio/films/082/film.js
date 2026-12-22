// 082 无缝循环：一颗红弹珠被水轮舀到顶上，沿木轨滚下，一路敲响钢片琴，又滚回轮底。6 秒一圈，首尾相接。
import { engine } from '/film/engine.js';
import { hash } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, T = 6, N = 20, TAU = Math.PI * 2;
const C = [-2.3, 1.55], RW = 1.18, OM = (2 * TAU) / T, MR = 0.2;
const BARS = [[2.3, 1.62], [1.7, 1.41], [1.1, 1.2], [0.5, 0.99], [-0.1, 0.78], [-0.7, 0.57]];
const HITS = [2.7, 3.15, 3.6, 4.05, 4.5, 4.95];
const TOP = [C[0], C[1] + RW], BOT = [C[0], C[1] - RW];
const RAMP_END = [1.85, 2.12], TRACK = [-1.2, BOT[1]];

const lerp = (a, b, k) => a + (b - a) * k;
const hop = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 4 * h * u * (1 - u)];
// 弹珠的位置：只看时间，周期正好 6 秒
function ball(t) {
  t = ((t % T) + T) % T;
  if (t < 1.5) { const a = -Math.PI / 2 - OM * t; return [C[0] + RW * Math.cos(a), C[1] + RW * Math.sin(a)]; }
  if (t < 2.45) {
    const u = t - 1.5, L = Math.hypot(RAMP_END[0] - TOP[0], RAMP_END[1] - TOP[1]), v0 = OM * RW, acc = (2 * (L - v0 * 0.95)) / (0.95 * 0.95), k = (v0 * u + 0.5 * acc * u * u) / L;
    return [lerp(TOP[0], RAMP_END[0], k), lerp(TOP[1], RAMP_END[1], k)];
  }
  if (t < HITS[0]) { const u = (t - 2.45) / (HITS[0] - 2.45); return [lerp(RAMP_END[0], BARS[0][0], u), lerp(RAMP_END[1], BARS[0][1], u * u) + 0.12 * u * (1 - u)]; }
  for (let i = 0; i < 5; i++) if (t < HITS[i + 1]) return hop(BARS[i], BARS[i + 1], (t - HITS[i]) / (HITS[i + 1] - HITS[i]), 0.27);
  if (t < 5.35) return hop(BARS[5], TRACK, (t - HITS[5]) / 0.4, 0.16);
  const u = t - 5.35, L = TRACK[0] - BOT[0], v1 = OM * RW, D = 0.65, v0 = (2 * L) / D - v1;
  return [TRACK[0] - (v0 * u + ((v1 - v0) / (2 * D)) * u * u), BOT[1]];
}
// 滚过的长度，用来转花纹；整圈正好转整数圈
const STEPS = 600, LEN = [0];
for (let i = 1; i <= STEPS; i++) { const a = ball((i - 1) / STEPS * T), b = ball((i - 0.001) / STEPS * T); LEN.push(LEN[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
const TURNS = Math.round(LEN[STEPS] / (TAU * MR));
const roll = (t) => { const x = (((t % T) + T) % T) / T * STEPS, i = Math.floor(x); return lerp(LEN[i], LEN[Math.min(STEPS, i + 1)], x - i) / LEN[STEPS] * TURNS * TAU; };

const since = (t, h) => (((t - h) % T) + T) % T;
// 被砸到的钢片往下一沉再颤两下
const barState = (t) => HITS.map((h) => { const a = since(t, h); return [-0.055 * Math.exp(-a * 9) * Math.cos(a * 38), Math.exp(-a * 5.5)]; });
// 风车：弹珠掠过时猛转，整圈里一共转整数圈
const spin = (t) => { const a = since(t, 2.3); return TAU * (1 * (((t % T) + T) % T) / T + 3 * (1 - Math.exp(-a * 1.3)) / (1 - Math.exp(-T * 1.3))); };

const SCENE = `
#define HAS_SUNLIGHT
uniform vec4 mb; uniform float wheel, pin, loopA; uniform vec4 bars[6];
const vec2 C = vec2(-2.3, 1.55); const float RW = 1.18; const float MR = 0.2;

float seg2(vec3 p, vec3 a, vec3 b, float r){ return cap(p, a, b, r, r); }
float windowMask(vec3 p){
  vec2 uv = p.xy - sunD.xy/sunD.z*p.z;
  vec2 q = vec2(uv.x + .18*(uv.y - 2.), uv.y);
  vec2 lo = vec2(-3.15, .25), hi = vec2(3.55, 3.55);
  float inside = smoothstep(-.05, .05, q.x - lo.x)*smoothstep(-.05, .05, hi.x - q.x)*smoothstep(-.05, .05, q.y - lo.y)*smoothstep(-.05, .05, hi.y - q.y);
  float mull = smoothstep(.030, .075, abs(q.x - .2))*smoothstep(.030, .075, abs(q.y - 2.05))*smoothstep(.025, .065, abs(q.x - 1.95))*smoothstep(.025, .065, abs(q.x + 1.55));
  return inside*mull;
}
float sunLight(vec3 p){ return .22 + .78*windowMask(p); }

Hit map(vec3 p){
  Hit h; h.d = p.z + .95; h.m = 1.;
  put(h, p.y, 2.);
  // 水轮
  {
    vec3 q = vec3(p.xy - C, p.z);
    float bound = max(length(q.xy) - 1.55, abs(q.z) - .5);
    if(bound > .1) put(h, bound + .05, 3.);
    else {
      vec3 w = q; w.xy = rot(-wheel)*w.xy;
      float a = atan(w.y, w.x), sec = 6.2832/8.;
      float aa = mod(a + sec*.5, sec) - sec*.5;
      vec3 s = vec3(cos(aa)*length(w.xy), sin(aa)*length(w.xy), w.z);
      vec3 sz = vec3(s.x, s.y, abs(s.z) - .27);
      put(h, rbox(sz - vec3(.50, 0., 0.), vec3(.50, .040, .030), .012), 3.);
      put(h, length(vec2(length(w.xy) - .99, abs(w.z) - .27)) - .055, 3.);
      put(h, max(length(w.xy) - .20, abs(w.z) - .33) - .012, 4.);
      put(h, length(vec3(w.xy, abs(w.z) - .35)) - .07, 5.);
      float s4 = 1.5708, a4 = mod(a + 1.5708 - .215 + s4*.5, s4) - s4*.5;
      vec3 v = vec3(cos(a4)*length(w.xy), sin(a4)*length(w.xy), w.z);
      put(h, rbox(v - vec3(1.14, 0., 0.), vec3(.20, .045, .21), .022), 6.);
    }
    // 外侧挡轨：只在左半边
    float r = length(q.xy) - (RW + MR + .035);
    float da = q.x < 0. ? abs(r) : min(length(q.xy - vec2(0., RW+MR+.035)), length(q.xy - vec2(0., -RW-MR-.035)));
    put(h, length(vec2(da, abs(q.z) - .13)) - .028, 7.);
    // 立柱和底座
    put(h, seg2(p, vec3(C.x, 0., -.42), vec3(C.x, C.y, -.42), .08), 4.);
    put(h, seg2(p, vec3(C.x, C.y, -.42), vec3(C.x, C.y, .30), .045), 5.);
    put(h, rbox(p - vec3(C.x, .05, 0.), vec3(.55, .06, .55), .025), 4.);
  }
  vec3 pz = vec3(p.x, p.y, abs(p.z) - .12);
  // 顶上的长轨和底下的回程轨
  put(h, seg2(pz, vec3(-2.28, C.y + RW - MR - .03, 0.), vec3(1.86, 2.12 - MR - .03, 0.), .032), 7.);
  put(h, seg2(pz, vec3(-2.3, C.y - RW - MR - .025, 0.), vec3(-1.02, C.y - RW - MR - .025, 0.), .028), 7.);
  for(int i=ZI;i<2+ZI;i++){
    float x = i == 0 ? -.55 : 1.15, y = mix(C.y + RW, 2.12, (x + 2.3)/4.15) - MR - .09;
    put(h, seg2(p, vec3(x, 0., -.38), vec3(x, y + .02, -.38), .055), 3.);
    put(h, seg2(p, vec3(x, y, -.38), vec3(x, y, .15), .036), 3.);
  }
  // 钢片琴
  float bb = max(abs(p.x - .8) - 1.95, max(p.y - 1.75, abs(p.z) - .6));
  if(bb > .1) put(h, bb + .06, 9.);
  else {
    for(int i=ZI;i<6+ZI;i++){
      vec4 B = bars[i];
      vec3 q = p - vec3(B.x, B.y - MR - .055 + B.z, 0.);
      q.xy = rot(-.12)*q.xy;
      put(h, rbox(q, vec3(.235, .055, .42), .03), 10. + float(i));
      vec3 qs = vec3(q.x, q.y, abs(q.z) - .34);
      put(h, length(qs - vec3(0., .055, 0.)) - .032, 5.);
    }
    for(int k=ZI;k<2+ZI;k++){
      float z = k == 0 ? -.30 : .30;
      put(h, seg2(p, vec3(-.95, .12, z), vec3(2.55, 1.345, z), .045), 3.);
    }
    put(h, seg2(p, vec3(2.38, 0., -.30), vec3(2.38, 1.28, -.30), .06), 3.);
    put(h, seg2(p, vec3(2.38, 0., .30), vec3(2.38, 1.28, .30), .06), 3.);
    put(h, seg2(p, vec3(.55, 0., -.30), vec3(.55, .64, -.30), .055), 3.);
    
  }
  // 风车
  {
    vec3 q = p - vec3(2.28, 2.58, -.2);
    float bd = length(q) - .55;
    if(bd > .1) put(h, bd + .05, 20.);
    else {
      vec3 w = q; w.xy = rot(pin)*w.xy;
      float a = atan(w.y, w.x), sec = 1.0472;
      float id = mod(floor((a + 3.1416)/sec), 6.);
      float aa = mod(a, sec) - sec*.5;
      vec3 v = vec3(cos(aa)*length(w.xy), sin(aa)*length(w.xy), w.z);
      v.yz = rot(.45)*v.yz;
      put(h, ell(v - vec3(.26, 0., 0.), vec3(.20, .085, .022))*.9, 20. + mod(id, 2.));
      put(h, length(q - vec3(0.,0.,.05)) - .07, 5.);
    }
    put(h, seg2(p, vec3(2.28, 0., -.45), vec3(2.28, 2.58, -.28), .045), 3.);
  }
  // 右边一盆绿植
  {
    vec3 q = p - vec3(3.12, 0., .15);
    float bd = length(q - vec3(0., .75, 0.)) - 1.1;
    if(bd > .1) put(h, bd + .05, 30.);
    else {
      float pot = max(length(q.xz) - (.27 + .14*clamp(q.y/.55, 0., 1.)), abs(q.y - .27) - .27) - .015;
      put(h, pot, 31.);
      put(h, torus(q - vec3(0., .54, 0.), .41, .045), 31.);
      for(int i=ZI;i<13+ZI;i++){
        float fi = float(i);
        float a = fi*2.4 + .3, tilt = .25 + .75*h11(fi+2.), len = .45 + .45*h11(fi+5.);
        vec3 dir = vec3(cos(a)*sin(tilt), cos(tilt), sin(a)*sin(tilt)*.7);
        dir.x += .035*sin(loopA + fi*1.7);
        vec3 base = vec3(0., .5, 0.), tip = base + normalize(dir)*(len + .35);
        put(h, cap(q, base, mix(base, tip, .6), .016, .012), 32.);
        vec3 lc = q - mix(base, tip, .82);
        vec3 ax = normalize(tip - base), bx = normalize(cross(ax, vec3(0., 0., 1.))), cx = cross(ax, bx);
        vec3 l = vec3(dot(lc, ax), dot(lc, bx), dot(lc, cx));
        l.z += l.y*l.y*1.6;
        put(h, ell(l, vec3(.27, .12, .016))*.8, 30.);
      }
    }
  }
  // 桌上的小玩意：积木和线轴
  put(h, rbox(vec3(rot(.4)*(p.xz - vec2(1.35, 1.05)), p.y - .15).xzy, vec3(.15, .15, .15), .022), 40.);
  put(h, rbox(vec3(rot(-.3)*(p.xz - vec2(1.75, .85)), p.y - .11).xzy, vec3(.11, .11, .11), .018), 41.);
  put(h, rbox(vec3(rot(.1)*(p.xz - vec2(1.40, 1.02)), p.y - .42).xzy, vec3(.11, .11, .11), .018), 42.);
  // 弹珠
  put(h, length(p - vec3(mb.xy, 0.)) - MR, 50.);
  return h;
}

vec3 wood(vec3 p, vec3 a, vec3 b, float freq){
  float g = n2(vec2(p.x*freq*.28 + p.z, (p.y + p.z*.3)*freq*2.6)) ;
  float g2 = n2(vec2(p.x*freq*.6, (p.y + p.z)*freq*9.));
  return mix(a, b, smoothstep(.25, .8, g*.7 + g2*.4));
}

Mat material(vec3 p, float m, inout vec3 n, vec3 rd){
  Mat M = mat0(vec3(.5));
  if(m == 1.){
    M.col = vec3(.80, .74, .63)*(.95 + .09*fbm2(p.xy*3.) + .04*n2(p.xy*60.));
    n = normalize(n + .10*vec3(n2(p.xy*24.)-.5, n2(p.xy*24.+9.)-.5, 0.));
    M.rough = .95; M.spec = .05;
  } else if(m == 2.){
    float plank = floor((p.z + 5.)/.55);
    M.col = wood(vec3(p.x + plank*3.7, p.z, plank), vec3(.34, .17, .07), vec3(.56, .32, .14), 2.4);
    M.col *= .82 + .30*h11(plank);
    M.col *= 1. - .5*smoothstep(.015, .0, abs(fract((p.z + 5.)/.55) - .5) - .488);
    M.rough = .45; M.spec = .25; M.refl = .08;
  } else if(m == 3.){
    M.col = wood(p, vec3(.50, .28, .11), vec3(.74, .50, .23), 5.); M.rough = .55; M.spec = .2;
  } else if(m == 4.){
    M.col = wood(p, vec3(.32, .15, .065), vec3(.50, .27, .11), 5.); M.rough = .5; M.spec = .25;
  } else if(m == 5.){
    M.col = vec3(.80, .52, .14); M.rough = .22; M.spec = .8; M.refl = .35;
  } else if(m == 6.){
    M.col = wood(p, vec3(.64, .41, .18), vec3(.86, .64, .32), 7.); M.rough = .5; M.spec = .2;
  } else if(m == 7.){
    M.col = vec3(.62, .40, .11); M.rough = .28; M.spec = .7; M.refl = .25;
  } else if(m >= 10. && m < 16.){
    int i = int(m - 10.);
    vec3 cols[6] = vec3[6](vec3(.96,.66,.02), vec3(.98,.35,.02), vec3(.36,.66,.03), vec3(.02,.55,.60), vec3(.03,.22,.78), vec3(.90,.14,.38));
    M.col = cols[i];
    M.col *= .96 + .08*n2(p.xz*vec2(70.,4.));
    M.rough = .25; M.spec = .6; M.refl = .14;
    float lit = bars[i].w;
    M.emis = cols[i]*lit*.9 + vec3(.25)*lit*lit;
  } else if(m == 20. || m == 21.){
    M.col = m == 20. ? vec3(.03, .36, .72) : vec3(.93, .89, .80); M.rough = .45; M.spec = .3; M.sss = .3;
  } else if(m == 30.){
    M.col = mix(vec3(.05, .19, .03), vec3(.17, .40, .07), n3(p*7.)); M.rough = .35; M.spec = .25; M.sss = .7;
  } else if(m == 31.){
    M.col = vec3(.66, .22, .08)*(.85 + .25*n3(p*14.)); M.rough = .8;
  } else if(m == 32.){
    M.col = vec3(.12, .24, .05);
  } else if(m >= 40. && m < 43.){
    M.col = m == 40. ? vec3(.04, .30, .66) : (m == 41. ? vec3(.93, .62, .04) : vec3(.12, .45, .14));
    M.col *= .9 + .2*n3(p*30.); M.rough = .5; M.spec = .2;
  } else if(m == 50.){
    vec3 q = p - vec3(mb.xy, 0.); q.xy = rot(mb.z)*q.xy; q.yz = rot(.5)*q.yz;
    vec3 u = normalize(q);
    float sw = sin(atan(u.y, u.x)*2. + u.z*5.5);
    float band = smoothstep(.55, .95, sw)*smoothstep(.92, .5, abs(u.z));
    M.col = mix(vec3(.62, .008, .012), vec3(1., .80, .62), band);
    M.rough = .04; M.spec = 1.4; M.refl = .22; M.sss = .9;
    M.emis = vec3(.20, .004, .002)*pow(max(dot(n, -sunD), 0.) + .3*(1. - abs(dot(n, -rd))), 2.);
  }
  return M;
}

vec3 background(vec3 ro, vec3 rd){
  // 只有倒影里看得见：房间里亮着一扇大窗
  vec3 c = mix(vec3(.30, .22, .15), vec3(.62, .62, .66), smoothstep(-.4, .6, rd.y));
  c += vec3(3.0, 2.8, 2.5)*smoothstep(.86, .97, dot(rd, normalize(vec3(.55, .55, .63))));
  return c;
}
`;

const EYE = [0.55, 2.35, 9.0];
let E;
export default {
  w: W, h: H, fps: FPS, dur: T, kind: '一镜循环', audio: null,
  shots: [{ id: 'A', from: 0, to: T, what: '红弹珠被水轮舀起、滚下长轨、敲响六片钢片、回到轮底', view: '全场', hero: '弹珠和整台机关，铺满画面', cam: '跟随', why: '一圈走完回到起点' }],
  events: [{ t: 1.5, what: '出轮' }, { t: 2.3, what: '风车转' }, { t: 2.7, what: '敲第一片' }, { t: 4.95, what: '敲第六片' }],
  async load() { E = engine(W, H, SCENE, { fps: FPS }); },
  draw(ctx, t) {
    E.shoot(ctx, t, (ts) => {
      const m = ball(ts), bs = barState(ts);
      // 镜头轻轻跟着弹珠，跟的是前后 0.9 秒的平均位置，所以很稳，也是周期的
      let fx = 0, fy = 0; for (let k = -8; k <= 8; k++) { const q = ball(ts + k * 0.11); const w = 1 - Math.abs(k) / 9; fx += q[0] * w; fy += q[1] * w; } fx /= 9; fy /= 9;
      const at = [-0.08 + fx * 0.07, 1.45 + (fy - 1.4) * 0.07, 0];
      const bars = new Float32Array(24); BARS.forEach((b, i) => bars.set([b[0], b[1], bs[i][0], bs[i][1]], i * 4));
      return {
        eye: [EYE[0] + fx * 0.06, EYE[1], EYE[2]], at, fov: 24.4, focus: [m[0] * 0.3, m[1] * 0.3 + 1, 0], aperture: 0.045,
        arrays: { bars },
        vars: { mb: [m[0], m[1], roll(ts), 0], wheel: -OM * ts, pin: spin(ts), loopA: (TAU * ts) / T, sunD: norm([0.50, 0.58, 0.64]), sunC: [2.5, 2.12, 1.55], skyC: [0.40, 0.46, 0.60], gndC: [0.34, 0.24, 0.16] },
      };
    }, { n: N, ex: 0.86, vg: 0.42, sat: 1.1 });
  },
};
function norm(v) { const l = Math.hypot(...v); return v.map((x) => x / l); }
