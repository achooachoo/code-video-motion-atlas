// 010 分词错峰：清早码头，吊具依次放下三只写着字的集装箱，拼成“跨过 大海 来见你”。
import { engine } from '/film/rm.js';
import { seg, ease, clamp, lerp, hash } from '/kit/lib.js';

const DUR = 4.0;
// [落地时刻, x, 落位高度(箱底), z, 从多高下来, 下落时长]
const BOX = [
  { land: 1.00, x: -2.02, y: 1.66, z: -0.9, from: 2.9, dur: 1.15 },
  { land: 1.45, x: 1.88, y: 1.66, z: -0.9, from: 3.1, dur: 1.15 },
  { land: 2.40, x: -0.04, y: 0.0, z: 1.55, from: 7.6, dur: 1.30 },
];

function crate(i, t) {
  const b = BOX[i], a = t - b.land;
  let y, swing = 0, x = b.x, rise = 0;
  if (a < 0) {
    const u = clamp(1 + a / b.dur), e = 1 - (1 - u) ** 2.2;             // 快放、末段收住
    y = b.y + b.from * (1 - e);
    const s = (1 - u) * Math.sin(u * 5.2 + i * 2);
    x += 0.22 * s; swing = 0.045 * s;
  } else {
    y = b.y + Math.max(0, 0.075 * Math.sin(Math.min(a * 14, Math.PI))) * (i === 2 ? 1.3 : 1);
    swing = 0.012 * Math.exp(-a * 7) * Math.sin(a * 30) * (i % 2 ? -1 : 1);
    rise = 6.5 * seg(t, b.land + 0.16, b.land + 0.72, ease.move);
  }
  return { x, y, swing, rise };
}

async function panels() {
  const W = 1200, H = 440, cv = document.createElement('canvas'); cv.width = W; cv.height = H * 3;
  const g = cv.getContext('2d'), words = ['跨过', '大海', '来见你'];
  await document.fonts.load('900 300px "Noto Sans SC"', words.join(''));
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
  words.forEach((w, i) => {
    const size = i < 2 ? 330 : 300;
    g.font = `900 ${size}px "Noto Sans SC","Source Han Sans SC","Microsoft YaHei",sans-serif`;
    const chars = [...w], step = i < 2 ? 410 : 336, x0 = W / 2 - (step * (chars.length - 1)) / 2;
    chars.forEach((c, k) => g.fillText(c, x0 + k * step, i * H + H / 2 + 12));
  });
  return cv;
}

