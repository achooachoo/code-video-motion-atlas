// 009 逐字打出：绣花机在牛仔布上一个字一个字绣出一句话。针就是光标。
import { engine } from '/film/rm.js';
import { seg, ease, clamp, lerp, hash } from '/kit/lib.js';

const DUR = 5.25, TEXT = '早点回家，饭热着。';
const CH = [...TEXT], N = CH.length, CELL = 400, W0 = 0.66, HALF = (N * W0) / 2, ZH = 0.396;
// 每个字的起止时刻；逗号后停一下
const SPAN = [];
{ let t = 0.30; for (const c of CH) { const punct = '，。'.includes(c), d = punct ? 0.17 : 0.40; SPAN.push([t, t + d]); t += d + (c === '，' ? 0.42 : 0); } }
const END = SPAN[N - 1][1];
const cellX = (i) => -HALF + (i + 0.5) * W0;

// 当前绣到第几个字、字内进度
function progress(t) {
  let i = 0; while (i < N - 1 && t >= SPAN[i + 1][0]) i++;
  return { i, f: clamp((t - SPAN[i][0]) / (SPAN[i][1] - SPAN[i][0])), gap: t > SPAN[i][1] };
}
function needle(t) {
  const x = (i, f) => cellX(i) + (f - 0.5) * W0;
  const z = (i, f) => (CH[i] === '，' || CH[i] === '。' ? 0.14 * Math.sin(Math.PI * clamp(f)) : 0);
  const p = progress(t);
  let nx = x(p.i, p.f), nz = z(p.i, p.f), run = 1;
  if (t < SPAN[0][0]) { nx = x(0, 0); nz = 0; run = 0; }
  else if (p.gap && p.i < N - 1) { const k = seg(t, SPAN[p.i][1], SPAN[p.i + 1][0], ease.move); nx = lerp(x(p.i, 1), x(p.i + 1, 0), k); nz = lerp(z(p.i, 1), z(p.i + 1, 0), k); run = SPAN[p.i + 1][0] - SPAN[p.i][1] > 0.2 ? 0 : 1; }
  const stop = seg(t, END, END + 0.12);
  const lift = seg(t, END + 0.08, END + 0.75, ease.glide);
  const phase = t * 2 * Math.PI * 8.5;
  const tip = (run && t < END ? 0.155 - 0.175 * Math.cos(phase) : 0.30) + 0.0 * stop;
  return { x: nx, z: nz, tip, lift };
}

