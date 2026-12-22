// 133 色道分离：白棚里一面铜锣。槌子落下的那几帧，红和蓝从绿上飞出去又弹回来；第二下更狠。
import { keys, ease, clamp } from '/kit/lib.js';
import { studio } from '/film/studio.js';

const W = 1920, H = 1080, FPS = 24, DUR = 5.25, T1 = 23 / 24, T2 = 66 / 24;
const SAMPLES = 40;

const BODY = `
uniform float sw, rT, rA; uniform vec3 mH, mD;
const vec3 GC=vec3(0,5,0); const float GR=3.75, TOPY=10.1;
vec3 swing(vec3 p){ vec3 q=p-vec3(0,TOPY,0); q.yz=rot(sw)*q.yz; return q+vec3(0,TOPY,0)-GC; }
float face(float r){
  float x=min(r/GR,1.);
  float z=.5*(1.-x*x)+.42*(1.-smoothstep(.6,1.2,r))+.09*exp(-pow((r-1.85)/.1,2.))+.08*exp(-pow((r-2.95)/.1,2.));
  z+=rA*sin(r*7.-rT*34.)*(1.-smoothstep(rT*14.-1.2,rT*14.+.3,r));
  return z;
}
float gongD(vec3 g){
  vec2 q=vec2(length(g.xy), g.z);
  float d=max(abs(q.y-face(q.x))-.1, q.x-GR)*.6;
  vec2 f=abs(q-vec2(GR,-.3))-vec2(.06,.34); float fl=length(max(f,0.))+min(max(f.x,f.y),0.)-.1;
  return min(d,fl);
}
vec2 map(vec3 p){
  vec2 r=vec2(p.y,1.);
  vec3 g=swing(p);
  r=U(r,vec2(gongD(g),2.));
  vec3 c=vec3(abs(g.x)-1.9, g.y, g.z+.1); r=U(r,vec2(sdCap(c,vec3(0,3.2,0),vec3(0,5.05,0),.08),5.));
  vec3 a=vec3(abs(p.x),p.y,p.z+.25);
  float fr=sdRBox(a-vec3(4.75,5.2,0),vec3(.28,5.2,.28),.09);
  fr=min(fr,sdRBox(p-vec3(0,10.15,-.25),vec3(5.5,.28,.33),.11));
  fr=min(fr,sdCap(a,vec3(5.4,10.2,0),vec3(6.05,10.75,0),.2));
  fr=min(fr,sdRBox(a-vec3(4.75,.24,0),vec3(.5,.24,1.5),.1));
  fr=min(fr,sdRBox(p-vec3(0,1.,-.25),vec3(4.75,.17,.17),.06));
  r=U(r,vec2(fr,3.));
  float gd=length(a-vec3(6.12,10.81,0))-.27;
  gd=min(gd,sdRBox(a-vec3(4.75,9.45,0),vec3(.32,.14,.32),.04));
  gd=min(gd,sdRBox(a-vec3(4.75,1.55,0),vec3(.32,.11,.32),.04));
  r=U(r,vec2(gd,4.));
  r=U(r,vec2(length(p-mH)-.66,6.));
  r=U(r,vec2(sdCap(p,mH+mD*.5,mH+mD*5.2,.16),7.));
  return r;
}
Mat material(float id, vec3 p, inout vec3 n){
  Mat m=Mat(vec3(.8),.9,0.,vec3(0));
  if(id<1.5){ float k=smoothstep(9.,30.,length(p.xz)); m.alb=vec3(.84)*(1.-k); m.emit=vec3(3.3)*k; m.rough=.95; }
  else if(id<2.5){
    vec3 g=swing(p); float r=length(g.xy);
    float band=smoothstep(2.98,3.12,r)*.8+smoothstep(1.2,1.34,r)*(1.-smoothstep(1.72,1.84,r))*.55;
    vec3 c=mix(vec3(.86,.52,.17), vec3(.15,.075,.03), band*(.75+.4*fb(g.xy*3.)));
    c*=.82+.36*fb(g.xy*1.3+5.);
    vec2 h=g.xy*3.4; vec2 gr=vec2(vn(h+vec2(.2,0))-vn(h-vec2(.2,0)), vn(h+vec2(0,.2))-vn(h-vec2(0,.2)));
    n.xy+=gr*.34*(1.-band)*(1.-smoothstep(2.9,3.,r));
    n.xy+=(g.xy/max(r,.01))*sin(r*34.)*.035;
    n=normalize(n);
    m=Mat(c,.27+.1*band,1.,vec3(0));
  }
  else if(id<3.5) m=Mat(vec3(.006,.005,.006),.14,0.,vec3(0));
  else if(id<4.5) m=Mat(vec3(.95,.66,.24),.2,1.,vec3(0));
  else if(id<5.5) m=Mat(vec3(.55,.012,.012)*(.8+.4*step(.5,fract((p.y+p.x*.7)*7.))),.5,0.,vec3(0));
  else if(id<6.5){ m=Mat(vec3(.62,.018,.012)*(.75+.5*vn(p.xy*22.+p.z*13.)),.85,0.,vec3(0)); }
  else m=Mat(mix(vec3(.3,.14,.05),vec3(.5,.28,.11),vn(vec2(dot(p-mH,mD)*1.2,(p.y-mH.y+p.z)*14.))),.35,0.,vec3(0));
  return m;
}
vec3 sky(vec3 rd){
  vec3 back=vec3(3.3)*(.93+.07*smoothstep(-.1,.5,rd.y));
  vec3 c=vec3(.42,.40,.39)*(.6+.8*max(rd.y,0.));
  c+=vec3(6.5,6.1,5.6)*smoothstep(.80,.9,dot(rd,normalize(vec3(-.62,.55,.56))));
  c+=vec3(2.4,2.5,2.7)*smoothstep(.9,.96,dot(rd,normalize(vec3(.82,.12,.56))));
  c+=vec3(1.5,1.4,1.3)*smoothstep(.05,.45,-rd.y);
  return mix(back, c, smoothstep(0.,.3,rd.z));
}
vec3 LDIR(){ return normalize(vec3(-.62,.72,.6)); }
vec3 SUNC(){ return vec3(2.2,2.08,1.92); }
vec3 AMBC(){ return vec3(1.28,1.3,1.36); }
vec3 BOUNCE(){ return vec3(.6,.55,.5); }
`;

