// 148 音量包络。焦糖布丁跟着说话声的轻重颤：轻时只抖一点，响时整个弹起来、樱桃离开布丁蹦高。
// 驱动量是 assets/env.json（声音.mjs 从录音算出）。布丁是两根阻尼弹簧，樱桃按重力落回，全部先算好。
import { gl, lens } from '/kit/gl.js';
import { seg, ease, clamp, lerp } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5.5, HZ = 480, PH = 0.6, PY = 0.066, CR = 0.125;
const LINES = [['轻一点', 0.47, 58], ['响一点', 2.05, 104], ['再轻一点', 3.72, 54]];

const SCENE = `
uniform vec2 R; uniform int ZI; uniform vec3 cP, cX, cY, cZ; uniform float foc, uT, uM, uSway, uSq, uBr; uniform vec3 uCh; uniform vec2 uTilt; uniform sampler2D E; out vec4 o;
const float PH=${PH}, PY=${PY}, CR=${CR};
const vec3 LD=vec3(-.5767,.7115,.4013);
const vec3 SPK=vec3(-1.3,.34,-.6); const vec3 SPD=vec3(.6,0.,.8);
float sdCap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa=p-a, ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r; }
float smin(float a, float b, float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
vec3 local(vec3 p){ // 把点变回没变形的布丁里
  vec3 q=p-vec3(0,PY,0); q/=uBr; float h=clamp(q.y/PH,0.,1.);
  q.x-=uSway*h*h; q.z-=uSway*.35*h*h; q.y/=1.+uSq; q.xz*=sqrt(1.+uSq*clamp(1.-abs(h-.45)*1.1,0.,1.)*1.0); return q;
}
float drip(float a){ return .045 + .15*pow(max(0.,sin(a*5.+1.2)),6.) + .09*pow(max(0.,sin(a*3.-.4)),10.); }
float pud(vec3 p){
  vec3 q=local(p); float r=length(q.xz), a=atan(q.z,q.x);
  float side=r-mix(.64,.45,clamp(q.y/PH,0.,1.))*(1.+.014*cos(a*18.));
  float d2=max(side*.95, abs(q.y-PH*.5)-PH*.5);
  vec2 w=vec2(side*.95+.07, abs(q.y-PH*.5)-PH*.5+.07);
  d2=length(max(w,0.))+min(max(w.x,w.y),0.)-.07;
  // 焦糖层：顶上和淌下来的几道稍稍鼓起
  float cm=smoothstep(PH-.06-drip(a)-.012, PH-.06-drip(a)+.012, q.y);
  return (d2-.011*cm)*.8*uBr;
}
float plate(vec3 p){
  float r=length(p.xz), a=atan(p.z,p.x);
  vec2 w=vec2(r-1.1, abs(p.y-.028)-.022); float d=length(max(w,0.))+min(max(w.x,w.y),0.)-.008;
  d=smin(d, length(vec2(r-1.13-.016*abs(sin(a*14.)), p.y-.072))-.03, .05);
  return d;
}
float puddle(vec3 p){ float r=length(p.xz), a=atan(p.z,p.x); float e=.8+.045*sin(a*5.+.7)+.03*sin(a*9.); vec2 w=vec2(r-e+.02, abs(p.y-.055)-.005); return length(max(w,0.))+min(max(w.x,w.y),0.)-.015; }
float cherry(vec3 p){
  vec3 q=p-uCh; float c=cos(uTilt.x), s=sin(uTilt.x); q.xy=mat2(c,s,-s,c)*q.xy;
  float d=length(q*vec3(1.,1.04,1.))-CR; d=-smin(-d, length(q-vec3(0,CR*1.12,0))-CR*.34, .03);
  return d;
}
float stem(vec3 p){
  vec3 q=p-uCh; float c=cos(uTilt.x), s=sin(uTilt.x); q.xy=mat2(c,s,-s,c)*q.xy;
  float d=1e9; vec3 a=vec3(0,CR*.72,0);
  for(int i=ZI;i<6;i++){ float u=float(i+1)/6.; vec3 b=vec3(.16*u*u+uTilt.y*u*u, CR*.72+.26*u-.04*u*u, .03*u); d=min(d, sdCap(q,a,b,.0095-.002*u)); a=b; }
  return d;
}
float spoon(vec3 p){
  vec3 q=p-vec3(.83,.1,.5); float c=cos(.62), s=sin(.62); q.xz=mat2(c,-s,s,c)*q.xz;
  float bowl=(length(q/vec3(.15,.035,.1))-1.)*.035; bowl=max(bowl, -((length((q-vec3(0,.028,0))/vec3(.13,.03,.085))-1.)*.03));
  float h=sdCap(q*vec3(1.,1.9,1.), vec3(.13,0.,0.), vec3(.6,.01,0.), .027)/1.9;
  return smin(bowl,h,.03);
}
float speaker(vec3 p){
  vec3 q=p-SPK; float z=dot(q,SPD); vec3 rr=q-SPD*z; float r=length(rr);
  vec2 w=vec2(r-.27, abs(z)-.11); float d=length(max(w,0.))+min(max(w.x,w.y),0.)-.05;
  d=smin(d, length(vec2(r-.235, z-.16-.012*uM))-.016, .01);
  d=min(d, length(max(abs(vec3(abs(dot(q,vec3(.8,0,-.6)))-.18, q.y+.32, z))-vec3(.04,.03,.09),0.))-.012);
  return d;
}
vec2 map(vec3 p){
  vec2 r=vec2(p.y, 0.);
  float d=plate(p); if(d<r.x) r=vec2(d,1.);
  d=puddle(p); if(d<r.x) r=vec2(d,2.);
  d=length(p-vec3(0,.4,0))-1.25; if(d<r.x){ d=pud(p); if(d<r.x) r=vec2(d,3.); }
  d=length(p-uCh)-.45; if(d<r.x){ d=cherry(p); if(d<r.x) r=vec2(d,4.); d=stem(p); if(d<r.x) r=vec2(d,5.); }
  d=spoon(p); if(d<r.x) r=vec2(d,6.);
  d=speaker(p); if(d<r.x) r=vec2(d,7.);
  return r;
}
vec3 backdrop(vec3 rd){
  float t=(-2.6-cP.z)/rd.z; vec3 p=cP+rd*t;
  vec3 c=mix(vec3(.80,.24,.21), vec3(.95,.42,.35), clamp(p.y*.55+.35-p.x*.08,0.,1.));
  // 布丁背后一团光，半径跟着音量
  float rad=.42+1.05*uM, d=length((p.xy-vec2(0,.2))*vec2(.88,1.));
  c=mix(c, vec3(1.0,.80,.66), (.12+.55*uM)*smoothstep(rad*1.25, rad*.55, d));
  return c;
}
vec3 env(vec3 d){
  vec3 c=mix(vec3(.55,.22,.18), vec3(1.0,.62,.54), clamp(d.y*.8+.45,0.,1.));
  c+=vec3(2.6,2.5,2.3)*smoothstep(.80,.93,dot(d,normalize(vec3(-.6,.62,.5))));
  c+=vec3(.9,.85,.8)*smoothstep(.92,.975,dot(d,normalize(vec3(.85,.25,.45))));
  return c;
}
float shadowF(vec3 ro){
  float s=1., t=.03;
  for(int i=ZI;i<56;i++){ float h=map(ro+LD*t).x; s=min(s, 7.*h/t); t+=clamp(h,.012,.12); if(s<.01||t>3.) break; }
  return clamp(s,0.,1.);
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/(.5*R.y); vec3 rd=normalize(cZ*foc+cX*uv.x+cY*uv.y);
  float t=.6, m=0.; bool got=false;
  for(int i=ZI;i<170;i++){ vec3 p=cP+rd*t; vec2 h=map(p); if(h.x<.0005*t){ got=true; m=h.y; break; } t+=h.x*.92; if(t>7.) break; }
  if(!got || (m==0. && length((cP+rd*t).xz)>5.5)){ o=vec4(backdrop(rd),1.); return; }
  vec3 p=cP+rd*t;
  vec3 n=vec3(0);
  for(int i=ZI;i<4;i++){ vec3 e=.5773*(2.*vec3(((i+3)>>1)&1,(i>>1)&1,i&1)-1.); n+=e*map(p+e*.0012).x; }
  n=normalize(n);
  float ao=1.; for(int i=ZI;i<5;i++){ float hh=.02+.06*float(i); ao-=max(0.,hh-map(p+n*hh).x)*(1.1-.18*float(i)); } ao=clamp(ao,0.,1.);
  float sh=shadowF(p+n*.006);
  float ndl=dot(n,LD), ndv=max(dot(-rd,n),0.); vec3 r=reflect(rd,n), hv=normalize(LD-rd);
  vec3 al=vec3(.8), c; float F0=.04, shine=.35, sss=0.;
  if(m==0.){ al=vec3(.80,.52,.42); shine=.05;
    // 声波：离音箱越远，听到的是越早的音量
    float d=length(p.xz-SPK.xz), te=uT-d/2.4; float v= te>0. ? textureLod(E, vec2(te/${DUR.toFixed(1)}, .5), 0.).r : 0.;
    float ring=pow(.5+.5*cos(6.28318*te*7.),3.);
    al=mix(al, vec3(.98,.95,.86), clamp(v*2.2,0.,1.)*ring*smoothstep(.3,.45,d)*smoothstep(4.2,2.6,d));
  }
  if(m==1.){ al=vec3(.90,.91,.90); shine=.55; }
  if(m==2.){ al=vec3(.30,.085,.008); shine=1.; F0=.05; }
  if(m==6.){ al=vec3(.30,.33,.38); F0=.6; shine=1.; }
  if(m==5.){ al=vec3(.20,.24,.05); shine=.3; }
  if(m==4.){ al=vec3(.55,.004,.012); shine=1.; F0=.05; sss=.55; }
  if(m==7.){ vec3 q=p-SPK; float z=dot(q,SPD); vec3 rr=q-SPD*z; float rl=length(rr);
    al=vec3(.20,.55,.46); shine=.7;
    if(z>.12 && rl<.215){ vec2 g=vec2(dot(rr,vec3(.8,0,-.6)), rr.y)/.042; g.x+=.5*mod(floor(g.y),2.); float hole=smoothstep(.34,.26,length(fract(g)-.5)); al=mix(vec3(.86,.84,.78), vec3(.05,.07,.08), hole); shine=.3; }
    if(abs(rl-.235)<.02&&z>.13) al=mix(vec3(.93,.90,.82), vec3(1.0,.75,.3), uM); }
  if(m==3.){
    vec3 q=local(p); float a=atan(q.z,q.x);
    float cm=smoothstep(PH-.06-drip(a)-.01, PH-.06-drip(a)+.008, q.y);
    float edge=smoothstep(PH-.06-drip(a), PH-.06-drip(a)+.09, q.y);
    vec3 cust=vec3(.97,.60,.115), car=mix(vec3(.55,.19,.012), vec3(.24,.058,.004), edge);
    al=mix(cust,car,cm); shine=mix(.45,1.1,cm); F0=.045; sss=mix(.6,.3,cm);
  }
  float dif=clamp((ndl+sss*.5)/(1.+sss*.5),0.,1.);
  vec3 amb=mix(vec3(.50,.25,.20), vec3(.95,.72,.68), .5+.5*n.y);
  c=al*(vec3(1.55,1.45,1.32)*dif*mix(.28,1.,sh) + amb*ao*.55);
  // 透光：边缘和背光侧泛暖
  c+=al*vec3(1.0,.65,.35)*sss*(.20*pow(1.-ndv,1.6)+.16*clamp(.6-ndl,0.,1.))*ao;
  float F=F0+(1.-F0)*pow(1.-ndv,5.);
  c+=env(r)*F*shine*(F0>.3?al*1.4:vec3(1.))*mix(.6,1.,ao) + vec3(3.)*pow(max(dot(n,hv),0.),mix(40.,500.,clamp(shine,0.,1.)))*shine*sh*.6;
  if(m==0.) c=mix(c, backdrop(rd), smoothstep(2.6,5.4,length(p.xz)));
  o=vec4(c,1.);
}`;
const POST = `uniform sampler2D A; uniform vec2 R; uniform float uT; out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){ vec2 u=gl_FragCoord.xy/R, q=u-.5, e=.375/R; vec3 c=vec3(0);
  for(int i=-1;i<2;i+=2) for(int j=-1;j<2;j+=2) c+=textureLod(A,u+e*vec2(i,j),0.).rgb; c*=.25;
  c*=1.-.16*dot(q,q);
  c=mix(c, .78+.22*(1.-exp(-(c-.78)/.22)), step(.78,c));
  c=pow(max(c,0.),vec3(1./2.2));
  o=vec4(c+(h(gl_FragCoord.xy+uT*31.)-.5)*.008,1.); }`;

