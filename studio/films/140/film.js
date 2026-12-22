// 140 平面四角替换：阴天街头，一辆电车拐着弯开过来，车身广告位是一块白板。
// 一张平的海报飞过去，四个角对上白板四角，从此跟着车一起变形；路灯杆从它前面划过。
import { keys, ease, clamp, lerp, hash, text } from '/kit/lib.js';
import { studio } from '/film/studio.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.0;
const SAMPLES = 24;
const PX = 3.1, PY0 = 0.98, PY1 = 2.86, PZ = 1.36;     // 广告位在车身坐标里的范围
const LAND = 2.2;

const BODY = `
uniform vec3 pos; uniform float yaw, roll;
vec3 tramP(vec3 p){ vec3 q=p-pos; q.xz=rot(yaw)*q.xz; return q; }
vec2 tram(vec3 p){
  vec3 q=tramP(p);
  float bound=sdBox(q-vec3(0,2.9,0),vec3(6.,3.,1.6));
  if(bound>1.2) return vec2(bound,3.);
  float body=sdRBox(q-vec3(0,2.66,0),vec3(5.5,2.06,1.32),.55);
  vec2 r=vec2(body, q.y<3.0?3.:4.);
  r=U(r,vec2(sdRBox(q-vec3(0,4.82,0),vec3(4.9,.16,1.12),.15),13.));
  r=U(r,vec2(sdRBox(vec3(q.x,q.y-3.0,q.z),vec3(5.52,.09,1.34),.03),8.));
  float wx=q.x; wx-=1.62*clamp(floor(wx/1.62+.5),-2.,2.);
  float win=sdRBox(vec3(wx,q.y-3.78,abs(q.z)-1.32),vec3(.66,.58,.035),.14);
  r=U(r,vec2(win,6.));
  r=U(r,vec2(max(sdRBox(vec3(wx,q.y-3.78,abs(q.z)-1.31),vec3(.74,.66,.03),.18),-win+.015),7.));
  r=U(r,vec2(sdRBox(vec3(abs(q.x)-4.55,q.y-2.72,abs(q.z)-1.32),vec3(.5,1.66,.03),.2),6.));
  r=U(r,vec2(sdRBox(vec3(abs(q.x)-4.55,q.y-2.72,abs(q.z)-1.315),vec3(.03,1.66,.05),.01),7.));
  r=U(r,vec2(sdBox(q-vec3(0,(${PY0}+${PY1})*.5,${PZ}-.02),vec3(${PX},(${PY1}-${PY0})*.5,.02)),5.));
  r=U(r,vec2(max(sdBox(q-vec3(0,(${PY0}+${PY1})*.5,${PZ}-.035),vec3(${PX}+.09,(${PY1}-${PY0})*.5+.09,.03)), -sdBox(q-vec3(0,(${PY0}+${PY1})*.5,${PZ}),vec3(${PX},(${PY1}-${PY0})*.5,.3))),8.));
  vec3 w=vec3(abs(abs(q.x)-3.5)-.82,q.y-.56,abs(q.z)-.98);
  r=U(r,vec2(sdCyl(w.xzy,.54,.16)-.03,7.));
  vec3 hub=w; r=U(r,vec2(sdCyl(hub.xzy,.2,.2)-.02,8.));
  r=U(r,vec2(sdRBox(vec3(abs(q.x)-3.5,q.y-.68,q.z),vec3(1.5,.22,1.0),.1),7.));
  r=U(r,vec2(length(vec3(abs(q.x)-5.48,q.y-1.25,abs(q.z)-.72))-.2,12.));
  r=U(r,vec2(sdRBox(vec3(abs(q.x)-5.5,q.y-3.6,q.z),vec3(.05,.8,.95),.04),6.));
  float pan=min(sdCap(q,vec3(-.8,4.95,0),vec3(.2,5.75,0),.045), sdCap(q,vec3(.2,5.75,0),vec3(-.6,6.45,0),.04));
  pan=min(pan,sdCap(q,vec3(-.6,6.45,-.8),vec3(-.6,6.45,.8),.05));
  r=U(r,vec2(pan,7.));
  return r;
}
vec2 map(vec3 p){
  vec2 r=vec2(p.y,1.);
  r=U(r,tram(p));
  r=U(r,vec2(sdBox(vec3(p.x,p.y-.02,abs(p.z+.6-.012*p.x*p.x)-.95),vec3(30.,.035,.07)),2.));
  vec3 s=vec3(p.x+1.2,p.y,p.z-3.6);
  float post=sdCyl(s-vec3(0,3.,0),.12,3.); post=min(post,sdCyl(s-vec3(0,.35,0),.24,.35)-.02);
  post=min(post,sdTorus(s-vec3(0,1.05,0),.16,.05)); post=min(post,sdTorus(s-vec3(0,4.6,0),.14,.045));
  post=min(post,sdRBox(s-vec3(0,6.45,0),vec3(.3,.42,.3),.08));
  r=U(r,vec2(post,11.));
  vec3 b=vec3(p.x-6.4,p.y,p.z-4.2);
  r=U(r,vec2(min(sdCyl(b-vec3(0,.55,0),.17,.55)-.02, length(b-vec3(0,1.2,0))-.2),11.));
  r=U(r,vec2(min(sdBox(p-vec3(0,0,-13.),vec3(40.,7.6,1.)), sdBox(p-vec3(0,7.6,-12.7),vec3(40.,.22,.95))),9.));
  float c=p.x; c-=2.6*floor(c/2.6+.5);
  float f=p.y-2.1; f-=3.1*clamp(floor(f/3.1+.5),0.,1.);
  r=U(r,vec2(sdRBox(vec3(c,f,p.z+11.98),vec3(.62,.95,.06),.05),10.));
  r=U(r,vec2(sdBox(vec3(p.x,p.y-3.72,p.z+11.9),vec3(40.,.16,.22)),9.));
  r=U(r,vec2(sdBox(vec3(p.x,p.y-.14,p.z+9.4),vec3(40.,.14,2.6)),9.));
  float tx=p.x; tx-=9.5*floor((tx-2.)/9.5+.5)+2.;
  vec3 t=vec3(tx,p.y-3.4,p.z+8.6);
  float tree=sdEll(t,vec3(1.35,1.6,1.25))+.3*(vn(p.xy*3.1)-.5);
  r=U(r,vec2(tree*.6,14.));
  r=U(r,vec2(sdCyl(vec3(tx,p.y-1.2,p.z+8.6),.14,1.2),11.));
  return r;
}
Mat material(float id, vec3 p, inout vec3 n){
  Mat m=Mat(vec3(.5),.8,0.,vec3(0));
  if(id<1.5){ vec2 g=p.xz*vec2(2.1,3.2); g.x+=mod(floor(g.y),2.)*.5; vec2 f=abs(fract(g)-.5); float joint=smoothstep(.40,.48,max(f.x,f.y)); n.xz+=(fract(g)-.5)*.22; n=normalize(n); m=Mat(vec3(.2,.19,.18)*(.75+.5*h21(floor(g)))*(1.-.5*joint),.42,0.,vec3(0)); }
  else if(id<2.5) m=Mat(vec3(.6,.6,.62),.22,1.,vec3(0));
  else if(id<3.5) m=Mat(vec3(.56,.028,.018),.22,0.,vec3(0));
  else if(id<4.5) m=Mat(vec3(.82,.72,.5),.25,0.,vec3(0));
  else if(id<5.5) m=Mat(vec3(.8),.55,0.,vec3(0));
  else if(id<6.5) m=Mat(vec3(.018,.028,.035),.04,0.,vec3(0));
  else if(id<7.5) m=Mat(vec3(.016),.45,0.,vec3(0));
  else if(id<8.5) m=Mat(vec3(.72,.72,.74),.2,1.,vec3(0));
  else if(id<9.5){ vec2 g=vec2(p.x*.9,p.y*2.1); g.x+=mod(floor(g.y),2.)*.5; vec2 f=abs(fract(g)-.5); m.alb=vec3(.6,.5,.36)*(.88+.22*h21(floor(g)))*(1.-.3*smoothstep(.43,.49,max(f.x,f.y))); }
  else if(id<10.5){ float frame=step(.55,abs(mod(p.x+1.3,2.6)-1.3)); float lit=step(.82,h21(floor(vec2(p.x/2.6+.5,p.y/3.1)))); m=Mat(vec3(.05,.07,.085),.08,0.,vec3(.9,.6,.3)*lit*.55); if(abs(mod(p.x+1.3,2.6)-1.3)<.04) m.alb=vec3(.6,.55,.45); }
  else if(id<11.5) m=Mat(vec3(.018,.035,.032),.25,0.,vec3(0));
  else if(id<12.5) m=Mat(vec3(.8),.1,0.,vec3(2.6,2.3,1.6));
  else if(id<13.5) m=Mat(vec3(.2,.21,.23),.4,0.,vec3(0));
  else m.alb=vec3(.1,.17,.06)*(.6+.9*vn(p.xy*5.));
  return m;
}
vec3 sky(vec3 rd){
  float h=clamp(rd.y,0.,1.);
  vec3 c=mix(vec3(1.35,1.37,1.4),vec3(.85,.92,1.02),h);
  c*=.9+.2*fb(rd.xz/(rd.y+.25)*1.6);
  c=mix(vec3(.32,.29,.26),c,smoothstep(-.18,.04,rd.y));
  return c;
}
vec3 LDIR(){ return normalize(vec3(-.35,.85,.55)); }
vec3 SUNC(){ return vec3(1.1,1.1,1.12); }
vec3 AMBC(){ return vec3(1.25,1.28,1.34); }
vec3 BOUNCE(){ return vec3(.4,.36,.32); }
`;

