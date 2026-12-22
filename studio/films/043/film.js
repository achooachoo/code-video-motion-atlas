// 043 画中画：夹娃娃机。主画面是正面，看着像对准了；右边小窗是俯视镜头，一看还差一截。挪准了再下爪。
import { ray } from './ray.js';
import { seg, ease, keys, clamp, text, spring } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 7.0;
const DUCK = [0.5, 0, -0.35];                 // 小黄鸭站的地方
const HOLE = [-1.72, 0, 0.82];                 // 出货口
const PRESS = 2.62, CLOSE = 3.45, DROPIT = 5.55, LAND = 6.05;
const PIP = [1310, 150, 552, 368];             // 俯视小窗（画布坐标）
const TOPCAM = { RO: [0, 8.6, 0.0], TA: [0, 0, -0.001], FOV: 25 };

const SCENE = `
uniform vec3 CL, DK; uniform vec2 SW, JOY; uniform float OPEN, BTN, TOPV, BLINK, DSC;
const vec3 HOLE = vec3(-1.72,0.,.82);
// 一只毛绒玩具：kind 0 鸭子 1 带耳朵的兔 2 圆耳熊
void toy(vec3 q, float kind, float body, inout vec2 r){
  float b = length(q-vec3(0.,.5,0.))-.85;
  if(b>.12){ U(r, b, 0.); return; }
  float fuzz = .010*vn(q*26.);
  float d = smin(sdEll(q-vec3(0.,.34,0.), vec3(.42,.35,.40)), sdSphere(q-vec3(0.,.76,.06), .29), .09);
  if(kind<.5){
    d = smin(d, sdEll(q-vec3(0.,.36,-.40), vec3(.12,.09,.16)), .08);
    d = smin(d, sdEll(vec3(abs(q.x),q.y,q.z)-vec3(.40,.36,-.04), vec3(.09,.17,.24)), .03);
  } else if(kind<1.5){
    vec3 e = vec3(abs(q.x),q.y,q.z)-vec3(.15,1.16,.02); e.xy = rot(-.22)*e.xy; d = smin(d, sdEll(e, vec3(.085,.27,.07)), .04);
  } else {
    d = smin(d, sdSphere(vec3(abs(q.x),q.y,q.z)-vec3(.22,.99,.04), .11), .03);
  }
  d = smin(d, sdEll(vec3(abs(q.x),q.y,q.z)-vec3(.19,.07,.27), vec3(.13,.08,.17)), .03);
  U(r, d - fuzz, body);
  U(r, sdSphere(vec3(abs(q.x),q.y,q.z)-vec3(.115,.83,.31), .043), 10.);
  if(kind<.5) U(r, sdEll(q-vec3(0.,.72,.36), vec3(.135,.062,.13)), 9.);
  else U(r, sdEll(q-vec3(0.,.73,.335), vec3(.065,.048,.04)), 10.);
}
vec3 placed(vec3 p, vec3 c, float yaw, float tip){ vec3 q=p-c; q.xz = rot(yaw)*q.xz; q.xy = rot(tip)*q.xy; return q; }
void claw(vec3 p, inout vec2 r){
  float b = length(p - (CL-vec3(0.,.3,0.))) - .95;
  U(r, sdCap(p, CL+vec3(0.,.1,0.), vec3(CL.x,3.42,CL.z), .022), 5.);
  if(b>.1){ U(r, b, 0.); return; }
  U(r, sdRCyl(p-CL, .21, .11, .05), 5.);
  U(r, sdRCyl(p-CL-vec3(0.,.14,0.), .11, .09, .04), 3.);
  for(int i=ZI;i<3;i++){
    float a = 2.0944*float(i) + .52; vec3 dir = vec3(cos(a),0.,sin(a));
    vec3 A = CL + dir*.17 - vec3(0.,.04,0.), B = CL + dir*mix(.36,.58,OPEN) - vec3(0.,.34,0.), C = CL + dir*mix(.18,.50,OPEN) - vec3(0.,.70,0.);
    U(r, sdCap(p,A,B,.042), 5.); U(r, sdCap(p,B,C,.036), 5.); U(r, sdSphere(p-B,.062), 3.); U(r, sdSphere(p-C,.052), 5.);
  }
}
vec2 map(vec3 p){
  // 游戏厅：墙、地砖
  vec2 r = vec2(p.z+4.2, 1.);
  U(r, p.y+2.35, 2.);
  // 机身
  float base = sdRBox(p-vec3(0.,-1.2,.12), vec3(2.66,1.12,1.86), .12);
  base = max(base, -sdRBox(p-vec3(HOLE.x,-1.28,2.0), vec3(.60,.52,.85), .08));          // 取物口
  float well = sdBox(p-vec3(HOLE.x,0.,HOLE.z), vec3(.50,.55,.46));
  base = max(base, -well);
  U(r, base, 3.);
  U(r, sdRBox(p-vec3(HOLE.x,-1.83,1.93), vec3(.66,.06,.1), .03), 5.);
  U(r, max(sdBox(p-vec3(0.,-.08,0.), vec3(2.52,.09,1.68)), -well), 6.);
  U(r, sdTor((p-vec3(HOLE.x,.05,HOLE.z))*vec3(1.,1.,1.08), .53, .045)/1.08, 4.);
  vec3 a = vec3(abs(p.x), p.y, p.z);
  U(r, sdRBox(a-vec3(2.56,1.75,1.70), vec3(.11,1.85,.11), .05), 3.);
  U(r, sdRBox(a-vec3(2.56,1.75,-1.66), vec3(.11,1.85,.11), .05), 3.);
  if(TOPV<.5){
    U(r, sdBox(p-vec3(0.,1.75,-1.76), vec3(2.5,1.8,.05)), 7.);
    U(r, sdRBox(p-vec3(0.,3.98,.05), vec3(2.72,.40,1.82), .14), 3.);
    U(r, sdRBox(p-vec3(0.,3.98,1.88), vec3(2.10,.27,.04), .03), 4.);
    float lx = mod(p.x+.22, .44)-.22;
    U(r, sdSphere(vec3(lx, p.y-3.60, p.z-1.84), .075) + step(2.5,abs(p.x))*9., 18.);
    // 天车
    U(r, sdBox(vec3(p.x, p.y-3.50, abs(p.z)-1.45), vec3(2.45,.05,.05)), 5.);
    U(r, sdBox(p-vec3(CL.x,3.47,0.), vec3(.07,.045,1.5)), 5.);
    U(r, sdRBox(p-vec3(CL.x,3.40,CL.z), vec3(.24,.12,.22), .05), 4.);
  }
  claw(p, r);
  // 操作台
  vec3 pn = p-vec3(.55,-.36,2.12); pn.yz = rot(-.42)*pn.yz;
  U(r, sdRBox(pn, vec3(1.35,.10,.36), .08), 4.);
  vec3 j = pn-vec3(-.55,.10,0.); U(r, sdCyl(j-vec3(0.,.02,0.), .19, .035), 5.);
  vec3 tipj = vec3(JOY.x*.22, .34, JOY.y*.22);
  U(r, sdCap(j, vec3(0.), tipj, .038), 5.); U(r, sdSphere(j-tipj, .12), 17.);
  vec3 bt = pn-vec3(.55,.13-BTN*.07,0.); U(r, sdRCyl(bt, .24, .07, .05), 16.); U(r, sdTor(pn-vec3(.55,.11,0.), .28, .035), 5.);
  // 娃娃堆
  toy(placed(p, vec3(-.62,.0,-1.08), .35, .0), 1., 12., r);
  toy(placed(p, vec3(-1.62,-.02,-1.05), .5, .12), 2., 14., r);
  toy(placed(p, vec3(1.55,.0,-.95), -.55, -.06), 1., 13., r);
  toy(placed(p, vec3(1.82,-.02,.10), -.8, .10), 2., 11., r);
  toy(placed(p, vec3(1.55,.0,1.00), -.35, .0), 1., 15., r);
  toy(placed(p, vec3(.30,-.22,1.02), -.15, -.55), 2., 12., r);
  toy(placed(p, vec3(-.78,-.12,.05), .65, .36), 1., 11., r);
  toy(placed(p, vec3(1.62,-.02,-1.12), -.6, .0), 2., 13., r);
  vec3 dq = p-DK; dq.xy = rot(SW.x)*(dq.xy-vec2(0.,.9))+vec2(0.,.9); dq.yz = rot(SW.y)*(dq.yz-vec2(.9,0.))+vec2(.9,0.);
  vec2 rd2 = vec2(1e5,0.); toy(dq/DSC, 0., 8., rd2); U(r, rd2.x*DSC, rd2.y);
  // 旁边几台机器和大窗
  vec3 n = vec3(abs(p.x)-5.1, p.y, p.z+2.6);
  U(r, sdRBox(n-vec3(0.,.1,0.), vec3(1.0,2.45,.7), .18), p.x<0.?11.:14.);
  U(r, sdRBox(n-vec3(0.,.95,.66), vec3(.72,.80,.08), .05), 19.);
  return r;
}
Mt material(float id, vec3 p, vec3 n){
  if(id<1.5){ vec3 c = vec3(.30,.60,.86); float win = step(abs(p.x-5.0),2.4)*step(abs(p.y-2.6),1.7); Mt m = mt(c,.8);
    m.a = mix(c, vec3(.55,.75,.95), step(.5,fract(p.x*.9))*.25); m.s=.2;
    float cur = step(5.05,p.y); m.a = mix(m.a, vec3(.95,.93,.9), cur); return m; }
  if(id<2.5){ float c = mod(floor(p.x/.9)+floor(p.z/.9),2.); Mt m = mt(mix(vec3(.82,.80,.76), vec3(.22,.42,.55), c), .2); return m; }
  if(id<3.5){ Mt m = mt(vec3(.86,.13,.15), .22); m.s=1.1; return m; }
  if(id<4.5 && p.y>3.5){ float k = step(.5, fract((p.x+p.y*.7)*1.35)); return mt(mix(vec3(.93,.90,.84), vec3(1.,.62,.02), k), .3); }
  if(id<4.5){ Mt m = mt(vec3(.88,.86,.82), .3); return m; }
  if(id<5.5){ Mt m = mt(vec3(.72,.74,.80), .18); m.m=1.; return m; }
  if(id<6.5){ float d = length(fract(p.xz*1.7)-.5); return mt(mix(vec3(.80,.86,.93), vec3(.25,.55,.85), smoothstep(.20,.17,d)), .7); }
  if(id<7.5){ vec2 g = vec2(p.x*1.5, p.y*1.5); g.x += .5*mod(floor(g.y),2.); float d = length(fract(g)-.5);
    Mt m = mt(mix(vec3(.98,.73,.22), vec3(.99,.90,.55), smoothstep(.22,.19,d)), .8); m.s=.2; return m; }
  if(id<8.5){ Mt m = mt(vec3(1.,.66,.01), .9); m.s=.15; m.e = vec3(.08,.045,0.); return m; }
  if(id<9.5) return mt(vec3(.95,.22,.01), .35);
  if(id<10.5){ Mt m = mt(vec3(.008,.008,.012), .05); m.s=2.; return m; }
  vec3 c = id<11.5 ? vec3(.04,.52,.50) : id<12.5 ? vec3(.92,.25,.42) : id<13.5 ? vec3(.84,.82,.78) : id<14.5 ? vec3(.36,.24,.76) : vec3(.22,.60,.10);
  if(id<15.5){ Mt m = mt(c*(.86+.28*vn(p*30.)), .92); m.s=.15; return m; }
  if(id<16.5){ Mt m = mt(vec3(1.,.62,.0), .16); m.s=1.4; m.e=vec3(.06,.03,0.); return m; }
  if(id<17.5){ Mt m = mt(vec3(.8,.02,.03), .1); m.s=1.5; return m; }
  if(id<18.5){ float on = step(.5, fract(floor((p.x+.22)/.44)*.5 + BLINK)); Mt m = mt(vec3(.9,.8,.4), .3); m.e = vec3(1.3,.85,.25)*(.25+on*.9); return m; }
  Mt m = mt(vec3(.05), .1); m.e = vec3(.35,.62,.80)*(.7+.3*step(.5,fract(p.y*2.+BLINK))); return m;
}
vec3 env(vec3 rd, vec3 p){
  vec3 c = mix(vec3(.38,.34,.34), vec3(.80,.86,.95), smoothstep(-.3,.7,rd.y));
  c += smoothstep(.86,.95,dot(rd, normalize(vec3(.6,.35,.7))))*vec3(2.0,1.9,1.7);
  c += smoothstep(.95,.99,dot(rd, normalize(vec3(-.5,.8,.35))))*vec3(1.6);
  return c;
}
vec3 sunDir(){ return TOPV>.5 ? normalize(vec3(.45,.86,.25)) : normalize(vec3(.42,.72,.62)); }
vec3 sunCol(){ return vec3(1.18,1.10,.98); }
vec3 skyCol(){ return vec3(.50,.54,.64); }
vec3 gndCol(){ return vec3(.30,.24,.24); }
vec3 background(vec3 ro, vec3 rd){ return vec3(.30,.60,.86); }
vec3 finalColor(vec3 col, vec3 ro, vec3 rd, float t, float id, vec2 q){
  if(TOPV<.5 && rd.z<0.){                       // 正面那块玻璃的反光
    float tg = (1.80-ro.z)/rd.z; vec3 g = ro+rd*tg;
    if(tg<t && abs(g.x)<2.46 && g.y>.02 && g.y<3.56){
      float u = g.x*.75+g.y*.55; float s = smoothstep(.10,.0,abs(u-1.0)-.14) + .6*smoothstep(.04,.0,abs(u-.55)-.02) + .5*smoothstep(.08,.0,abs(u+1.35)-.04);
      col = mix(col, vec3(.92,.96,1.), .025 + .085*s);
    }
  }
  return col;
}`;

