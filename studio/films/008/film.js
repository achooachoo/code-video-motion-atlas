// 008 待机呼吸：工作台上打盹的小机器人，胸口一起一伏；一颗螺丝滚到脚边，它睁一只眼看看，踢回去，接着睡。首尾能接上。
import { engine } from '/film/rm.js';
import { seg, ease, clamp, lerp } from '/kit/lib.js';

const DUR = 6.0, BREATH = 3.0;                   // 两个整呼吸正好装满
const T_HIT = 2.25, T_KICK = 3.95;

const at = (t) => (2 * Math.PI * t) / BREATH;
const bell = (t, a, b, c, d) => seg(t, a, b, ease.glide) * (1 - seg(t, c, d, ease.glide));

// 螺丝：头大杆细，滚起来走弧线
function screw(t) {
  if (t < 0.9 || t > 5.3) return { x: -5, z: 1, yaw: 0, roll: 0 };
  let x, z, roll;
  if (t < T_HIT) { const u = (t - 0.9) / (T_HIT - 0.9), e = 1 - (1 - u) ** 1.7; x = lerp(-3.3, -0.66, e); z = 0.90 - 0.22 * Math.sin(e * 2.4); roll = (x + 3.3) / 0.155; }
  else if (t < T_KICK) { const a = t - T_HIT, b = 0.17 * Math.sin(Math.min(a * 7, Math.PI)) + 0.05 * (1 - Math.exp(-a * 5)); x = -0.66 - b; z = 0.90 - 0.22 * Math.sin(2.4); roll = 2.64 / 0.155 - b / 0.155; }
  else { const a = t - T_KICK, d = 3.2 * a + 0.6 * a * a; x = -0.71 - d; z = 0.90 - 0.22 * Math.sin(2.4) + 0.14 * d; roll = 2.59 / 0.155 - d / 0.155; }
  return { x, z, yaw: 0.16 * (x + 0.66) - 0.90, roll };
}

function pose(t) {
  const br = Math.sin(at(t) - Math.PI / 2) * 0.5 + 0.5;                 // 0 呼尽，1 吸满
  const peek = bell(t, 2.55, 2.80, 4.30, 4.70), both = bell(t, 3.20, 3.34, 4.15, 4.45);
  const look = bell(t, 2.70, 3.15, 4.20, 4.80);
  const flinch = t > T_HIT ? Math.exp(-(t - T_HIT) * 7) * Math.sin((t - T_HIT) * 20) * (1 - seg(t, 3, 3.3)) : 0;
  const kick = bell(t, T_KICK - 0.30, T_KICK - 0.14, T_KICK - 0.12, T_KICK + 0.02) * -0.4 + bell(t, T_KICK - 0.10, T_KICK + 0.03, T_KICK + 0.12, T_KICK + 0.55);
  const wob = t > 2.7 && t < 5.9 ? Math.exp(-(t - 2.7) * 1.3) * Math.sin((t - 2.7) * 11) * (1 - seg(t, 5.3, 5.9)) : 0;
  return {
    br,
    pitch: lerp(0.20 - 0.05 * br, 0.17, look) + 0.035 * flinch,
    yaw: 0.04 * Math.sin(at(t) * 0.5) * (1 - look) - 0.42 * look,
    roll: 0.09 * (1 - look) - 0.10 * look + 0.02 * Math.sin(at(t) - 1.2),
    eyeL: clamp(peek - 0.0) * (1 - bell(t, 3.62, 3.68, 3.70, 3.78)), eyeR: both * (1 - bell(t, 3.62, 3.68, 3.70, 3.78)),
    gx: -0.040 * look, gy: -0.028 * look,
    kick,
    ant: 0.10 * Math.sin(at(t) - 2.0) + 0.45 * wob + 0.12 * flinch,
    glow: 0.45 + 0.55 * br + 0.4 * look,
  };
}

