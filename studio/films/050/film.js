// 050 计数器与仪表盘：游园会的力气塔。轻轻一锤冲到 420 又掉回来，抡圆了一锤敲响铃铛；表针和滚轮数字读的是同一个高度。
import { ray } from './ray.js';
import { seg, ease, keys, clamp, lerp, hash, text, spring } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 5.6;
const HIT1 = 0.78, HIT2 = 2.72, BELL = 3.14;
const CAM = { RO: [0.5, 4.5, 17.9], TA: [-0.1, 4.3, 0], FOV: 30.5 };

const SCENE = `
uniform float PUCK, MAL, PAD, RING, NEEDLE, PEAK, D0, D1, D2, GLOW;
const vec3 DIAL = vec3(2.9, 4.95, .35); const float DR = 2.05;
vec3 toMal(vec3 p){ vec3 q = p-vec3(-5.7,1.55,1.6); q.xy = rot(-MAL)*q.xy; return q; }
vec2 map(vec3 p){
  vec2 r = vec2(p.y, 1.);
  // 力气塔
  vec3 t = p-vec3(-2.5, 0., 0.);
  U(r, sdRBox(t-vec3(0.,4.15,-.12), vec3(.62,4.05,.16), .05), 2.);
  U(r, sdRBox(t-vec3(0.,4.15,.09), vec3(.075,3.6,.05), .02), 3.);
  U(r, sdRBox(vec3(abs(t.x)-.68, t.y-4.15, t.z+.06), vec3(.07,4.08,.16), .04), 4.);
  U(r, sdRBox(t-vec3(0.,.28,.1), vec3(1.15,.28,.75), .07), 5.);
  U(r, sdRBox(t-vec3(0.,8.32,-.1), vec3(.85,.12,.25), .05), 4.);
  // 铃铛
  vec3 b = t-vec3(0.,8.20,.42); b.xy = rot(RING)*b.xy; b.y += .42;
  if(length(b)<1.1){
    float bell = sdEll(b-vec3(0.,-.02,0.), vec3(.47,.50,.47)); bell = max(bell, -(b.y+.20)); bell = smin(bell, sdTor(b-vec3(0.,-.22,0.), .46, .065), .12);
    U(r, bell, 6.); U(r, sdSphere(b-vec3(0.,.50,0.), .09), 6.); U(r, sdSphere(b-vec3(sin(RING*3.)*.15,-.33,0.), .11), 7.);
  } else U(r, length(b)-.9, 6.);
  // 铁饼
  vec3 k = p-vec3(-2.5, PUCK, .34);
  U(r, sdRBox(k, vec3(.50,.21,.17), .09), 8.); U(r, sdRCyl((k-vec3(0.,0.,.18)).xzy, .15, .08, .06), 9.);
  // 踏板和蘑菇头
  vec3 s = p-vec3(-2.5, 0., 1.6);
  U(r, sdRCyl(s-vec3(0.,.55-PAD*.22,0.), .55, .13, .08), 9.); U(r, sdCyl(s-vec3(0.,.3,0.), .20, .25), 3.);
  U(r, sdRBox(s-vec3(0.,.09,-.25), vec3(.62,.09,.8), .04), 3.);
  // 木锤
  vec3 m = toMal(p);
  if(length(m-vec3(3.2,0.,0.))<4.6){
    U(r, sdCap(m, vec3(-.4,0.,0.), vec3(2.95,0.,0.), .12), 10.);
    vec3 h = m-vec3(3.22,0.,0.); U(r, sdRCyl(h, .40, .62, .11), 11.);
    U(r, sdRCyl(vec3(h.x, abs(h.y)-.40, h.z), .43, .07, .03), 4.);
  } else U(r, length(m-vec3(3.2,0.,0.))-4.3, 10.);
  // 画面外伸进来握锤的手
  U(r, sdSphere(p-vec3(-5.72,1.55,1.6), .31), 23.);
  U(r, sdCap(p, vec3(-5.95,1.50,1.62), vec3(-11.,.3,2.0), .27), 24.);
  U(r, sdTor((p-vec3(-6.0,1.49,1.62)).yxz, .25, .08), 23.);
  // 计分亭
  vec3 bo = p-vec3(2.9, 0., -.35);
  U(r, sdRBox(bo-vec3(0.,3.65,0.), vec3(2.45,3.65,.28), .12), 12.);
  U(r, sdRBox(bo-vec3(0.,7.42,.06), vec3(2.62,.14,.40), .06), 4.);
  { float ax = mod(bo.x+.35, .70)-.35; if(abs(bo.x)<2.45) U(r, max(sdCyl(vec3(ax, bo.z-.18, bo.y-7.30).xzy, .35, .16), bo.y-7.30), 13.); }
  U(r, sdSphere(vec3(abs(bo.x)-2.45, bo.y-7.80, bo.z-.06), .24), 4.);
  // 表盘
  vec3 d = p-DIAL;
  U(r, sdRCyl(d.xzy, DR, .07, .02), 14.);
  U(r, sdTor(d.xzy-vec3(0.,.07,0.), DR+.05, .13), 6.);
  { float a = PEAK; vec2 q = rot(-a)*d.xy; U(r, sdCap(vec3(q, d.z-.12), vec3(1.64,0.,0.), vec3(1.92,0.,0.), .05), 15.); U(r, sdSphere(vec3(q, d.z-.12)-vec3(1.64,0.,0.), .09), 15.); }
  { vec2 q = rot(-NEEDLE)*d.xy; vec3 n3 = vec3(q, d.z-.2); float u = clamp((q.x+.35)/1.95,0.,1.); U(r, sdCap(n3, vec3(-.35,0.,0.), vec3(1.6,0.,0.), mix(.105,.02,u)), 9.); U(r, sdRCyl(n3.xzy, .22, .10, .05), 6.); }
  // 滚轮数字
  vec3 w = p-vec3(2.9, 1.65, .0);
  float frame = sdRBox(w-vec3(0.,0.,.15), vec3(1.85,.90,.32), .10); frame = max(frame, -sdRBox(w-vec3(0.,0.,.5), vec3(1.62,.66,.55), .03));
  U(r, frame, 6.);
  for(int i=ZI;i<3;i++){ vec3 c = w-vec3(float(i-1)*1.06, 0., -.38); vec2 dd = vec2(length(c.yz)-.82, abs(c.x)-.48); U(r, min(max(dd.x,dd.y),0.)+length(max(dd,0.))-.02, 16.+float(i)); }
  // 后面的帐篷和彩旗
  vec3 te = p-vec3(9.2,0.,-7.);
  if(length(te.xz)<5.){ U(r, max(length(te.xz)-3.3, te.y-3.2), 20.); float cone = max(dot(vec2(length(te.xz), te.y-3.2), normalize(vec2(.62,.78)))-2.55, -(te.y-3.2)); U(r, cone, 21.); U(r, sdCap(te, vec3(0.,6.4,0.), vec3(0.,7.5,0.), .06), 4.); }
  else U(r, length(te.xz)-4.2, 20.);
  vec3 tf = p-vec3(-10.4,0.,-9.);
  if(length(tf.xz)<4.6){ float cone = max(dot(vec2(length(tf.xz), tf.y-2.6), normalize(vec2(.6,.8)))-2.2, -(tf.y-2.6)); U(r, min(max(length(tf.xz)-2.9, tf.y-2.6), cone), 21.); }
  else U(r, length(tf.xz)-3.9, 21.);
  float sag = 7.9 + .010*p.x*p.x - .9;
  vec3 fl = vec3(mod(p.x, .9)-.45, p.y-sag, p.z+5.);
  U(r, max(max(abs(fl.z)-.03, fl.y), dot(vec2(abs(fl.x), fl.y), normalize(vec2(1.,-.45)))-.30*.91), 22.);
  U(r, length(vec2(p.y-sag-.02, p.z+5.))-.025, 3.);
  return r;
}
vec4 atlas(vec2 px){ return textureLod(TX, px/vec2(1152.,1280.), .6); }
Mt material(float id, vec3 p, vec3 n){
  vec3 c = vec3(.5); float rough=.45, spec=.5, metal=0.; vec3 e = vec3(0);
  if(id<1.5){ float bd = floor(p.x/.62+.2); c = mix(vec3(.52,.30,.13), vec3(.70,.45,.22), h11(bd*3.7)); c *= .85+.25*vn(vec3(p.x*14., p.z*1.2, bd)); c *= 1. - .5*smoothstep(.47,.5,abs(fract(p.x/.62+.2)-.5)); rough=.6; spec=.3; }
  else if(id<2.5){ c = fract((p.y-.1)/1.3)<.5 ? vec3(.82,.035,.025) : vec3(.93,.88,.76); rough=.3; spec=.8; }
  else if(id<3.5){ c = vec3(.03,.03,.04); rough=.35; }
  else if(id<4.5){ c = vec3(.92,.62,.18); metal=.8; rough=.25; spec=1.; }
  else if(id<5.5){ c = vec3(.03,.20,.50); rough=.35; if(abs(p.y-.28)<.05) c = vec3(.92,.62,.18); }
  else if(id<6.5){ c = vec3(.95,.66,.20); metal=.85; rough=.2; spec=1.; e = vec3(.28,.17,.02)*GLOW*step(6.,p.y); }
  else if(id<7.5){ c = vec3(.15,.10,.05); metal=.7; rough=.3; }
  else if(id<8.5){ c = vec3(.98,.70,.05); rough=.2; spec=1.; e = vec3(.06,.04,.0); }
  else if(id<9.5){ c = vec3(.80,.02,.015); rough=.22; spec=1.; }
  else if(id<10.5){ c = vec3(.45,.22,.08) * (.85+.3*vn(p*vec3(3.,22.,22.))); rough=.4; }
  else if(id<11.5){ vec3 m = toMal(p); c = vec3(.66,.36,.13) * (.8+.35*vn(vec3(length((m-vec3(3.22,0.,0.)).xz)*24., m.y*1.5, 0.))); rough=.4; }
  else if(id<12.5){ c = vec3(.02,.34,.36); vec2 q = p.xy-vec2(2.9,0.); float bord = max(abs(q.x)-2.2, abs(q.y-3.65)-3.4); if(abs(bord)<.045) c = vec3(.95,.72,.25); rough=.4; }
  else if(id<13.5){ c = step(.5, fract((p.x-2.9+.35)/1.4))>.5 ? vec3(.82,.035,.025) : vec3(.93,.88,.76); rough=.4; }
  else if(id<14.5){ vec2 q = (p.xy-DIAL.xy)/DR; c = p.z>DIAL.z ? atlas(vec2((q.x+1.)*512., (1.-q.y)*512.)).rgb : vec3(.8,.75,.6); c = pow(c, vec3(2.2)); rough=.14; spec=.7; e = c*.06; }
  else if(id<15.5){ c = vec3(.02,.03,.10); rough=.3; spec=1.; }
  else if(id<19.5){ int i = int(id-16.+.5); float pos = i==0 ? D2 : i==1 ? D1 : D0; vec3 q = p-vec3(2.9+float(i-1)*1.06, 1.65, -.38); float phi = atan(q.y, q.z);
    float s = mod(pos - phi/.90 + .5, 10.); vec4 tx = atlas(vec2(1024. + clamp(q.x/.90+.5, 0., 1.)*128., s*128.)); c = pow(tx.rgb, vec3(2.2)); rough=.3; spec=.4; e = c*.22*(1.-smoothstep(.35,.8,abs(phi))); c *= .25 + .75*(1.-smoothstep(.5,.95,abs(phi))); }
  else if(id<20.5){ float a = atan(p.z+7., p.x-9.2); c = fract(a*2.55)<.5 ? vec3(.80,.06,.04) : vec3(.93,.88,.76); rough=.7; }
  else if(id<21.5){ vec2 o = p.x>0. ? vec2(9.2,-7.) : vec2(-10.4,-9.); float a = atan(p.z-o.y, p.x-o.x); c = fract(a*1.91)<.5 ? (p.x>0. ? vec3(.80,.06,.04) : vec3(.03,.22,.62)) : vec3(.93,.88,.76); rough=.7; }
  else if(id>23.5){ c = fract(p.x*1.6)<.5 ? vec3(.04,.14,.55) : vec3(.93,.88,.76); rough=.7; spec=.2; }
  else if(id>22.5){ c = vec3(.92,.90,.86); rough=.5; }
  else { float k = mod(floor(p.x/.9), 4.); c = k<.5 ? vec3(.88,.05,.04) : k<1.5 ? vec3(.98,.68,.02) : k<2.5 ? vec3(.03,.28,.70) : vec3(.02,.45,.20); rough=.6; e = c*.15; }
  Mt mm = mt(c, rough); mm.s = spec; mm.m = metal; mm.e = e; return mm;
}
vec3 sunDir(){ return normalize(vec3(.46,.66,.60)); }         // 正午游园会，日光从右前上方来
vec3 sunCol(){ return vec3(1.18,1.08,.92); }
vec3 skyCol(){ return vec3(.46,.58,.80); }
vec3 gndCol(){ return vec3(.34,.24,.15); }
vec3 sky(vec3 rd){
  vec3 c = mix(vec3(.50,.74,.96), vec3(.04,.24,.72), smoothstep(-.02,.42,rd.y));
  vec2 u = rd.xz/(rd.y+.22)*vec2(1.3,2.2) + vec2(T*.02, 0.);
  float n = vn(vec3(u*1.6,0.))*.55 + vn(vec3(u*3.7,3.))*.3 + vn(vec3(u*8.3,7.))*.15;
  c = mix(c, vec3(.95,.96,1.), smoothstep(.55,.72,n)*smoothstep(-.02,.06,rd.y));
  return c;
}
vec3 env(vec3 rd, vec3 p){ vec3 c = rd.y>0. ? sky(rd) : vec3(.30,.20,.10); c += smoothstep(.95,.99,dot(rd, sunDir()))*vec3(3.,2.7,2.2); c += smoothstep(.12,.02,abs(rd.y-.1))*vec3(.25,.18,.1); return c; }
vec3 background(vec3 ro, vec3 rd){ return sky(rd); }`;

