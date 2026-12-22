// 144 清除与干净底板：海边白房子，电线杆和电线挡着蓝顶 → 涂出要清除的部分 → 用同一台镜头的干净底板补上；电线一没，停着的海鸥扑空飞走
import { seg, ease, clamp, lerp, hash, noise, spring, keys, text } from '/kit/lib.js';
import { engine, project } from '/film/engine.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.4;
const SAMPLES = 24;
const PAINT0 = 1.0, PAINT1 = 2.3, FILL0 = 2.6, FILL1 = 3.6;

// ── 电线杆和电线（画面和蒙版共用同一套坐标） ─
const POLE = { x: -3.15, z: 2.4, top: 6.9 };
const WIRES = [ // 起点、终点、下垂量
  [[-3.15, 5.35, 2.4], [9.5, 5.9, 0.6], 0.42],
  [[-3.15, 4.75, 2.4], [9.5, 4.55, 0.6], 0.5],
  [[-3.15, 4.15, 2.4], [9.5, 3.1, 1.4], 0.55],
  [[-3.15, 5.35, 2.4], [-11, 5.9, 1.0], 0.35],
  [[-3.15, 4.75, 2.4], [-11, 4.6, 1.0], 0.35],
];
const wirePt = (w, u) => { const [a, b, sag] = WIRES[w]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)]; };
const PERCH_U = 0.43, PERCH = wirePt(0, PERCH_U);