const scene = `
const vec3 HB[3]=vec3[3](vec3(1.82,.80,.62), vec3(1.82,.80,.62), vec3(2.42,.86,.68));
const float BZ[3]=float[3](-.9,-.9,1.55);
vec3 boxL(vec3 p,int i){ vec4 A=U[i]; vec3 q=p-vec3(A.x, A.y+HB[i].y, BZ[i]); q.xy=rot(-A.z)*q.xy; return q; }
float crateD(vec3 q,vec3 h){
  float mask=step(abs(q.x),h.x-.13)*step(abs(q.y),h.y-.12);
  float rib=clamp((abs(fract(q.x/.215)-.5)-.19)*7.,0.,1.);
  float d=sdB(q,h-vec3(0,0,.045*(1.-rib)*mask),.015);
  // 四角的角件
  vec3 c=abs(q)-h+vec3(.07,.055,.05); d=min(d,sdB(c,vec3(.085,.07,.065),.012));
  return d; }
float ribbed(vec3 q,vec3 h){ float rib=clamp((abs(fract(q.x/.26)-.5)-.2)*7.,0.,1.); float mask=step(abs(q.x),h.x-.12)*step(abs(q.y),h.y-.1);
  return sdB(q,h-vec3(0,0,.04*(1.-rib)*mask),.015); }
float gearD(vec3 p,int i){ vec4 A=U[i]; vec3 h=HB[i];
  float top=A.y+h.y*2.+A.w;
  vec3 q=p-vec3(A.x, top+.09, BZ[i]);
  float d=sdB(q,vec3(h.x*.92,.055,.16),.02);
  d=min(d,sdB(vec3(abs(q.x)-h.x*.92,q.y+.03,q.z),vec3(.06,.10,h.z*.9),.015));
  d=min(d,sdB(q-vec3(0,.15,0),vec3(.42,.11,.20),.05));
  vec3 c=vec3(abs(q.x)-.30,q.y,q.z);
  d=min(d,sdCap(c,vec3(0,.24,0),vec3(0,9.,0),.016));
  d=min(d,sdCap(vec3(abs(q.x),q.y,abs(q.z)),vec3(h.x*.86,0.,.12),vec3(.36,.22,.05),.014));
  return d; }
vec2 map(vec3 p){
  // 码头和海
  float quay=sdB(p-vec3(0,-.6,4.),vec3(30.,.6,7.3),.04);
  vec2 m=vec2(quay,20.);
  if(p.z<-3.3){ if(p.y<-.4){ float w=p.y+.7-.035*(vn(p.xz*vec2(1.1,2.3)+vec2(T*.5,T*.2))-.5)-.018*(vn(p.xz*vec2(3.7,5.1)-vec2(T*.6,0.))-.5); m=U2(m,vec2(w*.7,21.)); }
    else m.x=min(m.x,p.y+.45); }
  // 码头边的系缆桩
  vec3 bl=p-vec3(0,0,-2.75); float cell=clamp(floor(bl.x/2.9+.5),-3.,3.); bl.x-=cell*2.9;
  float boll=min(sdCyl(bl-vec3(0,.17,0),.11,.17,.03),sdE(bl-vec3(0,.36,0),vec3(.17,.08,.17))); m=U2(m,vec2(boll,22.));
  // 前景两个桩
  vec3 fb=vec3(abs(p.x)-4.15,p.y,p.z-4.3); float fbd=min(sdCyl(fb-vec3(0,.22,0),.17,.22,.04),sdE(fb-vec3(0,.48,0),vec3(.26,.11,.26))); m=U2(m,vec2(fbd,22.));
  // 底下一排旧箱子
  vec3 b0=p-vec3(-2.02,.82,-.9); m=U2(m,vec2(ribbed(b0,vec3(1.82,.82,.60)),23.));
  vec3 b1=p-vec3(1.88,.82,-.9); m=U2(m,vec2(ribbed(b1,vec3(1.82,.82,.60)),24.));
  vec3 b2=p-vec3(5.75,.82,-1.2); m=U2(m,vec2(ribbed(b2,vec3(1.75,.82,.60)),25.));
  vec3 b3=p-vec3(-5.95,.82,-1.3); m=U2(m,vec2(ribbed(b3,vec3(1.75,.82,.60)),26.));
  // 三只写字的箱子和吊具
  for(int i=0;i<3;i++){ vec4 A=U[i]; vec3 h=HB[i];
    float bb=sdB(p-vec3(A.x,A.y+h.y,BZ[i]),h+vec3(.22),0.);
    if(bb<.9){ float d=crateD(boxL(p,i),h); if(d<m.x) m=vec2(d,10.+float(i)); } else m.x=min(m.x,bb);
    float top=A.y+h.y*2.+A.w;
    if(top<7.5){ float gb=sdB(p-vec3(A.x,(top+9.)*.5,BZ[i]),vec3(h.x+.1,(9.-top)*.5+.2,h.z),0.); if(gb<1.) m=U2(m,vec2(gearD(p,i),30.)); else m.x=min(m.x,gb); } }
  // 远处的龙门吊
  vec3 g=p-vec3(0,0,-13.);
  if(abs(g.z)<3.2){
    vec3 l=vec3(abs(g.x+.3)-8.1,g.y,g.z);
    float legs=min(sdCap(l,vec3(.7,-1.,0),vec3(0,7.2,0),.17),sdCap(l,vec3(-1.3,-1.,0),vec3(0,7.2,0),.17));
    legs=min(legs,sdCap(l,vec3(-.95,2.2,0),vec3(.5,2.2,0),.09));
    legs=min(legs,sdCap(l,vec3(-.9,2.2,0),vec3(.2,5.,0),.07));
    legs=min(legs,sdB(g-vec3(0,6.5,0),vec3(11.,.24,.25),.04));
    legs=min(legs,sdB(g-vec3(0,7.35,0),vec3(10.6,.08,.12),.02));
    vec3 tr=g-vec3(0,6.9,0); tr.x=clamp(tr.x,-10.4,10.4); float cx=abs(fract(tr.x/1.2)-.5)*1.2; legs=min(legs,max((abs(tr.y-(cx*1.4-.42))-.06)*.6, max(abs(tr.z)-.09,abs(g.x)-10.4)));
    legs=min(legs,sdB(g-vec3(-4.4,5.85,.1),vec3(.62,.42,.34),.12));
    m=U2(m,vec2(legs,31.));
  } else m.x=min(m.x,abs(g.z)-2.);
  // 远处一艘货轮
  vec3 s=p-vec3(-13.,.2,-30.);
  if(abs(s.z)<4.){ float hull=sdB(s-vec3(0,0,0),vec3(5.2+s.y*.6,.75,1.0),.2); m=U2(m,vec2(hull,32.));
    float cabin=sdB(s-vec3(3.6,1.35,0),vec3(.9,.7,.7),.08); cabin=min(cabin,sdCap(s,vec3(3.9,2.,0),vec3(3.9,2.7,0),.16)); m=U2(m,vec2(cabin,33.));
    vec3 c=s-vec3(-1.0,1.05,0); float k=clamp(floor(c.x/1.3+.5),-2.,2.); c.x-=k*1.3; m=U2(m,vec2(sdB(c,vec3(.6,.33+.16*step(.5,fract(k*.37+.2)),.8),.03),34.+mod(k+2.,3.)*.1)); }
  else m.x=min(m.x,abs(s.z)-2.3);
  return m; }
vec3 env(vec3 rd,float rough){
  float y=max(rd.y,0.);
  vec3 c=mix(vec3(.80,.86,.90),vec3(.30,.56,.88),smoothstep(0.,.18,y));
  c=mix(c,vec3(.12,.32,.70),smoothstep(.16,.7,y));
  vec2 q=rd.xy/(abs(rd.z)+.5);
  float n=textureLod(N,vec3(q*vec2(.7,2.6)+vec2(.2+T*.003,.1),.53),0.).r*.7+textureLod(N,vec3(q*vec2(2.1,6.)+vec2(T*.008,.4),.2),0.).r*.3;
  c=mix(c,vec3(1.05,1.02,1.0),smoothstep(.54,.68,n)*.8*smoothstep(0.,.05,rd.y)*(1.-smoothstep(.2,.4,rd.y))*(1.-rough*.6));
  // 海对面的山影
  float hill=.018+.022*textureLod(N,vec3(rd.x*1.3,.3,.7),0.).r+.012*sin(rd.x*9.);
  c=mix(c,vec3(.30,.45,.62),smoothstep(.003,-.003,rd.y-hill)*step(-.02,rd.y));
  vec3 sea=mix(vec3(.015,.13,.16),vec3(.20,.42,.52),smoothstep(-.10,0.,rd.y))*(.85+.3*textureLod(N,vec3(rd.x*3.,rd.y*60.,T*.05),0.).r);
  c=mix(sea,c,smoothstep(-.006,.002,rd.y));
  c+=vec3(6.,5.6,4.8)*smoothstep(.975-rough*.1,.998,dot(rd,normalize(vec3(-.8,.28,-.2))));
  return c; }
Mat paint(vec3 p,vec3 q,vec3 h,vec3 base,vec3 ink,int i){
  float wear=smoothstep(.62,.80,n3(vec3(q.x*.9,q.y*1.6,q.z*.9)+float(i)*.37));
  float streak=vn(vec2(q.x*26.,q.y*2.2+float(i)));
  vec3 c=base*(.90+.16*n3(vec3(q.xy*1.3,.3)));
  c*=1.-.18*smoothstep(.55,.9,streak)*smoothstep(.2,-.8,q.y/h.y);
  c=mix(c,vec3(.16,.06,.025),wear*.45*step(.72,vn(q.xy*40.)));
  if(q.z>h.z-.09){
    float W=i<2?3.30:4.45, H=i<2?1.21:1.63;
    vec2 uv=vec2(q.x/W+.5, .5-q.y/H);
    if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){
      float a=textureLod(TX,vec2(uv.x,(uv.y+float(i))/3.),0.).a;
      c=mix(c,ink*(.93+.07*streak),a*(1.-.35*wear*step(.8,vn(q.xy*55.))));
    }
  }
  float rail=step(h.y-.11,abs(q.y))+step(h.x-.12,abs(q.x));
  c*=1.-.22*clamp(rail,0.,1.);
  Mat m=M(c,.36); m.f0=.04; return m; }
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(id<10.5) return paint(p,boxL(p,0),HB[0],vec3(.010,.105,.50),vec3(.92,.91,.86),0);
  if(id<11.5) return paint(p,boxL(p,1),HB[1],vec3(.93,.52,.006),vec3(.012,.04,.17),1);
  if(id<12.5) return paint(p,boxL(p,2),HB[2],vec3(.66,.030,.018),vec3(.96,.94,.88),2);
  if(id<20.5){ float g=vn(p.xz*22.)*.5+n3(vec3(p.xz*.4,.6))*.8;
    vec3 c=vec3(.30,.29,.27)*(.62+.55*g);
    float seam=smoothstep(.012,.004,abs(fract(p.x/2.4+.3)-.5)*2.4)+smoothstep(.012,.004,abs(p.z-3.1)); c*=1.-.45*clamp(seam,0.,1.);
    float curb=step(p.z,-2.95); float stripe=step(.5,fract((p.x+p.z)*1.6)); c=mix(c,mix(vec3(.03),vec3(.85,.55,.02),stripe),curb);
    float lane=smoothstep(.06,.05,abs(p.z-3.55))*step(.3,fract(p.x*.55)); c=mix(c,vec3(.80,.62,.05),lane*.85);
    float puddle=smoothstep(.60,.68,n3(vec3(p.xz*.19+.15,.2)))*step(2.2,p.z);
    Mat m=M(c,mix(.75,.05,puddle)); m.refl=puddle*.35; m.alb*=1.-.4*puddle; return m; }
  if(id<21.5){ Mat m=M(vec3(.004,.085,.095),.07); m.f0=.03; return m; }
  if(id<22.5){ Mat m=M(vec3(.025,.028,.032),.35); m.f0=.06; return m; }
  if(id<23.5) return M(vec3(.36,.12,.06),.55);
  if(id<24.5) return M(vec3(.62,.63,.62),.5);
  if(id<25.5) return M(vec3(.03,.20,.18),.5);
  if(id<26.5) return M(vec3(.30,.32,.35),.5);
  if(id<30.5){ Mat m=M(vec3(.80,.42,.008),.3); float w=step(.5,fract((p.x*1.+p.y*1.)*5.5)); if(abs(n.z)>.5) m.alb=mix(m.alb,vec3(.03),w*.9); if(p.y>U[0].y&&length(vec2(n.x,n.z))>.9&&abs(n.y)<.2){ m=M(vec3(.10,.11,.12),.4); m.metal=.6; } return m; }
  if(id<31.5){ Mat m=M(mix(vec3(.72,.70,.66),vec3(.55,.06,.03),step(.62,fract(p.y*.33+.1))),.5); return m; }
  if(id<32.5) return M(p.y<-.3?vec3(.30,.02,.015):vec3(.015,.035,.09),.5);
  if(id<33.5) return M(vec3(.80,.79,.74),.45);
  float k=floor((id-34.)*10.+.5); return M(k<.5?vec3(.55,.08,.03):k<1.5?vec3(.04,.22,.45):vec3(.65,.55,.30),.5); }
vec3 atmos(vec3 c,vec3 rd,float t){ return mix(c,vec3(.66,.78,.90),smoothstep(16.,48.,t)*.6); }
`;

