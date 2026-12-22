// 002 缩放弹入：铸铁锅里一粒玉米抖两下，嘭地弹开成一大朵爆米花——从小到大冲过头，再缩回来落稳。
import { engine } from '/film/rm.js';
import { seg, ease, clamp, lerp, hash } from '/kit/lib.js';

const DUR = 4.0;
// 每一粒：炸开时刻、位置、终尺寸、朝向
const POPS = [
  { t: 0.9, x: 0.0, z: 0.16, r: 0.86, seed: 1, yaw: 0.35 },
  { t: 1.95, x: 1.38, z: 0.42, r: 0.52, seed: 4, yaw: 2.2 },
  { t: 2.35, x: -1.38, z: 0.22, r: 0.56, seed: 7, yaw: -1.4 },
  { t: 2.8, x: -0.82, z: -1.12, r: 0.48, seed: 9, yaw: 0.9 },
];
// 一次过冲：0.16 秒冲到 112%，再 0.18 秒回到 100%
const popScale = (a) => {
  if (a <= 0) return 0;
  if (a < 0.16) return lerp(0.3, 1.13, 1 - (1 - a / 0.16) ** 2.4);
  if (a < 0.34) return lerp(1.13, 1, ease.glide((a - 0.16) / 0.18));
  return 1;
};
function popState(P, t) {
  const a = t - P.t, s = popScale(a);
  const pre = a < 0 ? clamp(1 + a / 0.82) : 0;                    // 炸开前越抖越急
  const shake = (0.12 * pre + pre ** 2.2 * 0.2) * Math.sin(t * (30 + 22 * pre) + P.seed);
  const hop = a > 0 && a < 0.46 ? 0.52 * Math.sin((Math.PI * a) / 0.46) : 0;
  const land = a >= 0.46 ? Math.exp(-(a - 0.46) * 7) * Math.sin((a - 0.46) * 19) : 0;
  const r = P.r * s;
  return { s: r, y: r * 0.86 + hop * P.r * 0.8, tilt: a > 0 ? -0.55 * Math.exp(-a * 5) + 0.14 * land : 0, yaw: P.yaw + (a > 0 ? 1.2 * (1 - Math.exp(-a * 6)) : 0), shake, pre, popped: a > 0 };
}
// 还没炸的玉米粒
const LOOSE = [[0.72, 1.02, 0.7], [-0.5, 1.2, 2.4], [1.72, -0.35, 4.1], [-1.75, 0.95, 1.1], [0.5, -1.25, 3.3], [1.05, -0.92, 5.2], [-1.62, -0.55, 0.2], [1.55, 0.98, 2.9]];

