// 138 色阶压缩与轮廓化：一只上了发条的铁皮机器人，丝网刮板从左刮到右，它就变成五色海报；
// 之后灯绕着它走，色块跟着光在身上挪。
import { keys, ease, clamp } from '/kit/lib.js';
import { studio } from '/film/studio.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.0;
const SAMPLES = 24;

const BODY = `
uniform float yaw, arm, key, bob; uniform vec3 ld;
vec3 headP(vec3 p){ vec3 q=p-vec3(0,6.2,0); q.xz=rot(yaw)*q.xz; return q; }
float armD(vec3 p, float side, float a){
  vec3 q=p-vec3(side*2.12,4.45,0);
  q.yz=rot(a)*q.yz;
  float d=sdCap(q,vec3(0,-.3,0),vec3(side*.18,-1.55,0),.27);
  vec3 h=q-vec3(side*.2,-2.02,0);
  float claw=max(sdTorus(h.xzy,.34,.13), -sdBox(h-vec3(0,-.42,0),vec3(.2,.3,.3)));
  return min(d,claw);
}
vec2 map(vec3 p){
  vec2 r=vec2(p.y,1.);
  float legs=sdRBox(vec3(abs(p.x)-1.02,p.y-.36,p.z-.22),vec3(.74,.36,1.02),.24);
  r=U(r,vec2(legs,2.));
  vec3 l=vec3(abs(p.x)-1.02,p.y-1.22,p.z);
  float tube=sdCyl(l,.34,.6); tube=min(tube,sdTorus(vec3(l.x,l.y-.14,l.z),.38,.09)); tube=min(tube,sdTorus(vec3(l.x,l.y+.22,l.z),.38,.09));
  r=U(r,vec2(tube,3.));
  vec3 q=p-vec3(0,bob,0);
  r=U(r,vec2(sdRBox(q-vec3(0,1.92,0),vec3(1.52,.26,.86),.14),3.));
  r=U(r,vec2(sdRBox(q-vec3(0,3.55,0),vec3(1.74,1.44,1.06),.3),2.));
  r=U(r,vec2(sdRBox(q-vec3(0,3.68,1.04),vec3(1.22,.92,.09),.07),6.));
  vec3 g=vec3(abs(q.x)-.56,q.y-4.08,q.z-1.15);
  r=U(r,vec2(sdTorus(g.xzy,.34,.07),3.));
  float needle=sdCap(q-vec3(-.56,4.08,1.17),vec3(0),vec3(.24*sin(key*.7),.24*cos(key*.7),0),.035);
  needle=min(needle,sdCap(q-vec3(.56,4.08,1.17),vec3(0),vec3(.24*sin(1.9-key*.4),.24*cos(1.9-key*.4),0),.035));
  r=U(r,vec2(needle,7.));
  float bx=q.x; bx-=.56*clamp(floor(bx/.56+.5),-1.5,1.5);
  float bx2=q.x-.28-.56*clamp(floor((q.x-.28)/.56+.5),-2.,1.);
  r=U(r,vec2(length(vec3(bx2,q.y-3.4,q.z-1.14))-.16,4.));
  float gy=q.y-2.98; gy-=.16*clamp(floor(gy/.16+.5),-1.,1.);
  r=U(r,vec2(sdRBox(vec3(q.x,gy,q.z-1.14),vec3(.86,.035,.04),.025),7.));
  vec3 riv=vec3(abs(q.x)-1.48,abs(q.y-3.55)-1.16,q.z-1.04);
  r=U(r,vec2(length(riv)-.09,3.));
  r=U(r,vec2(sdCyl(q-vec3(0,5.14,0),.46,.24),3.));
  vec3 h=headP(q);
  r=U(r,vec2(sdRBox(h,vec3(1.28,.86,.96),.28),2.));
  vec3 e=vec3(abs(h.x)-.52,h.y-.16,h.z-.99);
  r=U(r,vec2(sdTorus(e.xzy,.33,.1),3.));
  r=U(r,vec2(sdEll(e,vec3(.3,.3,.14)),8.));
  r=U(r,vec2(length(e-vec3(.02,.01,.13))-.085,7.));
  float mx=h.x-.2*clamp(floor(h.x/.2+.5),-2.,2.);
  r=U(r,vec2(sdRBox(vec3(mx,h.y+.45,h.z-.96),vec3(.05,.2,.05),.04),7.));
  r=U(r,vec2(sdCyl(vec3(h.y,abs(h.x)-1.34,h.z),.34,.14)-.03,4.));
  r=U(r,vec2(sdCap(h,vec3(0,.85,0),vec3(0,1.45,0),.07),3.));
  r=U(r,vec2(length(h-vec3(0,1.6,0))-.23,4.));
  r=U(r,vec2(length(vec3(abs(q.x)-2.02,q.y-4.45,q.z))-.44,3.));
  r=U(r,vec2(min(armD(q,-1.,arm),armD(q,1.,-arm)),2.));
  vec3 k=q-vec3(2.3,2.75,-.3);
  float shaft=sdCap(k,vec3(-.65,0,0),vec3(.65,0,0),.12);
  vec3 kk=k-vec3(.72,0,0); kk.yz=rot(key)*kk.yz;
  float wing=sdTorus(vec3(kk.x,abs(kk.y)-.4,kk.z).xzy,.3,.11);
  r=U(r,vec2(min(shaft,wing),5.));
  return r;
}
Mat material(float id, vec3 p, inout vec3 n){
  Mat m=Mat(vec3(.5),.9,0.,vec3(0));
  if(id<1.5){ float k=smoothstep(7.,24.,length(p.xz-vec2(0,2.))); m.alb=vec3(.74,.075,.018)*(1.-k)*(.96+.08*fb(p.xz*9.)); m.emit=vec3(.93,.095,.024)*k; }
  else if(id<2.5) m=Mat(vec3(.2,.34,.46)*(.93+.14*fb(p.xy*7.+p.z*3.)),.26,0.,vec3(0));
  else if(id<3.5) m=Mat(vec3(.78,.8,.84),.24,1.,vec3(0));
  else if(id<4.5) m=Mat(vec3(.66,.035,.012),.25,0.,vec3(0));
  else if(id<5.5) m=Mat(vec3(.93,.58,.06),.25,1.,vec3(0));
  else if(id<6.5) m=Mat(vec3(.82,.76,.6),.35,0.,vec3(0));
  else if(id<7.5) m=Mat(vec3(.018,.018,.024),.4,0.,vec3(0));
  else m=Mat(vec3(.5,.22,.02),.1,0.,vec3(1.5,.85,.12));
  return m;
}
vec3 sky(vec3 rd){
  vec3 back=vec3(.93,.095,.024);
  vec3 c=vec3(.3,.22,.2)+vec3(.35,.2,.16)*max(-rd.y,0.);
  c+=vec3(5.,4.8,4.5)*smoothstep(.83,.93,dot(rd,normalize(vec3(-.6,.55,.58))));
  c+=vec3(2.2,2.4,2.8)*smoothstep(.88,.95,dot(rd,normalize(vec3(.85,.15,.5))));
  c+=vec3(.9)*smoothstep(.55,.95,rd.y);
  return mix(back,c,smoothstep(-.05,.3,rd.z));
}
vec3 LDIR(){ return normalize(ld); }
vec3 SUNC(){ return vec3(2.9,2.75,2.55); }
vec3 AMBC(){ return vec3(.62,.62,.7); }
vec3 BOUNCE(){ return vec3(.5,.14,.08); }
`;