// ── 场景 ─
const SCENE = `
uniform float uClean, uYaw, uFlap, uFold, uPitch; uniform vec3 uGull;
float sag(vec3 p,vec3 a,vec3 b,float s){vec2 ab=b.xz-a.xz;float u=clamp(dot(p.xz-a.xz,ab)/dot(ab,ab),0.,1.);vec3 c=mix(a,b,u);c.y-=s*4.*u*(1.-u);return length(p-c)*.92-.019;}
float blob(vec3 p,vec3 c,float r){float d=length(p-c)-r; if(d<.4) d+=(vn3(p*9.)-.5)*.22+(vn3(p*23.)-.5)*.11; return d*.6;}
vec3 gullSpace(vec3 p){vec3 q=(p-uGull)/1.5; q.xz=rot(uYaw)*q.xz; q.xy=rot(uPitch)*q.xy; return q;}
vec2 gull(vec3 p){
  vec2 res=vec2(1e5,0.); if(length(p-uGull)>1.9) return vec2(length(p-uGull)-1.7,0.);
  vec3 q=gullSpace(p); // 头朝 +x
  float body=ell(q-vec3(0,.27,0),vec3(.34,.17,.16)); body=smin(body,ell(q-vec3(.27,.42,0),vec3(.13,.115,.105)),.11);
  body=smin(body,cap2(q,vec3(-.22,.27,0),vec3(-.52,.25,0),.1,.02),.06);
  U(body,20.)
  U(cap2(q,vec3(.37,.42,0),vec3(.55,.385,0),.038,.012),21.)
  U(length(q-vec3(.34,.45,abs(q.z)>0.?.088*sign(q.z):.088))-.019,22.)
  if(uFold>.5){
    vec3 w=q; w.z=abs(w.z);
    float wing=ell(vec3(w.x+.08,(w.y-.29)-(w.x*.06),w.z-.15),vec3(.36,.115,.035));
    U(wing,23.)
    U(cap2(w,vec3(-.3,.27,.11),vec3(-.62,.24,.04),.055,.008),24.)
    U(cap(w,vec3(.0,.13,.06),vec3(.0,0.,.06),.016),21.)
    U(cap(w,vec3(.0,.005,.06),vec3(.09,0.,.06),.015),21.)
  } else {
    float s=sign(q.z); vec3 w=q-vec3(.02,.31,.1*s); w.z*=s;
    w.yz=rot(-uFlap)*w.yz;                       // 上臂绕身体拍动
    float inner=ell(w-vec3(-.02,0,.27),vec3(.17,.028,.3));
    vec3 o=w-vec3(-.02,0,.52); o.yz=rot(-uFlap*.65+.12)*o.yz;
    float outer=ell(o-vec3(-.07,0,.27),vec3(.13-max(o.z-.2,0.)*.12,.02,.34));
    U(inner,23.)
    U(outer,o.z>.34?24.:23.)
  }
  res.x*=1.5*.85; return res;}
vec2 map(vec3 p){
  vec2 res=vec2(1e5,0.);
  // 露台、矮墙、崖
  float ter=rbx(p-vec3(0,-3.,1.),vec3(14.,3.,4.),.04); U(ter,2.)
  float wall=rbx(p-vec3(-5.6,.38,-2.6),vec3(5.0,.38,.22),.1); U(wall,1.)
  // 主屋、鼓座、蓝顶
  float main_=rbx(p-vec3(2.4,1.55,-1.6),vec3(2.35,1.55,1.5),.12);
  float par=rbx(p-vec3(2.4,3.18,-1.6),vec3(2.43,.09,1.58),.06);
  U(min(main_,par),1.)
  U(cy(p-vec3(2.4,3.5,-1.6),1.58,.3),1.)
  U(cy(p-vec3(2.4,3.82,-1.6),1.66,.055),1.)
  float dome=max(length(p-vec3(2.4,3.82,-1.6))-1.56,3.82-p.y); U(dome,3.)
  U(min(cy(p-vec3(2.4,5.46,-1.6),.17,.13),length(p-vec3(2.4,5.67,-1.6))-.12),1.)
  // 侧屋和钟墙
  U(rbx(p-vec3(-1.0,.95,-1.9),vec3(1.2,.95,1.2),.1),1.)
  float bell=rbx(p-vec3(-1.0,2.55,-2.4),vec3(.8,.75,.22),.08);
  float arch=min(bx(p-vec3(-1.0,2.3,-2.4),vec3(.3,.3,1.)),length(vec2(p.x+1.0,p.y-2.6))-.3);
  bell=max(bell,-arch); bell=min(bell,max(length(vec2(p.x+1.0,p.y-3.3))-.8,max(abs(p.z+2.4)-.22,3.25-p.y)));
  U(bell,1.)
  U(max(length((p-vec3(-1.0,2.42,-2.4))*vec3(1,.85,1))-.21,2.33-p.y),6.)
  // 右侧台阶
  for(int i=uZero;i<5;i++){float fi=float(i); U(rbx(p-vec3(5.1+fi*.34,.16+fi*.16,.1),vec3(.2,.16+fi*.16,.55),.04),1.)}
  // 花盆和三角梅
  vec3 q=p-vec3(-4.5,0.,1.1);
  float pot=cy(q-vec3(0,.34,0),.3+q.y*.16,.34)-.03; pot=max(pot,-cy(q-vec3(0,.72,0),.3,.12)); U(min(pot,tor(q-vec3(0,.68,0),.42,.05)),4.)
  U(blob(p,vec3(-4.5,1.1,1.1),.48),5.)
  U(min(blob(p,vec3(-4.2,1.45,1.0),.3),blob(p,vec3(-4.85,1.4,1.2),.28)),5.)
  U(min(min(blob(p,vec3(5.0,2.75,-.2),.5),blob(p,vec3(5.35,2.2,-.15),.45)),min(blob(p,vec3(4.45,3.2,-.3),.38),blob(p,vec3(5.7,1.5,0.),.42))),5.)
  vec3 q2=p-vec3(.55,0.,.35); U(cy(q2-vec3(0,.26,0),.2+q2.y*.14,.26)-.02,4.) U(blob(p,vec3(.55,.74,.35),.3),5.)
  // 电线杆、横担、电线（干净底板里没有）
  if(uClean<.5){
    vec3 pp=p-vec3(${POLE.x},0,${POLE.z});
    U(cy(pp-vec3(0,3.45,0),.13-pp.y*.006,3.45),7.)
    U(min(rbx(pp-vec3(0,5.3,0),vec3(.55,.055,.06),.02),rbx(pp-vec3(0,4.7,0),vec3(.42,.05,.055),.02)),7.)
    U(rbx(pp-vec3(.02,3.0,.17),vec3(.19,.27,.09),.03),8.)
    vec3 iq=pp; iq.x=abs(iq.x)-.42; U(cy(iq-vec3(0,5.42,0),.05,.08),9.)
    float wd=1e5;
    ${WIRES.map(([a, b, s]) => `wd=min(wd,sag(p,vec3(${a.join(',')}),vec3(${b.join(',')}),${s.toFixed(3)}));`).join('\n    ')}
    U(wd,8.)
  }
  if(!gShadow||uFold>.5){vec2 g=gull(p); if(g.x<res.x) res=g;}   // 飞起来的海鸥不往墙上投影，免得看着像没清干净
  return res;}
vec3 sky(vec3 rd){
  float y=rd.y;
  vec3 c=mix(vec3(.55,.78,.95),vec3(.035,.20,.62),pow(clamp(y*2.6,0.,1.),.7));
  if(y>0.){
    vec2 uv=rd.xz/(y+.1);
    float cl=fb(uv*vec2(.8,1.5)+vec2(uT*.02,3.));
    float puff=smoothstep(.56,.78,cl)*smoothstep(.0,.05,y)*(1.-smoothstep(.16,.3,y));
    c=mix(c,mix(vec3(.72,.80,.94),vec3(1.15,1.12,1.06),smoothstep(.6,.85,fb(uv*vec2(.8,1.5)+vec2(uT*.02,2.86)))),puff);
    c+=vec3(1.,.95,.85)*pow(max(dot(rd,uSun),0.),60.)*.35;
    // 远处的岛
    float x=rd.x/max(-rd.z,.2);
    float isl=.045*exp(-pow((x+.42)*5.,2.))+.026*exp(-pow((x+.18)*9.,2.))+(fb(vec2(x*30.,0.))-.5)*.012*step(x,-.05);
    if(y<isl&&x<-.02) c=mix(vec3(.19,.30,.50),vec3(.36,.52,.72),smoothstep(.04,.0,y));
  } else {
    float t=12./max(-y,.004); vec2 w=rd.xz*t;
    vec2 wp=w*.09+vec2(uT*.12,uT*.05);
    float wv=fb(wp*2.)-.5+(fb(wp*7.+4.)-.5)*.5;
    float near_=smoothstep(.04,.3,-y);
    vec3 sea=mix(vec3(.006,.075,.22),vec3(.0,.30,.36),near_);
    sea=mix(sea,vec3(.02,.17,.45),smoothstep(-.02,.3,wv)*.6);
    sea+=vec3(.20,.35,.5)*smoothstep(.12,.3,wv)*.35;
    float gl=smoothstep(.62,.86,vn(wp*19.+uT*1.3))*smoothstep(.55,.8,vn(wp*7.-uT))*smoothstep(.7,.0,abs(rd.x/max(-rd.z,.2)+.3));
    sea+=vec3(1.6,1.5,1.25)*gl*1.6;
    c=mix(sea,vec3(.30,.52,.74),exp(y*75.));
  }
  return c;}
void material(int m,vec3 p,vec3 n,inout Mat M){
  float g=fb(p.xy*4.+p.z*3.), g2=fb(p.xz*9.+p.y*7.);
  if(m==1){ M.alb=vec3(.83,.81,.76)*(.93+.11*g);
    // 蓝门、窗、墙脚的灰
    if(n.z>.7){
      vec2 d=p.xy-vec2(1.35,.0); if(abs(d.x)<.42&&d.y<1.35||length(d-vec2(0,1.35))<.42){ M.alb=vec3(.005,.10,.38)*(.85+.3*step(.5,fract(d.x*9.))); M.spec=.3;M.pw=40.; if(length(d-vec2(.24,.85))<.05) M.alb=vec3(.8,.55,.1); }
      else if(abs(length(d-vec2(0,1.35))-.5)<.06&&d.y>1.35) M.alb=vec3(.55,.53,.5);
      vec2 w=vec2(abs(p.x-3.3)-.42,p.y-1.75); if(abs(w.x)<.22&&abs(w.y)<.36){ M.alb=vec3(.008,.13,.45)*(.7+.5*step(.45,fract(p.y*12.))); }
      if(abs(p.x-3.3)<.2&&abs(p.y-1.75)<.36){ M.alb=vec3(.01,.03,.06); M.refl=.35; }
      vec2 s=p.xy-vec2(-1.2,.9); if(abs(s.x)<.26&&abs(s.y)<.3){ M.alb=vec3(.01,.05,.12); M.refl=.3; if(abs(s.x)<.025||abs(s.y)<.025) M.alb=vec3(.005,.10,.38); }
    }
    M.alb*=1.-.18*smoothstep(.35,0.,p.y)*g2;
  }
  else if(m==2){ vec2 c=p.xz*1.5; c.x+=step(1.,mod(c.y,2.))*.5; vec2 f=abs(fract(c)-.5); float grout=step(.465,max(f.x,f.y));
    M.alb=mix(vec3(.52,.36,.24),vec3(.68,.52,.36),hh(floor(c)))*(.85+.3*g2); M.alb=mix(M.alb,vec3(.75,.71,.63),grout);
    if(p.y<-.1) M.alb=vec3(.42,.28,.19)*(.6+.8*fb(p.xy*2.)); }
  else if(m==3){ M.alb=vec3(.004,.09,.50)*(.9+.2*g); M.spec=.9;M.pw=60.; M.refl=.07;
    vec3 d=p-vec3(2.4,3.82,-1.6); float a=atan(d.x,d.z); M.alb*=1.-.22*smoothstep(.985,1.,cos(a*14.)); }
  else if(m==4){ M.alb=vec3(.55,.17,.06)*(.8+.4*g2); M.spec=.1; }
  else if(m==5){ float k=vn3(p*14.); M.alb=mix(vec3(.62,.0,.22),vec3(.95,.06,.42),vn3(p*31.)); if(k<.36) M.alb=vec3(.03,.19,.03)*(1.+vn3(p*40.)); M.wrap=.5; }
  else if(m==6){ M.alb=vec3(.55,.34,.08); M.metal=1.; M.refl=.4; M.spec=.5;M.pw=50.; }
  else if(m==7){ M.alb=vec3(.19,.11,.06)*(.6+.8*vn(vec2(atan(p.x-(${POLE.x.toFixed(2)}),p.z-${POLE.z.toFixed(2)})*9.,p.y*2.))); }
  else if(m==8){ M.alb=vec3(.022,.023,.028); M.spec=.25;M.pw=30.; }
  else if(m==9){ M.alb=vec3(.05,.20,.17); M.spec=.8;M.pw=60.; }
  else if(m==20){ M.alb=vec3(.86,.85,.83); M.wrap=.3; }
  else if(m==21){ M.alb=vec3(.95,.42,.015); M.spec=.2; }
  else if(m==22){ M.alb=vec3(.01); M.spec=1.5;M.pw=200.; }
  else if(m==23){ M.alb=vec3(.27,.31,.38); M.wrap=.4; }
  else if(m==24){ M.alb=vec3(.02,.021,.026); }
}
`;