const POSTF = `
uniform float amp, ringR, ringA, zoom; uniform vec2 c, shk;
vec3 src(vec2 px){ return texture(A,px/R).rgb; }
vec2 disp(vec2 px, float k){
  vec2 v=px-c; float l=length(v); vec2 d=v/max(l,1.);
  vec2 off=k*amp*(d*clamp(l/460.,0.,1.2)*.85+vec2(.22,.1));
  float w=(l-ringR)/55.; off+=d*exp(-w*w)*ringA*(1.+k*.7);
  return px-off+shk;
}
void main(){
  vec2 px=(gl_FragCoord.xy-c)/zoom+c;
  vec3 col=vec3(tone(src(disp(px,1.))).r, tone(src(disp(px,0.))).g, tone(src(disp(px,-1.))).b);
  o=vec4(col+(ph(gl_FragCoord.xy+fract(T)*917.)-.5)*.012,1.);
}`;

const since = (t, T) => t - T;
const malletAt = (t) => keys(t, [
  [0, [5.3, 3.9, 3.0]], [0.62, [6.7, 5.9, 4.4], ease.glide], [T1, [0.15, 4.95, 1.72], ease.leave],
  [1.5, [3.4, 4.3, 3.7], ease.arrive], [2.36, [7.3, 7.4, 5.0], ease.glide], [T2, [0.15, 4.95, 1.72], ease.leave],
  [3.45, [4.1, 3.5, 3.9], ease.arrive], [4.7, [4.9, 3.0, 3.1], ease.glide],
]);
const stickAt = (t) => {
  const d = keys(t, [[0, [0.72, -0.6, 0.35]], [0.62, [0.5, -0.82, 0.3], ease.glide], [T1, [0.85, -0.42, 0.34], ease.leave], [1.5, [0.72, -0.6, 0.35]], [2.36, [0.42, -0.88, 0.22], ease.glide], [T2, [0.85, -0.42, 0.34], ease.leave], [3.45, [0.68, -0.66, 0.32], ease.arrive]]);
  const l = Math.hypot(...d); return d.map((v) => v / l);
};
const swingAt = (t) => {
  let s = 0;
  for (const [T, A] of [[T1, 0.04], [T2, 0.085]]) { const u = since(t, T); if (u > 0) s -= A * Math.exp(-u * 1.25) * Math.sin(u * Math.PI * 2 * 1.05); }
  return s;
};
const camAt = (t) => {
  const u = keys(t, [[0, 0], [DUR, 1, ease.glide]]);
  return { eye: [3.0 - 1.2 * u, 6.3, 22.6], at: [0.3, 5.3, 0], fov: 31 - 1.6 * u, ap: 0.09, focus: 21.6 };
};
const frame = (t) => {
  const u = t >= T2 ? t - T2 : t - T1, big = t >= T2;
  return { cam: camAt(t), u: { sw: swingAt(t), rT: Math.max(0, u), rA: u > 0 ? (big ? 0.13 : 0.08) * Math.exp(-u * 3.2) : 0, mH: malletAt(t), mD: stickAt(t) } };
};

