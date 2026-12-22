// 177 车轮倒转：白瓷砖厨房的蛋糕转台上摆 12 颗一样的草莓。越转越快，草莓看着倒着爬、再定住，蓝旗却一直往前转；最后甩飞，糊墙、糊镜头。
import { renderer } from './common.js';
import { seg, ease, keys, clamp, lerp, hash } from '/kit/lib.js';
const W = 1920, H = 1080, FPS = 24, DUR = 5.75, FLY = 4.62, LENS = 5.06;
const N = 12, RING = 0.74, TOPY = 1.33;

// 转速（圈/秒）。24 帧下每秒 2 圈正好一帧走一个草莓间距
const speed = (t) => keys(t, [[0, 0.3], [0.9, 0.45, ease.linear], [1.6, 1.86, ease.move], [2.85, 1.88], [3.25, 2.0, ease.move], [4.15, 2.0], [FLY, 3.3, (p) => p * p], [4.95, 2.9, ease.linear], [DUR, 0.5, ease.arrive]]);
const STEP = 1 / 480, TURN = [0];
for (let i = 1; i <= Math.ceil((DUR + 0.2) / STEP); i++) TURN.push(TURN[i - 1] + speed((i - 0.5) * STEP) * STEP);
const theta = (t) => { const u = clamp(t / STEP, 0, TURN.length - 1.001), i = Math.floor(u); return lerp(TURN[i], TURN[i + 1], u - i) * Math.PI * 2; };

// ── 甩飞：沿切线出去，撞到墙或案板就摊在那儿 ──
const WALL = -2.4, G = 38, EYE = [0, 4.1, 5.3];
const fly = Array.from({ length: N }, (_, i) => {
  const a = theta(FLY) + (i * Math.PI) / 6, p0 = [Math.cos(a) * RING, TOPY, -Math.sin(a) * RING];
  const v = [-Math.sin(a) * 11, 1.6 + hash(i, 3) * 2.6, -Math.cos(a) * 11];
  const tc = (v[1] + Math.sqrt(v[1] * v[1] + 4 * (G / 2) * (p0[1] - 0.14))) / G;
  const tw = v[2] < 0 ? (WALL + 0.12 - p0[2]) / v[2] : 1e9;
  return { a, p0, v, tw, tc, wall: tw < tc && Math.abs(p0[0] + v[0] * tw) < 4.5 };
});
// 朝镜头最冲的那颗直接拍在镜头上
const toLens = fly.reduce((best, f, i) => (f.v[2] > fly[best].v[2] ? i : best), 0);
function berry(i, t) {
  if (t < FLY) { const a = theta(t) + (i * Math.PI) / 6; return { p: [Math.cos(a) * RING, TOPY, -Math.sin(a) * RING], squash: 0, n: [0, 1, 0], tumble: 0, yaw: a }; }
  const f = fly[i], k = t - FLY;
  if (i === toLens) {
    const u = clamp(k / (LENS - FLY), 0, 1), end = [-0.45, 3.45, 4.35];
    const p = [0, 1, 2].map((j) => lerp(f.p0[j], end[j], u * (0.5 + 0.5 * u)));
    p[1] += Math.sin(u * Math.PI) * 0.35;
    return { p: u >= 1 ? [0, -9, 0] : p, squash: 0, n: [0, 1, 0], tumble: u * 7, yaw: f.a };
  }
  const hit = f.wall ? f.tw : f.tc, q = Math.min(k, hit);
  const p = [f.p0[0] + f.v[0] * q, f.p0[1] + f.v[1] * q - (G / 2) * q * q, f.p0[2] + f.v[2] * q];
  let squash = 0, tumble = q * (9 + hash(i, 5) * 8);
  if (k > hit) {
    const after = k - hit;
    squash = ease.arrive(clamp(after / 0.09, 0, 1));
    if (f.wall) { p[1] -= after * after * 0.22 + after * 0.05; p[2] = WALL + 0.08; }
    else { const s = (1 - Math.exp(-after * 9)) / 9; p[0] += f.v[0] * s * 0.5; p[2] += f.v[2] * s * 0.5; p[1] = 0.1; }
  }
  return { p, squash, n: f.wall && k > hit ? [0, 0, 1] : [0, 1, 0], tumble, yaw: f.a };
}

