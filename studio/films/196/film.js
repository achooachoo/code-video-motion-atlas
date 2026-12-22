// 196 气胀成形与缝边约束。生日前的客厅：瘪在气泵上的金箔气球“8”分三拍鼓起来，缝边和两个字洞把形状勒住；松嘴后浮起来，把丝带绷直。
import { gl } from '/kit/gl.js';
import { seg, ease, keys, clamp, lerp, hash, rng, layer, noise } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 5.4, FPS = 24;
const ON = 0.45, FULL = 2.75, FREE = 3.05;      // 开泵、充满、松嘴
const AX = 960, AY = 878, PX = 322;             // 气球底端在画面上的位置、每单位多少像素

// ── 轮廓与鼓起的高度场 ───────────────────────────
const X0 = -0.78, X1 = 0.78, Y0 = -0.10, Y1 = 2.10, NX = 220, NY = 310, SEAM = 0.036;
const sm = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k); return lerp(b, a, h) - k * h * (1 - h); };
function inside(x, y) { // 到轮廓的距离，里面为正
  let d = sm(Math.hypot(x, y - 0.66) - 0.64, Math.hypot(x, y - 1.52) - 0.53, 0.05);
  const tab = Math.max(Math.abs(x) - 0.075, Math.abs(y - 0.03) - 0.09); d = Math.min(d, tab);
  d = Math.max(d, 0.215 - Math.hypot(x, y - 0.68)); d = Math.max(d, 0.175 - Math.hypot(x, y - 1.50));
  return -d;
}
function solve() {
  const dx = (X1 - X0) / NX, dy = (Y1 - Y0) / NY, u = new Float32Array(NX * NY), inr = new Uint8Array(NX * NY), sd = new Float32Array(NX * NY);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const d = inside(X0 + (i + 0.5) * dx, Y0 + (j + 0.5) * dy); sd[j * NX + i] = d; inr[j * NX + i] = d > SEAM ? 1 : 0; }
  for (let it = 0; it < 700; it++) for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) {
    const k = j * NX + i; if (!inr[k]) continue;
    const v = (u[k - 1] + u[k + 1] + u[k - NX] + u[k + NX] + dx * dy) / 4; u[k] += 1.9 * (v - u[k]);
  }
  let top = 0; for (const v of u) top = Math.max(top, v);
  const data = new Float32Array(NX * NY * 4);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const k = j * NX + i, x = X0 + (i + 0.5) * dx, y = Y0 + (j + 0.5) * dy;
    data[k * 4] = Math.pow(u[k] / top, 0.42); data[k * 4 + 1] = sd[k];
    data[k * 4 + 2] = noise(x * 13 + 3, y * 13) * 0.6 + noise(x * 31, y * 31 + 7) * 0.4;   // 箔的细皱
    data[k * 4 + 3] = noise(x * 5.5, y * 5.5 + 2);                                          // 大褶
  }
  return data;
}

