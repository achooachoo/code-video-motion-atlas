// 126 投影与接触阴影：雪后的早晨，一只红皮球从左边蹦进院子。球高时影子甩得远、边发虚，
// 落地那一下影子收回脚底；球停住以后太阳绕过去，影子像钟表指针一样扫过雪面。
import { tracer } from './pt.js';
import { keys, ease, seg, clamp } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.5;
const R = 0.78;
const I1 = [-2.45, 0.35], I2 = [-0.35, 0.65], I3 = [1.0, 0.85], REST = [1.55, 0.95];
const T1 = 0.72, T2 = 1.62, T3 = 2.27, TR = 3.0;

// 球心位置：三段抛物线加一小段滚动，落地时陷进雪里
function ball(t) {
  const lerp = (a, b, u) => a + (b - a) * u;
  const hop = (p, q, u, h, s0, s1) => [lerp(p[0], q[0], u), R - lerp(s0, s1, u) + 4 * h * u * (1 - u), lerp(p[1], q[1], u)];
  if (t < T1) { const u = t / T1; return [lerp(-5.6, I1[0], u), R - 0.2 + 3.7 * (1 - u * u) + 0.0, lerp(-0.2, I1[1], u)]; }
  if (t < T2) return hop(I1, I2, (t - T1) / (T2 - T1), 2.25, 0.2, 0.17);
  if (t < T3) return hop(I2, I3, (t - T2) / (T3 - T2), 0.85, 0.17, 0.15);
  const u = ease.arrive(clamp((t - T3) / (TR - T3)));
  return [lerp(I3[0], REST[0], u), R - lerp(0.15, 0.13, u) + 0.05 * Math.sin(Math.PI * clamp((t - T3) / 0.3)), lerp(I3[1], REST[1], u)];
}