async function makeText() {
  const font = '900 372px "Noto Serif SC","Source Han Serif SC","Microsoft YaHei",serif';
  await document.fonts.load(font, TEXT);
  const W = N * CELL, H = 480, cv = document.createElement('canvas'); cv.width = W; cv.height = H * 2;
  const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, H, W, H);
  const tmp = document.createElement('canvas'); tmp.width = CELL; tmp.height = H;
  const m = tmp.getContext('2d', { willReadFrequently: true });
  const line = (x0, y0, x1, y1, w, style, off = 0) => { g.strokeStyle = style; g.lineWidth = w; g.beginPath(); g.moveTo(x0 + off, y0 + off + H * 0); g.lineTo(x1 + off, y1 + off); g.stroke(); };
  g.lineCap = 'round';
  CH.forEach((c, i) => {
    m.clearRect(0, 0, CELL, H); m.font = font; m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillStyle = '#000'; m.fillText(c, CELL / 2, H / 2 + 14);
    const A = m.getImageData(0, 0, CELL, H).data, inside = (x, y) => x >= 0 && y >= 0 && x < CELL && y < H && A[((y | 0) * CELL + (x | 0)) * 4 + 3] > 128;
    // 斜着走针：一行一行从左往右排，每行折返
    const a = (64 * Math.PI) / 180, dx = Math.cos(a), dy = -Math.sin(a), nx = -dy, ny = dx, stitches = [];
    let row = 0;
    for (let off = -330; off <= 330; off += 14, row++) {
      const list = [], cx = CELL / 2 + nx * off, cy = H / 2 + ny * off;
      let start = null;
      for (let s = -340; s <= 340; s += 2) {
        const on = inside(cx + dx * s, cy + dy * s);
        const len = start === null ? 0 : s - start;
        const cut = len >= 40 + (row % 3) * 4;
        if (on && start === null) start = s;
        else if (start !== null && (!on || cut)) { if (s - start > 3) list.push([cx + dx * start, cy + dy * start, cx + dx * (s - 2), cy + dy * (s - 2)]); start = on ? s : null; }
      }
      if (row % 2) list.reverse();
      stitches.push(...list);
    }
    const ox = i * CELL;
    stitches.forEach(([x0, y0, x1, y1], k) => {
      const f = k / stitches.length, ord = Math.round(((i + f * 0.94) / N) * 255), h = hash(i, k);
      line(ox + x0, y0 + H, ox + x1, y1 + H, 19, `rgb(${ord},${ord},${ord})`);
      line(ox + x0 + 7, y0 + 9, ox + x1 + 7, y1 + 9, 14, 'rgba(5,10,30,0.45)');
      line(ox + x0, y0, ox + x1, y1, 16, 'rgb(150,70,12)');
      const mx = (x0 + x1) / 2 + ox, my = (y0 + y1) / 2, l = Math.hypot(x1 - x0, y1 - y0) || 1, px = -(y1 - y0) / l, py = (x1 - x0) / l;
      const gr = g.createLinearGradient(mx - px * 7, my - py * 7, mx + px * 7, my + py * 7);
      const L = 0.9 + 0.2 * h, col = (r, gg, b) => `rgb(${(r * L) | 0},${(gg * L) | 0},${(b * L) | 0})`;
      gr.addColorStop(0, col(120, 52, 6)); gr.addColorStop(0.28, col(246, 160, 48)); gr.addColorStop(0.5, col(255, 214, 122)); gr.addColorStop(1, col(140, 66, 10));
      line(ox + x0, y0, ox + x1, y1, 12.5, gr);
      for (const [u, c2] of [[-0.5, 'rgba(90,36,0,0.55)'], [0.5, 'rgba(90,36,0,0.55)']]) { const ex = u < 0 ? x0 : x1, ey = u < 0 ? y0 : y1; g.fillStyle = c2; g.beginPath(); g.arc(ox + ex, ey, 4.2, 0, 7); g.fill(); }
      line(mx - (x1 - x0) * 0.22 - 1.5, my - (y1 - y0) * 0.22 - 1.5, mx + (x1 - x0) * 0.22 - 1.5, my + (y1 - y0) * 0.22 - 1.5, 3.4, 'rgba(255,248,224,0.9)');
    });
    // 收边：沿字形走一圈小针脚
    const ord = Math.round(((i + 0.97) / N) * 255);
    for (const [layerY, w, style] of [[H, 14, `rgb(${ord},${ord},${ord})`], [0, 6.5, 'rgb(224,122,30)'], [0, 2.2, 'rgb(255,214,130)']]) {
      g.save(); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = style; g.lineWidth = w;
      if (layerY === 0) g.setLineDash([17, 6]);
      g.globalCompositeOperation = layerY ? 'darken' : 'source-over';
      g.beginPath(); g.rect(ox, layerY, CELL, H); g.clip(); g.strokeText(c, ox + CELL / 2, layerY + H / 2 + 14); g.restore();
    }
  });
  return cv;
}