let E;
const camAt = (t) => { const k = seg(t, 0, DUR, ease.linear); return { eye: [lerp(-0.55, 0.25, k), lerp(3.15, 3.0, k), lerp(14.6, 12.8, k)], at: [lerp(0.1, 0.3, k), lerp(2.75, 2.85, k), 0], fov: 38, aper: 0.025, focus: lerp(14.6, 12.8, k) }; };
const LOOK = { sun: [-0.55, 0.72, 0.5], sunC: [2.25, 2.1, 1.85], skyC: [0.30, 0.42, 0.68], gndC: [0.36, 0.27, 0.19], soft: 40, fog: 0, far: 90, exposure: 0.92, vignette: 0.18, grain: 0.01, sat: 1.12 };

// ── 海鸥的动作 ─
const DROP = 3.0;
function gullAt(t) {
  const base = [PERCH[0], PERCH[1] + 0.02, PERCH[2]];
  if (t < DROP) return { uGull: base, uYaw: 0.25 + 0.5 * seg(t, 1.5, 1.8, ease.move) - 0.5 * seg(t, 2.3, 2.6, ease.move), uFlap: 0, uFold: 1, uPitch: 0.02 * Math.sin(t * 4) };
  const a = t - DROP;
  // 脚下一空先往下掉，再扑翅往左上方飞到海面上空
  const drop = -0.55 * Math.sin(Math.PI * clamp(a / 0.75));
  const go = Math.pow(Math.max(0, a - 0.2), 1.55);
  const pos = [base[0] - 1.12 * go, base[1] + drop + 0.3 * go - 0.07 * go * go, base[2] + 0.42 * go - 0.09 * go * go];
  const rate = a < 1.2 ? 3.6 : 2.6, phase = (a < 1.2 ? a * 3.6 : 4.32 + (a - 1.2) * 2.6);
  const flap = 0.15 + Math.sin(phase * Math.PI * 2) * (a < 1.2 ? 0.95 : 0.7);
  return { uGull: [pos[0], pos[1] - Math.sin(phase * Math.PI * 2) * 0.07, pos[2]], uYaw: lerp(0.25, 2.75, seg(a, 0, 0.55, ease.move)), uFlap: flap, uFold: a < 0.05 ? 1 : 0, uPitch: -0.28 * seg(a, 0.2, 0.7) };
}
const vars = (clean) => (t) => ({ uClean: clean, ...gullAt(t) });

