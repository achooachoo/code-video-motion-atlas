// 042 并列分屏：两颗鸡蛋同一时刻、同一高度落下。左边裸蛋摔开，右边裹了气泡膜的弹起来。
import { ray } from './ray.js';
import { seg, ease, keys, clamp, text } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 4.9;
const DROP = 0.85, HIT = 1.95;        // 松手、落地（慢放：真实 0.45 秒拉成 1.1 秒）
const H0 = 2.62;                      // 蛋心离地高度
const CB = 0.65, CW = 0.92;           // 触地时蛋心高度：裸蛋、裹膜

const SCENE = `
uniform float SIDE, EY, TILT, SQ, TAU, OPEN;
const float CB = .65;
bool NOWRAP = false;
vec3 BACK(){ return SIDE<.5 ? vec3(.93,.56,.02) : vec3(.015,.19,.70); }
float sdEgg(vec3 p, float r){ vec3 q=p; q.xz *= 1. + .15*clamp(p.y/(r*1.3),-1.,1.); return sdEll(q, vec3(r, r*1.3, r))*.9; }
// 气泡：按“绕一圈的弧长 × 高度”排成六角格
float bubbles(vec3 p){ vec2 q = vec2(atan(p.z,p.x)*.66, p.y)/vec2(.19,.165); q.x += .5*mod(floor(q.y),2.); vec2 f = fract(q)-.5; float d=length(f*vec2(1.,.87)); return sqrt(max(0.,.19-d*d))*.13; }
vec3 wrapLocal(vec3 p){ vec3 q = p - vec3(0.,EY,0.); q.xy = rot(TILT)*q.xy; q.y /= 1.-SQ; q.xz /= 1.+SQ*.55; return q; }
vec3 halfPos(float k){ return k<.5 ? vec3(-1.02, .34, .05) : vec3(.82, .40, -.45); }
float shellHalf(vec3 p, float k){           // k=0 上半壳，1 下半壳
  float e = 1.-exp(-TAU*3.6), arc = sin(min(TAU*2.4,3.1416))*(k<.5?.75:.35);
  vec3 c = mix(vec3(0.,CB,0.), halfPos(k), e) + vec3(0.,arc,0.);
  vec3 q = p-c; q.xy = rot((k<.5 ? -2.55 : .38)*e)*q.xy; q.yz = rot((k<.5 ? .25 : -.5)*e)*q.yz;
  float a = atan(q.z,q.x), jag = .085*(abs(fract(a*1.75)-.5)*2.-.5) + .04*sin(a*5.+1.);
  float sh = abs(sdEgg(q, .5)) - .022;
  return max(sh, k<.5 ? -(q.y-.02-jag) : (q.y-.02-jag))*.85;
}
vec2 map(vec3 p){
  vec2 r = vec2(smin(p.y, p.z+3.6, 1.6), 1.);
  // 高度尺
  vec3 q = p - vec3(-1.66, 1.75, -1.0); U(r, sdRBox(q, vec3(.055, 1.75, .04), .02), 9.);
  float tick = mod(p.y, .5)-.25; U(r, sdRBox(vec3(q.x-.12, tick, q.z), vec3(.09,.022,.035), .01) + step(3.45,p.y)*9., 10.);
  // 夹子
  float gap = (SIDE<.5 ? .52 : .74) + OPEN*.55;
  float hy = ${H0.toFixed(2)};
  for(int s=0;s<2;s++){ float sx = s==0?-1.:1.;
    vec3 c = p - vec3(sx*gap, hy, 0.);
    U(r, sdRBox(c, vec3(.07,.2,.2), .06), 5.);
    U(r, sdCap(p, vec3(sx*gap,hy,0.), vec3(sx*(gap+.34),hy+.55,0.), .055), 5.);
    U(r, sdCap(p, vec3(sx*(gap+.34),hy+.55,0.), vec3(sx*(gap+.34),hy+3.,0.), .055), 5.);
  }
  if(SIDE<.5){
    if(TAU<0.){ vec3 e = p-vec3(0.,EY,0.); e.xy = rot(TILT)*e.xy; U(r, sdEgg(e,.5), 2.); }
    else {
      float bound = length(p-vec3(0.,.5,0.)) - 3.;
      if(bound<.5){
        U(r, shellHalf(p,0.), 2.); U(r, shellHalf(p,1.), 2.);
        // 蛋清：边缘不规则地摊开
        float a = atan(p.z-.12, p.x), grow = 1.-exp(-TAU*3.4);
        float rad = .25 + grow*(1.12 + .24*sin(3.*a+.6) + .16*sin(5.*a+2.3) + .09*sin(11.*a));
        float d2 = length(p.xz-vec2(0.,.12)) - rad;
        float top = .014 + .085*smoothstep(0.,-.42,d2);
        U(r, smax(d2, p.y-top, .05)*.75, 6.);
        // 蛋黄：落下后抖几下
        float w = exp(-TAU*4.2)*cos(TAU*20.);
        vec3 yc = vec3(.06+.12*grow, .24-.05*w, .34+.16*grow);
        U(r, sdEll(p-yc, vec3(.40+.07*w, .25-.08*w, .40+.07*w))*.9, 7.);
        // 溅点和碎壳
        float st = TAU*.55;
        for(int i=0;i<14;i++){ float fi=float(i);
          float an = fi*2.4 + h11(fi)*.9, sp = .9+2.3*h11(fi+3.), up = 1.1+2.4*h11(fi+7.);
          vec3 v = vec3(cos(an)*sp, up, sin(an)*sp*.7);
          float tl = (v.y + sqrt(v.y*v.y + 2.*9.*.3))/9.;                 // 落回地面的时刻
          float tt = min(st, tl);
          vec3 c = vec3(cos(an)*.3, .3, .12+sin(an)*.25) + v*tt - vec3(0.,4.5*tt*tt,0.);
          c.y = max(c.y, .012);
          float rr = .028+.045*h11(fi+11.);
          if(i<9){ vec3 d = p-c; if(st>=tl) d.y*=2.6; U(r, (length(d)-rr*(st>=tl?1.5:1.))*.6, i<3?7.:6.); }
          else { vec3 d = p-c; d.xy = rot(an + min(st,tl)*9.)*d.xy; d.yz = rot(min(st,tl)*6.)*d.yz; if(st>=tl){ d=p-c-vec3(0.,.012,0.); d.xz=rot(an)*d.xz; }
            U(r, sdRBox(d, vec3(rr*2.1,.012,rr*1.5), .008), 2.); }
        }
      }
    }
  } else {
    vec3 e = wrapLocal(p);
    float shrink = min(1.-SQ, 1.);
    U(r, sdEgg(e,.5)*shrink, 2.);
    if(!NOWRAP){
      float d = sdEgg(e,.72) - bubbles(e)*step(abs(sdEgg(e,.72)),.12);
      U(r, d*shrink*.7, 3.);
      U(r, max(sdEgg(e,.72)-.052, abs(e.y+.06)-.1)*shrink, 4.);       // 一圈胶带
    }
  }
  return r;
}
Mt material(float id, vec3 p, vec3 n){
  if(id<1.5){ Mt m = mt(BACK(), .85); m.s=.25; return m; }
  if(id<2.5){ vec3 c = vec3(.58,.24,.095); c *= .9 + .2*fbm3(p*7.); c = mix(c, vec3(.28,.10,.04), smoothstep(.73,.8,vn(p*38.))*.55);
    Mt m = mt(c, .48); m.s=.9; return m; }
  if(id<3.5){ Mt m = mt(vec3(.75,.85,.95), .1); m.s=1.4; return m; }
  if(id<4.5){ Mt m = mt(vec3(.62,.36,.12), .22); m.s=1.; return m; }
  if(id<5.5){ Mt m = mt(vec3(.55,.57,.62), .28); m.m=.9; return m; }
  if(id<6.5){ Mt m = mt(mix(BACK(), vec3(.92,.9,.82), SIDE<.5?.46:.5), .06); m.s=2.2; return m; }
  if(id<7.5){ Mt m = mt(vec3(.95,.27,.0), .12); m.s=1.3; m.e=vec3(.10,.022,0.); return m; }
  if(id<9.5){ return mt(vec3(.85,.85,.83), .5); }
  return mt(vec3(.55,.02,.01), .45);
}
vec3 env(vec3 rd, vec3 p){
  vec3 c = mix(BACK()*.55, vec3(.72,.76,.82), smoothstep(-.05,.65,rd.y));
  c += smoothstep(.90,.965,dot(rd, normalize(vec3(-.55,.62,.55))))*vec3(3.2);
  c += smoothstep(.93,.98,dot(rd, normalize(vec3(.75,.35,.5))))*vec3(1.2);
  return c;
}
vec3 sunDir(){ return normalize(vec3(-.55,.78,.46)); }
vec3 sunCol(){ return vec3(1.30,1.22,1.08); }
vec3 skyCol(){ return vec3(.42,.45,.52); }
vec3 gndCol(){ return BACK()*.22 + vec3(.14); }
vec3 background(vec3 ro, vec3 rd){ return BACK(); }
// 气泡膜是半透明的：穿过去再看一眼里面的蛋
bool through(float id, vec3 p, vec3 rd, out vec3 ro2, out vec3 d2){
  if(id<2.5 || id>3.5) return false;
  vec3 n = normalAt(p, .002); d2 = rd; ro2 = p + refract(rd, n, .93)*.03; NOWRAP = true; return true;
}
vec3 blend(vec3 front, vec3 behind, vec3 p, vec3 rd){
  NOWRAP = false;
  vec3 n = normalAt(p, .002);
  float fr = pow(1.-max(dot(n,-rd),0.),2.);
  float bub = smoothstep(.0,.05,bubbles(wrapLocal(p)));
  return mix(behind*vec3(.93,.97,1.), front, .16 + .5*fr + .10*bub) + fr*.12;
}`;