const scene = {
  pre: `
#define STEPS 180
#define STEPK .82
#define FAR 24.
#define SHFAR 8.
#define SHK 16.
#define AOS .7
#define EPS .00035
#define SHOFF .008
#define REFLECT
uniform float T, th; uniform vec4 sb[12], sbn[12], st[12];
const vec3 SUN=vec3(-.74,.56,.38), SUNC=vec3(2.25,1.93,1.52), SKYC=vec3(.46,.55,.72), GNDC=vec3(.5,.43,.34);
`,
  body: `
float star(vec3 p){ float a=atan(p.z,p.x), k=6.2832/6.; a=mod(a+k*.5,k)-k*.5; vec3 q=vec3(cos(a)*length(p.xz),p.y,sin(a)*length(p.xz)); q.x-=.1; q.y+=q.x*q.x*2.2; return ell(q,vec3(.105,.018,.045)); }
vec2 strawberry(vec3 p){
  vec2 r=vec2(1e9,0);
  float body=cone(p,vec3(0,.02,0),vec3(0,-.19,0),.175,.042);
  add(r,body,10.);
  add(r,star(p-vec3(0,.19,0)),11.);
  add(r,cap(p,vec3(0,.19,0),vec3(.02,.29,0),.018),11.);
  return r;
}
vec2 cake(vec3 p){
  vec2 r=vec2(1e9,0); float L=length(p.xz);
  // 转盘和底座（不转也看不出来）
  add(r,max(cyl(p-vec3(0,.43,0),1.16,.055),-1e3)-.015,20.);
  add(r,cone(p,vec3(0,.04,0),vec3(0,.38,0),.34,.13),20.);
  add(r,cyl(p-vec3(0,.04,0),.72,.035)-.01,20.);
  if(length(vec2(max(L-1.35,0.),max(p.y-2.1,0.)))>.1){ r.x=min(r.x,length(vec2(max(L-1.2,0.),max(p.y-1.95,0.)))+.05); return r; }
  vec3 q=p; q.xz=rot(-th)*q.xz; float a=atan(-q.z,q.x), k=.5235988; float ac=mod(a+k*.5,k)-k*.5;
  vec3 s=vec3(cos(ac)*L,p.y,-sin(ac)*L);
  float body=cyl(p-vec3(0,.76,0),.96,.24)-.035;
  // 顶边一圈果酱往下淌，12 份一样
  float drip=.075+.21*pow(abs(cos(a*6.)),6.)+.05*abs(sin(a*12.));
  float jam=max(cyl(p-vec3(0,.76,0),.972,.243)-.035,(1.04-drip)-p.y);
  add(r,body,21.); add(r,jam,22.);
  // 奶油花
  vec3 c=s-vec3(.74,1.06,0); float sw=atan(c.z,c.x)*5.+length(c.xz)*26.;
  add(r,(ell(c,vec3(.19,.115,.19))-.012*sin(sw))*.8,23.);
  add(r,ell(p-vec3(0,1.05,0),vec3(.36,.05,.36)),22.);
  // 蓝色小旗：唯一不重复的记号
  { float fa=.2618; vec3 f=q-vec3(cos(fa)*.93,0,-sin(fa)*.93);
    add(r,cap(f,vec3(0,1.0,0),vec3(0,1.92,0),.017),24.);
    f.xz=rot(fa)*f.xz; vec3 g=f-vec3(0,1.75,0);
    float tri=max(max(-g.z,abs(g.y)-.17*(1.-clamp(g.z/.46,0.,1.))),g.z-.46);
    add(r,max(tri,abs(g.x-.03*sin(g.z*13.))-.012)*.8,25.); }
  return r;
}
vec2 map(vec3 p){
  vec2 r=vec2(p.y,1.);
  add(r,p.z-(${WALL}),2.);
  { vec2 c=cake(p); if(c.x<r.x) r=c; }
  for(int i=Z;i<12;i++){
    vec4 a=sb[i], n=sbn[i]; vec3 d=p-a.xyz; float bd=length(d)-.36-a.w*.1;
    if(bd>.25){ r.x=min(r.x,bd); continue; }
    if(a.w>0.){ float sq=1.-.68*a.w; float h=dot(d,n.xyz); d=(d-n.xyz*h)/(1.+.5*a.w)+n.xyz*h/sq; }
    d.xz=rot(float(i)*.5236+th*(1.-step(.001,n.w)))*d.xz; d.xy=rot(n.w)*d.xy;
    vec2 s=strawberry(d); s.x*=1.-.62*a.w; if(s.x<r.x) r=s;
  }
  // 案板上的碗和打蛋器
  { vec3 q=p-vec3(-2.45,.34,-1.15); float b=max(abs(length(q*vec3(1.,1.25,1.))-.66)-.035,q.y-.12); add(r,b*.8,26.); add(r,ell(q-vec3(0,-.02,0),vec3(.6,.14,.6)),23.); }
  { vec3 q=p-vec3(2.35,.26,-1.0); float b=max(abs(length(q*vec3(1.,1.3,1.))-.52)-.03,q.y-.1); add(r,b*.8,27.);
    for(int i=Z;i<6;i++){ float fi=float(i); vec3 c=vec3(sin(fi*2.4)*.24*step(.5,fi),.08+.05*h1(fi),cos(fi*2.4)*.24*step(.5,fi)); vec3 d=q-c; if(length(d)<.6){ d.xy=rot(sin(fi*7.)*1.1)*d.xy; vec2 s=strawberry(d); if(s.x<r.x) r=s; } else r.x=min(r.x,length(d)-.4); } }
  { vec3 q=p-vec3(2.05,.09,.45); q.xz=rot(-.75)*q.xz; add(r,cap(q,vec3(-.1,0,0),vec3(.75,0,0),.075),28.);
    if(q.x<-.05){ vec3 w=q+vec3(.48,0,0); float d=1e9; for(int i=Z;i<4;i++){ vec3 v=w; v.yz=rot(float(i)*.785)*v.yz; d=min(d,length(vec2((length(v.xy/vec2(.4,.17))-1.)*.17,v.z))-.011); } add(r,d,20.); } else r.x=min(r.x,q.x+.1); }
  // 画面外的窗框，只为了在墙上投下窗影
  { vec3 q=p-vec3(-6.0,4.3,.9); float fr=min(sdBox(q,vec3(.05,3.,.07)),sdBox(q-vec3(0,.2,0),vec3(.05,.07,3.))); add(r,fr,29.); }
  return r;
}
vec3 sky(vec3 rd){
  vec3 c=mix(vec3(.55,.5,.45),vec3(.82,.88,.98),smoothstep(-.1,.5,rd.y));
  float win=smoothstep(.05,0.,abs(atan(rd.x,rd.z)+1.15)-.45)*smoothstep(.02,.08,rd.y)*smoothstep(.75,.65,rd.y);
  return c+win*vec3(2.6,2.4,2.1);
}
float blot(vec2 p,float r,float seed){ float a=atan(p.y,p.x); float w=r*(1.+.28*sin(a*5.+seed)+.2*sin(a*11.+seed*3.)+.14*sin(a*19.+seed*7.)); float d=length(p)-w;
  for(int i=Z;i<5;i++){ float fi=float(i), an=fi*1.37+seed*2.; d=min(d,length(p-vec2(cos(an),sin(an))*r*(1.55+.5*fract(fi*.618)))-r*.13); } return d; }
Surf surface(vec3 p,int id,vec3 n){
  Surf s=S(lin(vec3(.8)),.5);
  if(id==1){ // 浅橡木案板
    float g=fbm(vec2(p.x*.7,p.z*9.+fbm(p.xz*1.3)*2.)); s.al=lin(mix(vec3(.78,.6,.41),vec3(.9,.75,.55),g))*(.94+.1*h2(vec2(floor(p.z/.7),2.))); s.rough=.28; s.refl=.025;
    if(abs(fract(p.z/.7)-.5)>.493) s.al*=.6;
    for(int i=Z;i<12;i++){ vec4 a=st[i]; if(a.w>.5&&a.z>0.){ if(blot(p.xz-a.xy,a.z,float(i))<0.){ s.al=lin(vec3(.72,.02,.05)); s.rough=.06; s.refl=.06; } } }
  }
  else if(id==2){ // 白瓷砖
    vec2 u=p.xy/vec2(.8,.4); u.x+=.5*mod(floor(u.y),2.); vec2 f=abs(fract(u)-.5); float gx=(.5-f.x)*.8, gy=(.5-f.y)*.4; float grout=1.-smoothstep(.01,.022,min(gx,gy));
    s.al=lin(vec3(.91,.93,.93))*(.96+.07*h2(floor(u)+9.)); s.rough=.07; s.refl=.045;
    s.al=mix(s.al,lin(vec3(.62,.61,.58)),grout); if(grout>.5){ s.rough=.8; s.refl=0.; }
    for(int i=Z;i<12;i++){ vec4 a=st[i]; if(a.w<.5&&a.z>0.){ vec2 q=p.xy-a.xy; float d=blot(q,a.z,float(i));
        float drip=max(abs(q.x-.05*sin(float(i)))-.035, max(q.y, -q.y-(-a.w)*1.0)); float dl=a.w<0.?length(q-vec2(.05*sin(float(i)),a.w))-.055:1e9;
        if(min(d,min(drip,dl))<0.){ s.al=lin(vec3(.74,.02,.05)); s.rough=.05; s.refl=.07; } } }
  }
  else if(id==10){ s.al=lin(vec3(.88,.04,.05)); s.rough=.18; s.refl=.02;
    vec3 g=fract(p*17.)-.5; if(n.y<.9&&h3(floor(p*17.))>.45&&length(g)<.27) s.al=lin(vec3(.98,.78,.2)); }
  else if(id==11){ s.al=lin(vec3(.2,.5,.12)); s.rough=.5; }
  else if(id==20){ s.al=vec3(.78,.8,.83); s.metal=1.; s.rough=.22; s.refl=.2; }
  else if(id==21){ s.al=lin(vec3(.99,.93,.84))*(.97+.05*vn3(p*9.)); s.rough=.45; }
  else if(id==22){ s.al=lin(vec3(.86,.08,.16)); s.rough=.1; s.refl=.03; }
  else if(id==23){ s.al=lin(vec3(1.,.97,.92)); s.rough=.35; }
  else if(id==24){ s.al=lin(vec3(.85,.7,.5)); }
  else if(id==25){ s.al=lin(vec3(.03,.36,.92)); s.rough=.4; s.emi=s.al*.14; }
  else if(id==26){ s.al=lin(vec3(.35,.66,.72)); s.rough=.1; s.refl=.04; }
  else if(id==27){ s.al=lin(vec3(.95,.76,.14)); s.rough=.12; s.refl=.04; }
  else if(id==28){ s.al=lin(vec3(.62,.4,.22)); s.rough=.35; }
  return s;
}
void camRay(vec2 px,out vec3 ro,out vec3 rd){ pinhole(px,vec3(${EYE}),vec3(0,.93,0),25.,.028,6.2,ro,rd); }
vec3 atmos(vec3 col,vec3 ro,vec3 rd,float t,vec2 px){ return col; }`,
};