// 撞击点在画面上的位置（像素，原点在左下）
const project = (cam, P) => {
  const n = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const cZ = n(cam.at.map((v, i) => v - cam.eye[i])), cX = n(x(cZ, [0, 1, 0])), cY = x(cX, cZ), v = P.map((q, i) => q - cam.eye[i]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], f = 1 / Math.tan((cam.fov * Math.PI) / 360), z = dot(v, cZ);
  return [((dot(v, cX) * f / z) * H + W) / 2, ((dot(v, cY) * f / z) * H + H) / 2];
};
// 分色的幅度：撞击后先顶住几帧，再来回弹着归位
const kick = (u, hold, fall) => (u < -0.001 ? 0 : u < hold ? 1 : Math.exp(-(u - hold) / fall) * Math.cos((u - hold) * 21));

let S, P;
export default {
  w: W, h: H, fps: FPS, dur: DUR,
  shots: [{ id: '一镜', from: 0, to: DUR, what: '槌子敲锣两下，红蓝飞出又归位', hero: '铜锣和黑漆架，占画面高八成', cam: '缓慢推近', why: '撞击瞬间颜色分开，停下就合上' }],
  events: [{ t: T1, what: '第一槌' }, { t: T2, what: '第二槌，更重' }],
  async load() { S = studio(W, H, BODY); P = S.post(POSTF); },
  draw(ctx, t) {
    S.render(SAMPLES, t, FPS, frame);
    const u1 = t - T1, u2 = t - T2, u = u2 >= -0.001 ? u2 : u1, on = u >= -0.001, big = u2 >= -0.001, q = Math.max(0, u);
    const amp = 46 * kick(u1, 0.09, 0.11) + 92 * kick(u2, 0.17, 0.2);
    const shake = on ? (big ? 20 : 9) * Math.exp(-q * 9) : 0;
    const out = S.show(P, {
      A: S.acc, T: t, amp: big ? 92 * kick(u2, 0.17, 0.2) : amp, c: project(camAt(t), [0, 5, 1]),
      ringR: q * 2500 + 40, ringA: on ? (big ? 34 : 18) * Math.exp(-q * 4.5) : 0,
      shk: [Math.sin(q * 71) * shake, Math.cos(q * 57) * shake], zoom: 1 + (on ? (big ? 0.045 : 0.02) * Math.exp(-q * 6) : 0),
    });
    ctx.drawImage(out, 0, 0);
  },
};
