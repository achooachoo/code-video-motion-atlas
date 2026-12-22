// 175 长曝光光绘累积：黑车库里一支光笔沿老爷车的外形走一圈，合笔以后柔光箱亮起显出车漆；车灯一开，车开走了，光画还留在原地。
import { renderer } from './common.js';
import { seg, ease, keys, clamp, lerp, noise } from '/kit/lib.js';
const W = 1920, H = 1080, FPS = 24, DUR = 5.15;
const T0 = 0.22, T1 = 2.05, ON = 3.15, GO = 3.62;

// ── 车的侧面轮廓（米；x 朝车头，y 朝上）──
const arch = (cx) => [4, 30, 60, 90, 120, 150, 176].map((a) => [cx + Math.cos((a * Math.PI) / 180) * 0.47, 0.36 + Math.sin((a * Math.PI) / 180) * 0.47]);
const BODY = [[-2.36, .46], [-2.42, .66], [-2.36, .9], [-2.12, 1.04], [-1.72, 1.1], [-1.4, 1.13], [-1.12, 1.33], [-.78, 1.55], [-.3, 1.68], [.16, 1.69], [.54, 1.6], [.82, 1.39], [1.04, 1.17], [1.18, 1.13], [1.56, 1.12], [2.02, 1.06], [2.29, .94], [2.42, .74], [2.44, .52], [2.36, .38], [2.04, .34], ...arch(1.45), [.9, .3], [.3, .28], [-.6, .28], [-.9, .3], ...arch(-1.45), [-2.04, .36]];
const WIN = [[-1.04, 1.19], [-.74, 1.47], [-.3, 1.58], [.14, 1.59], [.48, 1.51], [.74, 1.33], [.93, 1.17], [.3, 1.16], [-.4, 1.165]];
// 闭合的 Catmull-Rom，按弧长铺点
function smooth(P, per = 10) {
  const out = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[(i - 1 + P.length) % P.length], b = P[i], c = P[(i + 1) % P.length], d = P[(i + 2) % P.length];
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  out.push(out[0]);
  return out;
}
const bodyLine = smooth(BODY), winLine = smooth(WIN);

// 两张有向距离图（上半车身、下半车窗），距离拆成两个字节
const GW = 640, GH = 256;
function sdfImage() {
  const cv = document.createElement('canvas'); cv.width = GW; cv.height = GH * 2;
  const cx = cv.getContext('2d'), im = cx.createImageData(GW, GH * 2);
  [bodyLine, winLine].forEach((L, layer) => {
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const x = -2.8 + (i / (GW - 1)) * 5.6, y = (j / (GH - 1)) * 2.1;
      let best = 1e9, inside = false;
      for (let k = 0; k < L.length - 1; k++) {
        const [ax, ay] = L[k], [bx, by] = L[k + 1], ex = bx - ax, ey = by - ay;
        const u = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const dx = x - ax - ex * u, dy = y - ay - ey * u, d = dx * dx + dy * dy;
        if (d < best) best = d;
        if ((ay > y) !== (by > y) && x < ax + ((y - ay) / (by - ay)) * ex) inside = !inside;
      }
      const d = (inside ? -1 : 1) * Math.sqrt(best), v = Math.round(clamp((d + 0.5) / 2, 0, 1) * 65535), at = ((layer * GH + j) * GW + i) * 4;
      im.data[at] = v >> 8; im.data[at + 1] = v & 255; im.data[at + 2] = 0; im.data[at + 3] = 255;
    }
  });
  cx.putImageData(im, 0, 0);
  return cv;
}

// ── 相机（与着色器一致）──
const EYE = [1.15, 1.2, 7.7], AT = [0.02, 0.74, 0], FOV = 24;
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const Z = unit(sub(AT, EYE)), X = unit(cross(Z, [0, 1, 0])), Y = cross(X, Z), F = (H / 2) / Math.tan((FOV * Math.PI) / 360);
const project = (p) => { const d = sub(p, EYE), q = dot(d, Z); return [W / 2 + (F * dot(d, X)) / q, H / 2 - (F * dot(d, Y)) / q]; };