const SCENE = `
uniform vec3 uA, uB; uniform vec4 uDent; uniform float uTr, uRoll, uSq, uT;
const float RB=${R.toFixed(3)};
vec3 C; vec4 chunk[10];
void setup(){
  C=mix(uA,uB,S);
  // 落地溅起的雪块
  float tt=uT+(S-.5)/48.; vec2 at=vec2(${I1[0]},${I1[1]}); float t0=${T1};
  if(tt>${T2}){ at=vec2(${I2[0]},${I2[1]}); t0=${T2}; }
  float a=tt-t0;
  for(int i=0;i<10;i++){ float f=float(i); float an=f*2.39996+t0, sp=1.2+1.5*hash21(vec2(f,t0));
    float vy=2.1+1.8*hash21(vec2(t0,f)); float y=.1+vy*a-5.2*a*a;
    float r=(.035+.055*hash21(vec2(f,7.)))*(t0>1.?.75:1.);
    chunk[i]=(a<0.||y<-.02)?vec4(0,-9,0,0):vec4(at.x+cos(an)*(.45+sp*a),y,at.y+sin(an)*(.45+sp*a),r); }
}
float dent(vec2 x,vec2 c,float rr,float depth){ float d=length(x-c)/rr; if(d>1.8) return 0.; float nz=vnoise(x*9.+c*3.); d*=.84+.34*nz+.1*(vnoise(x*23.)-.5); depth*=.85+.3*vnoise(x*15.); return -depth*max(0.,1.-d*d)+depth*.28*exp(-pow((d-1.12)/.22,2.)); }
float snow(vec2 x){
  float h=.22*(vnoise(x*.42)-.5)+.07*(vnoise(x*1.5+3.)-.5)+.016*vnoise(x*7.);
  h*=1.-.6*exp(-dot(x-vec2(0,.8),x-vec2(0,.8))*.08);
  h+=dent(x,vec2(${I1[0]},${I1[1]}),.62,.21*uDent.x)+dent(x,vec2(${I2[0]},${I2[1]}),.56,.17*uDent.y)+dent(x,vec2(${I3[0]},${I3[1]}),.5,.14*uDent.z);
  vec2 a=vec2(${I3[0]},${I3[1]}), b=vec2(${REST[0]},${REST[1]}), pa=x-a, ba=b-a; float k=clamp(dot(pa,ba)/dot(ba,ba),0.,uTr);
  float d=length(pa-ba*k)/.46; if(uDent.w>0.) h+=-.12*uDent.w*max(0.,1.-d*d);
  return h;
}
float tree(vec3 p,float hgt,float seedv){
  float y=clamp(p.y/hgt,0.,1.); float tier=fract(y*5.+seedv);
  float r=(1.-y)*hgt*.34*(.72+.5*(1.-tier))+.02;
  float d=(length(p.xz)-r)*.55; d=max(d,max(p.y-hgt,.2-p.y));
  return d+(noise3(p*7.+seedv)-.5)*.1;
}
vec2 map(vec3 p){
  vec2 res=vec2((p.y-snow(p.xz))*.72,1.);
  // 球
  vec3 q=p-C; float bb=length(q)-RB*1.15;
  if(bb<.1){ float d=sdEll(q,vec3(RB*(1.+.07*uSq),RB*(1.-.13*uSq),RB*(1.+.07*uSq))); if(d<res.x) res=vec2(d,2.); } else res.x=min(res.x,bb+.05);
  // 溅起的雪
  for(int i=uZero;i<10;i++){ if(chunk[i].w<=0.) continue; float d=length(p-chunk[i].xyz)-chunk[i].w; if(d<res.x) res=vec2(d,3.); }
  // 后院木栅栏
  float zf=p.z+3.9;
  if(abs(zf)<.5){
    float id=floor(p.x/.6+.5); float x=p.x-id*.6; float top=1.42+.14*hash21(vec2(id,3.));
    float plank=max(sdBox(vec3(x,p.y-.7,zf),vec3(.17,1.,.045))-.012, (p.y-top+abs(x)*.9)*.72); if(plank<res.x) res=vec2(plank,4.);
    float rail=min(sdBox(vec3(p.x,p.y-.38,zf+.09),vec3(30.,.07,.04)),sdBox(vec3(p.x,p.y-1.02,zf+.09),vec3(30.,.07,.04))); if(rail<res.x) res=vec2(rail,4.);
    float cap=sdEll(vec3(x,p.y-top+.03,zf),vec3(.19,.12,.1)); if(cap<res.x) res=vec2(cap,3.);
  } else res.x=min(res.x,abs(zf)-.4);
  // 栅栏后的几棵小松树
  if(p.z<-4.9){
    float id=floor(p.x/2.3+.5); float h1=hash21(vec2(id,11.));
    vec3 q2=vec3(p.x-id*2.3-(h1-.5)*.6,p.y,p.z+6.4+h1*1.6);
    float d=tree(q2,2.3+1.5*hash21(vec2(id,5.)),h1*9.); d=min(d,.9); if(d<res.x) res=vec2(d,5.);
  } else res.x=min(res.x,p.z+5.2);
  return res;
}
Mat material(int id, vec3 p, vec3 n){
  if(id==1){ float g=hash31(floor(p*55.)); float spark=step(.987,g);
    return Mat(vec3(.84,.86,.88)*(.95+.08*vnoise(p.xz*9.)),mix(.75,.2,spark),0.,mix(.02,.25,spark),vec3(0)); }
  if(id==2){ vec3 q=(p-C)/RB; q.xy=rot(uRoll)*q.xy; q.yz=rot(.42)*q.yz;
    float stripe=smoothstep(.02,0.,abs(q.y)-.14); float line=smoothstep(.015,0.,abs(abs(q.y)-.215)-.018);
    float star=0.; { vec2 s=q.xz; if(q.y>0.){ float a=atan(s.x,s.y), r=length(s); float k=cos(3.14159*2./5.)/cos(mod(a,6.28318/5.)-3.14159/5.); star=smoothstep(.01,0.,r-.3*k-.06*0.); } }
    vec3 c=vec3(.62,.012,.008); c=mix(c,vec3(.86,.80,.66),max(max(stripe,line),star));
    c*=.95+.08*noise3(q*24.);
    c=mix(c,vec3(.8,.83,.86),smoothstep(.72,.9,noise3(q*7.+4.))*smoothstep(-.1,-.9,(p-C).y/RB));
    return Mat(c,.26,0.,.045,vec3(0)); }
  if(id==3) return Mat(vec3(.86,.88,.9),.7,0.,.03,vec3(0));
  if(id==4){ float gr=noise3(vec3(p.x*14.,p.y*1.6,p.z*14.)); vec3 c=mix(vec3(.17,.085,.04),vec3(.38,.21,.10),gr); if(n.y>.55) c=vec3(.84,.86,.88); return Mat(c,.7,0.,.03,vec3(0)); }
  float sn=smoothstep(.1,.45,n.y+.35*(noise3(p*6.)-.5));
  return Mat(mix(vec3(.018,.085,.055),vec3(.8,.84,.88),sn),.75,0.,.03,vec3(0));
}
vec3 sky(vec3 d){ vec3 c=mix(vec3(.55,.66,.86),vec3(.20,.36,.72),smoothstep(0.,.8,d.y)); if(d.y<0.) c=vec3(.5,.56,.66); return c*.92; }
vec3 backdrop(vec3 d){ return sky(d)*1.15; }
`;