let R, P;
const vars = (t) => {
  const sb = new Float32Array(48), sbn = new Float32Array(48), st = new Float32Array(48);
  for (let i = 0; i < N; i++) {
    const b = berry(i, t), f = fly[i], flying = t >= FLY;
    sb.set([...b.p, b.squash], i * 4); sbn.set([...b.n, flying ? b.tumble + 0.001 : 0], i * 4);
    const hit = FLY + (f.wall ? f.tw : f.tc);
    if (i !== toLens && t > hit) {
      const after = t - hit, q = f.wall ? f.tw : f.tc, x = f.p0[0] + f.v[0] * q, y = f.p0[1] + f.v[1] * q - (G / 2) * q * q, z = f.p0[2] + f.v[2] * q;
      const r = 0.29 * ease.arrive(clamp(after / 0.07, 0, 1)) * (0.8 + hash(i, 9) * 0.45);
      // 墙上：w 记淌下来的长度（负数）；案板上：w=1
      st.set(f.wall ? [x, y, r, -ease.arrive(clamp(after / 1.3, 0, 1)) * (0.25 + hash(i, 11) * 0.5)] : [x, z, r * 1.15, 1], i * 4);
    }
  }
  return { T: t, th: theta(t), arrays: { sb, sbn, st } };
};

