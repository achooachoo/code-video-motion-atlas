// 102 表情混合与目光：正午的白墙下，墨绿铸铁邮筒正打瞌睡。一架纸飞机掠过——
// 眼珠先转过去，三帧后铁眉毛抬起来，投信口再慢慢弯成笑；飞机盘上右边蓝天停住，又一头扎进它嘴里。
import { clamp, lerp, seg, keys, ease, spring } from '/kit/lib.js';
import { engine, scene, lens, V, hex, euler, rot } from '/film/eng.js';

const W = 1920, H = 1080, FPS = 24, N = 144;
const RB = 0.42; // 筒身半径
const MY = 1.105, EY = 1.43, EX = 0.145, ER = 0.122, EZ = 0.355; // 嘴高、眼高、眼距、眼半径、眼深
const BX = -0.34; // 邮筒站的位置

// ---------- 纸飞机的航线（帧, 位置） ----------
const PATH = [
  [8, [-2.1, 0.72, 0.9]], [20, [-1.22, 0.93, 0.92]], [31, [-0.62, 0.86, 1.12]], [42, [0.14, 0.99, 1.14]], [52, [0.62, 1.34, 1.04]],
  [62, [0.74, 1.68, 0.92]], [70, [0.7, 1.75, 0.9]], [78, [0.62, 1.71, 0.94]], [86, [0.42, 1.52, 1.18]], [92, [0.1, 1.24, 1.2]],
  [98, [-0.23, 1.11, 0.9]], [102, [-0.33, 1.11, 0.56]], [106, [-0.4, 1.11, 0.1]], [112, [-0.42, 1.11, 0.05]],
];
function path(f) {
  const n = PATH.length;
  if (f <= PATH[0][0]) return PATH[0][1];
  if (f >= PATH[n - 1][0]) return PATH[n - 1][1];
  let i = 0; while (f > PATH[i + 1][0]) i++;
  const [t1, p1] = PATH[i], [t2, p2] = PATH[i + 1], u = (f - t1) / (t2 - t1), h = t2 - t1;
  const tan = (k) => { const a = PATH[Math.max(0, k - 1)], b = PATH[Math.min(n - 1, k + 1)]; return V.mul(V.sub(b[1], a[1]), 1 / (b[0] - a[0])); };
  const m1 = tan(i), m2 = tan(i + 1), u2 = u * u, u3 = u2 * u;
  return p1.map((v, k) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m1[k] + (-2 * u3 + 3 * u2) * p2[k] + (u3 - u2) * h * m2[k]);
}
// 飞机朝向：机头跟着速度走，停在高处时放慢翻身
function planeBasis(f) {
  const dir = (g) => V.sub(path(g + 1.5), path(g - 1.5));
  let fwd = [0, 0, 0];
  for (let k = -3; k <= 3; k++) { const d = dir(f + k); fwd = V.add(fwd, V.mul(d, 1 - Math.abs(k) / 4)); }
  // 停顿段：机头从右上慢慢压回镜头这边
  const stall = seg(f, 60, 68) * (1 - seg(f, 80, 88));
  if (stall > 0) { const hold = keys(f, [[64, [0.9, 0.35, -0.1]], [74, [0.35, 0.3, 0.85], ease.glide], [83, [-0.75, -0.05, 0.6], ease.glide]]); fwd = V.lerp(V.norm(fwd), V.norm(hold), stall); }
  const into = seg(f, 95, 100); fwd = V.lerp(V.norm(fwd), V.norm([-0.62, -0.06, -0.79]), into);
  fwd = V.norm(fwd);
  const acc = V.sub(dir(f + 3), dir(f - 3));
  let side = V.norm(V.cross(fwd, [0, 1, 0])), up = V.cross(side, fwd);
  const bank = clamp(V.dot(acc, side) * 4.5, -0.9, 0.9) * (1 - into) + Math.sin(f * 0.42) * 0.06 * (1 - into) - 0.42 * (1 - into) * (1 - seg(f, 90, 96)) + 0.5 * into;
  const c = Math.cos(bank), s = Math.sin(bank);
  [up, side] = [V.add(V.mul(up, c), V.mul(side, s)), V.sub(V.mul(side, c), V.mul(up, s))];
  return [fwd, up, side];
}

