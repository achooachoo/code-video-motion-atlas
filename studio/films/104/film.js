// 104 定向喷射与火花：深夜车库，一块薄荷青轮子的滑板跳上水泥台的钢包边，一路磨过去。
// 火花只从两只支架压着钢边的那一点出来，沿切线往后甩，下坠、变暗、在地上弹两下。
import { clamp, lerp, keys, ease, hash, layer } from '/kit/lib.js';
import { engine, scene, lens, projector, V } from '/film/eng.js';

const W = 1920, H = 1080, FPS = 24, N = 120;
const LEDGE = 0.34;      // 台面高
const END = 2.45;        // 钢边到这里为止
const HW = 0.235;        // 前后支架离板心
const ON = 15, OFF = 96; // 上台、离台的帧
const AXLE = 0.047;      // 压在钢边上时，轴心高出台面
const DECK = 0.058;      // 板面高出轴心

// ---------- 滑板的位置和姿态（只看帧号） ----------
const X = [[-4, -1.35], [4, -0.78], [ON, 0.02], [40, 0.85], [70, 1.72], [OFF, 2.42], [108, 2.88], [120, 3.42], [134, 3.95]];
function smoothX(f) { // 单调的 Catmull-Rom
  let i = 0; while (i < X.length - 2 && f > X[i + 1][0]) i++;
  const [t1, p1] = X[i], [t2, p2] = X[i + 1], u = clamp((f - t1) / (t2 - t1), 0, 1), h = t2 - t1;
  const m = (k) => (X[Math.min(X.length - 1, k + 1)][1] - X[Math.max(0, k - 1)][1]) / (X[Math.min(X.length - 1, k + 1)][0] - X[Math.max(0, k - 1)][0]);
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * h * m(i + 1);
}
const GROUND = 0.03;     // 在地上时轴心高度（轮子半径）
function board(f) {
  const x = smoothX(f);
  let y, pitch = 0, roll = 0, z = 0;
  if (f < 6) y = GROUND;
  else if (f < ON) { // 豚跳：先点尾翘头，再收平落上台
    const u = (f - 6) / (ON - 6);
    y = lerp(GROUND, LEDGE + AXLE, u) + Math.sin(u * Math.PI) * 0.19;
    pitch = keys(f, [[6, 0], [9, 0.5, ease.arrive], [12.5, 0.05, ease.glide], [ON, 0]]);
  } else if (f < OFF) {
    const t = f - ON;
    y = LEDGE + AXLE + Math.abs(Math.sin(t * 0.9)) * 0.02 * Math.exp(-t / 5); // 落上去弹两下
    pitch = 0.012 * Math.sin(t * 0.37) - 0.05 * Math.exp(-t / 4) * Math.sin(t * 0.8);
    roll = 0.035 * Math.sin(t * 0.55) * (0.4 + 0.6 * Math.exp(-t / 30));
  } else if (f < 106) {
    const u = (f - OFF) / (106 - OFF);
    y = lerp(LEDGE + AXLE, GROUND, u * u); pitch = -0.2 * Math.sin(u * Math.PI); z = 0.04 * u;
  } else {
    const t = f - 106;
    y = GROUND + Math.abs(Math.sin(t * 0.55)) * 0.055 * Math.exp(-t / 6); pitch = 0.09 * Math.exp(-t / 6) * Math.sin(t * 0.9); z = 0.04;
  }
  return { x, y, z, pitch, roll };
}
const speed = (f) => (smoothX(f + 0.5) - smoothX(f - 0.5)) * FPS;
// 支架压住钢边的点
const contact = (f, side) => { const b = board(f); return [Math.min(END, b.x + side * HW), LEDGE, 0.006]; };