// 左边原样，右边界 wx 以左印成海报：五种油墨按亮度分层，轮廓从法线、深度、材质的跳变里找
const POSTF = `
uniform sampler2D N, I; uniform float wx; out vec4 unused_;
vec3 INK=vec3(.075,.085,.17), TEAL=vec3(.02,.42,.45), VER=vec3(.93,.29,.14), MUS=vec3(.98,.72,.14), CRM=vec3(.99,.94,.80);
float dots(vec2 px, float amt){ vec2 g=rot2(px); vec2 f=fract(g/9.)-.5; return 1.-smoothstep(amt*.62-.08,amt*.62+.08,length(f)); }
void main(){
  vec2 px=gl_FragCoord.xy, uv=px/R;
  vec3 col=tone(texture(A,uv).rgb);
  float x=px.x+(px.y-540.)*.06;
  if(x<wx){
    float L=dot(col,vec3(.3,.59,.11));
    float id=texelFetch(I,ivec2(px),0).r;
    vec4 g0=texelFetch(N,ivec2(px),0);
    vec3 c;
    if(id<1.5){ c=VER; if(id>0.&&L<.36) c=mix(VER,INK,L<.27?.9:dots(px,.75)); }
    else if(id>3.5&&id<4.5) c=L<.27?INK:(L<.62?VER:CRM);
    else if(id>4.5&&id<5.5) c=L<.3?INK:(L<.66?MUS:CRM);
    else if(id>7.5) c=L<.55?VER:(L<.83?MUS:CRM);
    else {
      c=L<.23?INK:(L<.49?TEAL:(L<.73?MUS:CRM));
      if(L>=.23&&L<.3) c=mix(TEAL,INK,dots(px,.55));
      if(L>=.49&&L<.56) c=mix(MUS,TEAL,dots(px,.55));
    }
    float e=0.;
    for(int k=0;k<12;k++){
      float a=float(k)*.5236, rr=(k%2==0)?4.2:2.4;
      ivec2 q=ivec2(clamp(px+vec2(cos(a),sin(a))*rr,vec2(0),R-1.));
      float id2=texelFetch(I,q,0).r; vec4 g1=texelFetch(N,q,0);
      float d=0.;
      if(abs(max(id2,1.)-max(id,1.))>.5) d=1.;
      else if(id>1.5){ if(dot(g1.xyz,g0.xyz)<.72||abs(g1.w-g0.w)>.35) d=1.; }
      e+=d;
    }
    c=mix(c,INK,smoothstep(.08,.3,e/12.));
    float paper=ph(floor(px/2.))-.5;
    col=c+paper*.055;
  }
  o=vec4(col+(ph(px+fract(T)*913.)-.5)*.012,1.);
}`;

