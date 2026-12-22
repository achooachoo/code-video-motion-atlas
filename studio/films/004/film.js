// 004 弧线飞行：水火箭从发射架喷水升空，越过晾着的床单，一头扎进红桶。机头一直顺着弧线的切线。
import { engine } from '/film/rm.js';
import { seg, ease, clamp, lerp, hash } from '/kit/lib.js';

const DUR = 4.0;
const T_GO = 0.7, T_IN = 2.8, T_FLAP = 1.45;
const P = [[-3.66, 1.04], [-2.2, 4.45], [2.7, 4.75], [3.55, 0.95]];
const BX = 3.70;                                   // 桶的位置

const bez = (s) => { const q = 1 - s; return [0, 1].map((k) => q * q * q * P[0][k] + 3 * q * q * s * P[1][k] + 3 * q * s * s * P[2][k] + s * s * s * P[3][k]); };
const ang = (s) => { const a = bez(clamp(s - 0.004)), b = bez(clamp(s + 0.004)); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
const N = 400, LEN = [0];
for (let i = 1; i <= N; i++) { const a = bez((i - 1) / N), b = bez(i / N); LEN.push(LEN[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
const atLen = (f) => { const L = f * LEN[N]; let i = 1; while (i < N && LEN[i] < L) i++; return (i - 1 + clamp((L - LEN[i - 1]) / (LEN[i] - LEN[i - 1]))) / N; };
// 快慢：出膛快，坡顶慢，下落再快一点，入桶前收住
const V = [[0, 2.2], [0.2, 1.35], [0.5, 0.62], [0.76, 1.08], [0.9, 1.04], [1, 0.82]];
const speed = (u) => { let i = 1; while (i < V.length - 1 && V[i][0] < u) i++; return lerp(V[i - 1][1], V[i][1], clamp((u - V[i - 1][0]) / (V[i][0] - V[i - 1][0]))); };
const PR = [0]; for (let i = 1; i <= 200; i++) PR.push(PR[i - 1] + speed((i - 0.5) / 200));
const prog = (u) => { const x = clamp(u) * 200, i = Math.min(199, Math.floor(x)); return lerp(PR[i], PR[i + 1], x - i) / PR[200]; };
const paramAt = (t) => atLen(prog((t - T_GO) / (T_IN - T_GO)));

function rocket(t) {
  if (t < T_GO) {
    const k = seg(t, 0.05, T_GO, ease.glide), j = 0.032 * k * Math.sin(t * 83);
    return { x: P[0][0] + j * 0.5, y: P[0][1], a: ang(0) + j * 0.9, water: 1 };
  }
  if (t < T_IN) { const s = paramAt(t), p = bez(s); return { x: p[0], y: p[1], a: ang(s), water: 1 - clamp((t - T_GO) / 0.55) }; }
  const d = t - T_IN, e = Math.exp(-d * 4.2);
  return { x: P[3][0] + 0.05 * e * Math.sin(d * 19), y: P[3][1] - 0.09 * Math.sin(Math.min(d * 11, Math.PI)) + 0.02 * e * Math.sin(d * 24), a: ang(1) + 0.13 * e * Math.sin(d * 19), water: 0 };
}

const scene = `
const float BX=3.70;
vec3 rkL(vec3 p){ vec4 A=U[0]; vec3 q=p-vec3(A.xy,0.); q.xy=rot(-A.z)*q.xy; return q/1.22; }
float finD(vec2 f){ float d=max(-(f.x+.74)-( f.y-.16)*-.10, (f.x+.20)+(f.y-.16)*1.15); d=max(d,f.y-.46); d=max(d,.10-f.y); d=max(d,-(f.x+.74)); return d; }
vec2 rkD(vec3 p){ vec3 q=rkL(p); float r=length(q.yz);
  // 瓶身、瓶肩收到瓶口、尖头
  float body=sdCyl(q.yxz-vec3(0,-.02,0),.215,.34,.07);
  float neck=sdCone(q,vec3(-.30,0,0),vec3(-.58,0,0),.205,.075);
  body=smin(body,neck,.05);
  body=min(body,sdCap(q,vec3(-.55,0,0),vec3(-.70,0,0),.070));
  vec2 m=vec2(body,1.);
  float nose=sdCone(q,vec3(.33,0,0),vec3(.70,0,0),.207,.045); nose=max(nose,.30-q.x);
  m=U2(m,vec2(nose,2.));
  m=U2(m,vec2(sdCyl(q.yxz-vec3(0,-.665,0),.092,.035,.012),3.));
  vec3 w=q; w.yz=rot(.55)*w.yz; vec2 a=abs(w.yz);
  float fy=a.x>a.y?a.x:a.y, th=a.x>a.y?a.y:a.x;
  float fin=max(finD(vec2(q.x,fy)), th-.016)-.006;
  m=U2(m,vec2(fin,2.));
  return vec2(m.x*1.22,m.y); }
vec2 bucketD(vec3 p){ vec3 q=p-vec3(BX,0.,0.); q.xy=rot(U[1].x)*q.xy;
  float r=length(q.xz), rr=.37+.125*clamp(q.y/.74,0.,1.);
  float wall=max(abs(r-rr)-.018, abs(q.y-.38)-.37);
  wall=min(wall,max(r-.37,abs(q.y-.035)-.035));
  wall=min(wall,sdTor(q-vec3(0,.75,0),.497,.024));
  wall=min(wall,sdTor(q-vec3(0,.24,0),.41,.012));
  vec3 h=q-vec3(0,.66,0); h.yz=rot(2.25)*h.yz; float hd=max(length(vec2(length(h.xy)-.515,h.z))-.011,-h.y);
  vec2 m=vec2(wall,7.); m=U2(m,vec2(hd,3.));
  float wl=.56+U[1].y*sin(r*34.-T*22.)*.012;
  m=U2(m,vec2(max(q.y-wl,r-rr+.01),8.));
  return m; }
float sheetWave(vec3 p){ float h=clamp((2.0-p.y)/1.5,0.,1.);
  return h*(.085*sin(p.x*4.1+T*2.1)+.035*sin(p.x*9.3-T*3.3)) + h*U[1].z*sin(p.x*5.5-(T-1.45)*10.); }
vec2 map(vec3 p){
  vec2 m=vec2(p.y-.012*(n3(p*vec3(.9,0.,.9))-.5),20.);
  // 发射架
  vec3 l=p-vec3(-3.98,0.,0.);
  float base=sdB(l-vec3(0,.05,0),vec3(.34,.05,.30),.025);
  base=min(base,sdCap(l,vec3(.02,.08,.17),vec3(.17,.46,.14),.03)); base=min(base,sdCap(l,vec3(.02,.08,-.17),vec3(.17,.46,-.14),.03));
  m=U2(m,vec2(base,21.));
  m=U2(m,vec2(sdCap(p,vec3(-4.10,.08,0.),vec3(-3.99,.34,0.),.045),3.));
  m=U2(m,vec2(sdCap(p,vec3(-4.08,.10,.05),vec3(-4.75,.03,.6),.025),22.));
  // 晾衣绳、两根木桩
  float line_=sdCap(p,vec3(-2.05,2.02,.35),vec3(1.95,2.02,.35),.012); m=U2(m,vec2(line_,22.));
  vec3 po=p; po.x=abs(p.x+.05)-2.0; m=U2(m,vec2(sdCyl(po-vec3(0,1.07,.35),.055,1.07,.02),21.));
  // 床单
  float zz=p.z-.35-sheetWave(p);
  float hem=.55+.035*sin(p.x*3.7+T*1.6)+U[1].z*1.5*(.55+.45*sin(p.x*2.6-(T-1.45)*11.));
  float sq=max(abs(p.x+.10)-1.35, max(p.y-2.035, hem-p.y));
  m=U2(m,vec2(max(abs(zz)*.6-.008,sq),23.));
  vec3 pg=p-vec3(0.,2.035,.35+.0); pg.x=abs(p.x+.10)-1.05; m=U2(m,vec2(sdB(pg,vec3(.028,.075,.05),.012),24.));
  float b=length(p-vec3(U[0].xy,0.))-1.05;
  if(b<.4){ m=U2(m,rkD(p)); } else m.x=min(m.x,b);
  float bb=length(p-vec3(BX,.5,0.))-.85;
  if(bb<.4){ m=U2(m,bucketD(p)); } else m.x=min(m.x,bb);
  // 前景两丛雏菊
  vec3 d=p; float sx=p.x<0.?-1.:1.; d.x=p.x-(sx<0.?-2.78:2.55); d.z-=4.6;
  float cl=length(d-vec3(0,.3,0))-.95;
  if(cl<.3){ for(int i=0;i<5;i++){ float f=float(i)+(sx>0.?7.:0.);
      vec3 c=vec3((h12(vec2(f,1.))-.5)*.85, .38+h12(vec2(f,2.))*.30+.015*sin(T*2.+f*3.), (h12(vec2(f,3.))-.5)*.6);
      vec3 h=d-c; h.yz=rot(-.75)*h.yz;
      float a=atan(h.z,h.x), pr=.078+.022*abs(cos(a*6.));
      m=U2(m,vec2(max(length(h.xz)-pr,abs(h.y)-.008)-.004,25.));
      m=U2(m,vec2(sdE(h-vec3(0,.012,0),vec3(.036,.022,.036)),26.));
      m=U2(m,vec2(sdCap(d,c,vec3(c.x*.6,-.2,c.z),.011),27.)); }
  } else m.x=min(m.x,cl);
  // 远处：树、白墙红瓦的房子
  vec3 tr=p-vec3(0,0,-19.); float cell=floor(tr.x/2.6+.5); tr.x-=cell*2.6; float hh=h12(vec2(cell,9.)); tr.x+=(h12(vec2(cell,4.))-.5)*1.1; tr.z+=(h12(vec2(cell,6.))-.5)*2.4;
  float tree=length((tr-vec3(0,.55+hh*.5,0))*vec3(1,1.15,1))-(1.0+hh*.55); tree+=.22*(n3(p*.55)-.5);
  m=U2(m,vec2(max(tree,abs(p.z+19.)-3.4),28.));
  vec3 ho=p-vec3(-3.9,0,-13.);
  m=U2(m,vec2(sdB(ho-vec3(0,.9,0),vec3(1.5,.9,1.),.03),29.));
  float roof=max(max(abs(ho.x)*.62+ho.y*.78-2.12, 1.76-ho.y), max(abs(ho.x)-1.75,abs(ho.z)-1.15));
  m=U2(m,vec2(roof,30.));
  return m; }

vec3 env(vec3 rd,float rough){
  float y=max(rd.y,0.);
  vec3 c=mix(vec3(.40,.66,.92),vec3(.035,.20,.70),smoothstep(0.,.30,y));
  c=mix(c,vec3(.012,.085,.46),smoothstep(.28,.8,y));
  vec2 q=rd.xy/(abs(rd.z)+.55);
  float n=textureLod(N,vec3(q*vec2(.62,1.05)+vec2(.13+T*.004,.31),.37),0.).r*.66
         +textureLod(N,vec3(q*vec2(1.7,2.6)+vec2(.4+T*.009,.11),.71),0.).r*.25
         +textureLod(N,vec3(q*6.3+vec2(T*.015,.5),.2),0.).r*.11;
  float cl=smoothstep(.535,.615,n)*(1.-rough*.6);
  float shade=smoothstep(.54,.70,n);
  c=mix(c,mix(vec3(.60,.70,.88),vec3(1.22,1.18,1.12),shade),cl*smoothstep(-.02,.08,rd.y));
  c=mix(vec3(.28,.32,.07),c,smoothstep(-.12,.02,rd.y));
  c+=vec3(9.,8.,6.)*smoothstep(.992-rough*.03,.999,dot(rd,LD));
  return c; }
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(id<1.5){ vec3 q=rkL(p); Mat m=M(vec3(.82,.85,.86),.10); m.f0=.07;
    float lvl=-.62+.64*U[0].w; if(q.x<lvl){ m.alb=vec3(.10,.42,.80); }
    float band=smoothstep(.006,-.006,abs(q.x-.20)-.055); m.alb=mix(m.alb,vec3(.95,.20,.01),band);
    float band2=smoothstep(.006,-.006,abs(q.x-.085)-.020); m.alb=mix(m.alb,vec3(.95,.20,.01),band2);
    float rib=smoothstep(.012,.004,abs(q.x+.19))+smoothstep(.012,.004,abs(q.x+.27)); m.alb*=1.-rib*.22;
    return m; }
  if(id<2.5){ Mat m=M(vec3(.96,.22,.008),.24); m.f0=.05; return m; }
  if(id<3.5){ Mat m=M(vec3(.75,.76,.78),.2); m.metal=1.; return m; }
  if(id<7.5){ Mat m=M(vec3(.70,.022,.012),.2); m.f0=.055; return m; }
  if(id<8.5){ Mat m=M(vec3(.04,.18,.24),.03); m.f0=.08; return m; }
  if(id<20.5){ float a=n3(vec3(p.x*.21,.3,p.z*.21)), b=vn(p.xz*vec2(38.,15.)), c=vn(p.xz*5.);
    vec3 g=mix(vec3(.13,.27,.008),vec3(.47,.55,.03),clamp(a*1.6-.3+(c-.5)*.5,0.,1.));
    g*=.62+.75*b;
    float fl=step(.965,h12(floor(p.xz*11.)))*smoothstep(.28,.18,length(fract(p.xz*11.)-.5));
    g=mix(g,h12(floor(p.xz*11.)+3.)>.5?vec3(.9,.9,.82):vec3(.95,.68,.02),fl);
    Mat m=M(g,.85); m.f0=.015; return m; }
  if(id<21.5){ vec3 w=mix(vec3(.34,.17,.06),vec3(.60,.35,.14),vn(vec2(p.y*5.,(p.x+p.z)*40.))); return M(w,.6); }
  if(id<22.5){ return M(vec3(.66,.60,.48),.6); }
  if(id<23.5){ float x=p.x+.10, y=p.y+.018*sin(p.x*7.);
    vec3 c=vec3(.86,.84,.78);
    float s=smoothstep(.004,-.004,abs(y-.86)-.075)+smoothstep(.004,-.004,abs(y-1.02)-.026);
    c=mix(c,vec3(.96,.62,.03),clamp(s,0.,1.));
    c=mix(c,vec3(.10,.36,.68),smoothstep(.004,-.004,abs(y-1.11)-.012));
    c*=.95+.05*vn(vec2(x*160.,y*160.));
    float fold=smoothstep(.012,.0,abs(x))*.07+smoothstep(.012,0.,abs(y-1.55))*.06; c*=1.-fold;
    Mat m=M(c,.75); m.sss=.6; return m; }
  if(id<24.5){ return M(p.x<0.?vec3(.75,.04,.02):vec3(.95,.60,.02),.35); }
  if(id<25.5){ Mat m=M(vec3(.90,.90,.86),.6); m.sss=.6; return m; }
  if(id<26.5){ return M(vec3(.95,.55,.005),.7); }
  if(id<27.5){ return M(vec3(.14,.34,.02),.6); }
  if(id<28.5){ float a=n3(p*.9), b=n3(p*3.1); Mat m=M(mix(vec3(.035,.16,.008),vec3(.30,.46,.03),clamp(a*1.5-.3+(b-.5),0.,1.)),.8); m.sss=.4; return m; }
  if(id<29.5){ vec3 q=p-vec3(-3.9,0,-13.); vec3 c=vec3(.84,.79,.68);
    float win=max(abs(abs(q.x)-.72)-.26,abs(q.y-.95)-.30); if(n.z>.5){ c=mix(c,vec3(.05,.12,.22),step(win,0.)); c=mix(c,vec3(.10,.32,.30),step(max(abs(q.x)-.22,q.y-1.05),0.)); }
    return M(c,.7); }
  vec3 q=p-vec3(-3.9,0,-13.); float tile=smoothstep(.02,.12,abs(fract(q.y*5.5)-.5)); Mat m=M(vec3(.60,.11,.035)*(.75+.25*tile),.55); return m; }
vec3 atmos(vec3 c,vec3 rd,float t){ return mix(c,vec3(.45,.66,.90),smoothstep(12.,38.,t)*.45); }
`;

const tailAt = (t) => { const r = rocket(t); return [r.x - 0.87 * Math.cos(r.a), r.y - 0.87 * Math.sin(r.a), 0, r.a]; };

const eng = engine({
  scene, samples: 24,
  light: { LD: [0.50, 0.74, 0.45], KEY: [3.0, 2.75, 2.35], SKYC: [0.34, 0.50, 0.86], GNDC: [0.24, 0.28, 0.08], FILLD: [-0.7, 0.15, 0.7], FILLC: [0.20, 0.22, 0.26], maxT: 40, stepK: 0.85, aoR: 0.2, shK: 14 },
  finish: { exposure: 0.94, bloom: 0.08, cut: 2.0, vignette: 0.18 },
  params(t) {
    const r = rocket(t), d = t - T_IN;
    const flap = t > T_FLAP ? 0.22 * Math.exp(-(t - T_FLAP) * 1.7) * seg(t, T_FLAP, T_FLAP + 0.18) : 0;
    const tilt = d > 0 ? 0.075 * Math.exp(-d * 3.6) * Math.sin(d * 14) : 0;
    const ripple = d > 0 ? Math.exp(-d * 1.6) : 0;
    const U = [[r.x, r.y, r.a, r.water], [tilt, ripple, flap, 0]];
    const follow = seg(t, T_GO, T_IN, ease.glide), push = seg(t, T_IN - 0.5, DUR, ease.glide);
    const kick = d > 0 ? 0.035 * Math.exp(-d * 9) * Math.sin(d * 50) : 0;
    const eye = [lerp(-0.35, 0.45, follow) + 0.25 * push, 1.45 + kick, 9.25 - 1.15 * push];
    return { eye, at: [lerp(-0.25, 0.15, follow) + 0.75 * push, 1.98 - 0.30 * push + kick, 0], fov: 34, ap: 0.030, focus: Math.hypot(eye[0], eye[2]), U, blurK: 0 };
  },
  particles(t) {
    const out = [];
    const drop = (p0, v, born, life, size, alpha, g, drag) => {
      const a = t - born; if (a < 0 || a > life) return;
      const at = (u) => { const d = (1 - Math.exp(-drag * u)) / drag; return [p0[0] + v[0] * d, Math.max(0.02, p0[1] + v[1] * d - g * u * u), p0[2] + v[2] * d]; };
      out.push({ p: at(a), q: at(Math.max(0, a - 0.018)), size, a: alpha * (1 - (a / life) ** 2), c: [1.15, 1.35, 1.6] });
    };
    // 升空前瓶口滴水
    for (let i = 0; i < 14; i++) { const born = 0.1 + i * 0.043, h = (j) => hash(i, j, 7); drop([-3.97 + 0.08 * (h(1) - 0.5), 0.32, 0.05], [(h(2) - 0.5) * 0.7, -0.2 - h(3), (h(4) - 0.5) * 0.5], born, 0.3, 0.012 + 0.008 * h(5), 0.8, 2.5, 2); }
    // 出膛水柱
    for (let i = 0; i < 900; i++) {
      const h = (j) => hash(i, j, 11), born = T_GO + 0.45 * h(1) ** 1.4; if (t < born) continue;
      const q = tailAt(born), a = q[3] + Math.PI + (h(2) - 0.5) * 0.55, sp = 2.2 + 4.5 * h(3);
      drop([q[0], q[1], (h(4) - 0.5) * 0.1], [Math.cos(a) * sp, Math.sin(a) * sp, (h(5) - 0.5) * 1.6], born, 0.55 + 0.8 * h(6), 0.008 + 0.026 * h(7) * h(7), 0.75, 1.6, 3.2);
    }
    // 尾迹：一路甩下的水珠，把弧线画出来
    for (let i = 0; i < 720; i++) {
      const h = (j) => hash(i, j, 13), born = T_GO + (T_IN - T_GO - 0.04) * ((i + h(1)) / 720); if (t < born) continue;
      const q = tailAt(born), a = q[3] + Math.PI + (h(2) - 0.5) * 1.1, sp = 0.15 + 0.9 * h(3);
      const thin = 1 - 0.55 * clamp((born - T_GO) / 1.4);
      drop([q[0] + (h(8) - 0.5) * 0.1, q[1] + (h(9) - 0.5) * 0.1, (h(4) - 0.5) * 0.14], [Math.cos(a) * sp, Math.sin(a) * sp, (h(5) - 0.5) * 0.4], born, 1.1 + 1.1 * h(6), (0.009 + 0.022 * h(7) * h(7)) * (0.6 + 0.4 * thin), 0.85 * thin, 0.11, 2.5);
    }
    // 入桶水花
    for (let i = 0; i < 520; i++) {
      const h = (j) => hash(i, j, 17), born = T_IN - 0.03 + 0.11 * h(1) * h(1);
      const a = h(2) * Math.PI * 2, r = 0.10 + 0.28 * h(3), up = 1.4 + 3.6 * h(4) * h(4);
      drop([BX + Math.cos(a) * r, 0.72, Math.sin(a) * r], [Math.cos(a) * (0.5 + 2.0 * h(5)), up, Math.sin(a) * (0.5 + 2.0 * h(5))], born, 0.55 + 0.6 * h(6), 0.010 + 0.030 * h(7) * h(7), 0.85, 3.4, 1.4);
    }
    return out;
  },
});

export default {
  w: 1920, h: 1080, fps: 24, dur: DUR,
  shots: [{ id: '院子', from: 0, to: DUR, what: '水火箭喷水升空，越过晾着的床单，扎进红桶溅起水花', hero: '橙白水火箭', cam: '平视，随后向桶推近', why: '一道水珠尾迹把整条弧线留在画面里' }],
  events: [{ t: T_GO, what: '喷水升空' }, { t: T_FLAP, what: '掠过床单，床单鼓起' }, { t: T_IN, what: '扎进红桶' }],
  load: eng.load, draw: eng.draw,
};