// ── 蒙版：按同一台相机把电线杆和电线投到画面上 ─
function strokes(t) {
  const c = camAt(t), px = (z) => (H / 2) / Math.tan((c.fov * Math.PI) / 360) / z;
  const out = [];
  const pole = [], n = 12;
  for (let i = 0; i <= n; i++) pole.push(project(c, [POLE.x, (i / n) * POLE.top, POLE.z]));
  out.push({ pts: pole, w: 0.3 * px(pole[0][2]) + 16 });
  for (const [y, hw] of [[5.3, 0.62], [4.7, 0.48]]) out.push({ pts: [project(c, [POLE.x - hw, y, POLE.z]), project(c, [POLE.x + hw, y, POLE.z])], w: 0.26 * px(12) + 12 });
  for (const d of [-0.42, 0.42]) out.push({ pts: [project(c, [POLE.x + d, 5.33, POLE.z]), project(c, [POLE.x + d, 5.55, POLE.z])], w: 0.14 * px(12) + 16 });
  out.push({ pts: [project(c, [POLE.x, 3.3, POLE.z + 0.2]), project(c, [POLE.x, 2.7, POLE.z + 0.2])], w: 0.42 * px(11) + 14 });
  for (let w = 0; w < WIRES.length; w++) {
    const pts = [];
    for (let i = 0; i <= 40; i++) { const p = project(c, wirePt(w, i / 40)); if (p) pts.push(p); }
    out.push({ pts, w: 24 });
  }
  return out;
}
function paintStrokes(g, t, style, frac = 1) {
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = style;
  const S = strokes(t);
  S.forEach((s, i) => {
    const f = clamp(frac * 1.8 - (i / S.length) * 0.8);                  // 一笔接一笔涂
    if (f <= 0) return;
    const P = i >= S.length - 2 ? [...s.pts].reverse() : s.pts;
    const m = f * (P.length - 1);
    g.lineWidth = s.w; g.beginPath(); g.moveTo(P[0][0], P[0][1]);
    for (let k = 1; k <= Math.floor(m); k++) g.lineTo(P[k][0], P[k][1]);
    const k = Math.floor(m); if (k < P.length - 1) g.lineTo(lerp(P[k][0], P[k + 1][0], m - k), lerp(P[k][1], P[k + 1][1], m - k));
    g.stroke();
  });
}