const scene = `
const float BY=.0;
vec3 headL(vec3 p){ vec4 A=U[0]; vec3 q=p-vec3(0.,.80+A.x*.035,.02);      // 脖子处转
  q.xz=rot(-A.z)*q.xz; q.yz=rot(-A.y)*q.yz; q.xy=rot(-A.w)*q.xy; q.y-=.43; return q; }
vec3 footL(vec3 p,float sx){ vec3 q=p-vec3(sx*.27,.115,.34); if(sx<0.){ q.yz=rot(U[3].y*.20)*q.yz; q.x+=U[3].y*.10; q.z-=U[3].y*.12; q.y-=max(U[3].y,0.)*.07; } return q-vec3(0.,.01,.26); }
vec2 botD(vec3 p){ vec4 A=U[0]; float br=A.x;
  vec3 b=p-vec3(0.,.47,0.); b.y-=br*.014; b.x/=1.+br*.022; b.z/=1.+br*.030; b.y/=1.+br*.028;
  float body=sdB(b,vec3(.39,.34,.30),.22);
  vec2 m=vec2(body,1.);
  float belt=sdB(p-vec3(0.,.17,0.),vec3(.34,.075,.26),.07); m=U2(m,vec2(belt,2.));
  m=U2(m,vec2(sdCyl((p-vec3(0.,.83+br*.03,.02)),.13,.07,.02),3.));
  for(int i=0;i<2;i++){ float sx=i==0?-1.:1.;
    vec3 sh=vec3(sx*.45,.66+br*.022,.02), el=vec3(sx*.60,.40+br*.012,.14), ha=vec3(sx*.54,.14,.40);
    m=U2(m,vec2(sdCap(p,sh,el,.078),3.));
    m=U2(m,vec2(sdCap(p,el,ha,.082),1.));
    m=U2(m,vec2(length(p-sh)-.11,2.));
    m=U2(m,vec2(sdE(p-ha-vec3(0,-.02,.05),vec3(.11,.095,.12)),2.));
    vec3 f=footL(p,sx);
    m=U2(m,vec2(sdCap(p,vec3(sx*.20,.17,.10),footL(vec3(0),sx)*-1.+vec3(0,0,-.10),.085),3.));
    m=U2(m,vec2(sdB(f,vec3(.165,.12,.20),.11),1.));
    m=U2(m,vec2(sdB(f-vec3(0,-.01,.19),vec3(.13,.09,.035),.03),2.));
  }
  vec3 h=headL(p);
  float head=sdB(h,vec3(.54,.40,.38),.24);
  head=smax(head,-sdB(h-vec3(0,-.01,.42),vec3(.43,.29,.08),.14),.02);
  m=U2(m,vec2(head,1.));
  m=U2(m,vec2(sdB(h-vec3(0,-.01,.315),vec3(.425,.285,.035),.035),4.));
  vec3 e=h; e.x=abs(e.x); m=U2(m,vec2(sdCyl((e-vec3(.56,0,0)).yxz,.14,.05,.03),2.));
  m=U2(m,vec2(sdCyl((e-vec3(.615,0,0)).yxz,.065,.02,.012),3.));
  vec3 an=h-vec3(.14,.40,0.); an.xy=rot(U[3].x*clamp(an.y/.3,0.,1.))*an.xy;
  m=U2(m,vec2(sdCap(an,vec3(0),vec3(0,.25,0),.018),3.));
  m=U2(m,vec2(length(an-vec3(0,.29,0))-.062,5.));
  return m; }
vec2 screwD(vec3 p){ vec4 S=U[2]; vec3 q=p-vec3(S.x,.165,S.y); q.xz=rot(-S.z)*q.xz;   // 轴沿 z，横着滚
  q.xy=rot(S.w)*q.xy;
  vec3 h=q-vec3(0,0,.17);
  float head=sdCyl(h.xzy,.165,.055,.025);
  head=max(head,-max(abs(h.x)-.028,.020-h.z));
  head=max(head,-max(abs(h.y)-.028,.020-h.z));
  float r=length(q.xy);
  float shaft=max(r-.060-.011*sin(q.z*95.+atan(q.y,q.x))*step(q.z,.02), max(q.z-.14,-q.z-.27));
  shaft=max(shaft,(r-(q.z+.30)*.9));
  return vec2(min(head,shaft*.8),6.); }
float cableD(vec3 p){
  vec3 a=vec3(.40,.40,-.12), b=vec3(.72,.10,-.30), c=vec3(1.05,.045,-.55), d=vec3(.35,.045,-1.0), e=vec3(-1.3,.045,-.85), f=vec3(-2.9,.045,-.35);
  float m=min(sdCap(p,a,b,.032),sdCap(p,b,c,.032));
  m=min(m,sdCap(p,c,d,.032)); m=min(m,sdCap(p,d,e,.032)); m=min(m,sdCap(p,e,f,.032));
  return m; }
vec2 map(vec3 p){
  vec2 m=vec2(p.y,20.);
  m=U2(m,vec2(p.z+1.55,21.));
  float bb=length(p-vec3(0.,.85,.15))-1.25;
  if(bb<.3){ m=U2(m,botD(p)); } else m.x=min(m.x,bb);
  float sb=length(p-vec3(U[2].x,.17,U[2].y))-.42;
  if(sb<.2){ m=U2(m,screwD(p)); } else m.x=min(m.x,sb);
  m=U2(m,vec2(cableD(p),7.));
  m=U2(m,vec2(sdCyl(p-vec3(.415,.41,-.11),.055,.05,.015),3.));
  // 台灯：底座、两节臂、灯罩
  float lamp=sdCyl(p-vec3(2.25,.05,-.75),.30,.05,.02);
  lamp=min(lamp,sdCap(p,vec3(2.25,.05,-.75),vec3(2.42,1.20,-.80),.035));
  lamp=min(lamp,sdCap(p,vec3(2.42,1.20,-.80),vec3(1.80,1.98,-.52),.035));
  lamp=min(lamp,length(p-vec3(2.42,1.20,-.80))-.07);
  m=U2(m,vec2(lamp,8.));
  vec3 sh=p-vec3(1.66,1.88,-.42); const vec3 ax=vec3(-.64,-.70,.31);
  float a=dot(sh,ax), r=length(sh-ax*a);
  float cone=max(abs(r-(.12+.62*clamp(a+.06,0.,.42)))-.014, abs(a-.14)-.22);
  cone=min(cone,max(r-.13,abs(a+.10)-.06));
  m=U2(m,vec2(cone*.8,9.));
  m=U2(m,vec2(sdS(sh-ax*.20,.115),10.));
  // 前景零件
  m=U2(m,vec2(sdTor(p-vec3(1.02,.028,.95),.085,.027),11.));
  m=U2(m,vec2(sdTor(p-vec3(1.27,.024,.72),.065,.022),11.));
  vec3 n=p-vec3(.82,.045,1.20); n.xz=rot(.5)*n.xz; float hex=max(max(abs(n.x)*.866+abs(n.z)*.5,abs(n.z))-.10,abs(n.y)-.045); m=U2(m,vec2(max(hex,-(length(n.xz)-.045)),11.));
  // 墙上的工具
  if(p.z<-1.2){
    vec3 w=p-vec3(-1.75,1.45,-1.48); float wr=sdCap(w,vec3(0,-.45,0),vec3(0,.30,0),.052); wr=min(wr,max(sdTor((w-vec3(0,.42,0)).xzy,.125,.050), -max(abs(w.x)-.055,.42-w.y))); wr=min(wr,sdTor((w-vec3(0,-.55,0)).xzy,.085,.042)); m=U2(m,vec2(wr,11.));
    vec3 s=p-vec3(-1.20,1.55,-1.48); m=U2(m,vec2(sdCap(s,vec3(0,-.45,0),vec3(0,.02,0),.026),11.)); m=U2(m,vec2(sdCap(s,vec3(0,.10,0),vec3(0,.40,0),.082),12.));
    m=U2(m,vec2(sdTor((p-vec3(-2.35,1.85,-1.47)).xzy,.24,.075),13.));
    vec3 sf=p-vec3(.55,1.95,-1.38); m=U2(m,vec2(sdB(sf,vec3(1.0,.035,.17),.015),14.));
    for(int i=0;i<4;i++){ float f=float(i); vec3 j=p-vec3(-.22+f*.50,2.17+.02*mod(f,2.),-1.38); m=U2(m,vec2(sdCyl(j,.14+.02*mod(f,3.),.17+.03*mod(f,2.),.05),15.+f*.1)); m=U2(m,vec2(sdCyl(j-vec3(0,.21+.03*mod(f,2.),0),.11,.03,.012),11.)); }
  } else m.x=min(m.x,max(p.z+1.2,.03));
  return m; }
vec3 env(vec3 rd,float rough){
  vec3 c=mix(vec3(.020,.022,.040),vec3(.045,.075,.19),smoothstep(-.2,.8,rd.y));
  c+=vec3(5.5,3.2,1.3)*smoothstep(.90-rough*.25,.985,dot(rd,normalize(vec3(.72,.55,.20))));
  c+=vec3(.20,.42,1.1)*smoothstep(.80-rough*.3,.98,dot(rd,normalize(vec3(-.8,.3,.45))));
  return c; }
float pool(vec3 p){ vec3 d=p-vec3(.25,.35,.15); d.y*=.75; return .16+1.0*exp(-dot(d,d)*.42); }
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  float k=pool(p);
  if(id<1.5){ vec3 h=headL(p); Mat m=M(vec3(.50,.78,.68)*(.985+.03*vn(p.xy*14.)),.30); m.f0=.05;
    float seam=smoothstep(.006,.0,abs(h.x))*step(.20,h.y)+smoothstep(.006,.0,abs(p.y-.40))*step(p.y,.74);
    m.alb*=1.-.35*seam;
    // 胸口的指示灯
    float d=length(vec2(p.x,p.y-.52-U[0].x*.02)); if(p.z>.2&&p.y<.75){ float ring=smoothstep(.006,-.006,abs(d-.092)-.014); m.alb=mix(m.alb,vec3(.10,.12,.13),ring);
      float dot_=smoothstep(.006,-.006,d-.070); m.alb=mix(m.alb,vec3(.20,.10,.03),dot_); m.emit=vec3(1.0,.45,.07)*U[3].z*1.5*dot_*(1.-d*6.)+vec3(.30,.13,.02)*U[3].z*exp(-d*d*120.)*(1.-dot_); }
    return m; }
  if(id<2.5){ Mat m=M(vec3(.90,.34,.05),.32); m.f0=.05; return m; }
  if(id<3.5){ Mat m=M(vec3(.30,.32,.35),.30); m.metal=1.; return m; }
  if(id<4.5){ vec3 h=headL(p); Mat m=M(vec3(.006,.010,.020),.05); m.f0=.05;
    vec4 E=U[1]; float glow=0.;
    for(int i=0;i<2;i++){ float sx=i==0?-1.:1., o_=i==0?E.x:E.y;
      vec2 q=vec2(h.x-sx*.175,h.y-.005)-E.zw*o_;
      float closed=max(abs(length(q-vec2(0,.055))-.105)-.017, q.y-.0);
      float open_=(length(q/vec2(.078,.098*max(o_,.16)))-1.)*.07;
      float d=mix(closed,open_,smoothstep(.04,.30,o_));
      glow+=smoothstep(.005,-.005,d)+.28*exp(-max(d,0.)*38.);
      if(o_>.5) glow-=.9*smoothstep(.004,-.004,length(q-vec2(-.020,.035))-.018); }
    float mouth=max(abs(length(vec2(h.x,h.y+.065))-.05)-.010, h.y+.11);
    glow+=smoothstep(.004,-.004,mouth)*.6;
    float scan=.92+.08*sin(h.y*300.);
    m.emit=vec3(.14,.85,.72)*glow*1.15*scan; return m; }
  if(id<5.5){ Mat m=M(vec3(.92,.22,.03),.20); m.emit=vec3(.9,.28,.03)*U[3].z*.5; return m; }
  if(id<6.5){ Mat m=M(vec3(1.,.62,.14),.20); m.metal=.45; m.f0=.3; m.emit=vec3(.09,.05,.008); return m; }
  if(id<7.5){ return M(vec3(.62,.06,.035)*k,.35); }
  if(id<8.5){ Mat m=M(vec3(.75,.42,.06),.30); m.metal=.6; return m; }
  if(id<9.5){ Mat m=M(vec3(.85,.45,.04),.25); vec3 sh=p-vec3(1.66,1.88,-.42); if(dot(n,sh-vec3(-.64,-.70,.31)*dot(sh,vec3(-.64,-.70,.31)))<0.) m.emit=vec3(2.6,1.7,.75); return m; }
  if(id<10.5){ Mat m=M(vec3(1),.5); m.emit=vec3(9.,6.2,2.8); return m; }
  if(id<11.5){ Mat m=M(vec3(.50,.52,.56),.28); m.metal=1.; m.alb*=.4+.6*k; return m; }
  if(id<12.5){ return M(vec3(.55,.03,.02)*(.3+.7*k),.3); }
  if(id<13.5){ return M(vec3(.62,.40,.04)*(.3+.7*k),.5); }
  if(id<14.5){ return M(vec3(.20,.08,.025)*(.4+.6*k),.45); }
  if(id<15.9){ float f=floor((id-15.)*10.+.5); vec3 c=f<.5?vec3(.55,.20,.03):f<1.5?vec3(.03,.22,.40):f<2.5?vec3(.50,.04,.03):vec3(.55,.45,.20); Mat m=M(c*(.35+.65*k),.12); m.f0=.07; return m; }
  if(id<20.5){ float row=floor(p.z/.36); float g=vn(vec2(p.x*2.4+row*5.,p.z*30.))*.55+vn(vec2(p.x*9.+row,p.z*9.))*.45;
    vec3 a=mix(vec3(.20,.085,.028),vec3(.44,.22,.075),g*.8+h12(vec2(row,3.))*.3);
    a=mix(a,a*.45,smoothstep(.480,.497,abs(fract(p.z/.36)-.5)));
    Mat m=M(a*k,.36); m.f0=.03; return m; }
  // 洞洞板墙
  vec2 g=fract(p.xy/.20)-.5; float hole=smoothstep(.13,.10,length(g));
  vec3 c=mix(vec3(.030,.060,.155),vec3(.004,.006,.014),hole);
  return M(c*(.45+.75*k),.6); }
vec3 atmos(vec3 c,vec3 rd,float t){ return c; }
`;

