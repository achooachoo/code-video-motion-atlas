// 143 转描与遮挡蒙版：热气球要合成到挖掘机后面。直接叠上去会盖住挖臂 → 逐点描出轮廓 → 气球退到臂后，臂一直在动，点一直跟着
import { seg, ease, clamp, lerp, hash, noise, spring, keys, layer, text } from '/kit/lib.js';
import { engine, project } from '/film/engine.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.8;
const SAMPLES = 40;

// ── 挖臂的关节：角度随时间走 ─
const P0 = [-1.55, 1.75], L1 = 4.75, L2 = 3.6;
const ang = (a) => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
const boomA = (t) => keys(t, [[0, 56], [1.6, 50, ease.move], [3.2, 52, ease.move], [4.5, 30, ease.move], [5.0, 31], [6.4, 57, ease.move], [DUR, 58]]);
const stickA = (t) => keys(t, [[0, -38], [1.6, -50, ease.move], [3.2, -40, ease.move], [4.5, -80, ease.move], [5.0, -92, ease.move], [6.4, -58, ease.move], [DUR, -56]]);
const buckA = (t) => keys(t, [[0, -70], [3.2, -62, ease.move], [4.3, -45, ease.move], [5.2, -150, ease.move], [6.4, -130, ease.move], [DUR, -128]]);
const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k];

// 在一根杆的局部坐标里画轮廓：x 沿杆走（0..1 乘长度），y 是法向（米）
const along = (a, b, list) => { const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy); return list.map(([u, v]) => [a[0] + dx * u - (dy / n) * v, a[1] + dy * u + (dx / n) * v]); };
function rig(t) {
  const p0 = P0, p1 = add(p0, ang(boomA(t)), L1), p2 = add(p1, ang(stickA(t)), L2);
  const boom = along(p0, p1, [[-0.03, 0.3], [0.2, 0.5], [0.46, 0.78], [0.72, 0.56], [1.02, 0.26], [1.02, -0.22], [0.7, -0.05], [0.44, 0.1], [0.18, -0.14], [-0.03, -0.3]]);
  const stick = along(p1, p2, [[-0.12, 0.2], [-0.04, 0.46], [0.16, 0.34], [1.02, 0.15], [1.02, -0.15], [0.5, -0.2], [0.02, -0.26]]);
  const bk = ang(buckA(t)), bn = [-bk[1], bk[0]];
  const B = (u, v) => [p2[0] + bk[0] * u + bn[0] * v, p2[1] + bk[1] * u + bn[1] * v];
  const buck = [B(-0.18, 0.2), B(0.34, 0.34), B(0.95, 0.3), B(1.5, 0.02), B(1.22, -0.06), B(1.2, -0.3), B(0.8, -0.78), B(0.3, -0.82), B(-0.12, -0.45)];
  const cyl = [
    [[-0.55, 1.2], along(p0, p1, [[0.4, -0.02]])[0]],                     // 动臂油缸
    [along(p0, p1, [[0.5, 0.86]])[0], along(p1, p2, [[-0.06, 0.52]])[0]], // 斗杆油缸
    [along(p1, p2, [[0.2, 0.5]])[0], B(-0.05, 0.62)],                     // 铲斗油缸
  ];
  return { p0, p1, p2, boom, stick, buck, cyl, B };
}

