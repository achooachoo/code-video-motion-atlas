// 127 辉光：深夜书房里一台电子管收音机通电。先是管子里一根细灯丝从暗红烧到橙白，光晕跟着漫开；
// 刻度盘亮起，指针找台，绿色猫眼管慢慢合拢，台收清楚了。
// 玻璃管壳用 pt.js 里加的薄玻璃：按菲涅耳反射或直接穿过。
import { tracer } from './pt.js';
import { keys, ease, seg, clamp, noise } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.0;
const FONT = '"Noto Sans SC","Microsoft YaHei",sans-serif';

const SCENE = `
uniform sampler2D uDial; uniform float uHeat, uDialOn, uNeedle, uWedge, uEyeOn;
void setup(){}
const vec3 TX=vec3(-1.95,0.,1.95), TS=vec3(.92,1.12,.92);
float walnutN(vec3 p){ return noise3(vec3(p.x*.9+noise3(p*1.7)*1.4,p.y*11.,p.z*11.)); }
void put(inout vec2 r,float d,float id){ if(d<r.x) r=vec2(d,id); }
float ring(vec3 p,float R,float r){ return length(vec2(length(p.xy)-R,p.z))-r; }
void tube(inout vec2 res,vec3 p,float s){
  // p 以管座底面中心为原点
  p/=s; vec2 r=vec2(1e3,0);
  put(r,sdCyl(p-vec3(0,.12,0),.42,.11)-.02,4.);
  put(r,sdTorus(p-vec3(0,.245,0),vec2(.40,.028)),3.);
  float env=sdCap(p,vec3(0,.50,0),vec3(0,1.30,0),.43);
  env=max(env,.24-p.y);
  env=smin(env,sdEll(p-vec3(0,1.73,0),vec3(.05,.085,.05)),.05);
  if(!gShadow) put(r,abs(env)-.004,5.);
  if(env<.02){
    // 上下两片云母、四根支杆
    put(r,sdCyl(p-vec3(0,1.21,0),.33,.006)-.003,8.);
    put(r,sdCyl(p-vec3(0,.40,0),.34,.006)-.003,8.);
    vec3 q=p; q.x=abs(q.x); q.z=abs(q.z);
    put(r,sdCap(q,vec3(.24,.25,.13),vec3(.24,1.34,.13),.009),6.);
    // 屏极：开了一道窗的扁筒
    float shell=abs(length(p.xz*vec2(1.,1.25))-.215)-.008; float pl=max(shell,abs(p.y-.80)-.30);
    pl=max(pl,-max(abs(p.x)-.085,-p.z));
    pl=min(pl,max(abs(p.x)-.29,max(abs(p.z)-.006,abs(p.y-.80)-.30)));
    pl=max(pl,-max(abs(p.x)-.2,-1.));
    put(r,max(shell,max(abs(p.y-.80)-.30,-max(abs(p.x)-.085,-p.z))),6.);
    put(r,sdBox(vec3(abs(p.x)-.265,p.y-.80,p.z),vec3(.045,.30,.006)),6.);
    // 灯丝：窗里一根发卡形细丝，顶上再露出一个小尖拱
    vec3 f=vec3(abs(p.x),p.y,p.z);
    float fil=sdCap(f,vec3(.032,.40,.0),vec3(.032,1.12,.0),.0095);
    fil=min(fil,sdCap(f,vec3(.032,1.12,0),vec3(.13,1.30,.03),.0095));
    fil=min(fil,sdCap(f,vec3(.13,1.30,.03),vec3(0,1.46,.03),.0095));
    put(r,fil,7.);
  }
  r.x*=s; if(r.x<res.x) res=r;
}
vec2 map(vec3 p){
  vec2 res=vec2(p.y,1.);
  put(res,p.z+2.9,12.);
  // 机箱和刻度窗
  float box=sdBox(p-vec3(0,.76,0),vec3(3.12,.70,.98))-.07;
  float win=sdBox(p-vec3(-.55,.76,1.05),vec3(1.90,.46,.14))-.04;
  put(res,max(box,-win),2.);
  put(res,max(sdBox(p-vec3(-.55,.76,1.045),vec3(1.99,.55,.022))-.02,-(sdBox(p-vec3(-.55,.76,1.045),vec3(1.90,.46,.2))-.04)),3.);
  put(res,sdBox(p-vec3(-.55,.76,.90),vec3(1.94,.50,.02)),9.);
  put(res,sdCap(p,vec3(uNeedle,.34,.955),vec3(uNeedle,1.18,.955),.011),10.);
  // 脚、压条
  put(res,sdBox(vec3(abs(p.x)-2.75,p.y-.03,abs(p.z)-.75),vec3(.18,.05,.15))-.02,4.);
  put(res,sdBox(p-vec3(0,1.46,.99),vec3(3.14,.022,.035))-.012,3.);
  put(res,sdBox(p-vec3(0,.10,.99),vec3(3.14,.022,.035))-.012,3.);
  // 猫眼管
  { vec3 q=p-vec3(2.18,.76,1.04); put(res,sdCyl(q.xzy,.34,.035)-.008,11.); put(res,ring(q-vec3(0,0,.02),.385,.045),3.); }
  // 旋钮
  { vec3 q=p-vec3(-2.80,.76,1.12); float a=atan(q.y,q.x); float d=max(length(q.xy)-.215-.008*sin(a*46.),abs(q.z)-.11)-.015; put(res,d*.8,3.); put(res,sdCyl(q.xzy-vec3(0,.12,0),.12,.012)-.01,4.);
    q=p-vec3(2.82,.42,1.10); d=max(length(q.xy)-.12-.005*sin(atan(q.y,q.x)*30.),abs(q.z)-.09)-.012; put(res,d*.8,3.); }
  // 管子后面的两只变压器
  put(res,sdBox(vec3(abs(p.x)-1.0,p.y-1.85,p.z+.62),vec3(.30,.36,.22))-.04,13.);
  put(res,sdBox(vec3(abs(p.x)-1.0,p.y-1.85,p.z+.62),vec3(.36,.22,.16)),6.);
  if(p.y>1.4){
    for(int i=uZero;i<3;i++){ vec3 q=p-vec3(TX[i],1.53,0.05); float bb=length(q.xz)-.62*TS[i];
      if(bb<.05) tube(res,q,TS[i]); else res.x=min(res.x,bb+.04); }
  }
  return res;
}
vec3 heatCol(){ return mix(vec3(1.,.09,.004),vec3(1.,.46,.11),smoothstep(.15,1.,uHeat)); }
Mat material(int id, vec3 p, vec3 n){
  if(id==1){ float g=noise3(vec3(p.x*.7+noise3(p*1.3)*1.6,0.,p.z*9.)); return Mat(mix(vec3(.028,.012,.006),vec3(.10,.043,.018),g),.16,0.,.045,vec3(0)); }
  if(id==2){ float g=walnutN(p); vec3 c=mix(vec3(.035,.014,.006),vec3(.19,.078,.030),smoothstep(.25,.85,g)); c*=.85+.3*noise3(vec3(p.x*6.,p.y*60.,p.z*60.)); return Mat(c,.22,0.,.045,vec3(0)); }
  if(id==3) return Mat(vec3(.76,.54,.22)*(.9+.2*noise3(p*40.)),.24,1.,.9,vec3(0));
  if(id==4) return Mat(vec3(.014,.011,.010),.25,0.,.045,vec3(0));
  if(id==5){ gThin=.004; return Mat(vec3(.955,.965,.96),.02,0.,.04,vec3(0)); }
  if(id==6) return Mat(vec3(.23,.21,.19)*(.8+.4*noise3(p*vec3(9.,60.,9.))),.42,1.,.6,vec3(0));
  if(id==7){ vec3 e=heatCol()*pow(uHeat,1.7)*13.; if(gBounce>0) e*=.2; return Mat(vec3(.2,.12,.08),.6,0.,.04,e); }
  if(id==8) return Mat(vec3(.55,.47,.34),.3,0.,.06,vec3(0));
  if(id==9){ vec2 uv=vec2((p.x+2.45)/3.8,(1.20-p.y)/.88); vec3 c=pow(textureLod(uDial,uv,0.).rgb,vec3(2.2));
    float spot=.72+.38*exp(-pow((p.x-uNeedle)/.55,2.));
    return Mat(c*.05,.08,0.,.035,c*uDialOn*spot*(gBounce>0?.8:1.02)); }
  if(id==10) return Mat(vec3(.5,.012,.008),.3,0.,.04,vec3(.55,.015,.005)*uDialOn);
  if(id==11){ vec2 q=p.xy-vec2(2.18,.76); float r=length(q)/.34, a=abs(atan(q.x,-q.y));
    float lit=smoothstep(uWedge*.5-.03,uWedge*.5+.03,a); float glow=mix(.07,1.,lit)*smoothstep(.34,.40,r)*(1.-smoothstep(.93,1.,r));
    glow*=.65+.55*smoothstep(1.,.35,r)+.1*sin(a*40.);
    return Mat(vec3(.008,.02,.012),.05,0.,.045,vec3(.08,1.,.32)*glow*uEyeOn*1.55); }
  if(id==12){ float u=fract(p.x/2.2); float seam=smoothstep(.02,.0,abs(u-.5)-.47); return Mat(vec3(.030,.020,.016)*(.7+.6*noise3(vec3(p.x*8.,p.y*.7,0.)))*(1.-.6*seam),.45,0.,.03,vec3(0)); }
  return Mat(vec3(.016,.017,.019),.33,0.,.05,vec3(0));
}
vec3 sky(vec3 d){
  vec3 c=vec3(.0022,.0024,.0035);
  // 身后一扇窗透进的一点月光，给玻璃和铜件描边
  c+=vec3(.10,.15,.28)*smoothstep(.91,.975,dot(d,normalize(vec3(-.8,.35,.45))));
  c+=vec3(.20,.12,.06)*smoothstep(.93,.985,dot(d,normalize(vec3(.62,.55,.56))));
  return c;
}
vec3 backdrop(vec3 d){ return vec3(.0025,.0023,.0028); }
`;