const VERT = `#version 300 es
precision highp float; precision highp int;
in vec2 a; uniform sampler2D HF; uniform float P, bend, side, yaw, roll, lift; uniform int ZI;
out vec2 vq; out float vth; out vec3 vw;
void main(){
  vec2 q = vec2(mix(${X0.toFixed(3)}, ${X1.toFixed(3)}, a.x), mix(${Y0.toFixed(3)}, ${Y1.toFixed(3)}, a.y));
  vec4 t = textureLod(HF, a, 0.);
  float pr = clamp(P*1.18 - .09*q.y, 0., 1.);
  float h = t.r*.27*pow(pr,.85) + (t.b-.5)*(.004 + .030*(1.-pr)) + (t.a-.5)*.10*(1.-pr)*(1.-pr);
  h = max(h, .002);
  // 瘪的时候上半身软塌塌地往右耷拉
  float y = max(q.y,0.); vec2 c = vec2(0); float ds = y/24.; float th = 0.;
  for(int i=ZI;i<24;i++){ float s = (float(i)+.5)*ds; th = bend*(1.55*smoothstep(.35,1.45,s) + .5*smoothstep(1.3,1.9,s)); c += vec2(sin(th), cos(th))*ds; }
  th = bend*(1.55*smoothstep(.35,1.45,y) + .5*smoothstep(1.3,1.9,y));
  float wx = q.x*(1.-.05*P);
  vec3 p = vec3(c + wx*vec2(cos(th), -sin(th)) + vec2(0., min(q.y,0.)), side*h);
  p.z += bend*(.16*sin(q.y*4.+q.x*3.) + .25*smoothstep(1.,2.,q.y));
  p.x += bend*.05*sin(q.y*9.);
  float cy=cos(yaw), sy=sin(yaw); p.xz = mat2(cy,-sy,sy,cy)*p.xz;
  float cr=cos(roll), sr=sin(roll); p.xy = mat2(cr,-sr,sr,cr)*p.xy;
  p.y += lift;
  vq = a; vth = th; vw = p;
  float D = 8.; float k = D/(D-p.z);
  vec2 sc = vec2(${AX}. + p.x*${PX}.*k, ${AY}. - p.y*${PX}.*k);
  gl_Position = vec4(sc.x/960.-1., 1.-sc.y/540., -p.z*.2, 1.);
}`;
const FOIL = `
in vec2 vq; in float vth; in vec3 vw; uniform sampler2D HF; uniform float P, side, yaw, roll; out vec4 o;
vec3 env(vec3 d){
  float az = atan(d.x,d.z), el = asin(clamp(d.y,-1.,1.));
  vec3 c = mix(vec3(.62,.50,.38), vec3(.95,.88,.76), smoothstep(-.1,.4,d.y));     // 对面的米色墙
  c = mix(c, vec3(.50,.07,.03), smoothstep(.55,.85,abs(az-1.15)<.75 ? 1.-abs(az-1.15)/.75*.45 : 0.));
  c = mix(c, vec3(.55,.10,.05), smoothstep(1.9,2.5,abs(az)));
  c = mix(c, vec3(.55,.34,.17)*(.8+.35*step(.5,fract(d.x*3.5))), smoothstep(-.18,-.42,d.y));   // 木地板
  c = mix(c, vec3(1.25,1.2,1.1), smoothstep(.62,.9,d.y));
  float win = smoothstep(.05,-.03, max(abs(az+1.02)-.34, abs(el-.14)-.46));
  float bar = 1.-.8*max(smoothstep(.035,.012,abs(az+1.02)), smoothstep(.035,.012,abs(el-.2)));
  c = mix(c, vec3(3.4,3.5,3.7)*bar, win);
  c = mix(c, vec3(2.0,1.9,1.7), smoothstep(.05,-.03, max(abs(az-.55)-.07, abs(el-.05)-.55)));
  c = mix(c, vec3(.16,.10,.06), smoothstep(.05,-.03, max(abs(az+.32)-.10, abs(el+.05)-.6)));   // 暗条，金属靠它显形
  c = mix(c, vec3(.12,.06,.04), smoothstep(.05,-.03, max(abs(az-1.05)-.12, abs(el)-.7)));
  return c;
}
void main(){
  vec4 t = texture(HF, vq); if(t.g < 0.) discard;
  float pr = clamp(P*1.18 - .09*mix(${Y0.toFixed(3)}, ${Y1.toFixed(3)}, vq.y), 0., 1.);
  vec2 e = vec2(1.4/${NX}., 1.4/${NY}.);
  vec4 xa = texture(HF, vq-vec2(e.x,0)), xb = texture(HF, vq+vec2(e.x,0)), ya = texture(HF, vq-vec2(0,e.y)), yb = texture(HF, vq+vec2(0,e.y));
  float amp = .27*pow(pr,.85), ck = .0022 + .023*(1.-pr), bk = .09*(1.-pr)*(1.-pr);
  float seamZ = 1. - smoothstep(.0,.045,t.g);
  float dxw = 2.*e.x*${(X1 - X0).toFixed(3)}, dyw = 2.*e.y*${(Y1 - Y0).toFixed(3)};
  float hx = ((xb.r-xa.r)*amp + (xb.b-xa.b)*ck + (xb.a-xa.a)*bk)/dxw;
  float hy = ((yb.r-ya.r)*amp + (yb.b-ya.b)*ck + (yb.a-ya.a)*bk)/dyw;
  // 热压缝边：一圈细褶
  float g = atan(mix(${Y0.toFixed(3)}, ${Y1.toFixed(3)}, vq.y)-(vq.y<.52?.66:1.52), mix(${X0.toFixed(3)}, ${X1.toFixed(3)}, vq.x));
  hx += seamZ*.35*sin(g*46.)*sin(g); hy -= seamZ*.35*sin(g*46.)*cos(g);
  vec3 n = normalize(vec3(-hx,-hy,1.)); n.z *= side; if(side<0.) n.xy = n.xy;
  float c=cos(vth), s=sin(vth); n.xy = vec2(c*n.x + s*n.y, -s*n.x + c*n.y);
  float cy=cos(yaw), sy=sin(yaw); n.xz = mat2(cy,-sy,sy,cy)*n.xz;
  float cr=cos(roll), sr=sin(roll); n.xy = mat2(cr,-sr,sr,cr)*n.xy;
  vec3 v = normalize(vec3(0,0,8.)-vw); if(dot(n,v)<0.) n = reflect(n,v);
  vec3 r = reflect(-v,n);
  vec3 F0 = vec3(1.,.74,.30);
  float ct = clamp(dot(n,v),0.,1.);
  vec3 F = F0 + (1.-F0)*pow(1.-ct,5.);
  vec3 col = F*env(r)*.92 + F0*.045*(.6+.4*n.y);
  // 根部、字洞边上暗一点
  col *= mix(.72, 1., smoothstep(.0,.16,t.g)*.6 + .4*t.r);
  col += vec3(1.,.9,.7)*pow(max(dot(r,normalize(vec3(-.75,.35,.56))),0.),120.)*2.2;
  col = mix(col, col*.82+F0*.05, seamZ*.6);
  o = vec4(col,1.);
}`;
const POST = `
uniform sampler2D BG, A; uniform vec2 R; uniform float T, zoom; out vec4 o;
void main(){
  vec2 u = gl_FragCoord.xy/R; vec2 c = vec2(.5,.35); vec2 zu = (u-c)/zoom + c;
  vec3 col = textureLod(BG, vec2(zu.x, 1.-zu.y), 0.).rgb;
  // 气球投在墙上的软影（窗在左，影子落右边）
  float sh = 0.; for(int i=0;i<24;i++){ float a = float(i)*2.39996, r = sqrt((float(i)+.5)/24.)*.022; sh += textureLod(A, zu + vec2(-.072, .018) + vec2(cos(a)*r*.56, sin(a)*r), 0.).a; }
  col *= mix(vec3(1.), vec3(.62,.50,.52), sh/24.*.85);
  vec4 s = vec4(0); vec2 e = .25/R; for(int i=0;i<2;i++) for(int j=0;j<2;j++){ vec4 x = textureLod(A, zu+e*(vec2(i,j)*2.-1.), 0.); vec3 m = x.rgb; m = mix(m, .80+.20*(1.-exp(-(m-.80)/.45)), step(.80,m)); s += vec4(pow(max(m,0.),vec3(1./2.2))*x.a, x.a)*.25; }
  col = col*(1.-s.a) + s.rgb;
  o = vec4(col + (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+T)*43758.5453)-.5)*.008, 1.);
}`;