// ── 光笔的路线：车身 → 车窗 → 后轮 → 前轮 ──
const wheel = (cx) => Array.from({ length: 49 }, (_, i) => { const a = Math.PI / 2 + (i / 48) * Math.PI * 2; return [cx + Math.cos(a) * 0.37, 0.37 + Math.sin(a) * 0.37]; });
// 光笔贴着车身走：深度取该处车身的半宽
const near = (x, y) => (y > 1.13 ? 0.775 - (y - 1.13) * 0.3 : 0.915 * (1 - 0.13 * clamp((Math.abs(x) - 1.55) / 0.9, 0, 1)));
const strokes = [
  { pts: bodyLine.map(([x, y]) => [x, y, near(x, y)]) },
  { pts: winLine.map(([x, y]) => [x, y, near(x, y) + 0.01]) },
  { pts: wheel(-1.45).map(([x, y]) => [x, y, 0.96]) },
  { pts: wheel(1.45).map(([x, y]) => [x, y, 0.96]) },
];
// 手抖：极小的低频起伏；拐弯处走得慢、光弱一些
let total = 0;
strokes.forEach((s, k) => {
  s.pts = s.pts.map((p, i) => [p[0] + noise(i * 0.09 + k * 7) * 0.011, p[1] + noise(i * 0.11 + k * 3 + 40) * 0.011, p[2]]);
  s.from = total;
  s.len = [0];
  for (let i = 1; i < s.pts.length; i++) s.len.push(s.len[i - 1] + Math.hypot(s.pts[i][0] - s.pts[i - 1][0], s.pts[i][1] - s.pts[i - 1][1]));
  total += s.len[s.len.length - 1];
  s.gain = s.pts.map((p, i) => {
    const a = s.pts[Math.max(0, i - 3)], b = s.pts[Math.min(s.pts.length - 1, i + 3)];
    const u = unit([p[0] - a[0], p[1] - a[1], 0.0001]), v = unit([b[0] - p[0], b[1] - p[1], 0.0001]);
    return 0.62 + 0.38 * clamp(dot(u, v), 0, 1) ** 4;
  });
});
const written = (t) => ease.glide(seg(t, T0, T1)) * total;
function penAt(t) {
  const L = written(t);
  for (const s of strokes) if (L <= s.from + s.len[s.len.length - 1]) { const i = Math.max(1, s.len.findIndex((v) => v + s.from >= L)); return s.pts[i]; }
  return strokes[3].pts[strokes[3].pts.length - 1];
}

// ── 车开走：先往后坐一下，再窜出去 ──
const carX = (t) => keys(t, [[GO, 0], [GO + 0.16, -0.07, ease.move], [GO + 1.25, 8.4, (p) => p * p * (0.6 + 0.4 * p)]]);
const squat = (t) => keys(t, [[GO, 0], [GO + 0.2, 0.028, ease.arrive], [GO + 0.7, 0.012, ease.move]]);
const shake = (t) => (t > ON && t < GO + 0.4 ? Math.sin(t * 71) * 0.0035 : 0);
const lamps = (t) => (t < ON ? 0 : t < ON + 0.07 ? 0.8 : t < ON + 0.13 ? 0.05 : 1);
const reveal = (t) => ease.move(seg(t, T1 + 0.06, T1 + 0.75));