function dial() {
  const c = document.createElement('canvas'); c.width = 1520; c.height = 352;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(760, 176, 60, 760, 176, 900); g.addColorStop(0, '#ffc766'); g.addColorStop(0.55, '#e99a34'); g.addColorStop(1, '#8a4a10');
  x.fillStyle = g; x.fillRect(0, 0, 1520, 352);
  x.fillStyle = '#2a1204'; x.strokeStyle = '#2a1204'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 3; x.beginPath(); x.moveTo(40, 132); x.lineTo(1480, 132); x.stroke();
  for (let i = 0; i <= 72; i++) { const X = 40 + i * 20; x.fillRect(X - 1.5, i % 8 === 0 ? 100 : 116, 3, i % 8 === 0 ? 32 : 16); }
  x.font = `700 66px Georgia,${FONT}`;
  ['540', '600', '700', '800', '1000', '1200', '1400', '1600'].forEach((s, i) => x.fillText(s, 110 + i * 186, 60));
  x.font = `700 62px ${FONT}`;
  [['云栖', 190], ['松果岭', 480], ['月牙湾', 1030], ['萤火渡', 1330]].forEach(([s, X]) => x.fillText(s, X, 214));
  x.font = 'italic 40px Georgia'; x.fillText('kHz', 760, 214);
  x.lineWidth = 2; x.beginPath(); x.moveTo(120, 288); x.lineTo(1400, 288); x.stroke(); x.font = `34px Georgia`; x.fillStyle = '#4a2206'; x.fillText('M E D I U M   W A V E', 760, 320);
  return c;
}

