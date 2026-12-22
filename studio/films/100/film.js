// 100 逆向运动学抓取：攀岩小人一步步往上。目标点先亮圈，手脚追过去停 2 帧再握紧，肩肘膝自己解出弯度；最后拍响墙顶的铃，回头笑
import { keys, ease, seg, lerp, clamp } from '/kit/lib.js';
import { studio } from './studio.js';

const W = 1920, H = 1080, DUR = 5.75;
// 墙上的岩点 [x, y, 半径, 颜色号]。前 6 个是这条线路上真正会抓、踩的
const HOLDS = [[-0.42, 1.98, 0.1, 0], [0.16, 1.78, 0.1, 0], [-0.4, 0.62, 0.11, 0], [0.38, 0.78, 0.11, 0], [0.55, 2.3, 0.11, 0], [0.4, 1.28, 0.1, 0],
  [-1.3, 1.2, 0.13, 1], [-1.05, 2.35, 0.1, 2], [1.25, 0.95, 0.12, 3], [1.15, 1.9, 0.09, 1], [-0.95, 0.45, 0.09, 3], [1.5, 2.8, 0.13, 2], [-1.55, 2.95, 0.11, 3], [0.95, 3.25, 0.09, 1], [-0.85, 3.3, 0.12, 2], [-1.9, 2.0, 0.12, 1], [1.95, 1.55, 0.1, 2], [-0.44, 2.72, 0.12, 0]];