// ── 场景 ─
const SCENE = `
uniform vec2 uBoom[10]; uniform vec2 uStick[7]; uniform vec2 uBuck[9]; uniform vec4 uCyl[3]; uniform float uDirt; uniform vec4 uMouth;
#define POLY(name,arr,N) float name(vec2 p){float d=dot(p-arr[0],p-arr[0]),s=1.;for(int i=uZero,j=N-1;i<N;j=i,i++){vec2 e=arr[j]-arr[i],w=p-arr[i];vec2 b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=arr[i].y,p.y<arr[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;}return s*sqrt(d);}
POLY(sdBoom,uBoom,10)
POLY(sdStick,uStick,7)
POLY(sdBuck,uBuck,9)
float track(vec3 p){
  vec2 q=p.xy-vec2(-3.15,.55); float hl=1.65;
  vec2 s=vec2(max(abs(q.x)-hl,0.),q.y); float d=length(s)-.55;
  float per=(abs(q.x)<hl)?q.x:(sign(q.x)*hl+atan(q.x-sign(q.x)*hl,q.y)*sign(q.x)*0.+atan(abs(q.x)-hl,q.y)*.55*sign(q.x));
  float shoe=smoothstep(.02,.07,abs(fract(per*3.6)-.5))*.0+step(.34,abs(fract(per*3.4)-.5))*.05;
  float belt=max(d,-(d+.17))+shoe*step(-.1,d);
  return extr(belt,p.z,.36,.03);}
vec2 map(vec3 p){
  vec2 res=vec2(1e5,0.);
  // 地面和土堆
  float gr=p.y-(fb(p.xz*.55)-.5)*.16-(fb(p.xz*3.1)-.5)*.045;
  float m1=length((p-vec3(5.9,-1.35,-4.2))*vec3(.62,1.,.8))-2.45;
  float m2=length((p-vec3(-9.0,-1.6,-9.))*vec3(.6,1.,.8))-3.2;
  float md=min(m1,m2)*.8+(fb(p.xz*1.7+p.y*2.)-.5)*.34;
  U(smin(gr,md,.5),1.)
  // 远处的混凝土块和围挡
  U(rbx(p-vec3(9.2,.45,-9.),vec3(1.2,.45,.6),.05),7.)
  U(rbx(p-vec3(8.6,1.25,-9.),vec3(.6,.35,.5),.05),7.)
  vec3 fq=p-vec3(0,.75,-16.); fq.x=mod(fq.x+1.3,2.6)-1.3;
  U(rbx(fq,vec3(1.2,.75,.05),.02),8.)
  // 锥桶
  for(int i=uZero;i<2;i++){vec3 c=p-(i==0?vec3(2.3,0.,3.2):vec3(-6.9,0.,1.4));
    float h=clamp(c.y,0.,.85);float cone=max(length(c.xz)-mix(.24,.05,h/.85),abs(c.y-.45)-.43);
    U(min(cone,rbx(c-vec3(0,.04,0),vec3(.3,.04,.3),.02)),9.)}
  // 履带（前后两条）和支重轮
  vec3 tq=p; tq.z=abs(tq.z+.35)-1.05;
  U(track(tq),3.)
  vec3 wq=tq; wq.x=p.x+3.15;
  float ends=cy(vec3(abs(wq.x)-1.65,wq.z,wq.y-.55),.36,.24);
  float mid=cy(vec3(mod(wq.x+.45,.9)-.45,wq.z,wq.y-.28),.17,.24);mid=max(mid,abs(wq.x)-1.35);
  U(min(ends,mid),2.)
  U(rbx(p-vec3(-3.15,.62,-.35),vec3(1.5,.2,.8),.06),2.)
  U(cy(p-vec3(-3.0,1.0,-.35),1.0,.12),2.)
  // 车身、配重、驾驶室
  float house=rbx(p-vec3(-3.5,1.78,-.45),vec3(1.95,.66,1.02),.16);
  float cw=rbx(p-vec3(-5.2,1.86,-.45),vec3(.52,.74,1.08),.34);
  U(min(house,cw),10.)
  float cab=rbx(p-vec3(-2.3,2.9,-1.0),vec3(.82,.88,.52),.16);
  U(cab,11.)
  U(cy(p-vec3(-4.3,2.75,-.6),.11,.34),2.)
  U(cy(p-vec3(-2.3,3.84,-1.0),.14,.07),12.)
  U(rbx(p-vec3(-1.56,1.72,0.),vec3(.34,.34,.42),.08),1.+9.)
  // 挖臂
  if(p.x>-2.6){
    float zz=p.z;
    U(extr(sdBoom(p.xy),zz,.27,.05),13.)
    U(extr(sdStick(p.xy),zz,.21,.045),13.)
    float bk=sdBuck(p.xy);
    float shell=max(extr(bk,zz,.52,.04),-extr(bk+.09,zz-.0,.43,.01));
    float open_=dot(p.xy-uMouth.xy,uMouth.zw);
    shell=min(shell,max(extr(bk,zz,.52,.04),-open_-.16));
    U(shell,14.)
    for(int i=uZero;i<3;i++){vec3 a=vec3(uCyl[i].xy,0),b=vec3(uCyl[i].zw,0);vec3 mid=mix(a,b,.55);
      vec3 q=p;q.z=abs(q.z)-(i==2?0.:.36*step(float(i),.5));
      U(cap(q,a,mid,.125),2.) U(cap(q,mid,b,.072),6.)
      U(min(cy((q-a).xzy,.15,.1),cy((q-b).xzy,.13,.1)),2.)}
    U(cy(vec3(p.x-uStick[3].x,p.z,p.y-uStick[3].y),.1,.6),2.)
    if(uDirt>0.){vec3 c=p-vec3(uMouth.xy+uMouth.zw*.0,0.);
      float dm=length(c*vec3(1.,1.25,1.1))-.46*uDirt+(fb(p.xy*7.+p.z*3.)-.5)*.2;U(dm*.7,1.)}
  }
  return res;}
vec3 sky(vec3 rd){
  float y=rd.y;
  vec3 c=mix(vec3(.86,.87,.88),vec3(.50,.57,.68),smoothstep(0.,.22,y));
  vec2 uv=rd.xz/(y+.12);
  float cl=fb(uv*1.1+vec2(uT*.025,0.));
  c=mix(c,vec3(1.02,1.03,1.04),smoothstep(.38,.75,cl)*smoothstep(-.02,.05,y));
  c=mix(c,vec3(.55,.59,.66),smoothstep(.55,.85,fb(uv*2.3+7.))*.45*smoothstep(0.,.08,y));
  // 远处：在建楼的框架和塔吊
  float x=rd.x/max(-rd.z,.2), h=rd.y/max(-rd.z,.2);
  vec3 far=vec3(.46,.49,.55);
  float bw=abs(x+.155);
  if(bw<.055 && h<.055 && h>-.02){ float col=step(.72,abs(fract(x*95.)-.5)*2.); float fl=step(.7,abs(fract(h*110.)-.5)*2.); c=mix(c,far,max(col,fl)*.9); c=mix(c,far,.18);}
  if(abs(x-.19)<.028 && h<.038 && h>-.02) c=mix(c,far*1.1,.75*step(.25,abs(fract(h*140.)-.5)*2.)+.15);
  float mast=abs(x-.205); if(mast<.0022 && h<.105) c=mix(c,vec3(.62,.36,.22),.8);
  if(abs(h-.105)<.0016 && x>.13 && x<.245) c=mix(c,vec3(.62,.36,.22),.8);
  if(abs(x-.145)<.0007 && h<.105 && h>.07) c=mix(c,far,.8);
  if(y<0.) c=mix(c,vec3(.55,.45,.34),smoothstep(0.,-.03,y));
  return c;}
void material(int m,vec3 p,vec3 n,inout Mat M){
  float g=fb(p.xy*5.+p.z*3.), g2=fb(p.xz*11.+p.y*9.);
  if(m==1){ float big=fb(p.xz*.4);
    M.alb=mix(vec3(.30,.15,.055),vec3(.56,.34,.15),big)*(.75+.5*g2);
    M.alb*=1.-.5*step(.72,vn3(p*14.))*.6;
    float rut=smoothstep(.34,.2,abs(abs(p.z+.35)-1.05))*step(p.x,-.5)*step(p.y,.1);
    M.alb*=1.-rut*.35*step(.5,fract(p.x*2.8)); M.spec=.02; }
  else if(m==2){ M.alb=vec3(.035,.038,.045)*(.8+g); M.spec=.35;M.pw=30.; }
  else if(m==3){ M.alb=mix(vec3(.028,.027,.027),vec3(.2,.12,.05),smoothstep(.45,.8,g2)*.6); M.spec=.15;M.pw=14.; }
  else if(m==6){ M.alb=vec3(.75,.77,.8); M.metal=1.; M.refl=.55; M.spec=.6;M.pw=80.; }
  else if(m==7){ M.alb=vec3(.46,.45,.43)*(.8+.35*g2); }
  else if(m==8){ float s=step(.5,fract((p.x+p.y)*1.1)); M.alb=mix(vec3(.12,.30,.55),vec3(.72,.74,.76),step(1.22,p.y))*(.85+.2*g); M.spec=.1; }
  else if(m==9){ M.alb=mix(vec3(.85,.14,.015),vec3(.85),step(abs(p.y-.52),.09)); M.spec=.25;M.pw=30.; }
  else if(m==12){ M.alb=vec3(.9,.35,.02); M.emit=vec3(1.4,.55,.05)*step(.5,fract(uT*1.6)); }
  else {
    vec3 yel=vec3(.93,.50,.006);
    M.alb=yel; M.spec=.45; M.pw=45.; M.refl=.05;
    float chip=smoothstep(.66,.7,fb(p.xy*9.+p.z*4.));
    float low=smoothstep(2.6,1.0,p.y);
    M.alb=mix(yel,yel*vec3(.78,.7,.6),smoothstep(.35,.8,g)*.5);
    M.alb=mix(M.alb,vec3(.20,.11,.05),(chip*.45+low*smoothstep(.45,.75,g2)*.6));
    if(m==10){
      if(abs(n.z)>.6){ // 检修门缝和散热格栅
        float dx=abs(p.x+4.15); float line=step(dx,.012)+step(abs(p.x+2.75),.012)+step(abs(p.y-1.34),.01)*step(p.x,-2.75);
        M.alb*=1.-min(line,1.)*.75;
        if(p.x>-4.0&&p.x<-3.1&&p.y>1.55&&p.y<2.2){ M.alb*=.3+.7*step(.5,fract(p.y*14.)); }
        if(abs(p.y-2.28)<.06&&p.x<-4.3) M.alb=vec3(.03);
      }
      if(p.x<-4.75) M.alb=mix(M.alb,vec3(.05),step(abs(p.y-1.55),.14)*step(.5,fract((p.x+p.y)*3.))); }
    if(m==11){ vec2 w=p.xy-vec2(-2.3,3.02);
      bool glass=(abs(n.z)>.6&&abs(w.x)<.64&&abs(w.y)<.6&&abs(w.x+.08)>.035)||(n.x>.6&&abs(w.y)<.6);
      if(glass){ M.alb=vec3(.02,.05,.08); M.refl=.45; M.spec=1.2;M.pw=200.; } }
    if(m==13){ if(abs(n.z)>.6) M.alb*=1.-.35*step(abs(sdBoom(p.xy)+.09),.008)-.35*step(abs(sdStick(p.xy)+.07),.008); }
    if(m==14){ M.alb=mix(vec3(.90,.46,.008),vec3(.14,.09,.05),smoothstep(.3,.75,g2)*.55+.08); if(sdBuck(p.xy)>-.085) M.alb*=.85; M.spec=.25; }
  }
}
`;