// ---- 电车走位（拐着弯开过来）----
const tramAt = (t) => {
  const u = 0.72 * (t / DUR) + 0.28 * ease.glide(t / DUR);
  return { pos: [lerp(-1.75, 0.7, u), 0.07 * 0, lerp(-1.9, 0.1, u)], yaw: lerp(0.52, -0.26, u) };
};
const camAt = () => ({ eye: [0.4, 4.0, 13.6], at: [0, 2.85, 0], fov: 34, ap: 0.035, focus: 12.6 });
const frame = (t) => { const s = tramAt(t); return { cam: camAt(), u: { pos: s.pos, yaw: s.yaw, roll: 0, AOS: 0.7 } }; };
const project = (cam, P) => {
  const n = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const cZ = n(cam.at.map((v, i) => v - cam.eye[i])), cX = n(x(cZ, [0, 1, 0])), cY = x(cX, cZ), v = P.map((q, i) => q - cam.eye[i]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], f = 1 / Math.tan((cam.fov * Math.PI) / 360), z = dot(v, cZ);
  return [W / 2 + (dot(v, cX) * f / z) * H / 2, H / 2 - (dot(v, cY) * f / z) * H / 2];
};
// 广告位四角：左上、右上、右下、左下
const cornersAt = (t) => {
  const { pos, yaw } = tramAt(t), c = Math.cos(yaw), s = Math.sin(yaw);
  return [[-PX, PY1], [PX, PY1], [PX, PY0], [-PX, PY0]].map(([lx, ly]) => project(camAt(), [pos[0] + c * lx + s * PZ, pos[1] + ly, pos[2] - s * lx + c * PZ]));
};
// 四个点求单应矩阵：屏幕像素 → 海报上的 (u,v)
function homography(q) {
  const dst = [[0, 0], [1, 0], [1, 1], [0, 1]], A = [];
  q.forEach(([x, y], i) => { const [u, v] = dst[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); });
  for (let c = 0; c < 8; c++) {
    let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let j = c; j < 9; j++) A[r][j] -= k * A[c][j]; }
  }
  const h = A.map((row, i) => row[8] / row[i]);
  return { h0: [h[0], h[1], h[2]], h1: [h[3], h[4], h[5]], h2: [h[6], h[7], 1] };
}