const scene = {
  pre: `
#define STEPS 190
#define STEPK .82
#define FAR 40.
#define SHFAR 6.
#define SHK 9.
#define AOS .55
#define EPS .00035
#define SHOFF .012
#define REFLECT
uniform float T, carX, squat, rev, lamp, penI, bob; uniform vec3 pen; uniform sampler2D sdf;
#define SUN vec3(-.35,.82,.45)
#define SUNC (vec3(1.25,1.16,1.08)*rev)
#define SKYC (vec3(.16,.19,.27)*(rev*.9+.012))
#define GNDC (vec3(.07,.055,.05)*(rev*.9+.012))
`,
  body: `
float texel(int i,int j){ vec4 c=texelFetch(sdf,ivec2(i,j),0); return (c.r*65280.+c.g*255.)/65535.*2.-.5; }
float sd2(vec2 p,int layer){
  vec2 u=vec2((p.x+2.8)/5.6*639.,p.y/2.1*255.); vec2 c=clamp(u,vec2(0),vec2(638.99,254.99)); ivec2 i=ivec2(c); vec2 f=c-vec2(i); int o=layer*256;
  float d=mix(mix(texel(i.x,i.y+o),texel(i.x+1,i.y+o),f.x),mix(texel(i.x,i.y+1+o),texel(i.x+1,i.y+1+o),f.x),f.y);
  return d+length((u-c)*vec2(5.6/639.,2.1/255.));
}
float slab(float s,float z,float w,float r){ vec2 d=vec2(s+r,abs(z)-w+r); return min(max(d.x,d.y),0.)+length(max(d,0.))-r; }
vec3 carP(vec3 p){ p.x-=carX; p.y-=bob; p.xy-=vec2(-1.45,.36); p.xy=rot(-squat)*p.xy; p.xy+=vec2(-1.45,.36); return p; }
vec2 car(vec3 w){
  vec2 r=vec2(1e9,0); vec3 p=carP(w);
  float s=sd2(p.xy,0); float taper=1.-.13*smoothstep(1.55,2.45,abs(p.x));
  float low=slab(max(s,p.y-1.13),p.z,.9*taper,.2);
  float up=slab(max(s,1.04-p.y),p.z,.76-max(p.y-1.13,0.)*.3,.16);
  add(r,min(low,up),10.);
  for(int i=Z;i<2;i++){ float cx=i==0?-1.45:1.45; vec2 q=p.xy-vec2(cx,.36); float rr=length(q);
    float fd=slab(max(max(rr-.64,.46-rr),.3-p.y),abs(p.z)-.83,.15,.07); add(r,fd,10.);
    vec3 wq=vec3(w.x-carX-cx,w.y-.37,abs(w.z)-.8);
    add(r,length(vec2(length(wq.xy)-.255,wq.z))-.115,11.);
    add(r,max(length(vec3(wq.xy,(wq.z-.01)*2.4))-.21,-wq.z-.05),12.); }
  add(r,cap(vec3(p.x,p.y,abs(p.z)),vec3(-2.2,.8,.9*.93),vec3(2.2,.8,.9*.93),.016),12.);
  add(r,cap(vec3(p.x-2.45,p.y-.47,p.z),vec3(0,0,-.74),vec3(0,0,.74),.085),12.);
  add(r,cap(vec3(p.x+2.43,p.y-.47,p.z),vec3(0,0,-.78),vec3(0,0,.78),.085),12.);
  vec3 h=vec3(p.x-2.27,p.y-.86,abs(p.z)-.56);
  add(r,sdSphere(h,.135),13.); add(r,torus(vec3(h.y,h.x-.085,h.z),vec2(.12,.022)),12.);
  add(r,sdSphere(vec3(p.x+2.36,p.y-.86,abs(p.z)-.62),.075),14.);
  add(r,cap(vec3(p.x-1.02,p.y-1.2,abs(p.z)-.78),vec3(0),vec3(-.05,.07,.1),.025),12.);
  return r;
}
vec2 map(vec3 p){
  vec2 r=vec2(p.y,1.);
  add(r,p.z+3.6-.035*smoothstep(.0,.3,abs(fract(p.y/.24)-.5)),2.);
  { float bd=sdBox(p-vec3(carX,1.,0),vec3(2.75,1.05,1.15)); if(bd<.25){ vec2 c=car(p); if(c.x<r.x) r=c; } else r.x=min(r.x,bd); }
  return r;
}
// 黑车库里只有两条长柔光箱，亮起来时从左向右扫过车身
vec3 sky(vec3 rd){
  vec3 c=vec3(.004,.005,.008);
  float a=atan(rd.x,rd.z), sweep=mix(-2.6,0.,rev);
  float top=smoothstep(.05,0.,abs(rd.y-.42)-.075)*smoothstep(1.5,1.1,abs(a-sweep*.8-.1));
  float side=smoothstep(.04,0.,abs(a-sweep+1.15)-.13)*smoothstep(.02,.08,rd.y)*smoothstep(.75,.55,rd.y);
  float rim=smoothstep(.03,0.,abs(a-2.35)-.1)*smoothstep(.0,.05,rd.y)*smoothstep(.6,.4,rd.y);
  return c+rev*(top*vec3(7.,6.7,6.3)+side*vec3(3.5,3.9,4.6)+rim*vec3(4.,3.2,2.4));
}
Surf surface(vec3 p,int id,vec3 n){
  Surf s=S(lin(vec3(.5)),.5);
  if(id==1){
    float wet=smoothstep(.5,.62,fbm(p.xz*.75+3.));
    s.al=lin(vec3(.17,.175,.19))*(.7+.6*fbm(p.xz*6.))*(1.-.5*wet); s.rough=mix(.5,.05,wet); s.refl=mix(.045,.3,wet);
    // 车灯打在地上
    for(int i=Z;i<2;i++){ vec3 l=vec3(2.4+carX,.86,i==0?.56:-.56); vec3 d=p-l; float dd=length(d);
      s.emi+=lin(vec3(1.,.86,.62))*lamp*smoothstep(.86,.985,dot(d/dd,normalize(vec3(1.,-.2,0))))*5./(1.+dd*dd*.22)*(.25+s.al*14.); }
  }
  else if(id==2){ float g=fbm(p.xy*3.); s.al=lin(vec3(.095,.11,.13))*(.75+.5*g); s.rough=.45; s.metal=.3; }
  else{
    vec3 q=carP(p);
    if(id==10){
      s.al=lin(vec3(.74,.03,.08)); s.rough=.12; s.refl=.035;
      float w=sd2(q.xy,1); bool side=abs(n.z)>.45&&q.y>1.14;
      bool screen=n.x>.4&&q.y>1.18&&q.y<1.52&&q.x>.5&&abs(q.z)<.58;
      bool rear=n.x<-.4&&q.y>1.2&&q.y<1.5&&q.x<-.8&&abs(q.z)<.5;
      if((side&&w<0.&&abs(q.x+.08)>.045)||screen||rear){ s.al=lin(vec3(.04,.07,.1)); s.rough=.03; s.refl=.16; }
      else if(side&&abs(w)<.028){ s.al=vec3(.85); s.metal=1.; s.rough=.12; }
      // 车门缝和发动机盖缝
      float seam=min(abs(q.x-.98),abs(q.x+.62)); if(seam<.008&&q.y>.34&&q.y<1.12&&abs(n.z)>.5) s.al*=.2;
      if(n.x>.55&&q.y<.76&&q.y>.55&&abs(q.z)<.42){ s.al=vec3(.8)*(.25+.75*step(.4,fract(q.y*22.))); s.metal=1.; s.rough=.2; }
    }
    else if(id==11){ s.al=lin(vec3(.06)); s.rough=.55; float rr=length(vec2(p.x-carX-sign(p.x-carX)*1.45,p.y-.37)); if(abs(rr-.235)<.035&&abs(p.z)>.87){ s.al=lin(vec3(.9,.88,.82)); s.rough=.35; } }
    else if(id==12){ s.al=vec3(.82,.83,.86); s.metal=1.; s.rough=.14; s.refl=.3; }
    else if(id==13){ s.al=lin(vec3(.5,.52,.55)); s.rough=.05; s.refl=.2; s.emi=lin(vec3(1.,.9,.68))*lamp*14.; }
    else if(id==14){ s.al=lin(vec3(.6,.02,.02)); s.rough=.1; s.emi=vec3(1.,.02,.01)*lamp*3.; }
  }
  // 光笔本身也照亮车和地
  vec3 d=pen-p; float dd=dot(d,d);
  s.emi+=s.al*vec3(.22,.62,1.)*penI*max(dot(n,d/sqrt(dd)),0.)*.24/(dd+.12);
  return s;
}
void camRay(vec2 px,out vec3 ro,out vec3 rd){ pinhole(px,vec3(${EYE}),vec3(${AT}),${FOV}.,.012,7.6,ro,rd); }
vec3 atmos(vec3 col,vec3 ro,vec3 rd,float t,vec2 px){ return col; }`,
};