// ---------- 表情曲线 ----------
const eyesOn = (f) => ease.arrive(seg(f, 20, 23));                 // 眼珠 3 帧到位
const browUp = (f) => (f < 23 ? 0 : spring((f - 23) / FPS, 3.4, 0.55)); // 眉毛晚 3 帧
const smileK = (f) => ease.move(seg(f, 26, 34));                    // 嘴角再用 8 帧

function state(f) {
  const t = f / FPS;
  const P = path(f);
  // 身体：被飞机带着偏一点，慢眼睛 6 帧；吞下纸飞机时一墩一弹
  const lag = path(f - 6), look = seg(f, 26, 36) * (1 - seg(f, 100, 108));
  const gulp = f < 105 ? 0 : Math.exp(-(f - 105) / 7) * Math.sin((f - 105) * 0.72);
  const lean = -clamp((lag[0] - BX) * 0.035, -0.05, 0.05) * look + (f > 104 ? gulp * 0.012 : 0);
  const tilt = keys(f, [[0, 0.01], [17, 0.075, ease.glide], [20, 0.07], [24, -0.022, ease.arrive], [30, -0.018], [86, -0.008], [97, 0.02, ease.move], [104, -0.03, ease.arrive], [116, 0, ease.move]]);
  const squash = gulp * 0.045 + seg(f, 97, 102) * (1 - seg(f, 103, 106)) * -0.02;
  const q = euler(tilt, 0, lean);
  const world = (v) => V.add(rot(q, [v[0], v[1] * (1 - squash), v[2]]), [BX, 0, 0]);

  // 眼睛：瞌睡时向下，看到飞机后两只眼各自瞄准同一个点，限制行程
  const eyeW = [world([-EX, EY, EZ]), world([EX, EY, EZ])];
  const rest = V.norm([0.04, -0.3, 1]);
  const back = V.norm([0.02, -0.04, 1]);
  const gaze = eyeW.map((e, i) => {
    let d = V.norm(V.sub(P, e));
    const ang = Math.acos(clamp(d[2], -1, 1)), max = 0.66;
    if (ang > max) { const r = Math.hypot(d[0], d[1]) || 1; d = [(d[0] / r) * Math.sin(max), (d[1] / r) * Math.sin(max), Math.cos(max)]; }
    d = V.norm(V.lerp(rest, d, eyesOn(f)));
    d = V.norm(V.lerp(d, back, ease.move(seg(f, 126, 129))));
    return d;
  });
  // 上眼皮盖住多少：0 全开，1 全闭
  let lid = keys(f, [[0, 0.42], [6, 0.52], [16, 0.93, ease.glide], [20, 0.9], [24, 0.04, ease.arrive], [30, 0.12, ease.move], [90, 0.1], [97, 0.0, ease.arrive], [104, 0.02], [109, 1.0, ease.arrive], [124, 1.0], [130, 0.3, ease.move], [134, 0.34], [137, 0.95, ease.arrive], [140, 0.3, ease.move]]);
  let low = keys(f, [[0, 0.1], [20, 0.12], [26, 0.0], [34, 0.16, ease.move], [96, 0.0], [105, 0.05], [110, 1.0, ease.arrive], [124, 1.0], [130, 0.3, ease.move]]);
  const happy = ease.arrive(seg(f, 107, 111)) * (1 - ease.move(seg(f, 124, 130)));

  // 眉毛
  const bu = browUp(f) * (1 - 0.45 * seg(f, 124, 132)) + 0.25 * seg(f, 92, 98) * (1 - seg(f, 104, 110));
  const drowsy = 1 - seg(f, 22, 26);

  // 嘴：平 → 笑 → 张大接信 → 抿住大笑
  const sm = smileK(f);
  const smile = lerp(-0.022, 0.078, sm) - 0.07 * ease.move(seg(f, 90, 96)) * (1 - ease.arrive(seg(f, 104, 108))) + 0.026 * happy;
  const open = keys(f, [[0, 0.011], [9, 0.011], [16, 0.036, ease.glide], [21, 0.012, ease.move], [26, 0.011], [34, 0.026, ease.move], [88, 0.024], [97, 0.092, ease.arrive], [103, 0.088], [106, 0.006, ease.arrive], [112, 0.036, ease.move], [128, 0.028]]);
  const wide = 0.222 + 0.018 * sm - 0.03 * seg(f, 90, 96) * (1 - seg(f, 104, 108));

  const flag = f < 111 ? 0 : spring((f - 111) / FPS, 2.6, 0.36);
  return { f, t, P, q, world, lean, tilt, squash, gaze, lid, low, happy, bu, drowsy, smile, open, wide, flag };
}