// 拍在镜头上的那一坨：果泥半透、边缘虚（离镜头太近合不上焦），慢慢往下淌
function lensHit(ctx, t) {
  if (t < LENS) return;
  const a = t - LENS, pop = ease.arrive(seg(a, 0, 0.09)), slide = ease.move(seg(a, 0.1, 0.66)) * 120;
  const cx = 470, cy = 420 + slide * 0.45, R0 = 270 * (0.35 + 0.65 * pop);
  const blob = (x, y, r, seed, sy) => {
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const u = (i / 120) * Math.PI * 2, k = r * (1 + 0.13 * Math.sin(u * 3 + seed) + 0.09 * Math.sin(u * 5 + seed * 2.7) + 0.13 * Math.max(0, Math.sin(u * 7 + seed * 1.3)) ** 6);
      const px = x + Math.cos(u) * k, py = y + Math.sin(u) * k * sy;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
  };
  ctx.save();
  ctx.filter = 'blur(5px)';
  const g = ctx.createRadialGradient(cx - 30, cy - 40, 10, cx, cy, R0 * 1.25);
  g.addColorStop(0, 'rgba(240,48,56,.94)'); g.addColorStop(0.55, 'rgba(205,10,32,.9)'); g.addColorStop(0.85, 'rgba(176,0,28,.82)'); g.addColorStop(1, 'rgba(170,0,30,.45)');
  ctx.fillStyle = g;
  // 往下淌的几道，先画，好让它们从果泥底下出来
  for (const [dx, len, w] of [[-90, 1.0, 46], [30, 1.55, 58], [130, 0.65, 34]]) {
    const l = slide * len * 2.1 + 30, x = cx + dx, y0 = cy + R0 * 0.35;
    ctx.beginPath(); ctx.moveTo(x - w, y0); ctx.quadraticCurveTo(x - w * 0.35, y0 + l * 0.45, x - w * 0.42, y0 + l);
    ctx.arc(x, y0 + l, w * 0.42, Math.PI, 0, true); ctx.quadraticCurveTo(x + w * 0.35, y0 + l * 0.45, x + w, y0); ctx.fill();
  }
  blob(cx, cy, R0, 1.7, 0.86); ctx.fill();
  for (let i = 0; i < 11; i++) {
    const u = hash(i, 21) * Math.PI * 2, d = R0 * (1.2 + hash(i, 22) * 0.65) * pop, r = 9 + hash(i, 23) ** 2 * 34;
    blob(cx + Math.cos(u) * d, cy + Math.sin(u) * d * 0.82 + slide * 0.18, r, i, 0.9); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,120,112,.6)'; blob(cx + 6, cy + 12, R0 * 0.55, 4.2, 0.82); ctx.fill();
  ctx.fillStyle = 'rgba(255,206,80,.9)';
  for (let i = 0; i < 34; i++) {
    const u = hash(i, 31) * Math.PI * 2, d = Math.sqrt(hash(i, 32)) * R0 * 0.78;
    ctx.beginPath(); ctx.ellipse(cx + Math.cos(u) * d, cy + Math.sin(u) * d * 0.78 + slide * 0.3, 5, 8, u, 0, 7); ctx.fill();
  }
  // 果蒂
  ctx.fillStyle = 'rgba(56,128,38,.95)';
  for (let i = 0; i < 5; i++) {
    const u = i * 1.257 + 0.25, x = cx + 78, y = cy - 66 + slide * 0.55;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(u - 0.45) * 70, y + Math.sin(u - 0.45) * 56, x + Math.cos(u) * 118, y + Math.sin(u) * 92);
    ctx.quadraticCurveTo(x + Math.cos(u + 0.45) * 70, y + Math.sin(u + 0.45) * 56, x, y); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,238,238,.8)'; ctx.lineCap = 'round';
  ctx.lineWidth = 18; ctx.beginPath(); ctx.ellipse(cx - 14, cy - 6, R0 * 0.72, R0 * 0.6, 0, 3.55, 4.3); ctx.stroke();
  ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(cx - 14, cy - 6, R0 * 0.72, R0 * 0.6, 0, 4.5, 4.62); ctx.stroke();
  ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(cx, cy, R0 * 0.8, R0 * 0.68, 0, 0.6, 1.05); ctx.stroke();
  ctx.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '厨房', from: 0, to: DUR, what: '蛋糕转台加速，草莓看着倒转、定住，最后甩飞', hero: '蛋糕和草莓', cam: '停', why: '机位不动才看得出表观运动' }],
  events: [{ t: 1.8, what: '草莓倒爬' }, { t: 3.3, what: '草莓定住' }, { t: FLY, what: '甩飞' }, { t: LENS, what: '糊镜头' }],
  async load() { R = renderer(W, H); P = R.compile(scene); },
  draw(ctx, t) {
    // 快门开得很短：拖影一长就看不出“倒转”了
    R.shoot(ctx, t, P, vars, { samples: 20, shutter: 0.07, exposure: 0.86, vignette: 0.22, sat: 1.12, bloom: 0.2, cut: 1.1 });
    lensHit(ctx, t);
  },
};