// ---- 那张平的海报 ----
const PW = 1320, PH = Math.round(PW * (PY1 - PY0) / (2 * PX));
function poster() {
  const c = document.createElement('canvas'); c.width = PW; c.height = PH; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, PW, PH); g.addColorStop(0, '#00857f'); g.addColorStop(1, '#14b6a6'); x.fillStyle = g; x.fillRect(0, 0, PW, PH);
  x.fillStyle = 'rgba(255,255,255,0.10)'; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(1090, 200); x.arc(1090, 200, 900, i * 0.7, i * 0.7 + 0.25); x.fill(); }
  const slice = (cx, cy, r, a) => {
    x.save(); x.translate(cx, cy); x.rotate(a);
    x.fillStyle = 'rgba(0,50,50,0.3)'; x.beginPath(); x.arc(12, 16, r, 0, 7); x.fill();
    x.fillStyle = '#ffc400'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill();
    x.fillStyle = '#fff6cf'; x.beginPath(); x.arc(0, 0, r * 0.88, 0, 7); x.fill();
    for (let i = 0; i < 10; i++) { x.fillStyle = '#ffd92e'; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r * 0.8, i * 0.628 + 0.05, i * 0.628 + 0.57); x.fill(); }
    x.fillStyle = '#fff6cf'; x.beginPath(); x.arc(0, 0, r * 0.09, 0, 7); x.fill(); x.restore();
  };
  slice(1085, 205, 168, 0.3); slice(880, 330, 96, -0.4);
  for (let i = 0; i < 70; i++) { const bx = 640 + hash(i, 1) * 660, by = hash(i, 2) * PH, r = 5 + hash(i, 3) ** 3 * 30; x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 3.5; x.beginPath(); x.arc(bx, by, r, 0, 7); x.stroke(); x.fillStyle = 'rgba(255,255,255,0.8)'; x.beginPath(); x.arc(bx - r * 0.35, by - r * 0.35, r * 0.2, 0, 7); x.fill(); }
  text(x, '夏日气泡水', 62, 190, { size: 128, weight: 900, fill: '#fffdf2', role: 'main' });
  x.fillStyle = '#ffd92e'; x.beginPath(); x.roundRect(66, 244, 470, 88, 44); x.fill();
  text(x, '柠檬味 · 冰的', 301, 306, { size: 54, weight: 800, fill: '#00615c', align: 'center', role: 'decor' });
  x.strokeStyle = '#fffdf2'; x.lineWidth = 12; x.strokeRect(16, 16, PW - 32, PH - 32);
  return c;
}