const eng = engine({
  scene, samples: 24,
  light: { LD: [-0.66, 0.46, 0.60], KEY: [3.15, 2.85, 2.45], SKYC: [0.46, 0.62, 0.92], GNDC: [0.24, 0.20, 0.16], FILLD: [0.6, 0.2, 0.75], FILLC: [0.20, 0.24, 0.32], maxT: 60, stepK: 0.8, aoR: 0.22, shK: 14 },
  finish: { exposure: 0.92, bloom: 0.09, cut: 2.0, vignette: 0.24 },
  texture: panels,
  params(t) {
    const U = BOX.map((_, i) => { const c = crate(i, t); return [c.x, c.y, c.swing, c.rise]; });
    const shake = BOX.reduce((s, b, i) => s + (t > b.land ? [0.035, 0.035, 0.085][i] * Math.exp(-(t - b.land) * 9) * Math.sin((t - b.land) * 48) : 0), 0);
    const k = seg(t, 0.2, 2.6, ease.glide), j = seg(t, 2.6, DUR, ease.glide);
    const d = lerp(13.6, 12.5, k) - 0.55 * j;
    const at = [0, lerp(2.55, 2.02, k) + shake, 0];
    return { eye: [lerp(-1.5, -0.35, k) + 0.35 * j, lerp(1.95, 2.35, k) + shake, d], at, fov: 30, ap: 0.022, focus: d - 0.8, U };
  },
  particles(t) {
    const out = [];
    BOX.forEach((b, i) => {
      const a = t - b.land; if (a < 0 || a > 0.65) return;
      const W = i < 2 ? 1.82 : 2.42, D = i < 2 ? 0.62 : 0.68, n = i < 2 ? 130 : 420;
      for (let k = 0; k < n; k++) {
        const h = (j) => hash(i, k, j), side = h(1) < 0.5 ? -1 : 1, front = h(2) < 0.7;
        const x0 = front ? b.x + (h(3) - 0.5) * 2 * W : b.x + side * W, z0 = front ? b.z + D : b.z + (h(4) - 0.5) * 2 * D;
        const vx = front ? (h(5) - 0.5) * 1.2 : side * (1 + 2 * h(5)), vz = front ? 0.6 + 2 * h(6) : (h(6) - 0.5);
        const at = (u) => { const q = (1 - Math.exp(-4 * u)) / 4; return [x0 + vx * q, b.y + 0.03 + (0.3 + 1.1 * h(7)) * q, z0 + vz * q]; };
        out.push({ p: at(a), q: at(Math.max(0, a - 0.02)), size: (0.008 + 0.04 * h(8) * a) * (i < 2 ? 0.8 : 1.1), a: 0.30 * (1 - a / 0.65) ** 1.5, c: [0.80, 0.78, 0.74] });
      }
    });
    return out;
  },
});

export default {
  w: 1920, h: 1080, fps: 24, dur: DUR,
  shots: [{ id: '码头', from: 0, to: DUR, what: '三只写字的集装箱依次落位，拼成“跨过大海来见你”', hero: '蓝黄红三只集装箱', cam: '缓缓推近', why: '一词一箱，落地的顺序就是读的顺序' }],
  events: BOX.map((b, i) => ({ t: b.land, what: ['“跨过”落位', '“大海”落位', '“来见你”落地'][i] })),
  load: eng.load, draw: eng.draw,
};