const SCENE = `
const vec4 HD[${HOLDS.length}]=vec4[${HOLDS.length}](${HOLDS.map((h) => `vec4(${h.map((v) => v.toFixed(3)).join(',')})`).join(',')});
// P0 胯 P1 胸 P2 头(xyz)+转头 P3..5 左肩肘腕 P6..8 右肩肘腕 P9..11 左胯膝踝 P12..14 右胯膝踝 P15 左握 右握 笑 铃摆 P16 目标圈(x,y,半径,亮度)
float holdD(vec3 p,vec4 h,float i){ vec3 q=p-vec3(h.x,h.y,0.); q.xy=rot(i*2.4)*q.xy; float d=sdE(q-vec3(0,0,.03),vec3(h.z*1.25,h.z*.8,.085)); d=smin(d,sdE(q-vec3(h.z*.5,h.z*.3,.03),vec3(h.z*.7,h.z*.6,.07)),.04); d=max(d,-sdS(q-vec3(-h.z*.2,h.z*.55,.11),h.z*.55)); return d-.006*vn(q*30.); }
vec2 holds(vec3 p){
 vec2 r=vec2(max(p.z-.2,.02),2.);
 if(p.z<.24) for(int i=0;i<${HOLDS.length};i++){ vec4 h=HD[i]; if(length(p.xy-h.xy)>.3){ r.x=min(r.x,max(length(p.xy-h.xy)-.22,p.z-.2)); continue; } float d=holdD(p,h,float(i)); if(d<r.x) r=vec2(d,20.+h.w+(i==4?0.:0.)); }
 return r;
}
vec3 headL(vec3 p){ vec3 q=p-P[2].xyz; q.xz=rot(-P[2].w)*q.xz; return q; }
float cap2(vec3 p,vec3 a,vec3 b,float ra,float rb){ return sdCone(p,a,b,ra,rb); }
vec2 hand(vec3 p,vec3 w,vec3 el,float g){
 vec3 dir=normalize(w-el); float d=sdS(p-w-dir*.03,.052);
 vec3 side=normalize(cross(dir,vec3(0,0,1))+vec3(1e-4));
 for(float k=-1.;k<1.5;k+=1.){ vec3 a=w+dir*.05+side*k*.032, m=a+mix(dir*.05, vec3(0,.01,-.045), g), t=m+mix(dir*.045, vec3(0,-.03,-.02), g); d=smin(d,min(sdCap(p,a,m,.019),sdCap(p,m,t,.016)),.012); }
 d=smin(d,sdCap(p,w,w+side*.07+dir*.025,.02),.012);
 return vec2(d,31.);
}
vec2 climber(vec3 p){
 vec3 mid=(P[0].xyz+P[1].xyz)*.5;
 float bb=length(p-mid)-1.25; if(bb>.02) return vec2(bb+.2,30.);
 vec3 hip=P[0].xyz, ch=P[1].xyz;
 // 躯干：肩宽腰窄
 float torso=smin(sdCone(p,hip+vec3(0,.06,0),mix(hip,ch,.6),.12,.13), sdCone(p,mix(hip,ch,.55),ch,.13,.15),.07);
 torso=smin(torso,sdCap(p,P[3].xyz,P[6].xyz,.085),.09);
 vec2 r=vec2(torso,32.);
 r=U(r,vec2(smin(sdCap(p,P[9].xyz,P[12].xyz,.105),sdCap(p,hip,mix(hip,ch,.22),.12),.06),33.));
 // 手臂：短袖+小臂
 for(int s=0;s<2;s++){ int b=3+s*3; vec3 sh=P[b].xyz, el=P[b+1].xyz, wr=P[b+2].xyz;
  r=U(r,vec2(cap2(p,sh,mix(sh,el,.58),.08,.064),32.));
  r=U(r,vec2(smin(cap2(p,mix(sh,el,.5),el,.056,.047),cap2(p,el,wr,.05,.034),.025),31.));
  r=U(r,hand(p,wr,el,s==0?P[15].x:P[15].y)); }
 // 腿：短裤+小腿+攀岩鞋
 for(int s=0;s<2;s++){ int b=9+s*3; vec3 hp=P[b].xyz, kn=P[b+1].xyz, an=P[b+2].xyz;
  r=U(r,vec2(cap2(p,hp,mix(hp,kn,.72),.1,.078),33.));
  r=U(r,vec2(smin(cap2(p,mix(hp,kn,.66),kn,.072,.062),cap2(p,kn,an,.064,.042),.03),31.));
  vec3 toe=an+vec3(s==0?-.05:.05,-.05,-.12);
  r=U(r,vec2(cap2(p,an,toe,.062,.036),34.)); }
 // 粉袋和腰带
 vec3 cb=p-hip-vec3(.0,-.06,.15); r=U(r,vec2(sdCyl(cb,.072,.085,.025),35.)); r=U(r,vec2(sdTor(p-hip-vec3(0,.06,0),.125,.017),36.));
 // 脖子和头
 r=U(r,vec2(sdCap(p,ch+vec3(0,.06,0),P[2].xyz-vec3(0,.08,0),.05),31.));
 vec3 q=headL(p);   // 默认脸朝墙（-z）
 float hd=sdE(q,vec3(.125,.14,.128)); hd=smin(hd,sdS(q-vec3(0,-.02,-.128),.024),.015); hd=min(hd,sdS(vec3(abs(q.x)-.125,q.y+.012,q.z),.03));
 r=U(r,vec2(hd,31.));
 float hair=sdE(q-vec3(0,.022,.016),vec3(.137,.14,.138)); hair=max(hair, -max(q.z+.03, q.y-.078+q.x*q.x*4.));
 hair=smin(hair,sdS(q-vec3(0,.12,.1),.068),.025); r=U(r,vec2(hair,37.));
 r=U(r,vec2(sdTor((q-vec3(0,.1,.078)).xzy,.05,.012),34.));
 vec3 ey=vec3(abs(q.x)-.045,q.y-.012,q.z+.12);
 r=U(r,vec2(mix(sdS(ey,.017), sdCap(vec3(ey.x,ey.y+1.1*ey.x*ey.x/.02-.006,ey.z+.006),vec3(-.018,0,0),vec3(.018,0,0),.006), P[15].z),38.));
 vec3 mo=q-vec3(0,-.055,-.117); mo.y-=mo.x*mo.x*5.; r=U(r,vec2(sdE(mo,vec3(.04,.007+.012*P[15].z,.016)),39.));
 return r;
}
vec2 map(vec3 p){
 // 墙：上沿 3.75，两侧有斜面
 float wall=max(p.z, p.y-3.75); wall=min(wall, max(p.z+.0, -p.y));
 float side=(p.x-2.05)*-.42+(p.z)*.91; side=max(side, max(p.y-3.75, 1.9-p.x)); wall=min(wall,side);
 float side2=(-p.x-2.2)*-.5+(p.z)*.87; side2=max(side2, max(p.y-3.75, p.x+2.0)); wall=min(wall,side2);
 vec2 r=vec2(wall,1.);
 r=U(r,holds(p));
 // 大造型块
 vec3 v=p-vec3(-1.35,1.75,0.); v.xy=rot(.5)*v.xy; r=U(r,vec2(max(dot(vec3(abs(v.x),abs(v.y)*.9,v.z),normalize(vec3(.6,.5,.9)))-.21,-p.z),3.));
 vec3 v2=p-vec3(1.6,2.2,.05); v2.xy=rot(-.35)*v2.xy; r=U(r,vec2(max(dot(vec3(abs(v2.x),abs(v2.y),v2.z),normalize(vec3(.55,.55,.8)))-.19,-p.z+.0),4.));
 // 地上的厚垫和墙后的钢梁
 r=U(r,vec2(sdB(p-vec3(-1.3,.09,.95),vec3(1.28,.17,.95),.08),5.));
 r=U(r,vec2(sdB(p-vec3(1.32,.09,.95),vec3(1.28,.17,.95),.08),6.));
 r=U(r,vec2(sdB(p-vec3(0,3.8,.04),vec3(3.6,.06,.1),.015),7.));
 r=U(r,vec2(sdCap(vec3(mod(p.x+.9,1.8)-.9,p.y,p.z),vec3(0,3.85,-.1),vec3(0,6.,-.5),.06),7.));
 r=U(r,vec2(sdCap(p,vec3(-4.,4.6,-.3),vec3(4.,4.6,-.3),.05),7.));
 // 铃
 vec3 b=p-vec3(-.06,3.09,.12); b.xy=rot(P[15].w)*b.xy;
 r=U(r,vec2(sdCap(p,vec3(-.06,3.2,0.),vec3(-.06,3.09,.12),.018),7.));
 vec3 bl=b+vec3(0,.12,0); float bell=max(sdCone(bl,vec3(0,.07,0),vec3(0,-.07,0),.05,.11),-sdCone(bl,vec3(0,.03,0),vec3(0,-.12,0),.035,.095)); bell=max(bell,-bl.y-.075);
 r=U(r,vec2(bell*.8,8.)); r=U(r,vec2(sdS(bl+vec3(sin(P[15].w*2.)*.05,.07,0),.028),7.));
 // 目标圈
 if(P[16].w>.01){ vec3 q=p-vec3(P[16].x,P[16].y,.16); float d=length(vec2(length(q.xy)-P[16].z,q.z))-.011*P[16].w;
   float a=atan(q.y,q.x)+T*2.; d=max(d,(abs(fract(a*4./6.2832)-.5)-.36)*.1); r=U(r,vec2(d,9.)); }
 r=U(r,climber(p));
 return r;
}
Mat material(float id,vec3 p,inout vec3 n){
 Mat m=mk(vec3(.5),.6);
 if(id<1.5){ vec2 c=floor((p.xy+vec2(.62,.05))/1.24); vec3 col=lin(244,112,78); float k=mod(c.x+c.y*3.,5.); if(k<.5) col=lin(248,134,92); else if(k<1.5) col=lin(236,98,70);
   if(p.x>2.05) col=lin(250,186,56); if(p.x<-2.2) col=lin(250,186,56);
   m=mk(col*(.93+.1*vn(p*24.)),.78); m.spec=.4; vec2 f=fract((p.xy+vec2(.62,.05))/1.24)-.5; m.alb*=1.-.45*smoothstep(.492,.498,max(abs(f.x),abs(f.y)));
   vec2 g=fract(p.xy/.2)-.5; m.alb*=1.-.55*smoothstep(.1,.07,length(g));
   m.alb=mix(m.alb,vec3(.85),smoothstep(.68,.82,fbm(p*5.))*.35); m.emit=m.alb*.03; }
 else if(id<3.5) m=mk(lin(52,190,180),.6);
 else if(id<4.5) m=mk(lin(130,90,200),.6);
 else if(id<5.5){ m=mk(lin(46,74,190),.55); if(abs(p.z-1.6)<.03) m.alb=lin(230,230,240); }
 else if(id<6.5) m=mk(lin(60,92,208),.55);
 else if(id<7.5){ m=mk(lin(70,76,90),.35); m.metal=.7; }
 else if(id<8.5){ m=mk(lin(255,196,60),.18); m.metal=1.; m.emit=lin(255,190,60)*.08; }
 else if(id<9.5){ m=mk(vec3(.2),.5); m.emit=vec3(2.4,2.6,2.2); }
 else if(id<20.5) m=mk(lin(255,214,30),.5);
 else if(id<21.5) m=mk(lin(40,200,150),.5);
 else if(id<22.5) m=mk(lin(120,70,200),.5);
 else if(id<23.5) m=mk(lin(245,244,250),.5);
 else if(id<30.5) m=mk(vec3(.5),.5);
 else if(id<31.5){ m=mk(lin(236,172,128),.55); m.emit=m.alb*.05; }
 else if(id<32.5){ m=mk(lin(28,86,220),.7); m.alb*=.93+.12*vn(p*60.); vec3 d=p-P[1].xyz; if(abs(d.y+.12)<.035) m.alb=lin(250,250,252); m.emit=m.alb*.05; }
 else if(id<33.5){ m=mk(lin(36,40,56),.75); }
 else if(id<34.5){ m=mk(lin(232,40,120),.35); m.emit=m.alb*.06; }
 else if(id<35.5){ m=mk(lin(255,206,40),.7); m.alb*=.9+.2*vn(p*50.); }
 else if(id<36.5) m=mk(lin(24,24,30),.5);
 else if(id<37.5) m=mk(lin(86,44,22),.45);
 else if(id<38.5) m=mk(lin(28,20,24),.08);
 else { m=mk(lin(158,50,50),.45); vec3 q=headL(p); if(P[15].z>.5&&q.y>-.055+q.x*q.x*5.) m.alb=lin(255,246,240); }
 // 墙上沾的镁粉手印
 if(id>19.5&&id<23.5&&n.y>.3) m.alb=mix(m.alb,vec3(.8),smoothstep(.55,.75,vn(p*22.))*.6);
 return m;
}
vec3 background(vec3 rd){ vec3 c=mix(lin(196,208,226),lin(240,246,255),clamp(rd.y*1.6,0.,1.));
 vec2 v=rd.xz/max(rd.y+.25,.1); float beam=max(smoothstep(.46,.49,abs(fract(v.x*.9)-.5)),smoothstep(.46,.49,abs(fract(v.y*.9)-.5))); c=mix(c,lin(108,118,140),beam*.6*step(-.05,rd.y)); return c*1.05; }
vec3 atmos(vec3 c,float t,vec3 rd){return c;}
`;