let E;
const CAM = { eye: [0.2, 3.0, 30], at: [0.2, 3.0, 0], fov: 17, aper: 0.05, focus: 29.6 };
const LOOK = { sun: [-0.35, 0.85, 0.55], sunC: [1.9, 1.8, 1.66], skyC: [0.50, 0.56, 0.68], gndC: [0.26, 0.17, 0.08], soft: 7, fog: 0, far: 90, exposure: 0.92, vignette: 0.2, grain: 0.01, sat: 1.16 };

const mouth = (R) => { const a = R.B(0.55, -0.2), n = [R.B(1.5, 0.02), R.B(-0.18, 0.2)]; const dx = n[1][0] - n[0][0], dy = n[1][1] - n[0][1], l = Math.hypot(dx, dy); let nx = -dy / l, ny = dx / l; const c = R.B(0.6, -0.45); if ((a[0] - c[0]) * nx + (a[1] - c[1]) * ny < 0) { nx = -nx; ny = -ny; } return [...a, nx, ny]; };
const dirtOf = (t) => seg(t, 4.55, 5.0) * (1 - 0.35 * seg(t, 5.4, 6.6));
function vars(t) {
  const R = rig(t);
  return {
    uBoom: { list: R.boom.flat(), n: 2 }, uStick: { list: R.stick.flat(), n: 2 }, uBuck: { list: R.buck.flat(), n: 2 },
    uCyl: { list: R.cyl.flatMap(([a, b]) => [...a, ...b]), n: 4 }, uDirt: dirtOf(t), uMouth: mouth(R),
  };
}