// ── 房间 ─────────────────────────────────────────
const FLOOR = 826;
function room() {
  return layer('room196', W, H, (g) => {
    const R = rng(12);
    let q = g.createLinearGradient(0, 0, W, 300); q.addColorStop(0, '#f0674a'); q.addColorStop(0.45, '#de4a30'); q.addColorStop(1, '#b93422'); g.fillStyle = q; g.fillRect(0, 0, W, FLOOR);
    g.filter = 'blur(50px)'; g.fillStyle = 'rgba(255,200,150,0.30)'; g.beginPath(); g.moveTo(480, 90); g.lineTo(820, 190); g.lineTo(760, FLOOR); g.lineTo(480, 720); g.fill(); g.filter = 'none';
    // 左边大窗
    g.fillStyle = '#fbf6ee'; g.fillRect(60, 64, 420, 660);
    q = g.createLinearGradient(0, 90, 0, 700); q.addColorStop(0, '#a9d8f6'); q.addColorStop(0.65, '#e8f6fd'); q.addColorStop(1, '#f4fbee'); g.fillStyle = q; g.fillRect(86, 90, 368, 610);
    g.save(); g.beginPath(); g.rect(86, 90, 368, 610); g.clip(); g.filter = 'blur(9px)'; for (let i = 0; i < 70; i++) { g.fillStyle = ['#8fbf6a', '#a9d07c', '#6fa850'][i % 3]; g.beginPath(); g.arc(86 + R() * 368, 700 - R() * R() * 190, 20 + R() * 38, 0, 7); g.fill(); } g.restore();
    g.fillStyle = '#fbf6ee'; g.fillRect(262, 90, 18, 610); g.fillRect(86, 360, 368, 18); g.fillStyle = '#ddd2c4'; g.fillRect(278, 90, 6, 610); g.fillRect(40, 720, 460, 30);
    // 纱帘
    g.save(); g.filter = 'blur(2px)'; for (let i = 0; i < 9; i++) { const x = -40 + i * 20; q = g.createLinearGradient(x, 0, x + 26, 0); q.addColorStop(0, 'rgba(255,250,242,0.95)'); q.addColorStop(0.5, 'rgba(236,222,208,0.92)'); q.addColorStop(1, 'rgba(255,250,242,0.95)'); g.fillStyle = q; g.beginPath(); g.moveTo(x, 20); g.lineTo(x + 22, 20); g.bezierCurveTo(x + 40, 300, x + 14 + i * 3, 560, x + 34 + i * 5, 800); g.lineTo(x + i * 5, 800); g.bezierCurveTo(x - 10, 520, x + 16, 300, x, 20); g.fill(); } g.restore();
    g.fillStyle = '#7a4a2c'; g.fillRect(-10, 26, 520, 12);
    // 踢脚线和地板
    g.fillStyle = '#f7efe2'; g.fillRect(0, FLOOR - 26, W, 26); g.fillStyle = 'rgba(90,40,20,0.25)'; g.fillRect(0, FLOOR, W, 6);
    q = g.createLinearGradient(0, FLOOR, 0, H); q.addColorStop(0, '#d9ab74'); q.addColorStop(1, '#efca94'); g.fillStyle = q; g.fillRect(0, FLOOR + 4, W, H - FLOOR);
    g.strokeStyle = 'rgba(130,80,40,0.30)'; g.lineWidth = 3;
    for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(960 + i * 118, FLOOR + 4); g.lineTo(960 + i * 300, H + 40); g.stroke(); }
    for (let i = 0; i < 26; i++) { const y = FLOOR + 30 + R() * 220, x = R() * W; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 70 + R() * 60, y); g.stroke(); }
    g.filter = 'blur(26px)'; g.fillStyle = 'rgba(255,240,205,0.55)'; g.beginPath(); g.moveTo(230, FLOOR + 14); g.lineTo(640, FLOOR + 14); g.lineTo(880, H + 30); g.lineTo(300, H + 30); g.fill(); g.filter = 'none';
    // 右边的礼物
    const box = (x, y, w, h, c, c2, rib) => { g.filter = 'blur(14px)'; g.fillStyle = 'rgba(100,50,30,0.38)'; g.beginPath(); g.ellipse(x + w * 0.62, y + 4, w * 0.7, 26, 0, 0, 7); g.fill(); g.filter = 'none';
      const lg = g.createLinearGradient(x, 0, x + w, 0); lg.addColorStop(0, c); lg.addColorStop(1, c2); g.fillStyle = lg; g.fillRect(x, y - h, w, h); g.fillRect(x - 10, y - h - 30, w + 20, 40); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x, y - h + 10, w, 10);
      g.fillStyle = c2; g.beginPath(); g.moveTo(x + w, y - h + 10); g.lineTo(x + w + w * 0.16, y - h - 14); g.lineTo(x + w + w * 0.16, y - 22); g.lineTo(x + w, y); g.fill(); g.fillStyle = 'rgba(0,0,0,0.22)'; g.fill(); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x + w * 0.08, y - h + 22, w * 0.07, h - 34);
      g.fillStyle = rib; g.fillRect(x + w * 0.42, y - h - 30, w * 0.16, h + 30); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + w * 0.5 + s * 34, y - h - 48, 38, 19, s * 0.45, 0, 7); g.lineWidth = 15; g.strokeStyle = rib; g.stroke(); } };
    box(1420, 930, 230, 210, '#35b9b0', '#1c807c', '#ffd23e'); box(1660, 1000, 190, 150, '#fff2da', '#e5cfa8', '#2e62c9'); box(1340, 1012, 140, 108, '#ffcc33', '#d99a0c', '#fff6e2');
    // 彩旗（避开右上角）
    g.strokeStyle = '#fbe9d0'; g.lineWidth = 4; g.beginPath(); g.moveTo(470, 34); g.quadraticCurveTo(1010, 150, 1560, 24); g.stroke();
    const at = (u) => [(1 - u) ** 2 * 470 + 2 * u * (1 - u) * 1010 + u * u * 1560, (1 - u) ** 2 * 34 + 2 * u * (1 - u) * 150 + u * u * 24];
    for (let i = 0; i < 13; i++) { const [x, y] = at((i + 0.5) / 13); g.fillStyle = ['#ffd23e', '#35b9b0', '#fff2da', '#2e62c9'][i % 4]; g.beginPath(); g.moveTo(x - 30, y - 1); g.lineTo(x + 30, y - 1); g.lineTo(x + 3, y + 62); g.fill(); }
  });
}
// ── 气泵和丝带 ───────────────────────────────────
function pump(ctx, t) {
  const on = t >= ON && t < FULL, sx = on ? Math.sin(t * 150) * 2.2 : 0, x = AX + sx;
  ctx.save(); ctx.filter = 'blur(12px)'; ctx.fillStyle = 'rgba(100,50,30,0.40)'; ctx.beginPath(); ctx.ellipse(x + 40, 1022, 180, 26, 0, 0, 7); ctx.fill(); ctx.filter = 'none';
  ctx.strokeStyle = '#3a3438'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 110, 990); ctx.bezierCurveTo(x - 260, 1030, x - 300, 960, x - 520, 1090); ctx.stroke();
  const g = ctx.createLinearGradient(x - 130, 0, x + 130, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#e9eef2'); g.addColorStop(1, '#aebbc6');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x - 125, 902, 250, 120, 34); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.roundRect(x - 108, 912, 216, 14, 7); ctx.fill();
  ctx.fillStyle = '#2a9d97'; ctx.beginPath(); ctx.roundRect(x - 34, 868, 68, 42, 10); ctx.fill(); ctx.fillStyle = '#1f7773'; ctx.beginPath(); ctx.roundRect(x - 19, 846, 38, 30, 8); ctx.fill();
  const down = t >= ON - 0.1 && t < FULL ? 5 : 0;
  ctx.fillStyle = on ? '#ff5a3c' : '#c9432f'; ctx.beginPath(); ctx.ellipse(x + 62, 966 + down, 24, 24 - down, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#8b98a3'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x + 62, 967, 30, 0, 7); ctx.stroke();
  ctx.fillStyle = on ? '#4ee36a' : '#90a099'; ctx.beginPath(); ctx.arc(x - 72, 966, 9, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(80,95,110,0.45)'; for (let i = 0; i < 5; i++) ctx.fillRect(x - 38 + i * 13, 950, 6, 38);
  // 气流：泵开着时接口边几道短线
  if (on) { ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 5; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const p = (t * 3 + i * 0.5) % 1; ctx.globalAlpha = 1 - p; ctx.beginPath(); ctx.moveTo(x + s * (48 + p * 40), 852 - i * 16); ctx.lineTo(x + s * (66 + p * 44), 848 - i * 20); ctx.stroke(); } ctx.globalAlpha = 1; }
  ctx.restore();
}
const WEIGHT = [1150, 1030];
function ribbon(ctx, t, tail) {
  // 丝带：从气球下端到地上的小坠子，浮起来之前盘在地上，之后被拉直
  const taut = seg(t, FREE + 0.1, FREE + 0.75, ease.move);
  const a = tail, b = WEIGHT, N = 90, pts = [];
  const wob = t > FREE + 0.75 ? 22 * Math.exp(-(t - FREE - 0.75) * 2.6) * Math.sin((t - FREE - 0.75) * 17) : 0;
  for (let i = 0; i <= N; i++) {
    const u = i / N, s = Math.sin(Math.PI * u);
    const x = lerp(a[0], b[0], u) + (1 - taut) * (Math.sin(u * 17) * 62 * s + 90 * s) + wob * s + (2 + 7 * (1 - taut)) * Math.sin(u * 40) * s;
    const straight = lerp(a[1], b[1], u);
    const y = lerp(Math.min(1042, straight + (1 - taut) * (s * 190 + Math.cos(u * 17) * 30 * s)), straight + 20 * s * (1 - taut), taut) + (1 - taut) * 0;
    pts.push([x, y]);
  }
  ctx.save(); ctx.lineCap = 'round';
  for (const [w, c] of [[9, 'rgba(90,30,20,0.25)'], [7, '#ffe27a'], [2.5, '#fff6cc']]) {
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x + (w === 9 ? 10 : 0), y + (w === 9 ? 6 : 0)) : ctx.moveTo(x, y))); ctx.stroke();
  }
  ctx.fillStyle = '#d7a22c'; ctx.beginPath(); ctx.roundRect(b[0] - 24, b[1] - 14, 48, 40, 12); ctx.fill(); ctx.fillStyle = 'rgba(255,245,200,0.8)'; ctx.fillRect(b[0] - 16, b[1] - 8, 8, 28);
  ctx.restore();
}

