// 134 扫描线与 CRT：拧开一台橘色老电视，一个亮点扯成线、撑成画面；镜头一直推进去，
// 热气球原来是一行一行、一粒一粒红绿蓝拼出来的；关机时画面又缩回一个点。
import { keys, ease, clamp, hash } from '/kit/lib.js';
import { studio } from '/film/studio.js';

const W = 1920, H = 1080, FPS = 24, DUR = 7.25;
const SAMPLES = 40;
const ON = 0.62, OFF = 6.2;

const BODY = `
uniform sampler2D Sc; uniform float hx, hy, white, gain, dotA, zk, beam, head, kr;
const vec2 SC=vec2(-.65,2.95), SH=vec2(2.25,1.75);
float box2(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
vec2 map(vec3 p){
  vec2 r=vec2(p.z+3.,1.);
  r=U(r,vec2(sdRBox(p-vec3(0,-1.6,.2),vec3(11.,1.6,3.6),.14),2.));
  vec3 q=p-vec3(0,2.9,0);
  float sc2=box2(p.xy-SC,SH,.45);
  float body=sdRBox(q,vec3(3.4,2.45,1.8),.55);
  body=max(body,-max(sc2-.1, 1.2-p.z));
  r=U(r,vec2(body,3.));
  vec2 a=(p.xy-SC)/SH;
  float zs=1.5+.34*max(1.-.5*dot(a,a),0.);
  r=U(r,vec2(max(max(sc2-.04, p.z-zs), 1.1-p.z)*.9,4.));
  r=U(r,vec2(max(abs(sc2-.15)-.11, abs(p.z-1.8)-.09)-.035,5.));
  r=U(r,vec2(sdRBox(p-vec3(2.52,2.95,1.8),vec3(.58,1.92,.07),.06),5.));
  vec3 k1=p-vec3(2.52,4.15,1.98), k2=p-vec3(2.52,3.05,1.98);
  r=U(r,vec2(min(sdCyl(k1.xzy,.4,.16),sdCyl(k2.xzy,.4,.16))-.03,6.));
  vec2 pa=rot(-kr)*k1.xy; float ptr=sdRBox(vec3(pa.x,pa.y-.21,k1.z-.19),vec3(.045,.17,.03),.02);
  ptr=min(ptr,sdRBox(vec3(k2.x,k2.y-.21,k2.z-.19),vec3(.045,.17,.03),.02));
  float gy=p.y-1.75; gy-=.2*clamp(floor(gy/.2+.5),-3.,3.);
  ptr=min(ptr,sdRBox(vec3(p.x-2.52,gy,p.z-1.89),vec3(.42,.04,.03),.02));
  ptr=min(ptr,sdCyl(vec3(abs(p.x)-2.5,p.y-.22,abs(p.z)-1.15),.2,.24));
  ptr=min(ptr,sdEll(p-vec3(0,5.33,0),vec3(.55,.3,.55)));
  r=U(r,vec2(ptr,7.));
  float an=min(sdCap(p,vec3(.15,5.4,0),vec3(2.15,6.95,-.5),.04), sdCap(p,vec3(-.15,5.4,0),vec3(-1.75,7.1,-.5),.04));
  an=min(an,min(length(p-vec3(2.15,6.95,-.5))-.11, length(p-vec3(-1.75,7.1,-.5))-.11));
  r=U(r,vec2(an,8.));
  vec3 m=p-vec3(-4.75,.78,1.9);
  float mug=max(sdCyl(m,.68,.78)-.03, -sdCyl(m-vec3(0,.3,0),.58,.72));
  mug=min(mug,sdTorus((m-vec3(-.74,.02,0)).xzy,.4,.11));
  r=U(r,vec2(mug,9.));
  r=U(r,vec2(sdCyl(m-vec3(0,.42,0),.59,.04),10.));
  vec3 c=p-vec3(4.85,0,-.5);
  float pot=sdCyl(c-vec3(0,.55,0),.62+.12*c.y,.55)-.03; pot=min(pot,sdCyl(c-vec3(0,1.16,0),.86,.13)-.03);
  r=U(r,vec2(pot*.9,11.));
  float cac=sdCap(c,vec3(0,1.2,0),vec3(0,3.05,0),.4);
  cac=min(cac,min(sdCap(c,vec3(0,1.9,0),vec3(.68,2.1,0),.18),sdCap(c,vec3(.68,2.1,0),vec3(.72,2.75,0),.18)));
  cac=min(cac,min(sdCap(c,vec3(0,2.2,0),vec3(-.6,2.35,0),.16),sdCap(c,vec3(-.6,2.35,0),vec3(-.62,2.8,0),.16)));
  r=U(r,vec2(cac,12.));
  return r;
}
vec3 crt(vec2 uv){
  vec2 c=uv-.5;
  const float NL=150., NT=190.;
  float j=floor(uv.y*NL), off=mod(j,2.)*.5, i=floor(uv.x*NT+off);
  vec2 g=vec2((i+.5-off)/NT,(j+.5)/NL);
  vec3 pic=pow(textureLod(Sc,vec2(g.x,1.-g.y),0.).rgb,vec3(2.2));
  float inside=(1.-smoothstep(hx-.012,hx,abs(c.x)))*(1.-smoothstep(hy-.003,hy+.003,abs(c.y)));
  vec3 col=mix(pic,vec3(.85,.95,1.),white)*gain*inside;
  float fx=fract(uv.x*NT+off)*3., k=floor(fx), sx=fract(fx)-.5, fy=fract(uv.y*NL)-.5;
  float blob=(1.-smoothstep(.26,.5,abs(sx)))*(1.-smoothstep(.24,.5,abs(fy)));
  vec3 msk=vec3(float(k<.5), float(k>.5&&k<1.5), float(k>1.5));
  // 扫描束：刚画过的行最亮，越早画的越暗
  float line=(NL-1.-j)/NL, age=fract(beam-line), j0=floor(fract(beam)*NL);
  float isFront=float(abs((NL-1.-j)-j0)<.5);
  float fresh=1.-isFront*step(head,uv.x);
  float per=mix(.86+.34*exp(-age*8.), .42+1.05*exp(-age*14.)*fresh, zk);
  vec3 out_=col*per*(msk*blob*6.4+.09);
  float spot=isFront*zk*exp(-pow((uv.x-head)*NT/1.6,2.))*exp(-fy*fy*14.);
  out_+=vec3(3.5,3.8,4.2)*spot*inside+col*msk*blob*isFront*fresh*zk*4.;
  out_+=vec3(.9,.95,1.)*dotA*exp(-dot(c/vec2(.012,.016),c/vec2(.012,.016)));
  out_+=vec3(.5,.6,.7)*dotA*.12*exp(-dot(c/vec2(.08,.1),c/vec2(.08,.1)));
  return out_;
}
Mat material(float id, vec3 p, inout vec3 n){
  Mat m=Mat(vec3(.8),.9,0.,vec3(0));
  if(id<1.5){
    vec3 a=vec3(.86,.40,.31)*(.95+.1*fb(p.xy*2.5));
    vec2 w=p.xy-vec2(4.9,5.2); w.x-=w.y*.45;
    float wm=(1.-smoothstep(1.55,1.75,abs(w.x)))*(1.-smoothstep(2.4,2.6,abs(w.y)))*smoothstep(.08,.16,abs(w.x))*smoothstep(.08,.16,abs(w.y+.3));
    m.alb=a; m.emit=a*vec3(.75,.55,.34)*wm;
  }
  else if(id<2.5){ m.alb=vec3(.78,.66,.46)*(.96+.08*vn(p.xz*vec2(2.,9.))); m.rough=.45;
    m.emit=vec3(.05,.09,.13)*hy*2.*exp(-length((p.xz-vec2(-.65,3.))*vec2(.35,.55))*1.2); }
  else if(id<3.5) m=Mat(vec3(.82,.19,.012),.26,0.,vec3(0));
  else if(id<4.5){
    vec2 uv=(p.xy-SC)/SH*.5+.5;
    m=Mat(vec3(.012,.018,.017),.14,0.,crt(uv));
  }
  else if(id<5.5) m=Mat(vec3(.82,.76,.62),.3,0.,vec3(0));
  else if(id<6.5) m=Mat(vec3(.75,.74,.72),.22,1.,vec3(0));
  else if(id<7.5) m=Mat(vec3(.035,.022,.018),.4,0.,vec3(0));
  else if(id<8.5) m=Mat(vec3(.8,.8,.82),.18,1.,vec3(0));
  else if(id<9.5) m=Mat(vec3(.06,.42,.38),.2,0.,vec3(0));
  else if(id<10.5) m=Mat(vec3(.07,.025,.008),.12,0.,vec3(0));
  else if(id<11.5) m=Mat(vec3(.5,.14,.05)*(.9+.2*vn(p.xy*30.)),.8,0.,vec3(0));
  else { float s=smoothstep(.55,.95,abs(sin(atan(p.z+.5,p.x-4.85)*8.))); m=Mat(mix(vec3(.05,.2,.05),vec3(.16,.42,.1),s),.6,0.,vec3(0)); }
  return m;
}
vec3 sky(vec3 rd){
  vec3 c=mix(vec3(.45,.3,.24),vec3(.85,.72,.68),clamp(rd.y*.7+.5,0.,1.));
  vec3 wd=normalize(vec3(.78,.32,.54));
  vec3 u=normalize(cross(wd,vec3(0,1,0))), v=cross(u,wd);
  vec2 w=vec2(dot(rd,u),dot(rd,v));
  float win=(1.-smoothstep(.2,.23,abs(w.x)))*(1.-smoothstep(.27,.3,abs(w.y)))*smoothstep(.008,.02,abs(w.x))*smoothstep(.008,.02,abs(w.y))*step(0.,dot(rd,wd));
  c+=vec3(6.,5.6,5.)*win;
  return c;
}
vec3 LDIR(){ return normalize(vec3(.66,.6,.46)); }
vec3 SUNC(){ return vec3(2.5,2.2,1.8); }
vec3 AMBC(){ return vec3(.62,.56,.62); }
vec3 BOUNCE(){ return vec3(.4,.3,.22); }
`;