// ── 投到画面上的轮廓（描边点和蒙版都用它） ─
const scr = (p, z = 0) => project(CAM, [p[0], p[1], z]);
const shapes = (t) => { const R = rig(t); return { polys: [R.boom.map((p) => scr(p, 0.27)), R.stick.map((p) => scr(p, 0.21)), R.buck.map((p) => scr(p, 0.52))], back: [R.boom.map((p) => scr(p, -0.27)), R.stick.map((p) => scr(p, -0.21)), R.buck.map((p) => scr(p, -0.52))], pin: scr(R.stick[3], 0.6), cyl: R.cyl.map(([a, b]) => [scr(a, 0.1), scr(b, 0.1)]), R }; };
function paintMask(g, t) {
  const { polys, back, pin, cyl } = shapes(t);
  g.lineJoin = 'round'; g.lineCap = 'round'; g.fillStyle = g.strokeStyle = '#fff';
  g.beginPath();
  for (const P of [...polys, ...back]) { g.moveTo(P[0][0], P[0][1]); for (const p of P.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); }
  g.lineWidth = 4; g.stroke(); for (const P of [...polys, ...back]) { g.beginPath(); for (const p of P) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); }
  for (const [a, b] of cyl) { const m = [lerp(a[0], b[0], 0.55), lerp(a[1], b[1], 0.55)]; g.lineWidth = 31; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(m[0], m[1]); g.stroke(); g.lineWidth = 19; g.beginPath(); g.moveTo(m[0], m[1]); g.lineTo(b[0], b[1]); g.stroke(); for (const [p, r] of [[a, 18.5], [b, 16.5]]) { g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); } }
  g.beginPath(); g.arc(pin[0], pin[1], 13, 0, 7); g.fill();
}