// ---------- 火花：第几颗、几时出生、往哪飞，全由编号决定 ----------
const SPARKS = [];
{
  let id = 0;
  const emit = (f, side, n, kick) => {
    for (let k = 0; k < n; k++, id++) {
      const r = (j) => hash(id, j);
      const birth = f + r(1);
      // 切线是正后方，略微朝上、朝镜头；锥角 ±12°
      const base = V.norm([-1, side < 0 ? 0.42 : 0.3, 0.34]);
      const a = (r(2) - 0.5) * 2 * 0.21, c = (r(3) - 0.5) * 2 * 0.21;
      const up = V.norm(V.cross(base, [0, 0, 1])), sd = V.cross(base, up);
      const d = V.norm(V.add(base, V.add(V.mul(up, Math.tan(a)), V.mul(sd, Math.tan(c)))));
      const sp = lerp(1.2, 4.0, r(4) ** 1.3) * kick;
      const main = r(6) < 0.09;
      SPARKS.push({ birth: birth / FPS, side, f: birth, v: [d[0] * sp + speed(birth) * 0.55, d[1] * sp, d[2] * sp], life: lerp(0.18, 0.55, main ? 0.55 + 0.45 * r(5) : r(5) ** 1.6), main, w: lerp(0.65, 1.25, r(7)) });
    }
  };
  for (let f = ON; f < OFF + 1; f++) {
    const burst = Math.exp(-(f - ON) / 2.6);
    const near = clamp((END - (board(f).x - HW)) / 0.1, 0, 1);
    // 一阵一阵，不是匀速喷
    const gust = 0.55 + 0.45 * Math.sin(f * 0.83) * Math.sin(f * 0.31 + 1) + 0.35 * hash(f, 3);
    if (near <= 0) continue;
    emit(f, -1, Math.round((48 * gust + 260 * burst) * near), 1 + 0.35 * burst);
    if (board(f).x + HW < END) emit(f, 1, Math.round(13 * gust + 110 * burst), 0.8 + 0.3 * burst);
  }
}
const G_ = 9.8 * 0.55;
// 年龄 a 秒时的位置：重力下坠，碰到地面弹起
function sparkPos(s, a) {
  const o = contact(s.f, s.side);
  let [x, y, z] = o, [vx, vy, vz] = s.v, t = a;
  const drag = (1 - Math.exp(-2.2 * a)) / 2.2;
  x += vx * drag; z += vz * drag;
  for (let k = 0; k < 3; k++) {
    const disc = vy * vy + 2 * G_ * y, hit = (vy + Math.sqrt(Math.max(0, disc))) / G_;
    if (t <= hit) return [x, y + vy * t - 0.5 * G_ * t * t, z];
    t -= hit; vy = Math.abs(vy - G_ * hit) * 0.42; y = 0;
  }
  return [x, 0, z];
}