// ---- 屏幕里播的节目：热气球 ----
let S, pc, px;
function program(t) {
  const x = px, w = 640, h = 480, TAU = Math.PI * 2;
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1668d8'); g.addColorStop(0.75, '#7cd0f4'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#ffd21f'; x.beginPath(); x.arc(548, 82, 42, 0, TAU); x.fill();
  x.fillStyle = '#ffffff';
  for (const [cx, cy, s, v] of [[90, 100, 1, 14], [460, 210, 0.75, 9], [120, 300, 0.55, 6]]) for (const [dx, dy, r] of [[-42, 6, 26], [-10, -8, 38], [28, 0, 30], [56, 10, 20]]) { x.beginPath(); x.arc(cx + dx * s + v * t, cy + dy * s, r * s, 0, TAU); x.fill(); }
  const hill = (y0, a, col, ph) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 8) x.lineTo(i, y0 + a * Math.sin(i * 0.011 + ph) + a * 0.4 * Math.sin(i * 0.031 + ph * 2)); x.lineTo(w, h); x.fill(); };
  hill(380, 28, '#2f9e44', 1); hill(428, 20, '#7cc52a', 3.4);
  for (let i = 0; i < 40; i++) { x.fillStyle = ['#ff4040', '#ffe040', '#ffffff'][i % 3]; x.beginPath(); x.arc(hash(i, 1) * w, 440 + hash(i, 2) * 36, 3 + 2 * hash(i, 3), 0, TAU); x.fill(); }
  // 气球
  const bx = 288 + 10 * Math.sin(t * 0.9), by = 188 - 7 * (t - 3.5), R = 112;
  const env = () => { x.beginPath(); x.moveTo(bx - 26, by + 132); x.bezierCurveTo(bx - 60, by + 92, bx - R, by + 60, bx - R, by); x.arc(bx, by, R, Math.PI, TAU); x.bezierCurveTo(bx + R, by + 60, bx + 60, by + 92, bx + 26, by + 132); x.closePath(); };
  x.save(); env(); x.clip();
  const cols = ['#e5202a', '#ffd21f', '#ffffff', '#ff7a1a'];
  for (let i = 0; i < 9; i++) { x.fillStyle = cols[i % 4]; const k0 = -1 + (i / 9) * 2, k1 = -1 + ((i + 1) / 9) * 2; x.beginPath(); x.moveTo(bx + k0 * 27, by + 134); x.bezierCurveTo(bx + k0 * 150, by + 40, bx + k0 * 135, by - 90, bx + k0 * 20, by - R - 4); x.lineTo(bx + k1 * 20, by - R - 4); x.bezierCurveTo(bx + k1 * 135, by - 90, bx + k1 * 150, by + 40, bx + k1 * 27, by + 134); x.fill(); }
  x.restore();
  x.strokeStyle = '#3a2410'; x.lineWidth = 3; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(bx + s * 24, by + 132); x.lineTo(bx + s * 17, by + 162); x.stroke(); }
  x.fillStyle = '#a8621c'; x.fillRect(bx - 22, by + 160, 44, 30); x.fillStyle = '#e0a048'; x.fillRect(bx - 22, by + 160, 44, 7);
}