let P;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: '蹦进', from: 0, to: TR, what: '红皮球从左边蹦三下，影子离开球脚又收回来', hero: '红皮球，占画面高四成', cam: '慢推', why: '影子告诉人球有多高' },
    { id: '日走', from: TR, to: DUR, what: '球停住，太阳绕过去，长影扫过雪面', hero: '球和它的影子', cam: '推近', carry: '同一只球', why: '球不动影子动，看出是光在走' },
  ],
  events: [{ t: T1, what: '第一次落地' }, { t: T2, what: '第二次落地' }, { t: T3, what: '第三次落地' }, { t: 3.3, what: '太阳开始走' }],
  async load() {
    P = tracer(W, H, SCENE, { bounces: 3, steps: 170, shadowSteps: 90, eps: 0.0025, stepK: 0.92, far: 40 });
  },
  draw(ctx, t) {
    const az = keys(t, [[0, -163], [TR, -158, ease.linear], [6.2, -18, ease.move], [DUR, -15]]) * Math.PI / 180;
    const el = keys(t, [[0, 33], [TR, 31, ease.linear], [6.2, 17, ease.move], [DUR, 16.5]]) * Math.PI / 180;
    const sunDir = [Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)];
    const m = seg(t, 2.3, 4.2, ease.move), m2 = seg(t, 0, DUR, ease.linear);
    const eye = [0.2 + 0.7 * m, 4.3 - 0.45 * m - 0.1 * m2, 10.0 - 1.4 * m - 0.45 * m2];
    const at = [-0.25 + 1.35 * m, 0.85 - 0.25 * m, 0.1 + 0.8 * m];
    const sq = Math.max(...[T1, T2, T3].map((x, i) => Math.max(0, 1 - Math.abs(t - x) / 0.09) * [1, 0.7, 0.4][i]));
    const d = (x) => seg(t, x - 0.05, x + 0.07);
    P.draw(ctx, {
      t, spp: 80, eye, at, fov: 31, aper: 0.05,
      sunDir, sunCol: [2.75, 2.12, 1.45], sunSize: 0.038,
      vars: { uA: ball(Math.max(0, t - 0.01)), uB: ball(t + 0.01), uDent: [d(T1), d(T2), d(T3), seg(t, T3, T3 + 0.2)], uTr: ease.arrive(clamp((t - T3) / (TR - T3))), uRoll: (ball(t)[0] - REST[0]) / R + 0.45, uSq: sq, uT: t },
      exposure: 0.93, bloom: 0.07, cut: 1.5, vignette: 0.25, sat: 1.08,
    });
  },
};