const scene = `
const float HALF=2.97, ZH=.396;
float twill(vec2 p){ float d=(p.x+p.y*1.05)*62.; float rib=abs(fract(d/6.2832*1.)-.5)*2.;
  float warp=vn(vec2(p.x*210.,p.y*26.)), weft=vn(vec2(p.x*26.,p.y*210.));
  return rib*.55+warp*.35+weft*.20; }
float fold(vec2 p){ return .045*sin(p.x*1.1+1.3)*smoothstep(.55,1.9,abs(p.y))+.028*sin(p.x*2.3-p.y*1.7)*smoothstep(.8,2.2,abs(p.y))+.05*smoothstep(1.2,2.6,-p.y)*sin(p.x*1.9+p.y*3.); }
vec2 map(vec3 p){
  float g=p.y-fold(p.xz)*step(p.y,.4);
  if(p.y<.06) g-=.0016*twill(p.xz);
  vec2 m=vec2(g*.9,20.);
  vec4 A=U[0]; vec3 q=p-vec3(A.x,0.,A.y);
  vec3 up=vec3(A.z*1.5, A.z*1.6, -A.z*.3);
  vec3 h=q-up;
  float bb=length(h-vec3(.55,.85,0.))-1.95;
  if(bb<.3){
    float tip=U[0].w;
    float ndl=sdCone(h,vec3(0,tip,0),vec3(0,tip+.13,0),.003,.028); ndl=min(ndl,sdCap(h,vec3(0,tip+.13,0),vec3(0,tip+.42,0),.030));
    ndl=max(ndl,-sdE(h-vec3(0,tip+.13,0),vec3(.012,.05,.07)));
    m=U2(m,vec2(ndl,3.));
    float clamp_=sdCyl(h-vec3(0,tip+.47,0),.085,.085,.022); clamp_=min(clamp_,sdCyl((h-vec3(.115,tip+.47,0)).yxz,.038,.05,.01));
    m=U2(m,vec2(clamp_,4.));
    m=U2(m,vec2(sdCyl(h-vec3(0,.98,0),.068,.30,.02),3.));
    float ring=sdTor(h-vec3(0,.022,0),.135,.018);
    float stem=sdCap(h,vec3(.135,.03,-.03),vec3(.22,.20,-.10),.022); stem=min(stem,sdCap(h,vec3(.22,.20,-.10),vec3(.22,1.05,-.10),.038));
    m=U2(m,vec2(min(ring,stem),4.));
    float head=sdB(h-vec3(.36,1.34,-.06),vec3(.54,.32,.25),.15);
    head=smin(head,sdB(h-vec3(1.55,1.52,-.10),vec3(1.0,.21,.19),.11),.12);
    m=U2(m,vec2(head,5.));
    m=U2(m,vec2(sdB(h-vec3(-.02,1.34,.19),vec3(.13,.25,.025),.02),3.));
    m=U2(m,vec2(sdCyl((h-vec3(.52,1.34,.21)).xzy,.12,.045,.02),4.));
    vec3 a=h-vec3(0,tip+.09,.015), b=vec3(.16,1.06,.20);
    m=U2(m,vec2(sdCap(a,vec3(0),b-vec3(0,tip+.09,.015),.0095),6.));
    m=U2(m,vec2(sdTor((h-b).xzy,.035,.012),3.));
  } else m.x=min(m.x,bb);
  // 后面的几轴线
  for(int i=0;i<4;i++){ float f=float(i);
    vec3 s=p-vec3(-2.5+f*.52+(i>1?3.1:0.),0.,-1.25-.16*mod(f,2.));
    float sb=length(s-vec3(0,.24,0))-.42; if(sb>.2){ m.x=min(m.x,sb); continue; }
    float core=sdCyl(s-vec3(0,.24,0),.155+.008*sin(s.y*260.),.17,.025);
    float ends=min(sdCyl(s-vec3(0,.045,0),.215,.035,.012),sdCyl(s-vec3(0,.435,0),.215,.035,.012));
    m=U2(m,vec2(core,10.+f)); m=U2(m,vec2(ends,7.)); }
  // 铜铆钉
  vec3 r=p-vec3(-3.05,.035,.86); m=U2(m,vec2(min(sdCyl(r,.15,.022,.018),sdE(r-vec3(0,.025,0),vec3(.075,.035,.075))),8.));
  r=p-vec3(3.12,.035,-.82); m=U2(m,vec2(min(sdCyl(r,.15,.022,.018),sdE(r-vec3(0,.025,0),vec3(.075,.035,.075))),8.));
  return m; }
vec3 env(vec3 rd,float rough){
  vec3 c=mix(vec3(.16,.14,.12),vec3(.62,.70,.82),smoothstep(-.2,.6,rd.y));
  c+=vec3(3.0,2.9,2.7)*smoothstep(.80-rough*.3,.96,dot(rd,normalize(vec3(-.72,.55,.15))));
  c+=vec3(1.0,.9,.75)*smoothstep(.92-rough*.2,.99,dot(rd,normalize(vec3(.6,.6,.5))));
  return c; }
float dash(vec2 p,float z0){ float d=abs(p.y-z0-.012*sin(p.x*1.7)); float s=abs(fract(p.x/.155)-.5)*.155;
  return smoothstep(.022,.014,length(vec2(d,max(s-.052,0.)))); }
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(id<3.5){ Mat m=M(vec3(.72,.74,.78),.18); m.metal=1.; return m; }
  if(id<4.5){ Mat m=M(vec3(.62,.64,.68),.30); m.metal=1.; return m; }
  if(id<5.5){ Mat m=M(vec3(.83,.79,.68),.16); m.f0=.06; vec3 q=p-vec3(U[0].x+U[0].z*1.5,U[0].z*1.6,U[0].y); q.y+=.52;
    float line_=smoothstep(.008,.0,abs(q.y-1.70))+smoothstep(.006,.0,abs(q.y-1.66)); m.alb=mix(m.alb,vec3(.70,.42,.06),clamp(line_,0.,1.)); return m; }
  if(id<6.5){ Mat m=M(vec3(.95,.45,.05),.35); m.emit=vec3(.12,.05,.0); return m; }
  if(id<7.5){ vec3 w=mix(vec3(.55,.33,.14),vec3(.75,.52,.27),vn(vec2(p.y*50.,(p.x+p.z)*11.))); return M(w,.45); }
  if(id<8.5){ Mat m=M(vec3(.90,.45,.18),.30); m.metal=.85; return m; }
  if(id<15.){ int i=int(id-10.+.5); vec3 c=i==0?vec3(.72,.05,.03):i==1?vec3(.95,.62,.03):i==2?vec3(.85,.82,.72):vec3(.02,.36,.32);
    c*=.86+.22*vn(vec2(p.y*420.,p.x*6.)); Mat m=M(c,.42); return m; }
  // 牛仔布
  float tw=twill(p.xz);
  vec3 base=mix(vec3(.007,.020,.070),vec3(.040,.110,.280),clamp(tw*.95-.12,0.,1.));
  float fade=n3(vec3(p.x*.22+.2,.5,p.z*.35));
  base=mix(base,base*1.9+vec3(.012,.022,.04),smoothstep(.50,.75,fade)*.75);
  base+=vec3(.10,.13,.20)*smoothstep(.84,.98,vn(vec2(p.x*230.,p.z*40.)))*.6;
  // 上下两道明线
  float st=max(dash(p.xz,.74),dash(p.xz,.86)); st=max(st,max(dash(p.xz,-.74),dash(p.xz,-.86)));
  float sh=max(dash(p.xz-vec2(.02,.022),.74),dash(p.xz-vec2(.02,.022),.86)); sh=max(sh,max(dash(p.xz-vec2(.02,.022),-.74),dash(p.xz-vec2(.02,.022),-.86)));
  base*=1.-.5*sh;
  base=mix(base,vec3(.78,.44,.06)*(.8+.4*vn(p.xz*vec2(90.,200.))),st);
  Mat m=M(base,.88); m.f0=.02;
  // 绣上去的字
  if(abs(p.x)<HALF && abs(p.z)<ZH){
    vec2 uv=vec2((p.x+HALF)/(2.*HALF),(p.z+ZH)/(2.*ZH)*.5);
    vec4 c=textureLod(TX,uv,0.);
    float ord=textureLod(TX,uv+vec2(0.,.5),0.).r;
    float on=step(ord,U[1].x);
    vec3 t=pow(c.rgb,vec3(2.2));
    m.alb=mix(m.alb,t,c.a*on); m.rough=mix(m.rough,.38,c.a*on); m.f0=mix(.02,.06,c.a*on);
    float glint=exp(-pow((p.x-p.z*.6-U[1].y)*4.2,2.));
    m.emit=t*c.a*on*(.16+1.5*glint);
  }
  return m; }
vec3 atmos(vec3 c,vec3 rd,float t){ return c; }
`;