// ---------- 场景 ----------
const GLSL = `
float sdTri(vec3 p,vec3 a,vec3 b,vec3 c){ vec3 ba=b-a,pa=p-a,cb=c-b,pb=p-b,ac=a-c,pc=p-c,n=cross(ba,ac);
  return sqrt( (sign(dot(cross(ba,n),pa))+sign(dot(cross(cb,n),pb))+sign(dot(cross(ac,n),pc))<2.) ?
    min(min(dot(ba*clamp(dot(ba,pa)/dot(ba,ba),0.,1.)-pa,ba*clamp(dot(ba,pa)/dot(ba,ba),0.,1.)-pa),
    dot(cb*clamp(dot(cb,pb)/dot(cb,cb),0.,1.)-pb,cb*clamp(dot(cb,pb)/dot(cb,cb),0.,1.)-pb)),
    dot(ac*clamp(dot(ac,pc)/dot(ac,ac),0.,1.)-pc,ac*clamp(dot(ac,pc)/dot(ac,ac),0.,1.)-pc)) : dot(n,pa)*dot(n,pa)/dot(n,n)); }
float sdRBox(vec3 p,vec3 b,float r){ vec3 d=abs(p)-b+r; return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-r; }
float sdCyl(vec3 p,float r,float h,float e){ vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e; return length(max(d,0.))+min(max(d.x,d.y),0.)-e; }
// 世界坐标 → 邮筒自己的坐标
vec3 toBox(vec3 p){ vec3 v=p-vec3(${BX},0.,0.); float cz=cos(K[0].x), sz=sin(K[0].x); v.xy=mat2(cz,-sz,sz,cz)*v.xy; float cx=cos(K[0].y), sx=sin(K[0].y); v.yz=mat2(cx,-sx,sx,cx)*v.yz; v.y/=(1.-K[0].z); return v; }
// 投信口在筒面上的二维距离：x 是弧长，y 是高度
float mouth2d(vec3 q){ float x=atan(q.x,q.z)*${RB}, w=K[1].z; float u=clamp(x,-w,w)/w; float yc=${MY}+K[1].x*(u*u-.42);
  float taper=K[1].y*(1.-.5*u*u*u*u); float dx=max(abs(x)-w,0.); float dy=q.y-yc-2.*K[1].x*u*dx/w; return length(vec2(dx,dy))-taper; }
float box3(vec3 p, out int m){
  vec3 q=toBox(p); float bd=length(q.xz)-.62; if(bd>.1) return bd;
  float rr=length(q.xz);
  float body=sdCyl(q-vec3(0,.92,0),${RB},.82,.012); m=1;
  float foot=sdCyl(q-vec3(0,.09,0),.485,.09,.02); body=min(body,foot);
  float band=min(length(vec2(rr-${RB},q.y-.82))-.022, length(vec2(rr-${RB},q.y-1.735))-.03); body=min(body,band);
  float cap=sdCyl(q-vec3(0,1.775,0),.485,.028,.02); body=min(body,cap);
  vec3 e=vec3(.46,.2,.46); vec3 d=q-vec3(0,1.795,0); float k0=length(d/e), k1=length(d/(e*e)); float dome=max(k0*(k0-1.)/k1, 1.795-q.y); body=min(body,dome);
  body=min(body,length(q-vec3(0,2.035,0))-.05);
  // 取信门
  float ang=atan(q.x,q.z)*${RB};
  float door=max(length(max(abs(vec2(ang,q.y-.5))-vec2(.2,.215),0.))-.03, abs(rr-${RB})-.012); body=min(body,door);
  // 投信口：先挖洞，再镶黄铜框
  float m2=mouth2d(q);
  float hole=max(m2, ${RB}-.13-rr); hole=max(hole,-q.z);
  body=max(body,-hole);
  float rim=max(abs(m2-.018)-.019, abs(rr-${RB}-.004)-.022); rim=max(rim,-q.z)-.004;
  if(rim<body){ body=rim; m=2; }
  if(m==1 && m2<.006 && rr<${RB}-.02) m=3;
  // 钥匙孔
  float key=max(length(vec2(ang-.12,q.y-.55))-.022, abs(rr-${RB}-.014)-.008); if(key<body){body=key;m=2;}
  // 眼睛和眼皮
  for(int s=Z;s<2;s++){
    vec3 c=vec3(s==0?${-EX}:${EX}, ${EY}, ${EZ}); vec3 v=q-c;
    float eye=length(v)-${ER}; if(eye<body){ body=eye; m=s==0?4:5; }
    float ring=length(vec2(length(v.xy)-${ER}-.008, v.z-.055))-.016; if(ring<body){ body=ring; m=2; }
    float x=v.x/${ER}, hap=K[2].z;
    float upCut=mix(${ER}*1.02, -.012, K[2].x) + hap*(.05-.062*x*x*1.4);
    float loCut=mix(${ER}*1.02, .012, K[2].y) - hap*(.075-.062*x*x*1.4);
    float shell=length(v)-${ER}-.013;
    float upLid=max(shell, (upCut - (v.y*.93+v.z*.12 - (s==0?-1.:1.)*v.x*K[2].w))*.8);
    float loLid=max(shell, (loCut - (-v.y*.95+v.z*.1))*.8);
    float lids=min(upLid,loLid); if(lids<body){ body=lids; m=9; }
  }
  return body; }
float plane3(vec3 p){
  vec3 v=p-K[3].xyz; float bd=length(v)-.34; if(bd>.05) return bd;
  vec3 q=vec3(dot(v,K[4].xyz),dot(v,K[5].xyz),dot(v,K[6].xyz))/K[3].w;
  vec3 n=vec3(.25,0,0), r=vec3(-.2,.012,.012), t=vec3(-.2,.04,.175), k=vec3(-.19,-.085,0);
  float d=min(sdTri(q,n,r,t), sdTri(q,n,r*vec3(1,1,-1),t*vec3(1,1,-1)));
  d=min(d, min(sdTri(q,n,r,k), sdTri(q,n,r*vec3(1,1,-1),k)));
  return (d-.0042)*K[3].w; }
float potAndFlowers(vec3 p, out int m){
  vec3 q=p-vec3(1.2,.62,.34); float bd=length(q-vec3(0,.1,0))-.5; m=10; if(bd>.05) return bd;
  float taper=.17+q.y*.22; float d=sdCyl(q,taper,.15,.01); d=min(d, sdCyl(q-vec3(0,.15,0),.22,.028,.01));
  float leaf=1e5, fl=1e5;
  for(int i=Z;i<9;i++){ float fi=float(i); vec3 o=vec3(sin(fi*2.4)*.15, .24+.07*sin(fi*1.7), cos(fi*2.4)*.13);
    vec3 a=q-o; float l=length(a*vec3(1,1.9,1))-.085; l+=sin(a.x*70.)*sin(a.z*70.)*.006; leaf=min(leaf,l*.55); }
  for(int i=Z;i<6;i++){ float fi=float(i); vec3 o=vec3(sin(fi*2.9+.4)*.15, .37+.075*sin(fi*2.2), cos(fi*2.9+.4)*.11);
    vec3 a=q-o; float l=length(a)-.052; l+=sin(a.x*120.)*sin(a.y*120.)*sin(a.z*120.)*.012; fl=min(fl,l*.6); }
  if(leaf<d){ d=leaf; m=11; } if(fl<d){ d=fl; m=12; }
  return d; }
float wallD(vec3 p, out int m){
  m=20;
  // 左边高、右边矮的院墙，右上露出蓝天
  float low=sdRBox(p-vec3(2.6,.72,-1.05),vec3(3.4,.96,.16),.02);
  float high=sdRBox(p-vec3(-2.9,1.2,-1.05),vec3(2.55,2.2,.16),.02);
  float d=min(low,high);
  float cope=sdRBox(p-vec3(2.9,1.705,-1.02),vec3(3.25,.045,.24),.035);
  if(cope<d){ d=cope; m=21; }
  // 窗
  vec3 w=p-vec3(-1.32,1.62,-.9);
  float hole=sdRBox(w,vec3(.27,.4,.2),.01); if(-hole>d){ d=-hole; m=22; }
  float glass=sdRBox(w+vec3(0,0,.2),vec3(.28,.41,.02),0.); if(glass<d){ d=glass; m=23; }
  float frame=min(sdRBox(w+vec3(0,0,.14),vec3(.012,.4,.02),.004), sdRBox(w+vec3(0,0,.14),vec3(.27,.012,.02),.004)); if(frame<d){ d=frame; m=20; }
  float sh=sdRBox(vec3(abs(w.x)-.43,w.y,w.z+.01),vec3(.14,.42,.025),.01); if(sh<d){ d=sh; m=24; }
  float sill=sdRBox(w-vec3(0,-.445,.02),vec3(.34,.035,.09),.012); if(sill<d){ d=sill; m=21; }
  float ground=p.y; if(ground<d){ d=ground; m=25; }
  return d; }
float world(vec3 p, out int mm){
  int m1=20, m2=1, m3=10;
  float d=wallD(p,m1); mm=m1;
  float b=box3(p,m2); if(b<d){ d=b; mm=m2; }
  float pl=plane3(p); if(pl<d){ d=pl; mm=30; }
  float po=potAndFlowers(p,m3); if(po<d){ d=po; mm=m3; }
  return d; }
vec3 sky(vec3 rd){ float h=clamp(rd.y*2.2+.12,0.,1.); vec3 c=mix(vec3(.36,.6,.82), vec3(.035,.17,.50), pow(h,.8));
  vec2 u=rd.xy/max(-rd.z,.2); float cl=fbm(vec3(u*vec2(3.2,7.),1.3)); c=mix(c,vec3(.86,.88,.9), smoothstep(.54,.8,cl)*.85*smoothstep(.0,.12,rd.y));
  return c; }
vec3 bg(vec3 ro, vec3 rd){ return sky(rd); }
vec3 env(vec3 d, float rough){
  vec3 s=mix(vec3(.55,.72,.95), vec3(.08,.26,.66), clamp(d.y,0.,1.));
  vec3 wall=vec3(.82,.79,.72)*.75, gnd=vec3(.34,.27,.19);
  vec3 c = d.y<0. ? mix(wall,gnd,clamp(-d.y*3.,0.,1.)) : mix(wall,s,clamp(d.y*4.-.3,0.,1.));
  c=mix(c, s, clamp(d.z*1.5,0.,1.)*step(0.,d.y));
  // 太阳那一侧的大亮斑和门廊里的暗处，让漆面有明暗分界
  c+=vec3(2.6,2.5,2.2)*smoothstep(.93,.985,dot(d,normalize(vec3(.55,.62,.56))))*(1.-rough);
  c*=1.-.55*smoothstep(.2,.9,-d.x)*step(0.,d.z);
  return c; }
void surf(int mat, vec3 p, vec3 q, inout vec3 n, inout vec3 alb, inout float rough, inout float metal, inout float emit){
  if(mat==20){ float g=fbm(p*vec3(3.,3.,3.)); alb=vec3(.80,.76,.67)*(.9+.14*g);
    alb*=mix(vec3(.82,.76,.62),vec3(1),smoothstep(.0,.75,p.y+.15*fbm(p*7.)));
    vec3 e=vec3(.012,0,0); float s=24.; float h0=fbm(p*s); vec3 gr=vec3(fbm((p+e.xyy)*s)-h0, fbm((p+e.yxy)*s)-h0, fbm((p+e.yyx)*s)-h0);
    n=normalize(n-gr*.55); rough=.95; }
  else if(mat==21){ alb=vec3(.52,.20,.09)*(.8+.4*fbm(p*9.)); float j=abs(fract(p.x*4.6)-.5); alb*=mix(.6,1.,smoothstep(.44,.5,1.-j)); rough=.75; }
  else if(mat==22){ alb=vec3(.5,.47,.4); rough=.9; }
  else if(mat==23){ alb=vec3(.02,.035,.06); rough=.12; }
  else if(mat==24){ float sl=fract(p.y*17.); alb=vec3(.025,.16,.40)*(.75+.35*smoothstep(.0,.5,sl)); n=normalize(n+vec3(0,(sl-.5)*.55,0)); rough=.5; }
  else if(mat==25){ vec2 c=floor(p.xz*2.6); alb=vec3(.38,.3,.21)*(.75+.45*hash21(c)); rough=.9; }
  else if(mat==1){ vec3 b=toBox(p); float wear=fbm(b*14.);
    alb=vec3(.012,.135,.072)*(.86+.3*fbm(b*3.5));
    // 底座和凸棱边上磨出一点锈色
    float edge=smoothstep(.62,.75,wear)*(smoothstep(.32,.05,b.y)+.6*smoothstep(.025,.0,abs(b.y-.82)-.015));
    alb=mix(alb,vec3(.16,.07,.028),clamp(edge,0.,1.)); rough=mix(.2,.7,clamp(edge,0.,1.));
    n=normalize(n+(vec3(vnoise(b*46.),vnoise(b*46.+7.),vnoise(b*46.+13.))-.5)*.035); }
  else if(mat==2){ alb=vec3(.82,.55,.19); metal=1.; rough=.28; }
  else if(mat==3){ alb=vec3(.006,.008,.006); rough=1.; }
  else if(mat==4||mat==5){ vec3 b=toBox(p); vec3 c=vec3(mat==4?${-EX}:${EX}, ${EY}, ${EZ}); vec3 v=normalize(b-c);
    vec3 g=mat==4?K[7].xyz:K[8].xyz; float a=acos(clamp(dot(v,g),-1.,1.));
    alb=vec3(.86,.85,.79); rough=.12;
    float ir=.47, pu=K[7].w;
    if(a<ir){ float rim=smoothstep(ir-.09,ir,a); vec3 t=normalize(cross(g,vec3(0,1,0))), bi=cross(t,g); float th=atan(dot(v,bi),dot(v,t));
      alb=mix(vec3(.30,.13,.025),vec3(.09,.035,.006),rim)*(.8+.45*vnoise(vec3(th*11.,a*9.,3.))); }
    alb=mix(alb,vec3(.006),smoothstep(pu+.02,pu-.02,a));
    alb=mix(alb,alb*.3,smoothstep(.05,0.,abs(a-ir))*.8);
    // 眼神光：固定朝右上的太阳
    vec3 hl=normalize(g+vec3(.20,.26,0.)); float s=smoothstep(.135,.105,acos(clamp(dot(v,hl),-1.,1.)));
    vec3 hl2=normalize(g+vec3(-.2,-.16,0.)); s=max(s,.55*smoothstep(.06,.04,acos(clamp(dot(v,hl2),-1.,1.))));
    emit=0.; alb=mix(alb,vec3(1.),s); if(s>0.) emit=s*.8; }
  else if(mat==9){ alb=vec3(.010,.115,.062); rough=.22;
    // 眼皮边上一道深色睫线：闭眼时它就是两道弯弯的笑眼
    vec3 b=toBox(p); float sd=b.x<0.?0.:1.; vec3 v=b-vec3(sd<.5?${-EX}:${EX}, ${EY}, ${EZ}); float x=v.x/${ER}, hap=K[2].z;
    float upCut=mix(${ER}*1.02, -.012, K[2].x) + hap*(.05-.062*x*x*1.4);
    float du=v.y*.93+v.z*.12-upCut;
    float line=smoothstep(.020,.010,abs(du-.006))*step(.04,v.z);
    alb=mix(alb,vec3(.004),line); rough=mix(rough,.6,line); }
  else if(mat==10){ alb=vec3(.52,.17,.07)*(.85+.3*fbm(p*14.)); rough=.8; }
  else if(mat==11){ alb=mix(vec3(.02,.09,.01),vec3(.08,.22,.02),vnoise(p*28.)); rough=.6; }
  else if(mat==12){ alb=mix(vec3(.55,.012,.008),vec3(.85,.09,.04),vnoise(p*60.)); rough=.55; }
  else if(mat==30){ vec3 v=p-K[3].xyz; vec3 b=vec3(dot(v,K[4].xyz),dot(v,K[5].xyz),dot(v,K[6].xyz))/K[3].w;
    alb=vec3(.90,.89,.85); float crease=smoothstep(.006,.0,abs(abs(b.z)-.012-(.25-b.x)*.11)); alb*=1.-.18*crease;
    alb*=1.-.12*smoothstep(.004,.0,abs(abs(b.z)-(.25-b.x)*.29)); rough=.7; emit=.06; }
}
void finish(int mat, vec3 p, vec3 rd, vec3 n, inout vec3 col){
  if(mat==30) col+=vec3(.10,.11,.13);   // 纸薄，背光面也透一点亮
}`;