// ---------- 场景 ----------
const GLSL = `
float sdRBox(vec3 p,vec3 b,float r){ vec3 d=abs(p)-b+r; return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-r; }
float sdWheel(vec3 p,float r,float h){ vec2 d=vec2(length(p.xy)-r,abs(p.z)-h)+.009; return length(max(d,0.))+min(max(d.x,d.y),0.)-.009; }
float cap(vec3 p,vec3 a,vec3 b,float r){ vec3 ba=b-a,pa=p-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
// 世界 → 滑板自己的坐标（原点在两根轴中间）
vec3 toB(vec3 p){ vec3 v=p-K[0].xyz; float c=cos(K[1].x), s=sin(K[1].x); v.xy=mat2(c,-s,s,c)*v.xy; float cr=cos(K[1].z), sr=sin(K[1].z); v.yz=mat2(cr,-sr,sr,cr)*v.yz; return v; }
float deck(vec3 q){
  float over=max(abs(q.x)-.3,0.);
  vec3 d=q-vec3(0.,${DECK}+over*over*4.2,0.);
  // 两头是圆的
  vec2 e=vec2(max(abs(d.x)-.31,0.), d.z); float outline=length(e)-.104; if(abs(d.x)<.31) outline=abs(d.z)-.104;
  vec2 w=vec2(outline, abs(d.y)-.0085)+.004; return (length(max(w,0.))+min(max(w.x,w.y),0.)-.004)*.8; }
float boardD(vec3 p, out int m){
  vec3 q=toB(p); float bd=length(q)-.6; m=1; if(bd>.05) return bd;
  float d=deck(q);
  for(int s=Z;s<2;s++){
    float sx=s==0?-${HW}:${HW}; vec3 t=q-vec3(sx,0.,0.);
    float plate=sdRBox(t-vec3(0.,${DECK}-.014,0.),vec3(.04,.008,.035),.004);
    float king=cap(t,vec3(sx<0.?.022:-.022,${DECK}-.02,0.),vec3(0.,.004,0.),.017);
    float hang=cap(t,vec3(0.,-.008,-.078),vec3(0.,-.008,.078),.019); hang=min(hang, cap(t,vec3(0.,.012,-.02),vec3(0.,.012,.02),.026));
    float axle=cap(t,vec3(0.,0.,-.12),vec3(0.,0.,.12),.006);
    float tr=min(min(plate,king),min(hang,axle)); if(tr<d){ d=tr; m=2; }
    vec3 wp=vec3(t.x,t.y,abs(t.z)-.104);
    float wh=sdWheel(wp,.031,.02); if(wh<d){ d=wh; m=3; }
    float hub=sdWheel(wp-vec3(0.,0.,.019),.012,.004); if(hub<d){ d=hub; m=4; }
  }
  return d; }
float world(vec3 p, out int mm){
  float d=p.y; mm=12;
  // 水泥台：前脸在 z=0
  float ledge=sdRBox(p-vec3(${END}-3.,${(LEDGE - 0.004) / 2},-.24),vec3(3.,${(LEDGE - 0.004) / 2},.24),.006);
  if(ledge<d){ d=ledge; mm=10; }
  float iron=sdRBox(p-vec3(${END}-3.,${LEDGE}-.024,-.02),vec3(3.002,.024,.024),.008);
  if(iron<d){ d=iron; mm=11; }
  float wall=p.z+2.1; if(wall<d){ d=wall; mm=13; }
  // 一排柱子，跟拍时一根根往后退
  vec3 c=p-vec3(.55,0.,-1.55); c.x-=2.1*clamp(floor(c.x/2.1+.5),-1.,3.);
  float pil=sdRBox(c-vec3(0.,1.,0.),vec3(.13,1.,.13),.015); if(pil<d){ d=pil; mm=14; }
  float pipe=min(length(vec2(p.y-.93,p.z+2.04))-.045, length(vec2(p.y-.8,p.z+2.06))-.022); if(pipe<d){ d=pipe; mm=16; }
  // 墙上的灯管
  vec3 l=p-vec3(-.35,.73,-2.06); l.x-=2.6*clamp(floor(l.x/2.6+.5),0.,2.);
  float lamp=cap(l,vec3(-.42,0.,0.),vec3(.42,0.,0.),.018); if(lamp<d){ d=lamp; mm=15; }
  int mb; float b=boardD(p,mb); if(b<d){ d=b; mm=mb; }
  return d; }
vec3 bg(vec3 ro, vec3 rd){ return vec3(.004,.006,.01); }
vec3 env(vec3 d, float rough){
  vec3 c=mix(vec3(.010,.012,.017), vec3(.045,.06,.09), clamp(d.y,0.,1.));
  c+=vec3(1.6,1.9,2.3)*smoothstep(.86,.97,dot(d,normalize(vec3(-.5,.62,-.45))))*(1.-rough*.5);
  c+=vec3(.35,.45,.6)*smoothstep(.05,.0,abs(d.y-.2))*step(d.z,0.)*(1.-rough);
  return c; }
// 磨过的钢边还是烫的：离接触点越久越暗
float heat(float x){ float r=U.x, s=U.y; if(U.z<.5||x>r+.004||x<s) return 0.; float age=U.w+(r-x)/1.05; return exp(-age*9.); }
void surf(int mat, vec3 p, vec3 q, inout vec3 n, inout vec3 alb, inout float rough, inout float metal, inout float emit){
  if(mat==10){ float g=fbm(p*vec3(7.)); alb=vec3(.155,.158,.162)*(.75+.5*g);
    alb*=1.-.45*smoothstep(.62,.72,fbm(p*vec3(2.2,5.,2.2)+4.));
    alb+=.05*step(.82,vnoise(p*170.));
    float tie=length(vec2(fract(p.x*1.25)-.5,(p.y-.17)*1.25)); if(p.z>-.01) alb*=mix(.35,1.,smoothstep(.02,.028,tie));
    // 台面上蹭过蜡，又黑又亮
    float wax=smoothstep(.95,.99,n.y)*smoothstep(-.1,-.03,p.z); alb*=1.-.55*wax; rough=mix(.85,.3,wax);
    n=normalize(n+(vec3(vnoise(p*120.),vnoise(p*120.+5.),vnoise(p*120.+11.))-.5)*.12); }
  else if(mat==11){ float scr=vnoise(vec3(p.x*18.,p.y*900.,p.z*900.));
    alb=vec3(.42,.43,.45)*(.8+.35*scr); metal=1.; rough=.34;
    alb=mix(alb,vec3(.16,.07,.03),smoothstep(.6,.75,fbm(p*vec3(5.,30.,30.)))*.7);
    float h=heat(p.x); vec3 hot=mix(vec3(1.,.12,.01),vec3(1.,.66,.25),h*h);
    float edge=smoothstep(.028,.004,length(vec2(p.y-${LEDGE},p.z)));
    emit=h*edge*2.3; if(emit>.001){ alb=mix(alb,hot,clamp(emit,0.,1.)); metal=0.; } }
  else if(mat==12){ float g=fbm(p*vec3(3.,1.,3.)); alb=vec3(.085,.09,.10)*(.7+.6*g); rough=mix(.22,.7,smoothstep(.4,.62,fbm(p*1.3)));
    float line=smoothstep(.032,.028,abs(p.z-.62))*step(.35,fract(p.x*.55));
    alb=mix(alb,vec3(.5,.32,.02)*(.6+.6*g),line*smoothstep(.3,.5,fbm(p*23.))); }
  else if(mat==13){ alb=vec3(.085,.095,.11)*(.8+.4*fbm(p*2.4)); float seam=smoothstep(.006,.0,abs(fract(p.x*.7)-.5)); alb*=1.-.5*seam;
    alb=mix(alb,vec3(.02,.12,.13),smoothstep(.42,.40,p.y)); rough=.85; }
  else if(mat==14){ alb=vec3(.12,.125,.135)*(.85+.3*fbm(p*9.));
    if(p.y<.62){ float s=step(.5,fract((p.y+p.x+p.z)*5.5)); alb=mix(vec3(.012),vec3(.55,.36,.01),s)*(.8+.3*vnoise(p*60.)); } rough=.7; }
  else if(mat==15){ alb=vec3(.7,.85,1.); emit=3.2; }
  else if(mat==16){ alb=vec3(.14,.035,.025); rough=.4; }
  else if(mat==1){ vec3 b=toB(p); float over=max(abs(b.x)-.3,0.); float h=b.y-(${DECK}+over*over*4.2);
    if(h>.0055){ alb=vec3(.012,.012,.014)+.03*step(.8,vnoise(b*900.)); rough=.95;
      float st=step(abs(b.z),.004)+step(abs(b.x-.12),.01); if(st>0.) alb=vec3(.05,.45,.36); }
    else if(h<-.0055){ alb=vec3(.62,.07,.035); float a=b.x*2.2+b.z*5.; if(fract(a)<.22) alb=vec3(.85,.66,.3); rough=.3; }
    else { float ply=fract((h+.0085)*205.); alb=mix(vec3(.62,.36,.14),vec3(.22,.07,.02),step(.62,ply)); rough=.45; } }
  else if(mat==2){ alb=vec3(.55,.57,.62); metal=1.; rough=.3; }
  else if(mat==3){ vec3 b=toB(p); float ang=atan(b.y, abs(b.x)-${HW}); alb=vec3(.10,.62,.47); rough=.28;
    float r=length(vec2(abs(b.x)-${HW},b.y)); float a2=atan(b.y,(abs(b.x)-${HW}))+K[1].w;
    if(r<.021&&r>.014) alb=mix(alb,vec3(.9,.92,.85),step(.55,fract(a2*.477))); }
  else if(mat==4){ alb=vec3(.7,.72,.74); metal=1.; rough=.25; }
}
void finish(int mat, vec3 p, vec3 rd, vec3 n, inout vec3 col){
  if(mat==15) col=vec3(2.2,2.6,3.1);
  // 远处沉进车库的暗蓝里
  float far=smoothstep(1.7,4.5,length(p-cP)); col=mix(col,vec3(.008,.012,.02),far*.45); }`;