const COMP = `
uniform sampler2D I, F; uniform vec3 h0,h1,h2; uniform float land, show;
vec3 posterAt(vec2 px, out float cov){
  vec3 q=vec3(px,1.); float w=dot(h2,q); vec2 uv=vec2(dot(h0,q),dot(h1,q))/w;
  vec2 e=min(uv,1.-uv); cov=step(0.,e.x)*step(0.,e.y);
  return textureLod(F,clamp(uv,0.,1.),0.).rgb;
}
void main(){
  vec2 fc=gl_FragCoord.xy, uv=fc/R;
  vec3 col=tone(texture(A,uv).rgb);
  vec2 px=vec2(fc.x,R.y-fc.y);
  vec3 sum=vec3(0); float n=0.;
  for(int i=0;i<4;i++){ float c; vec3 s=posterAt(px+vec2(float(i&1)-.5,float(i>>1)-.5)*.66,c); sum+=s*c; n+=c; }
  if(n>0.&&show>.5){
    vec3 ink=sum/n;
    float panel=0.;
    for(int i=0;i<4;i++){ ivec2 q=ivec2(fc+vec2(float(i&1)-.5,float(i>>1)-.5)*1.4); panel+=float(abs(texelFetch(I,q,0).r-5.)<.5)*.25; }
    float mask=mix(1.,panel,step(.999,land))*n*.25;
    float shade=mix(1.,clamp(dot(col,vec3(.3,.59,.11))/.80,0.,1.12),land);
    col=mix(col,ink*shade+max(col-.86,0.),mask);
  }
  o=vec4(col+(ph(fc+fract(T)*911.)-.5)*.014,1.);
}`;