let E;
export default {
  w: W, h: H, fps: FPS, dur: N / FPS, kind: 'film',
  shots: [{ id: 's1', from: 0, to: N / FPS, what: '正午白墙前的墨绿邮筒，纸飞机掠过后钻进投信口', hero: '邮筒的脸', cam: '固定，平视略仰', why: '机位不动，眼、眉、嘴谁先动一眼看得清' }],
  events: [
    { t: 20 / FPS, what: '眼珠 3 帧转向纸飞机' }, { t: 23 / FPS, what: '眉毛抬起' }, { t: 26 / FPS, what: '嘴角 8 帧弯起' },
    { t: 66 / FPS, what: '飞机悬在右上，三者定住' }, { t: 105 / FPS, what: '纸飞机钻进投信口' }, { t: 111 / FPS, what: '小红旗弹起' },
  ],
  async load() { E = engine(W, H, { glsl: GLSL, max: 40 }); },
  draw(ctx, t) {
    const f = t * FPS, s = state(f);
    const S = scene();
    const green = hex('#1d6a48'), iron = hex('#141716'), brass = hex('#c99a3f'), red = hex('#d3301c');
    // 铁眉毛：三段弧，跟着筒面走
    for (const side of [-1, 1]) {
      const up = s.bu * 0.075, dz = s.drowsy * 0.012;
      const worry = 0.028 * seg(f, 92, 98) * (1 - seg(f, 104, 108));
      const pts = [0, 0.33, 0.66, 1].map((u) => {
        const x = side * lerp(0.045, 0.262, u);
        const arch = Math.sin(u * Math.PI) * (0.016 + 0.034 * s.bu);
        const y = 1.578 - dz + up + arch + (u - 0.5) * (-0.012 * s.drowsy - 0.022 * s.happy) + worry * (0.6 - u);
        const z = Math.sqrt(Math.max(0, (RB + 0.03) ** 2 - x * x));
        return s.world([x, y, z]);
      });
      for (let i = 0; i < 3; i++) S.cap(pts[i], pts[i + 1], [0.021, 0.027, 0.023][i], [0.027, 0.023, 0.014][i], iron, { rough: 0.3, k: 0.008 });
    }
    // 小红旗：吞下信以后翻起来
    const piv = s.world([0.4, 1.18, 0.2]);
    let a = lerp(2.55, 0.06, s.flag); if (a < 0.06) a = 0.06 + (0.06 - a) * 0.4; // 撞到限位弹回来
    const dir = [Math.sin(a) * 0.9, Math.cos(a), Math.sin(a) * 0.2];
    const tip = V.add(piv, V.mul(V.norm(dir), 0.33));
    S.sph(piv, 0.036, brass, { metal: 1, rough: 0.3 });
    S.cap(piv, tip, 0.013, 0.013, brass, { metal: 1, rough: 0.3 });
    // 旗面绕着旗杆转半圈，翻起来的过程中一直连着
    const nd = V.norm(dir), per = V.norm([Math.cos(a), -Math.sin(a) * 0.9, 0]), psi = Math.PI * (1 - clamp(s.flag, 0, 1));
    const out = V.norm(V.add(V.mul(per, Math.cos(psi)), V.mul(V.norm(V.cross(nd, per)), Math.sin(psi))));
    const yaw = Math.atan2(-out[2], Math.hypot(out[0], out[1]));
    S.box(V.add(V.add(tip, V.mul(nd, -0.055)), V.mul(out, 0.075)), [0.07, 0.052, 0.009], euler(0, yaw * Math.sign(out[0] || 1), -a), 0.006, red, { rough: 0.3 });

    const cam = lens([0.2, 1.16, 3.62], [0.11, 1.37, 0], 25.5);
    const [fwd, up, side] = planeBasis(f);
    const K = [
      [-0, 0, 0, 0], [s.smile, s.open, s.wide, 0], [s.lid, s.low, s.happy, 0.0], [...s.P, 1.08], [...fwd, 0], [...up, 0], [...side, 0],
      [...s.gaze[0], keys(f, [[0, 0.21], [20, 0.21], [24, 0.25, ease.arrive], [34, 0.22], [88, 0.2], [98, 0.27], [130, 0.22]])], [...s.gaze[1], 0],
    ];
    K[0] = [s.lean, s.tilt, s.squash, 0];
    E.draw(ctx, S, cam, {
      sunDir: [0.56, 0.72, 0.52], sunCol: [1.75, 1.63, 1.42], skyCol: [0.36, 0.45, 0.64], gndCol: [0.34, 0.26, 0.17], filDir: [-0.7, 0.1, 0.6], filCol: [0.07, 0.08, 0.1],
      shK: 26, K, vignette: 0.22, grain: 0.012, exposure: 1.0,
    }, f);
  },
};