const eng = engine({
  scene, samples: 28,
  light: { LD: [-0.62, 0.68, 0.30], KEY: [2.35, 2.2, 2.0], SKYC: [0.50, 0.60, 0.80], GNDC: [0.22, 0.20, 0.18], FILLD: [0.7, 0.35, 0.6], FILLC: [0.18, 0.18, 0.20], maxT: 24, stepK: 0.85, aoR: 0.18, shK: 9 },
  finish: { exposure: 1.0, bloom: 0.07, cut: 2.2, vignette: 0.32 },
  texture: makeText,
  params(t) {
    const nd = needle(t);
    // 针走到哪，镜头跟到哪；绣完拉远看整句
    const xs = [[0, cellX(0) + 0.35], [SPAN[0][0], cellX(0) + 0.35], [SPAN[3][1], cellX(2) + 0.55], [SPAN[5][0], cellX(3) + 0.8], [END, cellX(6) - 0.15]];
    let cx = xs[0][1];
    for (let i = 1; i < xs.length; i++) if (t >= xs[i - 1][0]) cx = lerp(xs[i - 1][1], xs[i][1], ease.glide(clamp((t - xs[i - 1][0]) / (xs[i][0] - xs[i - 1][0] || 1))));
    const back = seg(t, END - 0.15, END + 0.82, ease.glide), drift = seg(t, 0, END, ease.glide);
    const x = lerp(cx, 0, back), d = lerp(lerp(3.55, 4.35, drift), 6.20, back) - 0.14 * seg(t, END + 0.9, DUR);
    const el = lerp(0.72, 1.02, back);
    const p = progress(t);
    const pr = t < SPAN[0][0] ? -0.01 : (p.i + p.f * 0.97 + (p.f >= 1 ? 0.03 : 0)) / N;
    const sweep = -3.6 + 7.4 * seg(t, END + 0.55, END + 1.35, ease.move);
    return {
      eye: [x - 0.10 * d * (1 - back), d * Math.sin(el), 0.04 + d * Math.cos(el)], at: [x, lerp(0.22, 0.05, back), lerp(-0.14, -0.04, back)], fov: 32, ap: 0.026 * (1 - 0.6 * back),
      U: [[nd.x, nd.z, nd.lift, nd.tip], [pr, t > END + 0.55 && t < END + 1.35 ? sweep : -9, 0, 0]],
    };
  },
});

export default {
  w: 1920, h: 1080, fps: 24, dur: DUR,
  shots: [{ id: '缝纫台', from: 0, to: DUR, what: '绣花针一个字一个字绣出“早点回家，饭热着。”，绣完抬针拉远', hero: '杏黄绣字', cam: '跟着针走，末了拉远', why: '针就是光标，字绣到哪看到哪' }],
  events: [{ t: SPAN[0][0], what: '下针' }, { t: SPAN[4][1], what: '逗号停一下' }, { t: END, what: '绣完抬针' }],
  load: eng.load, draw: eng.draw,
};