const wipeAt = (t) => keys(t, [[0, -60], [0.95, -60], [2.65, W + 130, ease.glide]]);
const frame = (t) => {
  const az = keys(t, [[0, -0.75], [2.7, -0.75], [3.9, 1.05, ease.glide], [4.9, -1.25, ease.glide], [5.8, -0.55, ease.glide]]);
  const walk = t * Math.PI * 2 * 1.1;
  return {
    cam: { eye: [2.3 - 0.9 * ease.glide(clamp(t / DUR)), 5.7, 20.2 - 0.9 * clamp(t / DUR)], at: [0.15, 4.05, 0], fov: 28.5, ap: 0.05 },
    u: {
      AOS: 0.6, ld: [Math.sin(az) * 0.85, 0.68, Math.cos(az) * 0.72],
      yaw: keys(t, [[0, 0.5], [0.3, 0.5], [0.85, -0.08, ease.glide], [3.0, -0.08], [3.6, -0.6, ease.glide], [4.4, -0.6], [5.0, 0.42, ease.glide], [5.6, 0.1, ease.glide]]),
      arm: 0.42 * Math.sin(walk), key: t * 4.6, bob: 0.07 * Math.abs(Math.sin(walk)),
    },
  };
};

// 刮板：橡胶刀口压着分界线，木柄在右
function squeegee(x, wx) {
  if (wx < -40 || wx > W + 120) return;
  x.save(); x.translate(wx, H / 2); x.rotate(0.06);
  x.shadowColor = 'rgba(40,6,0,0.45)'; x.shadowBlur = 24; x.shadowOffsetX = 18;
  x.fillStyle = '#15161f'; x.beginPath(); x.roundRect(-6, -640, 26, 1280, 8); x.fill();
  const g = x.createLinearGradient(20, 0, 92, 0); g.addColorStop(0, '#9a5b25'); g.addColorStop(0.35, '#e6a863'); g.addColorStop(1, '#a4632a');
  x.fillStyle = g; x.beginPath(); x.roundRect(20, -640, 72, 1280, 22); x.fill();
  x.shadowColor = 'transparent';
  x.strokeStyle = 'rgba(90,45,12,0.35)'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(34 + i * 6, -640); x.bezierCurveTo(30 + i * 6, -200, 46 + i * 6, 200, 36 + i * 6, 640); x.stroke(); }
  x.fillStyle = '#0d8a8f'; x.fillRect(-12, -640, 9, 1280);
  x.restore();
}
function chips(x, t) {
  const cols = ['#13162b', '#056b73', '#ed4a24', '#fab824', '#fcf0cc'];
  cols.forEach((c, i) => {
    const a = clamp((t - 2.4 - i * 0.09) / 0.25); if (a <= 0) return;
    const s = ease.arrive(a), y = 830 - i * 112;
    x.save(); x.translate(168, y); x.scale(s, s);
    x.shadowColor = 'rgba(60,8,0,0.4)'; x.shadowBlur = 14; x.shadowOffsetY = 8;
    x.fillStyle = c; x.beginPath(); x.roundRect(-46, -46, 92, 92, 14); x.fill();
    x.shadowColor = 'transparent'; x.strokeStyle = '#13162b'; x.lineWidth = 5; x.stroke();
    x.restore();
  });
}

let S, P;
export default {
  w: W, h: H, fps: FPS, dur: DUR,
  shots: [{ id: '一镜', from: 0, to: DUR, what: '刮板一刮，铁皮机器人变五色海报，灯绕着走色块跟着挪', hero: '发条铁皮机器人', cam: '缓慢推近', why: '同一画面里看清原样和分层后的样子' }],
  events: [{ t: 0.95, what: '开始刮' }, { t: 2.65, what: '刮完' }, { t: 3.0, what: '灯开始绕' }],
  async load() {
    S = studio(W, H, BODY);
    P = S.post(POSTF.replace('out vec4 unused_;', 'vec2 rot2(vec2 p){ return mat2(.866,.5,-.5,.866)*p; }'));
  },
  draw(ctx, t) {
    S.render(SAMPLES, t, FPS, frame);
    const N = S.gbuffer(t, frame, 1), I = S.gbuffer(t, frame, 2), wx = wipeAt(t);
    ctx.drawImage(S.show(P, { A: S.acc, N, I, T: t, wx }), 0, 0);
    squeegee(ctx, wx);
    chips(ctx, t);
  },
};
