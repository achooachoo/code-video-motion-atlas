// 139 点跟踪贴标：回转台上盯住一盘三文鱼。跟踪框和价签跟着它拐弯；
// 被茶壶挡住时框变虚线、按原来的速度猜位置，它一露头就重新咬住。
import { keys, ease, clamp, text } from '/kit/lib.js';
import { studio } from '/film/studio.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.0;
const SAMPLES = 24;
const RB = 7.0, ZC = -6.0, STEP = 0.36, TH0 = -0.66, OM = 0.24;

const BODY = `
uniform float off;
const float RB=7., ZC=-6., STEP=.36;
// 离得最近的那只盘子：返回盘子坐标系里的位置和编号
vec4 plateP(vec3 p){
  float a=atan(p.x,p.z-ZC), k=floor((a-off)/STEP+.5), ac=off+k*STEP;
  vec3 c=vec3(RB*sin(ac),.42,ZC+RB*cos(ac));
  vec3 q=p-c; q.xz=rot(-ac)*q.xz;
  return vec4(q,k);
}
vec2 sushi(vec3 q, float kind){
  vec2 r=vec2(sdCyl(q-vec3(0,.07,0),.9,.045)-.025,3.);
  r=U(r,vec2(sdTorus(q-vec3(0,.12,0),.9,.055),14.));
  if(length(q.xz)>1.15) return r;
  if(kind>2.5){
    for(int i=0;i<3;i++){ vec3 m=q-vec3((float(i)-1.)*.52,.4,(float(i)-1.)*(i==1?0.:.06));
      r=U(r,vec2(sdCyl(m,.22,.24)-.02,6.)); r=U(r,vec2(sdCyl(m-vec3(0,.02,0),.17,.25),4.)); r=U(r,vec2(sdCyl(m-vec3(0,.05,0),.075,.25),15.)); }
    return r;
  }
  for(int i=0;i<2;i++){
    vec3 m=q-vec3(0,.3,(float(i)-.5)*.62); m.xz=rot(.12)*m.xz;
    r=U(r,vec2(sdRBox(m,vec3(.46,.17,.2),.14)+.012*vn(m.xz*26.),4.));
    float sag=.14*m.x*m.x*1.6;
    vec3 t=m-vec3(0,.23-sag,0);
    float top=sdRBox(t,vec3(.6,kind>1.5?.12:.075,.25),.07);
    r=U(r,vec2(top*.85,5.));
    if(kind>1.5) r=U(r,vec2(sdRBox(m-vec3(0,.12,0),vec3(.11,.26,.27),.03),6.));
  }
  return r;
}
vec2 map(vec3 p){
  vec2 r=vec2(p.y,1.);
  float rr=length(p.xz-vec2(0,ZC));
  float belt=max(abs(rr-RB)-1.15, p.y-.36);
  r=U(r,vec2(max(belt,-p.y-.1),2.));
  r=U(r,vec2(max(abs(abs(rr-RB)-1.24)-.07, p.y-.5)-.02,13.));
  vec4 q=plateP(p); float kind=mod(q.w,4.);
  float bound=max(p.y-1.35, abs(rr-RB)-1.2);
  if(bound<.3) r=U(r,sushi(q.xyz,kind)); else r.x=min(r.x,bound);
  // 近处台面上的茶壶和茶杯
  vec3 t=p-vec3(.75,0,3.55);
  float pot=sdEll(t-vec3(0,1.02,0),vec3(1.22,1.05,1.22));
  pot=max(pot,-(t.y-.16));
  pot=min(pot,sdCyl(t-vec3(0,.12,0),.72,.12)-.03);
  pot=min(pot,sdEll(t-vec3(0,2.03,0),vec3(.62,.17,.62)));
  pot=min(pot,length(t-vec3(0,2.3,0))-.19);
  pot=min(pot,sdCap(t,vec3(.95,.85,0),vec3(1.85,1.75,0),.17));
  pot=min(pot,sdTorus((t-vec3(-1.22,1.12,0)).xzy,.58,.13));
  r=U(r,vec2(pot,7.));
  vec3 c=p-vec3(-4.3,.55,4.2);
  float cup=max(sdCyl(c,.62,.55)-.04, -sdCyl(c-vec3(0,.2,0),.54,.55));
  r=U(r,vec2(cup,8.)); r=U(r,vec2(sdCyl(c-vec3(0,.2,0),.55,.03),16.));
  vec3 b=p-vec3(5.0,0,3.2);
  float bottle=sdCyl(b-vec3(0,.75,0),.44,.72)-.05; bottle=min(bottle,sdCyl(b-vec3(0,1.75,0),.2,.22)-.02);
  r=U(r,vec2(bottle,12.)); r=U(r,vec2(sdCyl(b-vec3(0,2.05,0),.25,.12)-.02,17.));
  r=U(r,vec2(min(sdCap(p,vec3(-3.3,.07,5.3),vec3(-.9,.07,4.95),.06),sdCap(p,vec3(-3.3,.07,5.55),vec3(-.9,.07,5.2),.06)),10.));
  // 暖帘、木墙、灯笼
  float fold=.28*sin(p.x*2.6)+.1*sin(p.x*6.3+1.);
  float slit=abs(mod(p.x+1.4,2.8)-1.4)-.045;
  float noren=max(abs(p.z+8.6-fold*smoothstep(5.2,2.2,p.y))-.05, max(2.3-p.y,p.y-5.4));
  noren=max(noren, -max(slit, p.y-4.4));
  r=U(r,vec2(noren*.6,9.));
  r=U(r,vec2(sdCap(p,vec3(-12.,5.45,-8.5),vec3(12.,5.45,-8.5),.12),10.));
  r=U(r,vec2(p.z+10.2,11.));
  vec3 l=p-vec3(-6.1,4.55,-3.6);
  float lan=sdEll(l,vec3(1.05,1.3,1.05))-.025*sin(l.y*15.);
  r=U(r,vec2(lan*.8,18.));
  vec3 l2=p-vec3(6.4,4.8,-5.4);
  r=U(r,vec2((sdEll(l2,vec3(.95,1.2,.95))-.022*sin(l2.y*15.))*.8,18.));
  r=U(r,vec2(min(sdCyl(vec3(l.x,abs(l.y)-1.3,l.z),.48,.12), sdCyl(vec3(l2.x,abs(l2.y)-1.2,l2.z),.44,.11)),12.));
  return r;
}
Mat material(float id, vec3 p, inout vec3 n){
  Mat m=Mat(vec3(.5),.6,0.,vec3(0));
  vec4 q=plateP(p); float kind=mod(q.w,4.);
  vec3 rim=kind<.5?vec3(.72,.025,.015):kind<1.5?vec3(.02,.11,.5):kind<2.5?vec3(.03,.3,.09):vec3(.9,.5,.02);
  if(id<1.5){ float g=fb(vec2(p.x*.35+fb(p.xz*.7),p.z*7.)); m=Mat(mix(vec3(.34,.17,.06),vec3(.66,.42,.19),g),.38,0.,vec3(0)); }
  else if(id<2.5){ float a=atan(p.x,p.z-ZC)-off; float s=step(.08,fract(a*16.)); m=Mat(mix(vec3(.008),vec3(.055,.048,.045),s),.3,0.,vec3(0)); }
  else if(id<3.5){ float d=length(q.xz); m=Mat(mix(vec3(.86,.83,.76),rim,step(.66,d)+step(abs(d-.55),.015)),.14,0.,vec3(0)); }
  else if(id<4.5) m=Mat(vec3(.86,.83,.73)*(.88+.24*vn(q.xz*34.+q.y*20.)),.55,0.,vec3(0));
  else if(id<5.5){
    float stripe=abs(fract((q.x+q.z*.7+.06*sin(q.z*14.))*6.)-.5);
    if(kind<.5) m=Mat(mix(vec3(.93,.2,.035),vec3(.95,.62,.45),1.-smoothstep(.06,.14,stripe)),.22,0.,vec3(0));
    else if(kind<1.5) m=Mat(vec3(.5,.012,.02)*(.85+.3*vn(q.xz*9.)),.2,0.,vec3(0));
    else m=Mat(vec3(.95,.6,.04)*(.85+.3*vn(q.xy*14.)),.4,0.,vec3(0));
  }
  else if(id<6.5) m=Mat(vec3(.008,.02,.012),.35,0.,vec3(0));
  else if(id<7.5){ float drip=smoothstep(1.3,1.5,p.y+.18*vn(vec2(atan(p.z-3.55,p.x-.75)*7.,1.))); m=Mat(mix(vec3(.035,.13,.13),vec3(.012,.035,.04),drip),.09,0.,vec3(0)); }
  else if(id<8.5) m=Mat(vec3(.75,.72,.62),.12,0.,vec3(0));
  else if(id<9.5){ m=Mat(vec3(.86,.36,.015)*(.9+.14*vn(p.xy*40.)),.9,0.,vec3(0)); vec2 e=vec2(mod(p.x+1.4,5.6)-2.8, p.y-3.6); if(abs(length(e)-.52)<.09) m.alb=vec3(.82,.78,.68); }
  else if(id<10.5) m=Mat(vec3(.2,.08,.025),.35,0.,vec3(0));
  else if(id<11.5){ float plank=step(.04,fract(p.x*.85)); m=Mat(vec3(.13,.055,.022)*(.55+.45*plank)*(.8+.4*fb(vec2(p.x*9.,p.y*.6))),.7,0.,vec3(0)); }
  else if(id<12.5) m=Mat(vec3(.02,.008,.006),.15,0.,vec3(0));
  else if(id<13.5) m=Mat(vec3(.75,.72,.68),.2,1.,vec3(0));
  else if(id<14.5) m=Mat(rim,.14,0.,vec3(0));
  else if(id<15.5) m=Mat(vec3(.12,.4,.06),.5,0.,vec3(0));
  else if(id<16.5) m=Mat(vec3(.16,.2,.02),.05,0.,vec3(0));
  else if(id<17.5) m=Mat(vec3(.7,.03,.015),.2,0.,vec3(0));
  else { float rib=.82+.18*sin((p.y)*22.); m=Mat(vec3(.6,.2,.08),.8,0.,vec3(2.4,.95,.28)*rib*(.65+.35*max(n.z,0.))); }
  return m;
}
vec3 sky(vec3 rd){
  vec3 c=vec3(.2,.1,.05)+vec3(.3,.18,.09)*max(rd.y,0.);
  c+=vec3(5.,3.4,1.8)*smoothstep(.88,.95,dot(rd,normalize(vec3(-.45,.75,.4))));
  c+=vec3(1.5,1.3,1.2)*smoothstep(.9,.97,dot(rd,normalize(vec3(.7,.45,.5))));
  return c;
}
vec3 LDIR(){ return normalize(vec3(-.42,.82,.42)); }
vec3 SUNC(){ return vec3(3.2,2.45,1.65); }
vec3 AMBC(){ return vec3(.52,.38,.3); }
vec3 BOUNCE(){ return vec3(.4,.22,.1); }
`;