let R;
const K = (t, list) => keys(t, list);
function state(t) {
  const cx = K(t, [[0, -1.55], [0.25, -1.55], [1.3, DUCK[0], ease.move], [4.6, DUCK[0]], [5.35, HOLE[0], ease.move]]);
  const cz = K(t, [[0, 0.62], [1.55, 0.62], [2.35, DUCK[2], ease.move], [4.6, DUCK[2]], [5.35, HOLE[2], ease.move]]);
  const cy = K(t, [[0, 2.66], [PRESS + 0.08, 2.66], [3.4, 1.52, ease.move], [3.72, 1.52], [4.55, 2.66, ease.move], [DROPIT, 2.66]]);
  const open = K(t, [[0, 0.55], [PRESS, 0.55], [3.05, 1, ease.move], [CLOSE - 0.02, 1], [CLOSE + 0.22, 0.12, ease.leave], [DROPIT, 0.12], [DROPIT + 0.14, 1, ease.arrive], [6.6, 0.55]]);
  // 鸭子：原地 → 吊在爪下（带摆动）→ 掉进洞 → 从取物口滚出来
  let dk = [...DUCK], sw = [0, 0], dsc = 1.16;
  const nudge = t > CLOSE && t < 3.9 ? Math.sin((t - CLOSE) * 30) * 0.06 * Math.exp(-(t - CLOSE) * 9) : 0;
  sw[0] = nudge;
  if (t > 3.72) {
    const lifted = cy - 1.52;
    dk = [cx, lifted, cz];
    const s = (t0, a) => (t > t0 ? a * Math.sin((t - t0) * 8.5) * Math.exp(-(t - t0) * 1.6) : 0);
    sw = [s(3.75, 0.09) + s(4.62, -0.26) + s(5.3, 0.17), s(4.62, 0.16) - s(5.3, 0.1)];
  }
  if (t > DROPIT) {
    const k = t - DROPIT;
    dk = [HOLE[0], 1.14 - 5.5 * k * k, HOLE[2]];
    sw = [k * 1.6, 0];
    if (t > LAND - 0.12) {
      const u = t - (LAND - 0.12), out = spring(u, 2.0, 0.6);
      dk = [HOLE[0], -1.79 + Math.max(0, 0.5 - 6 * u * u) + Math.abs(Math.sin(u * 9)) * 0.14 * Math.exp(-u * 4), 0.9 + out * 0.99];
      sw = [0.5 * Math.cos(u * 8) * Math.exp(-u * 3.5), 0];
      dsc = 0.9;
    }
  }
  const moveX = (t > 0.25 && t < 1.3 ? Math.sin(seg(t, 0.25, 1.3, ease.linear) * Math.PI) : 0);
  const moveZ = (t > 1.55 && t < 2.35 ? Math.sin(seg(t, 1.55, 2.35, ease.linear) * Math.PI) : 0);
  const btn = seg(t, PRESS - 0.08, PRESS, ease.leave) * (1 - seg(t, PRESS + 0.12, PRESS + 0.3));
  return { CL: [cx, cy, cz], DK: dk, SW: sw, DSC: dsc, OPEN: open, JOY: [Math.min(1, moveX * 1.6), -Math.min(1, moveZ * 1.6)], BTN: btn };
}
// 俯视镜头里某个点落在小窗的哪里
function onTop(p) {
  const f = 1 / Math.tan((TOPCAM.FOV * Math.PI) / 360), d = TOPCAM.RO[1] - p[1];
  return [PIP[0] + PIP[2] / 2 + (p[0] / d) * f * (PIP[3] / 2), PIP[1] + PIP[3] / 2 + (p[2] / d) * f * (PIP[3] / 2)];
}
const F = '"HarmonyOS Sans SC","Noto Sans SC",sans-serif';
function tag(ctx, x, y, label, bg, fg, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = `800 40px ${F}`;
  const w = ctx.measureText(label).width + 56;
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x, y, w, 68, 34); ctx.fill(); ctx.restore();
  text(ctx, label, x + 28, y + 48, { size: 40, weight: 800, fill: fg, family: F, alpha: a });
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '抓鸭', from: 0, to: DUR, what: '正面看对准了，俯视小窗发现没对准，挪准后下爪抓走', view: '全场', hero: '娃娃机，占画面高九成', cam: '慢推', why: '小窗补上正面看不出的前后距离' }],
  events: [{ t: 0.3, what: '爪子横移' }, { t: 1.6, what: '爪子前后挪' }, { t: PRESS, what: '按下按钮' }, { t: CLOSE, what: '合爪' }, { t: 4.6, what: '运向出货口' }, { t: DROPIT, what: '松爪' }, { t: LAND, what: '鸭子出来' }],
  async load() { R = ray(W, H, SCENE, { steps: 130, stepk: 0.8, far: 30, shsteps: 34, shk: 10, shfar: 7, aor: 0.3, finalColor: true }); },
  shutter: () => 8,
  draw(ctx, t) {
    const s = state(t), blink = t > LAND ? (Math.floor(t * 6) % 2) * 0.5 : (Math.floor(t * 1.5) % 2) * 0.5;
    const cam = { RO: [K(t, [[0, 1.75], [DUR, 1.25, ease.glide]]), 3.1, K(t, [[0, 12.7], [DUR, 12.1, ease.glide]])], TA: [1.12, 0.66, 0], FOV: 31.4 };
    R.view([0, 0, W, H], { ...cam, T: t, TOPV: 0, BLINK: blink, ...s });
    R.view(PIP, { ...TOPCAM, T: t + 7.31, TOPV: 1, BLINK: blink, ...s });
    ctx.drawImage(R.canvas, 0, 0, W, H);
    // 小窗的边和投影
    ctx.save(); ctx.shadowColor = 'rgba(10,20,50,.45)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16; ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.strokeRect(PIP[0], PIP[1], PIP[2], PIP[3]); ctx.restore();
    // 准星：爪子正下方。没对准是红的，对准了变绿
    const dist = Math.hypot(s.CL[0] - DUCK[0], s.CL[2] - DUCK[2]), ok = dist < 0.1;
    if (t < 3.75) {
      const [mx, my] = onTop([s.CL[0], 0.8, s.CL[2]]);
      const col = ok ? '#19d36b' : '#ff3b30', r = 50 + (ok ? 10 * Math.exp(-(t - 2.3) * 6) : 0);
      ctx.save(); ctx.beginPath(); ctx.rect(...PIP); ctx.clip(); ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(mx, my, r, 0, 7); ctx.stroke();
      ctx.beginPath(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(mx + dx * (r - 14), my + dy * (r - 14)); ctx.lineTo(mx + dx * (r + 22), my + dy * (r + 22)); } ctx.stroke(); ctx.restore();
    }
    tag(ctx, PIP[0], PIP[1] + PIP[3] + 22, '俯视镜头', '#fff', '#14233f');
    tag(ctx, PIP[0] + 232, PIP[1] + PIP[3] + 22, '差一截', '#ff3b30', '#fff', seg(t, 1.22, 1.34) * (1 - seg(t, 2.25, 2.32)));
    tag(ctx, PIP[0] + 232, PIP[1] + PIP[3] + 22, '对准了', '#19b45c', '#fff', seg(t, 2.32, 2.42) * (1 - seg(t, 4.3, 4.45)));
    const got = t > LAND ? spring(t - LAND, 3, 0.55) : 0;
    if (got > 0) {
      ctx.save(); ctx.translate(1650, 770); ctx.scale(got, got); ctx.rotate(-0.05);
      ctx.shadowColor = 'rgba(10,20,50,.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.fillStyle = '#ffd21f'; ctx.beginPath(); ctx.roundRect(-190, -70, 380, 140, 70); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(1650, 770); ctx.scale(got, got); ctx.rotate(-0.05);
      text(ctx, '抓到了！', 0, 26, { size: 74, weight: 800, fill: '#7a1220', align: 'center', family: F });
      ctx.restore();
    }
  },
};