let P, dialTex;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: '灯丝', from: 0, to: 1.9, what: '暗里一只电子管，细灯丝从暗红烧到橙白，光晕漫开', hero: '一只管子占满画面高', cam: '近、慢推', why: '先看清细芯，再看光怎么漫' },
    { id: '开机', from: 1.9, to: 4.6, what: '拉远成整台收音机，刻度盘亮，指针找台，猫眼一张一合', hero: '收音机占画面宽八成半', cam: '拉远', carry: '同一只管子', why: '知道这团光长在什么上面' },
    { id: '收台', from: 4.6, to: DUR, what: '猫眼合拢，台收清楚，暖光稳住', hero: '整机', cam: '慢推', carry: '同一台机器', why: '结果' },
  ],
  events: [{ t: 0.4, what: '通电' }, { t: 1.9, what: '刻度灯亮' }, { t: 2.35, what: '指针走' }, { t: 4.6, what: '猫眼合上' }],
  async load() {
    await document.fonts.ready;
    P = tracer(W, H, SCENE, { bounces: 3, steps: 180, shadowSteps: 80, eps: 0.0015, stepK: 0.85, far: 30 });
    dialTex = P.G.image(dial());
  },
  draw(ctx, t) {
    const heat = keys(t, [[0.35, 0], [0.8, 0.22, ease.glide], [1.9, 1, ease.move], [DUR, 1]]) * (1 + 0.025 * noise(t * 9, 3) - 0.0125);
    const dialOn = keys(t, [[1.85, 0], [1.93, 0.75], [2.01, 0.2], [2.1, 0.6], [2.6, 1, ease.glide], [DUR, 1]]);
    const needle = keys(t, [[2.3, -2.25], [2.95, -1.15, ease.move], [3.2, -1.3, ease.move], [3.85, 0.1, ease.move], [4.25, 0.62, ease.move], [4.65, 0.385, ease.glide], [DUR, 0.385]]);
    const wedge = keys(t, [[2.3, 1.95], [2.95, 1.0, ease.move], [3.2, 1.75, ease.move], [3.85, 0.95, ease.move], [4.25, 0.75, ease.move], [4.65, 0.07, ease.move], [DUR, 0.07]]) + (t < 4.4 ? 0.12 * (noise(t * 6, 5) - 0.5) : 0);
    const eyeOn = seg(t, 2.05, 2.6, ease.move);
    const m = seg(t, 1.55, 3.25, ease.move), push = seg(t, 3.25, DUR, ease.glide), near = seg(t, 0, 1.55);
    const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
    const eye = mix(mix([-0.75 + 0.1 * near, 2.62, 3.75 - 0.3 * near], [-0.25, 3.1, 9.7], m), [0.35, 2.8, 8.75], push);
    const at = mix(mix([0, 2.46, 0], [0, 1.44, 0], m), [0.08, 1.4, 0], push);
    const k = Math.pow(heat, 1.8), lamp = [1.0 * k, 0.42 * k, 0.12 * k];
    const lights = [
      { pos: [-1.95, 2.45, 0.36], col: lamp.map((v) => v * 0.55), size: 0.03 },
      { pos: [0, 2.62, 0.45], col: lamp.map((v) => v * 0.75), size: 0.03 },
      { pos: [1.95, 2.45, 0.36], col: lamp.map((v) => v * 0.55), size: 0.03 },
      { pos: [-0.55, 0.75, 2.0], col: [1.0 * dialOn, 0.55 * dialOn, 0.16 * dialOn], size: 0.5 },
      { pos: [-3.4, 0.9, 2.6], col: [0.55 * dialOn, 0.30 * dialOn, 0.13 * dialOn], size: 0.3 },
      { pos: [-4.2, 3.6, 3.6], col: [0.55, 0.75, 1.3].map((v) => v * (1.1 - 0.5 * k)), size: 0.8 },
    ];
    P.draw(ctx, {
      t, spp: 72, eye, at, fov: 30, aper: 0.045 + 0.03 * (1 - m),
      sunDir: [-0.55, 0.45, -0.7], sunCol: [0.10, 0.14, 0.27], sunSize: 0.05, lights,
      vars: { uDial: dialTex, uHeat: heat, uDialOn: dialOn, uNeedle: needle, uWedge: wedge, uEyeOn: eyeOn },
      exposure: 1.1, bloom: 0.55, cut: 0.95, vignette: 0.45, grain: 0.012,
    });
  },
};