const camX = (f) => { // 镜头跟着板子走，末尾慢慢停在台子尽头
  let s = 0, w = 0; for (let k = -5; k <= 5; k++) { const g = Math.exp(-k * k / 12); s += smoothX(f - 1 + k) * g; w += g; }
  return Math.min(s / w, 2.55 + 0.55 * (1 - Math.exp(-Math.max(0, s / w - 2.55) / 0.55)));
};

let E;
export default {
  w: W, h: H, fps: FPS, dur: N / FPS, kind: 'film',
  shots: [{ id: 's1', from: 0, to: N / FPS, what: '滑板跳上水泥台的钢边一路磨过去', hero: '支架和钢边的接触点与火花', cam: '低机位侧前方跟拍', why: '低机位让火花迎着镜头甩出来，接触点始终在画面同一处' }],
  events: [
    { t: ON / FPS, what: '支架砸上钢边，火花炸开' }, { t: 50 / FPS, what: '持续磨边' }, { t: OFF / FPS, what: '磨出台子，火花停' }, { t: 106 / FPS, what: '落地' },
  ],
  shutter: () => 3,
  async load() { E = engine(W, H, { glsl: GLSL, max: 1 }); },
  draw(ctx, t) {
    const f = t * FPS, b = board(f);
    const cx = camX(f);
    const shake = f >= ON ? Math.exp(-(f - ON) / 3) * 0.012 * Math.sin((f - ON) * 2.6) : 0;
    const down = keys(f, [[OFF, 0], [112, 1, ease.glide]]); // 板子落地，镜头跟着低下去
    const cam = lens([cx - 0.58, 0.55 + shake - 0.05 * down, 1.34 + 0.12 * down], [cx - 0.16 + 0.1 * down, 0.37 + shake - 0.16 * down, -0.04], 30);
    const grinding = f >= ON && f < OFF && b.x - HW < END;
    // 火花的总亮度决定照亮周围的那盏点光
    let glow = 0, gx = 0, gy = 0, gn = 0;
    const live = [];
    for (const s of SPARKS) {
      const a = t - s.birth; if (a < 0 || a > s.life) continue;
      const u = a / s.life, p = sparkPos(s, a), p0 = sparkPos(s, Math.max(0, a - (s.main ? 0.06 : 0.034)));
      live.push({ p, p0, u, s });
      glow += 1 - u; gx += p[0] * (1 - u); gy += p[1] * (1 - u); gn += 1 - u;
    }
    const I = Math.min(1, glow / 360) * (0.85 + 0.3 * hash(Math.floor(f), 9));
    const c = contact(f, -1);
    const lx = grinding ? c[0] - 0.09 : gn ? gx / gn : 0, ly = grinding ? LEDGE + 0.07 : gn ? gy / gn : 0;
    const endAge = Math.max(0, (f - OFF) / FPS);
    E.draw(ctx, scene(), cam, {
      sunDir: [-0.5, 0.72, -0.3], sunCol: [1.6, 1.85, 2.35], skyCol: [0.11, 0.14, 0.21], gndCol: [0.03, 0.028, 0.03], filDir: [0.45, 0.35, 0.8], filCol: [0.3, 0.37, 0.52],
      ptPos: [lx, ly, 0.13], ptCol: [1.5 * I, 0.62 * I, 0.14 * I], shK: 14, vignette: 0.5, grain: 0.016, exposure: 1.12,
      K: [[b.x, b.y, b.z, 0], [b.pitch, 0, b.roll, -b.x / 0.031]],
      U: [Math.min(END, b.x - HW), 0.02 - HW, f >= ON ? 1 : 0, endAge],
    }, f);
    const pr = projector(cam, W, H);
    // 火花：先画到一张单独的层上，再叠一层虚化当光晕
    const L = layer('sparks', W, H, () => {});
    const g = L.getContext('2d'); g.clearRect(0, 0, W, H); g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
    for (const { p, p0, u, s } of live) {
      const a = pr(p), a0 = pr(p0);
      const col = u < 0.22 ? [255, 246, 214] : u < 0.5 ? [255, 190, 70] : u < 0.76 ? [255, 116, 24] : [190, 48, 10];
      const al = Math.min(1, (1 - u * u) * (s.main ? 1.2 : 1));
      g.strokeStyle = `rgba(${col.join(',')},${al.toFixed(3)})`;
      g.lineWidth = (s.main ? 6.5 : 3.6) * s.w * (1 - 0.55 * u) * clamp(a[3] / 1200, 0.6, 1.8);
      g.beginPath(); g.moveTo(a0[0], a0[1]); g.lineTo(a[0] + 0.5, a[1]); g.stroke();
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.filter = 'blur(16px)'; ctx.drawImage(L, 0, 0); ctx.filter = 'blur(5px)'; ctx.drawImage(L, 0, 0); ctx.filter = 'none'; ctx.drawImage(L, 0, 0);
    // 接触点：一团白热的光
    if (grinding) for (const side of [-1, 1]) {
      if (side > 0 && b.x + HW > END) continue;
      const q = pr(contact(f, side)), k = (side < 0 ? 1 : 0.55) * (0.8 + 0.4 * hash(Math.floor(f), side + 5)) * (1 + 2.2 * Math.exp(-(f - ON) / 2.5));
      const r = 70 * k, gr = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r);
      gr.addColorStop(0, 'rgba(255,250,226,0.95)'); gr.addColorStop(0.18, 'rgba(255,190,80,0.6)'); gr.addColorStop(1, 'rgba(255,90,10,0)');
      ctx.fillStyle = gr; ctx.fillRect(q[0] - r, q[1] - r, r * 2, r * 2);
    }
    ctx.restore();
    // 落地扬起一点灰
    if (f >= 106 && f < 122) {
      const k = (f - 106) / 16;
      for (let i = 0; i < 26; i++) {
        const side = i % 2 ? 1 : -1, q = pr([b.x + side * HW + (hash(i, 1) - 0.5) * 0.3 * (0.3 + k), 0.012 + hash(i, 2) * 0.07 * k, b.z + (hash(i, 3) - 0.3) * 0.25]);
        const r = 16 + 70 * k * (0.4 + hash(i, 4)), gr = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r);
        gr.addColorStop(0, `rgba(158,170,195,${(0.11 * (1 - k)).toFixed(3)})`); gr.addColorStop(1, 'rgba(158,170,195,0)');
        ctx.fillStyle = gr; ctx.fillRect(q[0] - r, q[1] - r, r * 2, r * 2);
      }
    }
  },
};