let G, P, PO, hdr, ET, SIM, ENV;
// 整片先算好：晃（sway）、压扁回弹（sq）、樱桃高度
function simulate(env) {
  const dt = 1 / HZ, n = Math.round(DUR * HZ) + 2, out = [];
  let x = 0, vx = 0, q = 0, vq = 0, yc = 0, vc = 0, slow = 0, lastTop = null, air = 0, tilt = 0, vt = 0;
  for (let i = 0; i < n; i++) {
    const t = i * dt, m = env[i] || 0;
    const wx = 2 * Math.PI * 3.6, wq = 2 * Math.PI * 4.4;
    vx += (-wx * wx * x - 2 * 0.09 * wx * vx + 28 * m * Math.sin(2 * Math.PI * 3.6 * t)) * dt; x += vx * dt;
    vq += (-wq * wq * q - 2 * 0.11 * wq * vq + 58 * Math.pow(m, 1.7) * Math.sin(2 * Math.PI * 4.4 * t + 1)) * dt; q += vq * dt;
    slow += (m - slow) * (1 - Math.exp(-dt / 0.09));
    const br = 1 + 0.085 * slow, top = PY + (PH * (1 + q) + 0.012) * br + CR * 0.9;
    const vtop = lastTop === null ? 0 : (top - lastTop) / dt; lastTop = top;
    if (i === 0) yc = top;
    vc -= 9 * dt; yc += vc * dt;
    if (yc <= top) { if (air > 0.05) vt += (i % 2 ? 1 : -1) * Math.min(3, air * 14); yc = top; vc = Math.max(vc, vtop); air = 0; } else air += dt;
    vt += (-260 * tilt - 6 * vt - 14 * vx) * dt; tilt += vt * dt;
    out.push({ x, q, br, yc, tilt: clamp(tilt, -0.5, 0.5), m, slow });
  }
  return out;
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '甜点台', from: 0, to: DUR, what: '三句话轻、响、更轻，布丁跟着抖、弹、收', view: '略俯近景', hero: '焦糖布丁和樱桃占画高六成多', cam: '极慢推', why: '机位不动，幅度大小直接可比' }],
  events: [{ t: 0.47, what: '轻声' }, { t: 2.05, what: '大声，樱桃蹦起' }, { t: 3.72, what: '更轻，收住' }],
  audio: { voice: 'assets/voice.wav' },
  async load() {
    G = gl(W, H); P = G.program(SCENE); PO = G.program(POST); hdr = G.target(2880, 1620);
    ENV = (await (await fetch(new URL('./assets/env.json', import.meta.url))).json()).env;
    SIM = simulate(ENV);
    const c = new OffscreenCanvas(1024, 1), g = c.getContext('2d');
    for (let i = 0; i < 1024; i++) { const v = Math.round(255 * (ENV[Math.round((i / 1024) * DUR * HZ)] || 0)); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i, 0, 1, 1); }
    ET = G.image(c);
  },
  draw(ctx, t) {
    const s = SIM[Math.min(SIM.length - 1, Math.round(t * HZ))], push = seg(t, 0, DUR, ease.glide);
    const L = lens([0.02, 1.55 - 0.04 * push, 3.45 - 0.16 * push], [-0.09, 0.43, -0.05], 31);
    const sway = s.x, ch = [sway * s.br * 0.9 + 0.01, s.yc, sway * 0.35];
    G.pass(P, hdr, { ...L, uT: t, uM: Math.pow(s.slow, 0.75), uSway: sway, uSq: s.q, uBr: s.br, uCh: ch, uTilt: [s.tilt - 0.12, sway * 0.6], E: ET, ZI: 0 });
    G.g.flush();
    G.pass(PO, null, { A: hdr, uT: t });
    if (G.g.isContextLost()) throw Error('显卡上下文丢了');
    ctx.drawImage(G.canvas, 0, 0);
    // 字幕：字号就是这句话的轻重
    let k = -1; LINES.forEach((l, i) => { if (t >= l[1] - 0.05) k = i; });
    if (k >= 0) {
      const [text, from, size] = LINES[k], a = seg(t, from - 0.05, from + 0.18, ease.arrive);
      ctx.save(); ctx.translate(W / 2, 1002); const sc = (0.9 + 0.1 * a) * (1 + 0.16 * Math.pow(s.m, 1.2)); ctx.scale(sc, sc);
      ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `800 ${size}px "Microsoft YaHei"`;
      ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(255,246,236,0.95)'; ctx.lineWidth = 14; ctx.strokeText(text, 0, 0); ctx.fillStyle = '#5a1d14'; ctx.fillText(text, 0, 0);
      ctx.restore();
    }
  },
};