let R, P, SDF, layer, lc;
const vars = (t) => {
  const p = penAt(t), on = t > T0 && t < T1;
  return { T: t, carX: carX(t), squat: squat(t), bob: shake(t), rev: reveal(t), lamp: lamps(t), penI: on ? 1 : 0, pen: [p[0], p[1], p[2] + 0.05], sdf: SDF };
};

// 长曝光：走过的路一直留在底片上。mirror 画地面上的倒影
function paint(c, t, mirror) {
  const L = written(t), m = (p) => project([p[0], mirror ? -p[1] : p[1], p[2]]);
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [wide, color] of [[26, 'rgba(20,100,255,.045)'], [13, 'rgba(30,140,255,.14)'], [6, 'rgba(80,195,255,.75)'], [2.4, 'rgba(225,248,255,.95)']]) {
    c.strokeStyle = color; c.lineWidth = wide;
    for (const s of strokes) {
      let n = 0; while (n < s.pts.length && s.from + s.len[n] <= L) n++;
      for (let i = 0; i < n - 1; i += 4) {
        c.globalAlpha = s.gain[Math.min(i + 2, s.gain.length - 1)];
        c.beginPath();
        for (let k = i; k <= Math.min(i + 4, n - 1); k++) { const [x, y] = m(s.pts[k]); k === i ? c.moveTo(x, y) : c.lineTo(x, y); }
        c.stroke();
      }
    }
  }
  c.globalAlpha = 1;
}
function trails(c, t, mirror) {
  if (t <= GO + 0.1) return;
  const lines = [[-2.42, .86, .62, [255, 40, 30]], [-2.42, .86, -.62, [190, 22, 18]], [2.4, .86, .56, [255, 214, 150]], [2.4, .86, -.56, [190, 150, 100]]];
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [wide, a] of [[30, .05], [15, .15], [7, .7], [3, 1]]) for (const [x, y, z, col] of lines) {
    c.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${a})`; c.lineWidth = wide; c.beginPath();
    for (let u = GO + 0.1, first = true; u <= t + 1e-6; u += 1 / 96, first = false) {
      const yy = y + Math.sin(u * 47 + z * 3) * 0.006 - (x < 0 ? squat(u) * 1.2 : 0);
      const [sx, sy] = project([x + carX(u), mirror ? -yy : yy, z]); first ? c.moveTo(sx, sy) : c.lineTo(sx, sy);
    }
    c.stroke();
  }
}
// 车灯的光晕和一道横向耀斑
function flare(ctx, t) {
  const k = lamps(t); if (!k || carX(t) > 5) return;
  for (const [z, s] of [[0.56, 1], [-0.56, 0.45]]) {
    const [x, y] = project([2.4 + carX(t), 0.86, z]), r = 150 * s;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,250,232,${0.95 * k * s})`); g.addColorStop(0.12, `rgba(255,222,160,${0.55 * k * s})`); g.addColorStop(0.45, `rgba(255,190,110,${0.12 * k * s})`); g.addColorStop(1, 'rgba(255,170,90,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    const h = ctx.createLinearGradient(x - 3 * r, y, x + 3 * r, y);
    h.addColorStop(0, 'rgba(255,200,130,0)'); h.addColorStop(0.5, `rgba(255,232,190,${0.55 * k * s})`); h.addColorStop(1, 'rgba(255,200,130,0)');
    ctx.fillStyle = h; ctx.fillRect(x - 3 * r, y - 1.5, 6 * r, 3);
  }
}
function penHead(ctx, t) {
  if (t <= T0 || t >= T1 + 0.05) return;
  const [x, y] = project(penAt(t)), k = 1 - seg(t, T1 - 0.02, T1 + 0.05);
  const g = ctx.createRadialGradient(x, y, 0, x, y, 70);
  g.addColorStop(0, `rgba(255,255,255,${k})`); g.addColorStop(0.09, `rgba(210,242,255,${0.9 * k})`); g.addColorStop(0.3, `rgba(60,160,255,${0.3 * k})`); g.addColorStop(1, 'rgba(20,90,255,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 70, y - 70, 140, 140);
  ctx.strokeStyle = `rgba(190,230,255,${0.5 * k})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 62, y); ctx.lineTo(x + 62, y); ctx.moveTo(x, y - 34); ctx.lineTo(x, y + 34); ctx.stroke();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '黑车库', from: 0, to: DUR, what: '光笔描车，柔光显车，车开走只剩光画', hero: '樱桃红老爷车', cam: '停', why: '长曝光要求机位不动' }],
  events: [{ t: T0, what: '光笔起笔' }, { t: T1, what: '合笔，柔光亮起' }, { t: ON, what: '车灯亮' }, { t: GO, what: '车开走' }],
  async load() {
    R = renderer(W, H); P = R.compile(scene); SDF = R.G.image(sdfImage());
    layer = document.createElement('canvas'); layer.width = W; layer.height = H; lc = layer.getContext('2d');
  },
  draw(ctx, t) {
    R.shoot(ctx, t, P, vars, { samples: 20, shutter: 0.5, exposure: 1.0, vignette: 0.3, bloom: 0.55, cut: 0.95, sat: 1.08 });
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // 倒影：同一条路线翻到地面以下，糊一点、暗一点
    lc.clearRect(0, 0, W, H); lc.globalCompositeOperation = 'lighter'; paint(lc, t, true); trails(lc, t, true);
    ctx.globalAlpha = 0.3; ctx.filter = 'blur(7px)'; ctx.drawImage(layer, 0, 0); ctx.filter = 'none'; ctx.globalAlpha = 1;
    paint(ctx, t, false); trails(ctx, t, false); penHead(ctx, t); flare(ctx, t);
    ctx.restore();
  },
};