const scene = `
const float PR=2.45;
// 爆米花：十来个鼓包黏在一起，表面起皱
float corn(vec3 q,float seed){ float d=length(q)-.46;
  for(int i=0;i<12;i++){ float f=float(i)+seed*17.; float a=f*2.39996+h12(vec2(f,1.))*.7, y=1.-2.*(float(i)+.5)/12.; float r=sqrt(1.-y*y);
    vec3 dir=normalize(vec3(cos(a)*r,y*.9+.08,sin(a)*r)); float L=.42+.30*h12(vec2(f,3.)); float s1=.22+.15*h12(vec2(f,7.));
    float lobe=sdCone(q,dir*.12,dir*L,.17,s1);
    d=smin(d,lobe,.055); }
  d+=(n3(q*.55+seed*.13)-.5)*.17+(n3(q*1.55+seed*.3)-.5)*.065;
  return d; }
vec3 popLocal(vec3 p,int k){ vec4 A=U[k*2], B=U[k*2+1]; vec3 q=p-A.xyz; q.xz=rot(-B.y)*q.xz; q.xy=rot(-B.x)*q.xy; return q/max(A.w,1e-3); }
float kernel(vec3 q){ return sdCone(q,vec3(0,-.02,0),vec3(.13,.01,0),.092,.045)*.95; }
float swell(int i){ return i==0 ? 1.7+U[20].y*.55 : i<4 ? 1.25 : 1.; }
vec3 kerLocal(vec3 p,int i){ vec4 A=U[8+i]; float k=swell(i); vec3 q=p-vec3(A.x,.075*k+abs(A.w)*.45,A.y); q.xz=rot(A.z)*q.xz; q.xy=rot(A.w*2.)*q.xy; q.y*=1.25; return q/k; }
vec2 map(vec3 p){
  // 锅：圆底加外翻的沿
  float rr=length(p.xz);
  float floorD=max(p.y, rr-PR);
  float wall=length(vec2(rr-PR-.10-max(p.y,0.)*.22, p.y-clamp(p.y,0.,.62)))-.085;
  float pan=smin(floorD,wall,.14);
  pan=min(pan, max(p.y+.02,abs(p.y+.3)-.3+.001)+max(rr-PR-.1,0.));
  vec2 m=vec2(pan,1.);
  // 锅柄
  vec3 h=p-vec3(1.95,.5,1.75); h.xz=rot(-.73)*h.xz; float hd=sdCap(h,vec3(0.,0.,0.),vec3(1.7,.14,0.),.13); m=U2(m,vec2(hd,h.x>.5?5.:1.));
  // 灶台和瓷砖墙
  m=U2(m,vec2(p.y+.62,2.));
  m=U2(m,vec2(p.z+4.3,3.));
  // 后面：木勺罐和红盖调料瓶，给画面一层远景
  vec3 j=p-vec3(2.9,.25,-3.1); m=U2(m,vec2(sdCyl(j,.55,.95,.12),6.)); m=U2(m,vec2(sdCyl(j-vec3(0,1.12,0),.5,.17,.06),7.));
  vec3 c=p-vec3(-3.0,.2,-3.2); m=U2(m,vec2(sdCyl(c,.62,.82,.18),8.));
  m=U2(m,vec2(sdCap(c,vec3(.1,.5,0),vec3(.75,2.3,.1),.09),9.)); m=U2(m,vec2(sdE(c-vec3(-.38,2.02,0),vec3(.2,.36,.07)),9.)); m=U2(m,vec2(sdCap(c,vec3(-.1,.5,0),vec3(-.38,1.8,0),.08),9.));
  // 爆米花
  for(int k=0;k<4;k++){ vec4 A=U[k*2]; if(A.w<.01) continue; float b=length(p-A.xyz)-A.w*1.25; if(b<.55){ float d=corn(popLocal(p,k),U[k*2+1].z)*A.w*.8; if(d<m.x) m=vec2(d,10.+float(k)); } else m.x=min(m.x,b); }
  for(int i=0;i<12;i++){ if(U[8+i].x>50.) continue; vec3 q=kerLocal(p,i); float b=(length(q)-.2)*swell(i); if(b<.3){ float d=kernel(q)*swell(i)*.85; if(d<m.x) m=vec2(d,20.+float(i)); } else m.x=min(m.x,b); }
  return m; }

vec3 env(vec3 rd,float rough){
  vec3 c=mix(vec3(.42,.36,.31),vec3(.86,.90,.95),smoothstep(-.25,.6,rd.y));
  // 左边一扇大窗
  vec3 w=normalize(vec3(-.8,.5,.15)); float d=dot(rd,w);
  float win=smoothstep(.80-rough*.2,.94,d);
  vec2 q=vec2(dot(rd,normalize(cross(w,vec3(0,1,0)))),rd.y-w.y);
  float bars=1.-.8*(smoothstep(.025+rough*.05,.0,abs(q.x))+smoothstep(.025+rough*.05,.0,abs(q.y)));
  c+=vec3(3.6,3.5,3.3)*win*mix(bars,.8,rough);
  return c; }
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(id<1.5){ float rr=length(p.xz); float inside=step(rr,PR+.10);
    float oil=smoothstep(.45,.8,vn(p.xz*1.1)*.65+vn(p.xz*2.7+9.)*.35)*step(p.y,.03)*step(rr,PR-.05);
    Mat m=M(vec3(.56,.030,.018)*(.96+.08*vn(p.xz*3.)), mix(.22,.12,oil)); m.f0=.045; m.alb=mix(m.alb,vec3(.60,.085,.012),oil*.28);
    float lip=smoothstep(.56,.60,p.y); m.alb=mix(m.alb,vec3(.86,.83,.76),lip);
    float chip=smoothstep(.72,.75,vn(p.xz*23.))*lip; m.alb=mix(m.alb,vec3(.05,.04,.04),chip*.6);
    if(rr>PR+.16) m.alb=mix(vec3(.50,.026,.015),m.alb,lip);
    return m; }
  if(id<2.5){ Mat m=M(mix(vec3(.62,.60,.56),vec3(.50,.48,.45),vn(p.xz*7.)*vn(p.xz*1.7)),.3); return m; }
  if(id<3.5){ vec2 t=vec2(p.x/1.05+.5*step(.5,fract(p.y/1.1)), p.y/.55); vec2 g=abs(fract(t)-.5);
    float grout=max(smoothstep(.472,.486,g.x),smoothstep(.45,.47,g.y));
    Mat m=M(mix(vec3(.86,.87,.84)*(1.+.06*(h12(floor(t))-.5)),vec3(.42,.40,.37),grout), mix(.12,.8,grout));
    float sun=smoothstep(.0,.25,p.x*-.35+p.y*.5-.45)*smoothstep(1.9,1.2,p.x+p.y*.55)*step(.07,abs(p.x+p.y*.55+.2));
    m.emit=vec3(.38,.33,.24)*sun*(1.-grout*.5); return m; }
  if(id<5.5){ float g=n3(vec3(p.x*1.2,p.y*9.,p.z*1.2)); Mat m=M(mix(vec3(.30,.13,.045),vec3(.55,.28,.11),g),.4); return m; }
  if(id<6.5){ Mat m=M(mix(vec3(.88,.80,.62),vec3(.74,.55,.26),smoothstep(.62,.66,fract(p.y*3.2))),.14); m.f0=.05; return m; }
  if(id<7.5){ return M(vec3(.60,.045,.03),.3); }
  if(id<8.5){ Mat m=M(vec3(.10,.30,.36),.18); return m; }
  if(id<9.5){ return M(mix(vec3(.45,.24,.10),vec3(.66,.42,.20),n3(vec3(p.x*6.,p.y*.8,p.z*6.))),.55); }
  if(id<19.){ int k=int(id-10.+.5); vec3 q=popLocal(p,k);
    float low=smoothstep(-.1,-.55,q.y+(n3(q*1.3)-.5)*.5);
    vec3 a=mix(vec3(.95,.80,.45),vec3(.96,.92,.80),smoothstep(.25,.75,length(q)+(n3(q*.9)-.5)*.5));
    a=mix(a,vec3(.93,.62,.16),low*.85);
    float husk=smoothstep(.60,.63,n3(q*1.35+U[k*2+1].z*.2))*smoothstep(.45,-.1,q.y);
    a=mix(a,vec3(.62,.30,.03),husk);
    Mat m=M(a,mix(.75,.22,husk)); m.sss=.75*(1.-husk); m.emit=a*.035; return m; }
  int i=int(id-20.+.5); vec3 q=kerLocal(p,i); float tip=smoothstep(.07,.14,q.x);
  vec3 a=mix(vec3(.90,.46,.02),vec3(.95,.80,.45),tip);
  float crack=(i==0?U[20].x:0.); float slit=crack*smoothstep(.022,.004,abs(q.z+.02*sin(q.x*60.)))*step(0.,q.y);
  a=mix(a,vec3(1.,.97,.88),slit);
  Mat m=M(a,.16); m.f0=.06; m.emit=a*.02; return m; }
vec3 atmos(vec3 c,vec3 rd,float t){ return c; }
`;