const zoomAt = (t) => keys(t, [[0, 0], [2.05, 0], [3.55, 1, ease.glide], [4.75, 1], [5.95, 0, ease.glide]]);
const camAt = (t) => {
  const z = zoomAt(t), k = 1 - (1 - z) ** 2.2;
  const wide = [0, 3.5, 0.6], near = [-1.38 + 0.03 * (t - 4), 3.5 - 0.015 * (t - 4), 1.8];
  const at = wide.map((v, i) => v + (near[i] - v) * k);
  const D = Math.exp(Math.log(15.6 - 0.25 * t) * (1 - z) + Math.log(1.55 - 0.16 * clamp((t - 3.5) / 1.3)) * z);
  const d = [0.1 * (1 - k), 0.13 * (1 - k), 1], l = Math.hypot(...d);
  return { eye: at.map((v, i) => v + (d[i] / l) * D), at, fov: 30, ap: 0.0042 * D * (1 - 0.7 * z), focus: D };
};
const frame = (t) => {
  const hx = t < ON ? 0 : t < OFF + 0.15 ? keys(t, [[ON, 0.012], [ON + 0.2, 0.5, ease.arrive]]) : keys(t, [[OFF + 0.15, 0.5], [OFF + 0.34, 0.006, ease.arrive]]);
  const hy = t < ON + 0.2 ? 0.005 : t < OFF ? keys(t, [[ON + 0.2, 0.005], [ON + 0.55, 0.5, ease.arrive]]) : keys(t, [[OFF, 0.5], [OFF + 0.17, 0.005, ease.arrive]]);
  const dead = t > OFF + 0.34 || t < ON;
  const white = t < OFF ? 1 - clamp((hy - 0.02) / 0.4) : 1 - clamp((hy - 0.05) / 0.45);
  const dotA = t > OFF + 0.2 ? 9 * Math.exp(-Math.max(0, t - OFF - 0.34) * 3.6) : t >= ON && t < ON + 0.14 ? 6 : 0;
  const z = zoomAt(t);
  return {
    cam: camAt(t),
    u: {
      AOS: 0.45, NSH: 56, Sc: S.texture('tv', pc), hx: dead ? 0 : hx, hy: dead ? 0 : hy, white, gain: 1 + 2.2 * white, dotA, zk: clamp((z - 0.35) / 0.5),
      beam: z > 0.35 ? 0.24 + (t - 3.3) * 0.13 : t * 0.62, head: 0.17 + 0.34 * ((((t - 3.3) * 0.13 * 150) % 1 + 1) % 1),
      kr: keys(t, [[0, -2.1], [ON - 0.2, -2.1], [ON, 0.3, ease.arrive], [OFF - 0.18, 0.3], [OFF, -2.1, ease.arrive]]),
    },
  };
};

export default {
  w: W, h: H, fps: FPS, dur: DUR,
  shots: [{ id: '一镜', from: 0, to: DUR, what: '开机、凑近看扫描线和荧光点、关机', hero: '橘色显像管电视', cam: '推进屏幕再退出', why: '让人看见画面是一行行红绿蓝拼的' }],
  events: [{ t: ON, what: '拧开' }, { t: 2.05, what: '推近' }, { t: 4.75, what: '退回' }, { t: OFF, what: '关机' }],
  async load() { S = studio(W, H, BODY); pc = document.createElement('canvas'); pc.width = 640; pc.height = 480; px = pc.getContext('2d'); },
  draw(ctx, t) {
    program(t);
    S.render(SAMPLES, t, FPS, frame);
    S.G.finish(S.acc, { t, exposure: 1, bloom: 0.16, cut: 1.3, vignette: 0.28, grain: 0.014 });
    ctx.drawImage(S.G.canvas, 0, 0);
  },
};