const eng = engine({
  scene, samples: 26,
  light: { LD: [0.68, 0.56, 0.47], KEY: [3.3, 2.25, 1.25], SKYC: [0.10, 0.15, 0.34], GNDC: [0.12, 0.065, 0.028], FILLD: [-0.85, 0.35, 0.1], FILLC: [0.10, 0.26, 0.75], maxT: 14, stepK: 0.85, aoR: 0.2, shK: 10 },
  finish: { exposure: 1.0, bloom: 0.16, cut: 1.5, vignette: 0.34 },
  params(t) {
    const P = pose(t), s = screw(t);
    const push = bell(t, 1.6, 3.2, 4.3, 5.9);
    const eye = [lerp(-0.12, -0.34, push), lerp(1.58, 1.44, push), lerp(4.72, 4.36, push)];
    return {
      eye, at: [lerp(0.10, -0.07, push), lerp(0.90, 0.82, push), 0], fov: 30, ap: 0.038,
      U: [[P.br, P.pitch, P.yaw, P.roll], [P.eyeL, P.eyeR, P.gx, P.gy], [s.x, s.z, s.yaw, s.roll], [P.ant, P.kick, P.glow, 0]],
    };
  },
});

export default {
  w: 1920, h: 1080, fps: 24, dur: DUR,
  shots: [{ id: '工作台', from: 0, to: DUR, what: '机器人打盹呼吸，螺丝滚到脚边，它偷看一眼、踢回去、接着睡', hero: '薄荷白小机器人', cam: '平视微推再退回', why: '首尾同一姿势同一机位，可以循环' }],
  events: [{ t: T_HIT, what: '螺丝碰到脚' }, { t: 2.7, what: '睁眼偷看' }, { t: T_KICK, what: '踢回去' }],
  load: eng.load, draw: eng.draw,
};