// ── 热气球 ─
function balloon(g, t) {
  const x = lerp(1520, 1010, seg(t, 0, DUR, ease.linear)), y = 318 + Math.sin(t * 1.1) * 14 - t * 5, R = 212, spin = t * 0.22;
  g.save(); g.translate(x, y);
  const prof = (v) => { // v 从 0（顶）到 1（底口），返回 [半径, 高度]
    if (v <= 0.6) { const a = (v / 0.6) * Math.PI * 0.6; return [Math.sin(a) * R, -Math.cos(a) * R]; }
    const u = (v - 0.6) / 0.4, a = Math.PI * 0.6, r0 = Math.sin(a) * R, h0 = -Math.cos(a) * R;
    return [(1 - u) ** 2 * r0 + 2 * (1 - u) * u * r0 * 0.62 + u * u * 34, (1 - u) ** 2 * h0 + 2 * (1 - u) * u * (h0 + 105) + u * u * 232];
  };
  const N = 16;
  for (let k = 0; k < N; k++) {
    const a0 = (k / N) * Math.PI * 2 + spin, a1 = ((k + 1) / N) * Math.PI * 2 + spin, am = (a0 + a1) / 2;
    if (Math.cos(am) < -0.12) continue;
    const s0 = Math.sin(clamp(a0, a0, a0)), s1 = Math.sin(a1);
    const front = (a, s) => (Math.cos(a) < 0 ? Math.sign(s) : s);
    g.fillStyle = k % 2 ? '#fbf6ec' : '#e62d22';
    g.beginPath();
    for (let i = 0; i <= 30; i++) { const [r, h] = prof(i / 30); g.lineTo(front(a0, s0) * r, h); }
    for (let i = 30; i >= 0; i--) { const [r, h] = prof(i / 30); g.lineTo(front(a1, s1) * r, h); }
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(90,20,10,.28)'; g.lineWidth = 1.5; g.stroke();
  }
  // 阴天的光：顶上亮、两侧和下面暗
  g.save(); g.beginPath(); for (let i = 0; i <= 30; i++) { const [r, h] = prof(i / 30); g.lineTo(r, h); } for (let i = 30; i >= 0; i--) { const [r, h] = prof(i / 30); g.lineTo(-r, h); } g.clip();
  let sh = g.createRadialGradient(-60, -110, 30, 0, 0, R * 1.45); sh.addColorStop(0, 'rgba(255,255,255,.22)'); sh.addColorStop(0.45, 'rgba(255,255,255,0)'); sh.addColorStop(0.75, 'rgba(30,25,45,.16)'); sh.addColorStop(1, 'rgba(25,20,40,.48)');
  g.fillStyle = sh; g.fillRect(-R - 5, -R - 5, R * 2 + 10, R * 2 + 250);
  g.fillStyle = '#f6b51e'; g.globalAlpha = 0.95; g.beginPath(); for (let i = 0; i <= 40; i++) { const u = -1 + i / 20; const [r, h] = prof(0.47); g.lineTo(u * r, h + Math.sqrt(1 - u * u) * 22); } for (let i = 40; i >= 0; i--) { const u = -1 + i / 20; const [r, h] = prof(0.525); g.lineTo(u * r, h + Math.sqrt(1 - u * u) * 20); } g.fill();
  g.restore();
  g.strokeStyle = '#4a3a2a'; g.lineWidth = 2.5; for (const d of [-1, -0.35, 0.35, 1]) { g.beginPath(); g.moveTo(d * 33, 231); g.lineTo(d * 27, 282); g.stroke(); }
  g.fillStyle = '#c8561a'; g.fillRect(-9, 236, 18, 15);
  g.fillStyle = '#ffd24a'; g.beginPath(); g.moveTo(-8, 236); g.quadraticCurveTo(0, 205 - 8 * noise(t * 9, 2), 8, 236); g.fill();
  const bg = g.createLinearGradient(-32, 0, 32, 0); bg.addColorStop(0, '#9a6a30'); bg.addColorStop(0.4, '#c8934a'); bg.addColorStop(1, '#6a4420');
  g.fillStyle = bg; g.beginPath(); g.roundRect(-31, 280, 62, 46, 6); g.fill();
  g.strokeStyle = 'rgba(60,35,10,.5)'; g.lineWidth = 2; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(-31, 280 + i * 9.2); g.lineTo(31, 280 + i * 9.2); g.stroke(); }
  g.restore();
}