function tag(ctx, s, x, y, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  const font = '"HarmonyOS Sans SC","Microsoft YaHei"';
  ctx.font = `700 46px ${font}`;
  const w = ctx.measureText(s).width + 56;
  ctx.fillStyle = 'rgba(12,16,22,.82)'; ctx.beginPath(); ctx.roundRect(x, y, w, 78, 39); ctx.fill();
  text(ctx, s, x + 28, y + 56, { size: 46, weight: 700, family: font, fill: '#fff' });
  ctx.restore();
}

let A, AG, B, BG, M, MG, R, RG;
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; };
export default {
  w: W, h: H, fps: FPS, dur: DUR,
  shots: [{ id: '一镜到底', from: 0, to: DUR, what: '电线杆挡着蓝顶 → 涂蒙版 → 干净底板补上 → 海鸥扑空飞走', cam: '缓慢推近', why: '推近时补丁跟着走才看得出底板对位', hero: '蓝顶白房子和海鸥', view: '全景' }],
  events: [{ t: PAINT0, what: '涂蒙版' }, { t: FILL0, what: '补底板' }, { t: DROP, what: '海鸥扑空' }],
  load() {
    E = engine(W, H, SCENE, { fps: FPS });
    [A, AG] = mk(); [B, BG] = mk(); [M, MG] = mk(); [R, RG] = mk();
  },
  draw(ctx, t) {
    const fill = seg(t, FILL0, FILL1, ease.glide), rest = seg(t, FILL1, FILL1 + 0.3);
    const need = { a: rest < 1, b: t > PAINT0 };
    const shot = (clean, g) => g.drawImage(E.render(t, { cam: camAt, vars: vars(clean), samples: SAMPLES, shutter: 0.5, look: LOOK }), 0, 0);
    if (need.a) shot(0, AG);
    if (need.b) shot(1, BG);
    ctx.drawImage(need.a ? A : B, 0, 0);
    // 补丁：蒙版里的部分换成干净底板，从左往右推过去
    const edge = lerp(-20, W + 20, fill);
    if (fill > 0 && rest < 1) {
      MG.clearRect(0, 0, W, H); MG.filter = 'blur(1.5px)'; paintStrokes(MG, t, '#fff'); MG.filter = 'none';
      RG.globalCompositeOperation = 'copy'; RG.drawImage(B, 0, 0); RG.globalCompositeOperation = 'destination-in'; RG.drawImage(M, 0, 0); RG.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, edge, H); ctx.clip(); ctx.drawImage(R, 0, 0); ctx.restore();
    }
    if (rest > 0 && rest < 1) { ctx.save(); ctx.globalAlpha = rest; ctx.drawImage(B, 0, 0); ctx.restore(); }
    // 红色蒙版（补过的地方红色撤掉）
    const paint = seg(t, PAINT0, PAINT1, ease.linear);
    if (paint > 0 && fill < 1) {
      RG.clearRect(0, 0, W, H); paintStrokes(RG, t, '#ff2a5c', paint);
      ctx.save(); ctx.beginPath(); ctx.rect(edge, 0, W - edge, H); ctx.clip(); ctx.globalAlpha = 0.66; ctx.drawImage(R, 0, 0); ctx.restore();
    }
    if (fill > 0 && fill < 1) { ctx.fillStyle = '#fff'; ctx.fillRect(edge - 3, 0, 6, H); }
    // 干净底板小窗
    const k = spring(t - PAINT0 - 0.15, 2.4, 0.75) * (1 - seg(t, FILL1 + 0.1, FILL1 + 0.35, ease.leave));
    if (k > 0.02) {
      const w = 500 * k, h = w * 9 / 16, x = 1865 - w, y = 1035 - h;
      ctx.fillStyle = '#fff'; ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
      ctx.drawImage(B, x, y, w, h);
      tag(ctx, '干净底板', x + 12, y + 12, clamp(k));
    }
    tag(ctx, '电线杆和电线挡住了画面', 70, 955, 1 - seg(t, PAINT0 - 0.05, PAINT0 + 0.1));
    tag(ctx, '涂出要清除的部分', 70, 955, seg(t, PAINT0 + 0.1, PAINT0 + 0.25) * (1 - seg(t, FILL0 - 0.1, FILL0)));
    tag(ctx, '用干净底板补上', 70, 955, seg(t, FILL0 + 0.05, FILL0 + 0.2) * (1 - seg(t, FILL1 + 0.3, FILL1 + 0.5)));
    tag(ctx, '清除后：镜头照常推近', 70, 955, seg(t, FILL1 + 0.55, FILL1 + 0.75));
  },
};