const offAt = (t) => TH0 + OM * t;                       // 被跟踪那盘的角度
const world = (t) => { const a = offAt(t); return [RB * Math.sin(a), 0.82, ZC + RB * Math.cos(a)]; };
const camAt = (t) => ({ eye: [-0.3 + 0.6 * ease.glide(t / DUR), 6.3, 13.2], at: [0, 1.35, -0.6], fov: 34, ap: 0.07, focus: 13.2 });
const frame = (t) => ({ cam: camAt(t), u: { off: offAt(t), AOS: 0.55 } });
const project = (cam, P) => {
  const n = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const cZ = n(cam.at.map((v, i) => v - cam.eye[i])), cX = n(x(cZ, [0, 1, 0])), cY = x(cX, cZ), v = P.map((q, i) => q - cam.eye[i]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], f = 1 / Math.tan((cam.fov * Math.PI) / 360), z = dot(v, cZ);
  return [W / 2 + (dot(v, cX) * f / z) * H / 2, H / 2 - (dot(v, cY) * f / z) * H / 2, (f / z) * H / 2];
};

// ---- 跟踪：先把每一帧有没有被挡住量出来 ----
let S, P, track = [];
const COPY = `void main(){ o=vec4(tone(texture(A,gl_FragCoord.xy/R).rgb)+(ph(gl_FragCoord.xy+fract(T)*911.)-.5)*.014,1.); }`;
function hidden(t) {
  const g = S.G.g, gb = S.gbuffer(t, frame, 2), [px, py, s] = project(camAt(t), world(t));
  g.bindFramebuffer(g.FRAMEBUFFER, gb.fb);
  const buf = new Float32Array(4); let hit = 0, n = 0;
  for (const [dx, dy] of [[0, 0], [0.45, 0], [-0.45, 0], [0, 0.22], [0, -0.22], [0.25, 0.15], [-0.25, -0.15]]) {
    g.readPixels(Math.round(px + dx * s), Math.round(H - (py + dy * s)), 1, 1, g.RGBA, g.FLOAT, buf); n++; if (Math.abs(buf[0] - 7) < 0.5) hit++;
  }
  return hit / n;
}
function buildTrack() {
  let last = null, vel = [0, 0, 0], lost = 0, back = 99;
  for (let f = 0; f <= DUR * FPS; f++) {
    const t = f / FPS, seen = hidden(t) < 0.55, [x, y, s] = project(camAt(t), world(t));
    let p;
    if (seen) {
      if (lost > 0) { back = 0; }
      // 刚找回来时从猜的位置弹到真的位置
      const m = back < 6 && last ? [0.35, 0.6, 0.78, 0.9, 0.96, 1][back] : 1;
      p = last && m < 1 ? [last[0] + (x - last[0]) * m, last[1] + (y - last[1]) * m, s] : [x, y, s];
      if (last && back > 6) vel = [p[0] - last[0], p[1] - last[1], p[2] - last[2]];
      lost = 0; back++;
    } else { lost++; p = [last[0] + vel[0], last[1] + vel[1], last[2] + vel[2]]; }
    track.push({ x: p[0], y: p[1], s: p[2], seen, back: seen ? back : 0 });
    last = p;
  }
}
function marker(ctx, t) {
  const f = Math.min(track.length - 1, Math.round(t * FPS)), q = track[f];
  const lock = ease.arrive(clamp((t - 0.5) / 0.45)); if (t < 0.5) return;
  const col = q.seen ? '#35f2c0' : '#ffd23a', hw = q.s * 1.05 * (2.1 - 1.1 * lock), hh = q.s * 0.78 * (2.1 - 1.1 * lock);
  ctx.save();
  // 走过的点
  for (let k = 3; k <= 33; k += 3) { const o = track[f - k]; if (!o || (f - k) / FPS < 0.9) break; ctx.globalAlpha = 0.9 * (1 - k / 36); ctx.fillStyle = o.seen ? '#35f2c0' : '#ffd23a'; ctx.beginPath(); ctx.arc(o.x, o.y, 6.5 - k * 0.1, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.lineCap = 'round';
  const draw = (style, width) => {
    ctx.strokeStyle = style; ctx.lineWidth = width; ctx.setLineDash(q.seen ? [] : [18, 14]); ctx.lineDashOffset = -t * 60;
    if (q.seen) { const L = 0.34; ctx.beginPath(); for (const sx of [-1, 1]) for (const sy of [-1, 1]) { ctx.moveTo(q.x + sx * hw, q.y + sy * hh * (1 - L * 1.3)); ctx.lineTo(q.x + sx * hw, q.y + sy * hh); ctx.lineTo(q.x + sx * hw * (1 - L), q.y + sy * hh); } ctx.stroke(); }
    else { ctx.beginPath(); ctx.roundRect(q.x - hw, q.y - hh, hw * 2, hh * 2, 14); ctx.stroke(); }
    ctx.setLineDash([]); ctx.beginPath(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(q.x + dx * 9, q.y + dy * 9); ctx.lineTo(q.x + dx * 26, q.y + dy * 26); } ctx.stroke();
  };
  draw('rgba(10,12,14,0.6)', 12); draw(col, 6);
  // 锁上那一下闪一圈
  const ring = (start) => { const u = (t - start) / 0.45; if (u < 0 || u > 1) return; ctx.strokeStyle = col; ctx.globalAlpha = 1 - u; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(q.x, q.y, 30 + u * 190, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; };
  ring(0.9); const re = track.findIndex((o, i) => i > 0 && o.seen && !track[i - 1].seen); if (re > 0) ring(re / FPS);
  // 价签
  const a = clamp((t - 0.95) / 0.3); if (a > 0) {
    const lx = q.x - 40, ly = q.y - hh - 150 + 30 * (1 - ease.arrive(a));
    ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(q.x, q.y - hh); ctx.lineTo(q.x + 4, ly + 46); ctx.stroke();
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
    ctx.fillStyle = q.seen ? '#fff8ea' : '#ffe7a3'; ctx.beginPath(); ctx.roundRect(lx - 154, ly - 46, 420, 96, 18); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = q.seen ? '#d62a12' : '#8a6a10'; ctx.beginPath(); ctx.arc(lx - 112, ly + 2, 17, 0, 7); ctx.fill();
    text(ctx, q.seen ? '三文鱼 · 12元' : '挡住了 · 在猜', lx - 80, ly + 18, { size: 46, weight: 800, fill: '#22160c', alpha: a, role: 'main' });
  }
  ctx.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR,
  shots: [{ id: '一镜', from: 0, to: DUR, what: '跟住一盘三文鱼，过茶壶时跟丢又找回', hero: '带跟踪框的那盘寿司', cam: '轻微横移', why: '让人看见框是长在盘子上的' }],
  events: [{ t: 0.5, what: '框收拢锁定' }, { t: 2.8, what: '被茶壶挡住' }, { t: 4.0, what: '重新找到' }],
  async load() { S = studio(W, H, BODY); P = S.post(COPY); buildTrack(); },
  draw(ctx, t) {
    S.render(SAMPLES, t, FPS, frame);
    ctx.drawImage(S.show(P, { A: S.acc, T: t }), 0, 0);
    marker(ctx, t);
    text(ctx, '价格为示意', 1876, 1046, { align: 'right', size: 36, weight: 600, fill: 'rgba(255,244,225,0.85)', role: 'decor' });
  },
};