const CY = '#00d8ff', PT0 = 1.25, PT1 = 2.7, ON = 2.95;
function spline(ctx, t) {
  const a = seg(t, PT0, PT0 + 0.1) * (1 - 0.0);
  if (a <= 0) return;
  const { polys } = shapes(t);
  const all = polys.reduce((n, p) => n + p.length, 0);
  let k = 0;
  const n = seg(t, PT0, PT1, ease.linear) * all;
  const thin = 1 - 0.45 * seg(t, ON + 0.3, ON + 0.8);
  for (const P of polys) {
    const shown = Math.min(P.length, Math.max(0, Math.floor(n - k)));
    k += P.length;
    if (!shown) continue;
    const path = () => { ctx.beginPath(); for (let i = 0; i < shown; i++) ctx.lineTo(P[i][0], P[i][1]); if (shown === P.length) ctx.closePath(); };
    ctx.lineJoin = 'round';
    path(); ctx.strokeStyle = 'rgba(5,20,30,.7)'; ctx.lineWidth = 9 * thin; ctx.stroke();
    path(); ctx.strokeStyle = CY; ctx.lineWidth = 5 * thin; ctx.stroke();
    for (let i = 0; i < shown; i++) {
      const born = PT0 + ((k - P.length + i + 1) / all) * (PT1 - PT0), s = (15 + 16 * Math.max(0, 1 - (t - born) * 6)) * thin;
      ctx.fillStyle = '#0a1a24'; ctx.fillRect(P[i][0] - s / 2 - 3, P[i][1] - s / 2 - 3, s + 6, s + 6);
      ctx.fillStyle = '#fff'; ctx.fillRect(P[i][0] - s / 2, P[i][1] - s / 2, s, s);
    }
  }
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

// 铲斗落地扬起的土、提起后漏下的土
function dust(ctx, t) {
  for (let i = 0; i < 90; i++) {
    const born = 4.32 + hash(i, 1) * 0.55, a = t - born; if (a < 0 || a > 1.6) continue;
    const c = scr([3.55 + (hash(i, 2) - 0.5) * 1.3, 0.12]);
    const x = c[0] + (hash(i, 3) - 0.5) * 320 * (1 - Math.exp(-a * 2.4)), y = c[1] - (20 + hash(i, 4) * 110) * (1 - Math.exp(-a * 3)) + a * a * 24;
    const r = 14 + a * (30 + hash(i, 5) * 40);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); const al = 0.34 * Math.min(1, a * 8) * (1 - a / 1.6);
    g.addColorStop(0, `rgba(176,128,78,${al})`); g.addColorStop(1, 'rgba(176,128,78,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 110; i++) {
    const born = 5.15 + hash(i, 11) * 1.4, a = t - born; if (a < 0) continue;
    const R = rig(born), s = scr(mix2(R.B(1.45, 0.0), R.B(0.6, 0.15), hash(i, 12)), (hash(i, 13) - 0.5) * 0.7);
    const x = s[0] + (hash(i, 14) - 0.5) * 60 * a, y = s[1] + 600 * a * a, r = 2.5 + hash(i, 15) ** 3 * 9;
    if (y > 890 + hash(i, 16) * 40) continue;
    ctx.fillStyle = ['#6e4a24', '#8a6034', '#53361a'][i % 3];
    ctx.beginPath(); ctx.ellipse(x, y, r, r * (1 + Math.min(0.8, a)), 0, 0, 7); ctx.fill();
  }
}
const mix2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

let BAL, BG, MASK, MG;
export default {
  w: W, h: H, fps: FPS, dur: DUR,
  shots: [{ id: '一镜到底', from: 0, to: DUR, what: '气球直接叠在挖臂上 → 逐点描轮廓 → 蒙版生效，气球退到臂后，挖臂挖土提起', cam: '固定机位', why: '固定机位看清蒙版边缘跟着挖臂走', hero: '黄色挖掘机，横占画面三分之二', view: '侧面全景' }],
  events: [{ t: PT0, what: '开始描点' }, { t: ON, what: '蒙版生效' }, { t: 4.4, what: '铲斗入土' }, { t: 5.2, what: '提土' }],
  load() {
    E = engine(W, H, SCENE, { fps: FPS });
    [BAL, MASK] = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; });
    BG = BAL.getContext('2d'); MG = MASK.getContext('2d');
  },
  draw(ctx, t) {
    ctx.drawImage(E.render(t, { cam: () => CAM, vars, samples: SAMPLES, shutter: 0.5, look: LOOK }), 0, 0);
    // 蒙版：快门内取四个时刻叠起来，边缘的动态模糊和画面一致
    MG.clearRect(0, 0, W, H); MG.globalCompositeOperation = 'lighter'; MG.globalAlpha = 0.25;
    for (let k = 0; k < 4; k++) paintMask(MG, t + ((k + 0.5) / 4 - 0.5) * (0.5 / FPS));
    MG.globalAlpha = 1; MG.globalCompositeOperation = 'source-over';
    BG.clearRect(0, 0, W, H); balloon(BG, t);
    const grow = seg(t, ON, ON + 0.45, ease.move);
    if (grow > 0) {
      const c = scr(P0);
      BG.save(); BG.beginPath(); BG.arc(c[0], c[1], 40 + grow * 1300, 0, 7); BG.clip();
      BG.globalCompositeOperation = 'destination-out'; BG.drawImage(MASK, 0, 0); BG.restore();
    }
    ctx.drawImage(BAL, 0, 0);
    dust(ctx, t);
    spline(ctx, t);
    // 蒙版小窗
    const k = spring(t - ON - 0.1, 2.4, 0.75);
    if (t > ON + 0.1) {
      const w = 430 * k, h = w * 9 / 16, x = 1870 - w, y = 1045 - h;
      ctx.fillStyle = '#fff'; ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
      ctx.fillStyle = '#000'; ctx.fillRect(x, y, w, h);
      ctx.drawImage(MASK, x, y, w, h);
      tag(ctx, '蒙版', x + 12, y + 12, clamp(k));
    }
    tag(ctx, '直接叠上去：气球压住了挖臂', 70, 60, 1 - seg(t, PT0 - 0.1, PT0 + 0.1));
    tag(ctx, '逐点描出挖臂轮廓', 70, 60, seg(t, PT0 + 0.1, PT0 + 0.25) * (1 - seg(t, ON - 0.1, ON + 0.05)));
    tag(ctx, '蒙版生效：气球退到挖臂后面', 70, 60, seg(t, ON + 0.1, ON + 0.3));
  },
};