let R, TEX;
const TOP = 999;
// 铁饼的读数（0..999），表针、滚轮、铁饼都从它来
function raw(t) {
  if (t < HIT1) return 0;
  if (t < HIT2) { const u = (t - HIT1) / 0.55; return u < 2 ? 420 * Math.max(0, 1 - (1 - u) ** 2) : 0; }
  if (t < BELL) { const u = (t - HIT2) / (BELL - HIT2); return TOP * u * (1.55 - 0.55 * u); }
  const u = (t - BELL) / 0.95;
  return u < 1 ? TOP * (1 - u * u) - 70 * Math.sin(Math.PI * clamp(u / 0.2)) : 0;
}
const lag = (t, d = 0.1) => { let s = 0; for (let i = 0; i < 6; i++) s += raw(t - d * (i + 0.5) / 6); return s / 6; };
const peak = (t) => { if (t >= BELL + 0.06) return TOP; let m = 0; for (let s = Math.max(0, HIT1); s <= t; s += 1 / 96) m = Math.max(m, lag(s)); return Math.max(m, lag(t), t > HIT1 + 0.6 ? 420 : 0); };
const angle = (v) => ((225 - 270 * v / TOP) * Math.PI) / 180;
const py = (v) => 0.88 + 6.62 * v / TOP;
function atlasCanvas() {
  const c = document.createElement('canvas'); c.width = 1152; c.height = 1280; const x = c.getContext('2d');
  x.fillStyle = '#fbf3dc'; x.fillRect(0, 0, 1152, 1280);
  x.save(); x.translate(512, 512); x.lineCap = 'butt';
  const at = (v, r) => [Math.cos(angle(v)) * r, -Math.sin(angle(v)) * r];
  const arc = (v0, v1, r, w, col) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, -angle(v0), -angle(v1)); x.stroke(); };
  arc(0, 500, 430, 46, '#2f9e55'); arc(500, 800, 430, 46, '#f0ad1c'); arc(800, 999, 430, 46, '#d52a1c');
  for (let v = 0; v <= 1000; v += 40) { const u = Math.min(v, 999); x.strokeStyle = '#2a2018'; x.lineWidth = v % 200 === 0 ? 14 : 6; x.beginPath(); x.moveTo(...at(u, 455)); x.lineTo(...at(u, v % 200 === 0 ? 372 : 404)); x.stroke(); }
  x.fillStyle = '#2a2018'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '900 96px "Bahnschrift","Noto Sans SC",sans-serif';
  for (const v of [0, 200, 400, 600, 800, 999]) x.fillText(String(v), ...at(v, v === 999 || v === 0 ? 285 : 300));
  x.font = '900 112px "Noto Sans SC","Microsoft YaHei",sans-serif'; x.fillText('力气', 0, 232);
  x.restore();
  x.fillStyle = '#17120d'; x.fillRect(1024, 0, 128, 1280);
  x.fillStyle = '#fff6df'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 112px "Bahnschrift","Noto Sans SC",sans-serif';
  for (let i = 0; i < 10; i++) { x.save(); x.translate(1088, i * 128 + 68); x.scale(1.05, 1); x.fillText(String(i), 0, 0); x.restore(); }
  return c;
}
function project([x, y, z], cam) {
  const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = (a) => a.map((v) => v / Math.hypot(...a)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const f = norm(sub(cam.TA, cam.RO)), r = norm(cross(f, [0, 1, 1e-4])), u = cross(r, f), fl = 1 / Math.tan((cam.FOV * Math.PI) / 360);
  const d = sub([x, y, z], cam.RO), k = fl / dot(d, f);
  return [(dot(d, r) * k / (W / H) + 1) / 2 * W, (1 - dot(d, u) * k) / 2 * H];
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '力气塔', from: 0, to: DUR, what: '两锤：第一锤到 420，第二锤敲响铃铛到 999', view: '主角', hero: '力气塔和黄铜表盘', cam: '停', why: '机位不动，针和数字的变化看得清' }],
  events: [{ t: HIT1, what: '轻敲一锤' }, { t: HIT2, what: '重敲一锤' }, { t: BELL, what: '铃铛响' }],
  async load() {
    R = ray(W, H, SCENE, { steps: 120, stepk: 0.85, far: 60, shsteps: 34, shk: 10, shfar: 9, aor: 0.45 });
    await document.fonts.load('900 112px "Noto Sans SC"'); TEX = R.texture(atlasCanvas());
  },
  shutter: () => 8,
  draw(ctx, t) {
    const live = lag(t), top = peak(t);
    const mal = keys(t, [[0, 0.85], [0.42, 1.3, ease.move], [HIT1, -0.02, ease.leave], [1.15, 0.8, ease.arrive], [1.35, 0.75], [2.3, 2.05, ease.move], [2.5, 2.16], [HIT2, -0.02, ease.leave], [3.0, 0.12], [3.7, 0.8, ease.move]]);
    const pad = [HIT1, HIT2].reduce((s, h, i) => s + (t > h ? (i ? 1 : 0.6) * Math.exp(-(t - h) * 9) * Math.cos((t - h) * 26) : 0), 0);
    const ring = t > BELL ? 0.42 * Math.exp(-(t - BELL) * 1.5) * Math.sin((t - BELL) * 17) : 0;
    const glow = t > BELL ? (0.6 + 0.4 * Math.sin((t - BELL) * 22)) * Math.exp(-(t - BELL) * 0.6) : 0;
    const shake = t > HIT2 ? 0.07 * Math.exp(-(t - HIT2) * 8) * Math.sin((t - HIT2) * 60) : 0;
    const push = seg(t, BELL, DUR, ease.glide);
    const cam = { RO: [CAM.RO[0], CAM.RO[1] + shake, CAM.RO[2] - 0.6 * push], TA: [CAM.TA[0], CAM.TA[1] + shake, 0], FOV: CAM.FOV };
    const v = top;                                                       // 滚轮记的是最高分
    const d0 = v % 10, d1 = Math.floor(v / 10) % 10 + Math.max(0, d0 - 9), d2 = Math.floor(v / 100) % 10 + Math.max(0, (v % 100) - 99);
    R.view([0, 0, W, H], { ...cam, T: t, TX: TEX, PUCK: py(raw(t)), MAL: mal, PAD: pad, RING: ring, NEEDLE: angle(live), PEAK: angle(top), D0: d0, D1: d1, D2: d2, GLOW: glow });
    ctx.drawImage(R.canvas, 0, 0);
    // 塔身刻度
    for (const n of [200, 400, 600, 800, 999]) {
      const [x, y] = project([-3.42, py(n), 0.1], cam), lit = raw(t) >= n - 4;
      ctx.save(); ctx.fillStyle = lit ? '#ffd21f' : '#fff8e8'; ctx.shadowColor = 'rgba(20,30,60,.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
      ctx.beginPath(); ctx.roundRect(x - 134, y - 31, 122, 62, 31); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 16, y - 13); ctx.lineTo(x + 6, y); ctx.lineTo(x - 16, y + 13); ctx.fill(); ctx.restore();
      text(ctx, String(n), x - 73, y + 15, { size: 42, weight: 800, fill: '#2a2018', align: 'center', family: '"Bahnschrift","Noto Sans SC",sans-serif' });
    }
    // 敲响以后的彩纸和“当！”
    if (t > BELL) {
      const tau = t - BELL, [bx, by] = project([-2.5, 8.1, 0.4], cam);
      for (let i = 0; i < 130; i++) {
        const a = -Math.PI * (0.02 + 0.96 * hash(i, 1)), sp = 300 + 900 * hash(i, 2), k = 1.8, m = (1 - Math.exp(-k * tau)) / k;
        const x = bx + Math.cos(a) * sp * m * 1.5 + Math.sin(tau * 6 + i) * 14 * tau, y = by + Math.sin(a) * sp * m + 210 * tau * tau * 0.8 + 90 * tau * hash(i, 5);
        ctx.save(); ctx.translate(x, y); ctx.rotate(hash(i, 3) * 6 + tau * (4 + 8 * hash(i, 4))); ctx.scale(1, Math.cos(tau * 9 + i)); ctx.fillStyle = ['#e8312a', '#ffd21f', '#1f7fd6', '#22a85a', '#ff7ab0', '#ffffff'][i % 6]; ctx.fillRect(-10, -6, 20, 12); ctx.restore();
      }
      const g = spring(tau, 3, 0.45);
      ctx.save(); ctx.translate(bx + 250, by + 60); ctx.rotate(0.12 + 0.05 * Math.sin(tau * 20) * Math.exp(-tau * 2)); ctx.scale(g, g);
      ctx.font = '900 150px "Noto Sans SC","Microsoft YaHei",sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 26; ctx.strokeStyle = '#7a1208'; ctx.strokeText('当！', 0, 52); ctx.fillStyle = '#ffd21f'; ctx.fillText('当！', 0, 52); ctx.restore();
    }
  },
};