// 四角标记：靶心加编号
function marker(x, [px, py], i, a, col) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(px, py);
  x.strokeStyle = 'rgba(12,14,18,0.7)'; x.lineWidth = 11; x.beginPath(); x.arc(0, 0, 24, 0, 7); x.stroke();
  x.strokeStyle = col; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 24, 0, 7); x.moveTo(-40, 0); x.lineTo(40, 0); x.moveTo(0, -40); x.lineTo(0, 40); x.stroke();
  const ox = i === 0 || i === 3 ? -52 : 52, oy = i < 2 ? -46 : 50;
  x.fillStyle = col; x.beginPath(); x.arc(ox, oy, 27, 0, 7); x.fill();
  text(x, String(i + 1), ox, oy + 13, { size: 36, weight: 800, fill: '#14161c', align: 'center', alpha: a, role: 'decor' });
  x.restore();
}

let S, P, PC;
export default {
  w: W, h: H, fps: FPS, dur: DUR,
  shots: [{ id: '一镜', from: 0, to: DUR, what: '平的海报四角贴上电车广告位，跟着拐弯', hero: '红奶油色电车和车身海报', cam: '停', why: '车在转，看得出海报跟着透视变' }],
  events: [{ t: 0.6, what: '找到四角' }, { t: 1.3, what: '海报飞过去' }, { t: LAND, what: '贴上' }, { t: 4.9, what: '四角再亮一次' }],
  async load() { S = studio(W, H, BODY); P = S.post(COMP); PC = poster(); },
  draw(ctx, t) {
    S.render(SAMPLES, t, FPS, frame);
    const I = S.gbuffer(t, frame, 2), target = cornersAt(t);
    // 海报先平放在左上角，再一角一角飞过去
    const s = 0.46, sx = 84, sy = 86, flat = [[sx, sy], [sx + PW * s, sy], [sx + PW * s, sy + PH * s], [sx, sy + PH * s]];
    const show = t >= 0.2, pop = ease.arrive(clamp((t - 0.2) / 0.4));
    const quad = flat.map((f, i) => {
      const start = [sx + PW * s / 2 + (f[0] - sx - PW * s / 2) * pop, sy + PH * s / 2 + (f[1] - sy - PH * s / 2) * pop];
      const u = ease.glide(clamp((t - 1.25) / (LAND - 1.25)));
      return [lerp(start[0], target[i][0], u), lerp(start[1], target[i][1], u)];
    });
    const land = clamp((t - LAND + 0.04) / 0.04);
    ctx.drawImage(S.show(P, { A: S.acc, I, F: S.texture('poster', PC), T: t, land, show: show ? 1 : 0, ...homography(quad) }), 0, 0);
    const seen = clamp((t - 0.65) / 0.25), keep = t < LAND + 0.5 ? 1 : t < LAND + 0.8 ? 1 - (t - LAND - 0.5) / 0.3 : clamp((t - 4.85) / 0.25);
    // 白板四角上找到的点，和海报四角之间连线
    if (t > 0.9 && t < LAND) { ctx.save(); ctx.setLineDash([16, 14]); ctx.lineDashOffset = -t * 90; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,214,40,0.9)'; const a = clamp((t - 0.9) / 0.2); ctx.globalAlpha = a; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(...quad[i]); ctx.lineTo(...target[i]); ctx.stroke(); } ctx.restore(); }
    if (keep > 0) {
      ctx.save(); ctx.globalAlpha = keep * seen; ctx.strokeStyle = '#ffd628'; ctx.lineWidth = 5; ctx.beginPath(); target.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.stroke(); ctx.restore();
      target.forEach((p, i) => marker(ctx, p, i, seen * keep, '#ffd628'));
    }
    if (t < LAND - 0.2) quad.forEach((p, i) => marker(ctx, p, i, seen, '#ffffff'));
    const hit = (t - LAND) / 0.35; if (hit > 0 && hit < 1) { ctx.save(); ctx.globalAlpha = 1 - hit; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6 + 26 * hit; ctx.beginPath(); target.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.stroke(); ctx.restore(); }
  },
};