let G, PF, PO, bgTex, hfTex, hdr, vao, count, fb, depth;
const pressure = (t) => keys(t, [[0, 0.06], [ON, 0.08], [1.0, 0.40, ease.arrive], [1.3, 0.42], [1.85, 0.72, ease.arrive], [2.12, 0.74], [FULL, 1.0, ease.arrive]])
  + (t > FULL ? 0.045 * Math.exp(-(t - FULL) * 7) * Math.sin((t - FULL) * 26) : 0);
// 浮起：松嘴后向上，被丝带拽住回弹一下
const liftAt = (t) => keys(t, [[FREE, 0], [FREE + 0.72, 0.33, ease.move], [DUR, 0.36, ease.glide]]) + (t > FREE + 0.72 ? -0.05 * Math.exp(-(t - FREE - 0.72) * 3.2) * Math.sin((t - FREE - 0.72) * 12) : 0);

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '客厅', from: 0, to: DUR, what: '金箔气球 8 在气泵上鼓起来，松嘴浮起绷直丝带', view: '主角', hero: '金箔气球“8”，占画面高六到七成', cam: '慢推', why: '一个机位看清高光随鼓胀弯起来' }],
  events: [{ t: ON, what: '开泵' }, { t: FULL, what: '充满' }, { t: FREE, what: '松嘴浮起' }, { t: FREE + 0.72, what: '丝带绷直' }],
  async load() {
    G = gl(W, H); const g = G.g;
    PF = G.program(FOIL, VERT); PO = G.program(POST);
    hfTex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, hfTex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, NX, NY, 0, g.RGBA, g.FLOAT, solve());
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    hdr = G.target(W * 2, H * 2); depth = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, depth); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, W * 2, H * 2);
    g.bindFramebuffer(g.FRAMEBUFFER, hdr.fb); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, depth);
    // 网格
    const GX = 440, GY = 620, v = new Float32Array((GX + 1) * (GY + 1) * 2), ix = new Uint32Array(GX * GY * 6);
    for (let j = 0; j <= GY; j++) for (let i = 0; i <= GX; i++) v.set([i / GX, j / GY], (j * (GX + 1) + i) * 2);
    let n = 0; for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const a = j * (GX + 1) + i, b = a + 1, c = a + GX + 1, d = c + 1; ix.set([a, b, c, b, d, c], n); n += 6; }
    count = n; vao = g.createVertexArray(); g.bindVertexArray(vao);
    const vb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW);
    const loc = g.getAttribLocation(PF.p, 'a'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
    const ib = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW);
    g.bindVertexArray(G.empty);
    bgTex = G.image(room());
  },
  draw(ctx, t) {
    const g = G.g;
    const P = pressure(t), bend = keys(t, [[0, 1], [ON, 1], [1.05, 0.62, ease.arrive], [1.3, 0.60], [1.9, 0.14, ease.arrive], [2.15, 0.14], [FULL, 0, ease.arrive]]);
    const lift = liftAt(t), a = Math.max(0, t - FREE);
    const yaw = -0.10 + 0.34 * Math.sin(clamp(a / 2.6) * Math.PI * 1.35) * (a > 0 ? 1 : 0) + 0.05 * Math.sin(t * 1.7) * seg(t, ON, 1.5);
    const roll = (t > FULL && t < FREE + 0.1 ? 0.02 * Math.sin((t - FULL) * 14) : 0) + (a > 0 ? 0.075 * Math.sin(a * 2.7) * Math.exp(-a * 0.35) : 0);
    const vars = { HF: { tex: hfTex, kind: g.TEXTURE_2D }, P, bend, yaw, roll, lift, ZI: 0 };
    G.pass(PF, hdr, vars, () => {
      g.clearColor(0, 0, 0, 0); g.clearDepth(1); g.enable(g.DEPTH_TEST); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.bindVertexArray(vao);
      for (const side of [-1, 1]) { g.uniform1f(PF.u.side.at, side); g.drawElements(g.TRIANGLES, count, g.UNSIGNED_INT, 0); }
      g.bindVertexArray(G.empty); g.disable(g.DEPTH_TEST);
    });
    const zoom = 1 + 0.035 * seg(t, 0.2, FULL, ease.glide);
    G.pass(PO, null, { BG: bgTex, A: hdr, T: t, zoom });
    ctx.drawImage(G.canvas, 0, 0);
    ctx.save(); ctx.translate(W / 2, H * 0.65); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H * 0.65);
    ribbon(ctx, t, [AX - Math.sin(roll) * 20, AY - lift * PX + 14]);
    pump(ctx, t);
    ctx.restore();
  },
};