const f = 1 / 24;
const v3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const sub = (a, b) => add(a, b, -1);
const len = (a) => Math.hypot(...a);
const nrm = (a) => { const l = len(a) || 1; return a.map((v) => v / l); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// 两节骨骼的逆向运动学：肩（根）和目标定了，弯向 pole 一侧解出肘的位置
function ik(root, target, l1, l2, pole) {
  let d = sub(target, root), L = len(d);
  const dir = nrm(d), D = clamp(L, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.004);
  const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const perp = nrm(add(pole, dir, -dot(pole, dir)));
  return { mid: add(add(root, dir, a), perp, h), end: add(root, dir, D) };
}
const grip = (i, z = 0.13) => [HOLDS[i][0], HOLDS[i][1] + 0.05, z];
const BELL = [-0.06, 2.98, 0.17];
// 每一次换点：什么时候亮圈、动身、到位、握紧
const M1 = { show: 0.3, go: 0.55, at: 1.0, grip: 1.0 + 3 * f }, M2 = { show: 1.2, go: 1.4, at: 1.85, grip: 1.93 }, M3 = { show: 2.85, go: 3.1, at: 3.62, grip: 3.62 + 2 * f }, M4 = { go: 3.9, at: 4.2, grip: 4.2 + 2 * f };
function move(t, from, to, m, out = 0.22) {
  const u = seg(t, m.go, m.at, ease.move), p = v3(from, to, u);
  p[2] += Math.sin(Math.PI * u) * out;
  p[1] += Math.sin(Math.PI * u) * 0.06;
  return p;
}
const path3 = (t, ks) => [0, 1, 2].map((i) => keys(t, ks.map(([a, p, e]) => (e ? [a, p[i], e] : [a, p[i]]))));
function pose(t) {
  const hip = path3(t, [[0, [-0.02, 1.14, 0.36]], [0.4, [-0.04, 1.1, 0.4], ease.move], [1.0, [0.08, 1.27, 0.35], ease.move], [1.4, [-0.06, 1.26, 0.37], ease.move], [2.05, [-0.02, 1.28, 0.38], ease.move], [2.2, [0.04, 1.2, 0.42], ease.move], [2.9, [0.14, 1.72, 0.36], ease.move], [3.1, [0.1, 1.7, 0.36], ease.move], [3.62, [0.02, 1.95, 0.32], ease.move], [3.95, [0.08, 1.9, 0.35], ease.move], [4.7, [0.13, 1.84, 0.4], ease.move]]);
  const chest = path3(t, [[0, [-0.04, 1.6, 0.33]], [0.4, [-0.08, 1.57, 0.36], ease.move], [1.0, [0.14, 1.75, 0.31], ease.move], [1.4, [0.02, 1.72, 0.32], ease.move], [2.05, [0.06, 1.74, 0.32], ease.move], [2.2, [0.06, 1.67, 0.34], ease.move], [2.9, [0.14, 2.18, 0.3], ease.move], [3.1, [0.12, 2.18, 0.3], ease.move], [3.62, [-0.02, 2.42, 0.28], ease.move], [3.95, [0.08, 2.36, 0.31], ease.move], [4.7, [0.17, 2.28, 0.37], ease.move]]);
  // 手脚的目标
  const handL = t < M3.go ? grip(0) : t < M4.go ? move(t, grip(0), BELL, M3, 0.3) : move(t, BELL, grip(17), M4, 0.14);   // 拍完铃落手抓住顶点
  let handR = t < M1.go ? grip(1) : move(t, grip(1), grip(4), M1, 0.26);
  if (t > 4.25) {
    const u = seg(t, 4.25, 4.65, ease.arrive), wave = Math.sin((t - 4.65) * 15) * seg(t, 4.65, 4.8);
    handR = v3(grip(4), [0.72 + wave * 0.11, 2.5 - Math.abs(wave) * 0.02, 0.62], u);
  }
  const footL = [HOLDS[2][0] + 0.02, HOLDS[2][1] + 0.12, 0.17];
  const footR = t < M2.go ? [HOLDS[3][0] - 0.02, HOLDS[3][1] + 0.12, 0.17] : move(t, [HOLDS[3][0] - 0.02, HOLDS[3][1] + 0.12, 0.17], [HOLDS[5][0] - 0.02, HOLDS[5][1] + 0.12, 0.17], M2, 0.2);
  const up = nrm(sub(chest, hip)), right = nrm([up[1], -up[0], 0]);
  const sh = (s) => add(add(chest, right, 0.2 * s), up, 0.02);
  const hp = (s) => add(hip, right, 0.1 * s);
  const aL = ik(sh(-1), handL, 0.34, 0.32, [-1, -0.55, 0.4]), aR = ik(sh(1), handR, 0.34, 0.32, [1, -0.55, 0.4]);
  // 左脚后来会离开踏点悬着
  const fl = ik(hp(-1), footL, 0.43, 0.42, [-1, 0.25, 0.5]), fr = ik(hp(1), footR, 0.43, 0.42, [1, 0.35, 0.5]);
  return { hip, chest, sL: sh(-1), eL: aL.mid, wL: aL.end, sR: sh(1), eR: aR.mid, wR: aR.end, hL: hp(-1), kL: fl.mid, aL: fl.end, hR: hp(1), kR: fr.mid, aR: fr.end };
}
function target(t) {
  for (const [m, p] of [[M1, grip(4)], [M2, [HOLDS[5][0], HOLDS[5][1], 0]], [M3, [BELL[0], BELL[1], 0]]]) {
    if (t >= m.show && t < m.grip + 0.12) {
      const a = seg(t, m.show, m.show + 0.15, ease.arrive) * (1 - seg(t, m.grip, m.grip + 0.12));
      return [p[0], p[1], 0.16 + 0.12 * (1 - seg(t, m.show, m.show + 0.25, ease.out)) - 0.04 * seg(t, m.at, m.grip), a];
    }
  }
  return [0, 0, 0, 0];
}

let S;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一镜到底', audio: null,
  shots: [{ id: '攀', from: 0, to: DUR, what: '小人按目标圈换手换脚往上爬，拍响顶上的铃，回头挥手', cam: '跟', why: '机位跟着往上抬', view: '主角', hero: '攀岩小人，占画面高六成以上' }],
  events: [{ t: M1.grip, what: '右手握住' }, { t: M2.grip, what: '右脚踩住' }, { t: 2.9, what: '蹬起' }, { t: M3.at, what: '拍响铃' }, { t: M4.grip, what: '抓住顶点' }, { t: 4.65, what: '回头挥手' }],
  async load() { S = studio(W, H, { scene: SCENE, samples: 28, farT: 30, steps: 200, stepK: 0.85 }); },
  draw(ctx, t) {
    S.shoot(ctx, t, (t) => {
      const q = pose(t);
      const turn = seg(t, 4.2, 4.6, ease.arrive);
      const gR = t < M1.go ? 1 : t < M1.grip - f ? 0 : seg(t, M1.grip - f, M1.grip + f);
      const gRr = t > 4.25 ? 1 - seg(t, 4.25, 4.4) : gR;
      const gL = t < M3.go ? 1 : t < M4.go ? 0.25 * seg(t, M3.grip - f, M3.grip + f) : seg(t, M4.grip - f, M4.grip + f);
      const hit = Math.max(0, t - M3.at), swing = t > M3.at ? Math.exp(-hit * 2.2) * Math.sin(hit * 19) * 0.75 : 0;
      const headYaw = -2.55 * turn + keys(t, [[0, 0], [M1.show, 0], [M1.show + 0.2, -0.35, ease.move], [M1.grip, -0.2], [M2.show + 0.2, -0.4, ease.move], [M2.grip, -0.3], [2.6, 0, ease.move], [M3.show + 0.25, 0.25, ease.move], [4.1, 0, ease.move]]);
      const up = nrm(sub(q.chest, q.hip)), head = add(add(q.chest, up, 0.27), [0, 0, 0.02 + 0.05 * turn], 1);
      const cy = keys(t, [[0, 1.45], [2.0, 1.55, ease.move], [3.5, 2.25, ease.move], [5.75, 2.3, ease.move]]);
      const d = keys(t, [[0, 4.95], [2.0, 4.7, ease.move], [3.5, 4.75, ease.move], [5.75, 4.3, ease.move]]);
      const az = keys(t, [[0, 0.46], [3.5, 0.34, ease.move], [5.75, 0.24, ease.move]]);
      const at = [0.02, cy, 0.1], eye = [Math.sin(az) * d, cy - 0.1, Math.cos(az) * d];
      const ring = target(t);
      return {
        eye, at, fov: 33, aper: 0.022, focus: d - 0.3,
        sunDir: [-0.28, 0.82, 0.5], sunCol: [2.6, 2.45, 2.25], sunSize: 0.09, ambUp: [0.62, 0.68, 0.84], ambDn: [0.36, 0.3, 0.3],
        fillDir: [0.75, 0.1, 0.65], fillCol: [0.34, 0.34, 0.44], rimDir: [0.8, 0.35, 0.2], rimCol: [1.2, 1.1, 1.0],
        P: [q.hip, q.chest, [...head, headYaw], q.sL, q.eL, q.wL, q.sR, q.eR, q.wR, q.hL, q.kL, q.aL, q.hR, q.kR, q.aR].map((a) => [a[0], a[1], a[2], a[3] || 0]).concat([[gL, gRr, seg(t, 4.5, 4.7), swing], ring]),
      };
    }, { exposure: 0.84, sat: 1.1, contrast: 0.16 });
  },
};