let R;
// 各时刻的状态。慢放下的自由落体：先慢后快
const fallY = (t, ground) => (t < DROP ? H0 : H0 - (H0 - ground) * Math.min(1, ((t - DROP) / (HIT - DROP)) ** 2));
const hop = (tau, t0, dur, h) => (tau > t0 && tau < t0 + dur ? h * 4 * ((tau - t0) / dur) * (1 - (tau - t0) / dur) : 0);
function wrapped(t) {
  const tau = t - HIT;
  const squash = (c, a) => a * Math.exp(-(((tau - c) / 0.07) ** 2));
  const sq = tau < -0.1 ? 0 : squash(0.04, 0.27) + squash(0.83, 0.13) + squash(1.24, 0.05);
  const up = hop(tau, 0.06, 0.76, 0.66) + hop(tau, 0.86, 0.38, 0.17) + hop(tau, 1.27, 0.18, 0.035);
  const tilt = tau < 0 ? 0 : -0.3 * Math.sin(tau * 5.6) * Math.exp(-tau * 1.15);
  const y = tau < 0 ? fallY(t, CW) : CW * (1 - sq) + up;
  return { EY: y, SQ: sq, TILT: tilt, TAU: tau };
}

function pill(ctx, x, y, label, mark, a) {
  ctx.save(); ctx.font = '800 60px "HarmonyOS Sans SC","Noto Sans SC",sans-serif';
  const w = ctx.measureText(label).width + 90 + (mark ? 92 * Math.min(1, a * 1.6) : 0);
  ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 52, w, 104, 52); ctx.fill();
  ctx.restore();
  text(ctx, label, x - w / 2 + 45, y + 22, { size: 60, weight: 800, fill: '#1d1b20', family: '"HarmonyOS Sans SC","Noto Sans SC",sans-serif' });
  if (mark && a > 0) {
    const cx = x + w / 2 - 60, s = a < 1 ? 1 + (1 - a) * 0.8 : 1;
    ctx.save(); ctx.translate(cx, y); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, a * 2);
    ctx.fillStyle = mark === 'x' ? '#e23b2e' : '#1fa45a'; ctx.beginPath(); ctx.arc(0, 0, 38, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    if (mark === 'x') { ctx.moveTo(-14, -14); ctx.lineTo(14, 14); ctx.moveTo(14, -14); ctx.lineTo(-14, 14); }
    else { ctx.moveTo(-18, 1); ctx.lineTo(-5, 15); ctx.lineTo(19, -13); }
    ctx.stroke(); ctx.restore();
  }
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '两路对照',
  shots: [{ id: '对照', from: 0, to: DUR, what: '两颗蛋同时松手、同时落地，结果不同', view: '主角', hero: '鸡蛋和蛋液', cam: '停', why: '两边机位完全一样才好比' }],
  events: [{ t: DROP, what: '松手' }, { t: HIT, what: '落地' }, { t: 2.8, what: '弹起落回' }, { t: 3.7, what: '打勾打叉' }],
  async load() { R = ray(W, H, SCENE, { steps: 110, stepk: 0.85, far: 30, shsteps: 36, shk: 11, shfar: 6, aor: 0.3, through: true }); },
  shutter: () => 8,
  draw(ctx, t) {
    const hitT = t - HIT;
    const shake = hitT > 0 ? Math.exp(-hitT * 13) * Math.sin(hitT * 70) * 0.035 : 0;
    const cam = { RO: [0, 3.05 + shake, keys(t, [[0, 9.3], [HIT, 9.0, ease.glide], [DUR, 8.65, ease.glide]])], TA: [0, 1.18 + shake, 0], FOV: 28.6, T: t };
    const open = seg(t, DROP - 0.04, DROP + 0.09, ease.arrive) - (t < DROP ? 0.05 * seg(t, DROP - 0.35, DROP - 0.05) : 0);
    const jitterT = t < DROP ? Math.sin(t * 38) * 0.012 * seg(t, 0.3, DROP) : 0;
    const w = wrapped(t);
    R.view([0, 0, 960, H], { ...cam, SIDE: 0, EY: fallY(t, CB), TILT: jitterT, SQ: 0, TAU: t - HIT, OPEN: open });
    R.view([960, 0, 960, H], { ...cam, SIDE: 1, ...w, TILT: w.TILT + jitterT, OPEN: open });
    ctx.drawImage(R.canvas, 0, 0);
    ctx.fillStyle = '#fff'; ctx.fillRect(954, 0, 12, H);
    // 同一只秒表管两边
    const tq = Math.round(t * 24) / 24;
    const real = tq < DROP ? 0 : tq < HIT ? (0.45 * (tq - DROP)) / (HIT - DROP) : 0.45 + (tq - HIT) * 0.42;
    const tx = 960;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8; ctx.fillStyle = '#17161c'; ctx.beginPath(); ctx.roundRect(tx - 200, 36, 400, 104, 52); ctx.fill(); ctx.restore();
    text(ctx, '慢放', tx - 165, 102, { size: 40, weight: 700, fill: '#ffc93c' });
    text(ctx, real.toFixed(2) + ' 秒', tx + 165, 109, { size: 60, weight: 700, fill: '#fff', align: 'right', family: '"Bahnschrift","HarmonyOS Sans SC",sans-serif' });
    const m = seg(t, 3.55, 3.85, ease.linear), m2 = seg(t, 3.75, 4.05, ease.linear);
    pill(ctx, 480, 1018, '裸蛋', 'x', m);
    pill(ctx, 1440, 1018, '裹气泡膜', 'v', m2);
  },
};