const eng = engine({
  scene, samples: 24,
  light: { LD: [-0.72, 0.68, 0.34], KEY: [2.5, 2.35, 2.1], SKYC: [0.52, 0.60, 0.74], GNDC: [0.30, 0.24, 0.20], FILLD: [0.5, 0.3, 0.8], FILLC: [0.24, 0.22, 0.20], maxT: 22, stepK: 0.82, aoR: 0.34, shK: 11 },
  finish: { exposure: 0.95, bloom: 0.1, cut: 1.9, vignette: 0.3 },
  params(t) {
    const U = [];
    const st = POPS.map((P) => popState(P, t));
    st.forEach((s, i) => { const P = POPS[i]; U.push([P.x, s.y, P.z, s.popped ? s.s : 0], [s.tilt, s.yaw, P.seed, 0]); });
    // 玉米粒：前四格是将要炸的那几粒，后面是散着的
    const ker = [];
    st.forEach((s, i) => { const P = POPS[i]; ker.push(s.popped ? [99, 0, 0, 0] : [P.x + s.shake * 0.35, P.z + 0.06 * s.shake * Math.sin(t * 41), P.yaw + s.shake * 2.4, s.shake * 0.8]); });
    LOOSE.forEach(([x, z, a], i) => { const j = POPS.reduce((q, P) => q + (t > P.t ? 0.05 * Math.exp(-(t - P.t) * 6) * Math.sin((t - P.t) * 40 + i) : 0), 0); ker.push([x + j, z, a + j * 4, Math.abs(j) * 0.6]); });
    U.push(...ker);
    U.push([seg(t, 0.3, 0.88), seg(t, 0.45, 0.9, ease.leave), 0, 0]);
    // 镜头：炸开那一下轻轻一震，之后慢慢拉开看到另外几朵
    const sh = POPS.reduce((q, P, i) => { const a = t - P.t; return q + (a > 0 ? (i ? 0.012 : 0.035) * Math.exp(-a * 10) * Math.sin(a * 60) : 0); }, 0);
    const out = seg(t, 1.4, 2.7, ease.glide), back = seg(t, 0.55, 0.9, ease.glide);
    const eye = [lerp(0.05, 0, out), lerp(lerp(2.0, 3.0, back), 3.8, out) + sh, lerp(lerp(2.5, 3.75, back), 4.85, out)];
    return { eye, at: [0, lerp(lerp(0.14, 0.66, back), 0.44, out) + sh, lerp(0.14, 0, out)], fov: 29, ap: 0.05, U };
  },
  particles(t) {
    const out = [];
    POPS.forEach((P, k) => {
      const a = t - P.t;
      // 热气
      for (let i = 0; i < 26; i++) {
        const born = P.t - 0.8 + 0.8 * hash(i, k, 1), q = t - born; if (q < 0 || q > 0.9) continue;
        const x = P.x + (hash(i, k, 2) - 0.5) * 0.34 + 0.06 * Math.sin(q * 6 + i), y = 0.18 + q * (0.6 + 0.5 * hash(i, k, 3)), z = P.z + (hash(i, k, 4) - 0.5) * 0.3;
        out.push({ p: [x, y, z], q: [x, y - 0.004, z], size: 0.07 + 0.16 * q, a: 0.045 * Math.sin((Math.PI * q) / 0.9), c: [1.5, 1.45, 1.4] });
      }
      if (a < 0 || a > 0.9) return;
      // 炸开时崩出的碎皮和油星
      const n = k ? 60 : 150;
      for (let i = 0; i < n; i++) {
        const an = hash(i, k, 5) * 6.283, el = 0.1 + 1.1 * hash(i, k, 6), sp = (1.5 + 3.8 * hash(i, k, 7)) * (k ? 0.65 : 1);
        const at = (u) => { const d = (1 - Math.exp(-3 * u)) / 3; return [P.x + Math.cos(an) * Math.cos(el) * sp * d, Math.max(0.03, P.r * 0.8 + Math.sin(el) * sp * d - 2.6 * u * u), P.z + Math.sin(an) * Math.cos(el) * sp * d]; };
        const gold = hash(i, k, 8) < 0.6;
        out.push({ p: at(a), q: at(Math.max(0, a - 0.02)), size: gold ? 0.008 + 0.016 * hash(i, k, 9) ** 2 : 0.006, a: clamp(1.4 - a * 1.7), c: gold ? [1.5, 0.8, 0.16] : [2.0, 1.8, 1.4] });
      }
    });
    return out;
  },
});

export default {
  w: 1920, h: 1080, fps: 24, dur: DUR,
  shots: [{ id: '锅里', from: 0, to: DUR, what: '玉米粒抖动、弹开成爆米花、冲过头缩回来落稳；旁边三粒跟着弹开', hero: '爆米花', cam: '近景俯看，炸开后慢慢拉远', why: '先看清一朵怎么弹开，再看节奏' }],
  events: POPS.map((p) => ({ t: p.t, what: '弹开' })),
  load: eng.load, draw: eng.draw,
};
