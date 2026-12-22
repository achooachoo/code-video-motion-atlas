// 026 图形分裂与合并：朱红台面上一摊银色磁流体，被马蹄磁铁拉成三滴；磁铁一走，三滴扑回来撞成一摊。
import { gl } from '/kit/gl.js';
import { clamp, lerp, ease, seg, keys } from '/kit/lib.js';
const W = 1920, H = 1080, FPS = 24, DUR = 5.5, PI = Math.PI;

// ───────── 三滴银：A 是母液，B 往右分出去，C 往左分出去 ─────────
const R1 = 1.72, R2 = R1 * Math.cbrt(2 / 3), R3 = R1 * Math.cbrt(1 / 3);      // 体积守恒
const HIT = 4.12;                                                               // 三滴撞到一起
const ring = (q, f = 17, d = 5) => (q <= 0 ? 0 : Math.exp(-q * d) * Math.sin(q * f));   // 余颤
function state(t) {
  // 右滴：0.95 起拉颈，1.55 断开
  const bx = keys(t, [[0, 0.1], [0.9, 0.35, ease.move], [1.55, 2.55, ease.arrive], [1.95, 4.45, ease.leave], [2.3, 4.2, ease.move], [3.6, 4.2], [3.78, 4.5, ease.move], [HIT, 0.55, ease.leave], [4.4, 0, ease.arrive]]);
  const cx = keys(t, [[0, -0.1], [2.15, -0.35, ease.move], [2.72, -2.55, ease.arrive], [3.08, -4.45, ease.leave], [3.4, -4.2, ease.move], [3.6, -4.2], [3.78, -4.5, ease.move], [HIT, -0.55, ease.leave], [4.4, 0, ease.arrive]]);
  const gB = seg(t, 0.9, 1.55, ease.move), gC = seg(t, 2.15, 2.72, ease.move), back = seg(t, HIT - 0.08, HIT + 0.22);
  const rA = lerp(lerp(lerp(R1, R2, gB), R3, gC), R1, back), rB = lerp(lerp(0.45, R3, gB), 0.3, back), rC = lerp(lerp(0.45, R3, gC), 0.3, back);
  const ax = keys(t, [[0, 0], [0.9, 0], [1.4, 0.42, ease.move], [1.9, -0.18, ease.arrive], [2.15, -0.1], [2.6, -0.45, ease.move], [3.1, 0.12, ease.arrive], [3.4, 0], [HIT, 0]]);
  // 每一滴的形状：横向拉长 sx、高度 sy、纵深 sz
  const wob = ring(t - HIT, 15, 3.4), snapB = ring(t - 1.55, 22, 6), snapC = ring(t - 2.72, 22, 6), stopB = ring(t - 1.95, 18, 6), stopC = ring(t - 3.08, 18, 6);
  const run = (u) => seg(u, 3.82, 4.05) * (1 - seg(u, HIT, HIT + 0.1));
  const shape = (s, y) => [1 + s, 1 - y, 1 - s * 0.45];
  const A = shape(0.3 * wob + 0.16 * (snapB - snapC) + 0.02 * Math.sin(t * 2.4), -0.55 * wob + 0.12 * (snapB + snapC));
  const B = shape(0.24 * snapB - 0.2 * stopB + 0.3 * run(t), -0.2 * snapB + 0.22 * stopB + 0.14 * run(t));
  const C = shape(0.24 * snapC - 0.2 * stopC + 0.3 * run(t), -0.2 * snapC + 0.22 * stopC + 0.14 * run(t));
  // 细颈：拉到头变细、断掉
  const neck = (g, sep, br) => (g <= 0 || t > br ? 0 : lerp(0.95, 0.06, seg(sep, 0.6, 1)) * Math.min(1, g * 3));
  const nB = neck(gB, seg(t, 0.9, 1.55), 1.55), nC = neck(gC, seg(t, 2.15, 2.72), 2.72);
  // 断口缩回去的小尾巴；合拢时顶起来的一股
  const tail = (br, x) => { const q = seg(t, br, br + 0.16, ease.arrive); return t < br || q >= 1 ? 0 : 0.3 * (1 - q) * x; };
  const q = t - HIT, jet = q > 0 && q < 0.75 ? { y: 0.6 + 7.4 * q - 10.6 * q * q, r: 0.62 * Math.sin(clamp(q / 0.75) * PI) ** 0.4 } : { y: -2, r: 0 };
  return { bx, cx, ax, rA, rB, rC, A, B, C, nB, nC, tB: tail(1.55, 1), tC: tail(2.72, 1), jet };
}
// 磁铁：位置、朝向（开口指向）
function magnet(t) {
  const k = (v) => keys(t, v.map(([a, b]) => [a, b, ease.move]));
  return {
    p: [k([[0, 9.6], [0.85, 4.1], [1.15, 3.95], [1.95, 6.75], [2.3, 5.2], [2.62, -3.9], [3.08, -6.75], [3.45, -6.6], [3.95, -19]]),
      k([[0, 3.2], [0.85, 0.95], [1.95, 0.95], [2.3, 3.4], [2.62, 1.05], [3.08, 0.95], [3.45, 1.0], [3.95, 12]]),
      k([[0, 0.6], [1.95, 0.5], [2.3, -1.7], [2.62, 0.4], [3.95, -1.2]])],
    yaw: k([[0, 0.15], [1.95, 0], [2.3, PI * 0.5], [2.62, PI], [3.95, PI + 0.3]]),
    lift: k([[0, 0.5], [0.85, 0.16], [1.95, 0.12], [2.3, 0.45], [2.62, 0.16], [3.45, 0.14], [3.95, 0.6]]),
  };
}

const SHADER = `
uniform vec2 R; uniform vec4 bA,bB,bC,jet; uniform vec3 sA,sB,sC,mp; uniform float nB,nC,tB,tC,yaw,lift,T,foc; out vec4 o;
const vec3 EYE=vec3(0.,9.3,12.8), AT=vec3(0.,.35,-.25); const vec3 KEY=vec3(-.55,.72,.42);
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float drop(vec3 p,vec4 b,vec3 s){ vec3 r=b.w*vec3(1.1,.6,1.1)*s; return ell(p-vec3(b.x,r.y*.78,b.z),r); }
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);float w=1.-.55*sin(h*3.14159);return length(pa-ba*h)-r*w;}
float metal(vec3 p){
  float d=drop(p,bA,sA);
  float b=drop(p,bB,sB); if(nB>0.) b=smin(b,cap(p,vec3(bA.x,.42,bA.z),vec3(bB.x,.42,bB.z),nB),.45);
  if(tB>0.) b=smin(b,length(p-vec3(bB.x-bB.w*1.2,.34,bB.z))-tB,.35);
  float c=drop(p,bC,sC); if(nC>0.) c=smin(c,cap(p,vec3(bA.x,.42,bA.z),vec3(bC.x,.42,bC.z),nC),.45);
  if(tC>0.) c=smin(c,length(p-vec3(bC.x+bC.w*1.2,.34,bC.z))-tC,.35);
  d=smin(d,b,.34); d=smin(d,c,.34);
  if(jet.w>0.) d=smin(d,ell(p-jet.xyz,vec3(jet.w*.8,jet.w*1.15,jet.w*.8)),.75);
  return max(d,-p.y);
}
// 马蹄磁铁：局部坐标里开口朝 -x
vec3 mloc(vec3 p){ p-=mp; float c=cos(yaw),s=sin(yaw); p.xz=mat2(c,-s,s,c)*p.xz; float cl=cos(lift),sl=sin(lift); p.xy=mat2(cl,-sl,sl,cl)*p.xy; return p; }
float mag(vec3 p){ vec3 q=mloc(p); vec2 u=vec2(q.x,q.z); const float RR=.95, w=.36;
  float d2 = u.x>.55 ? abs(length(u-vec2(.55,0))-RR)-w : max(abs(abs(u.y)-RR)-w, -u.x-1.05);
  vec2 e=vec2(d2,abs(q.y)-.34)+.1; return min(max(e.x,e.y),0.)+length(max(e,0.))-.1; }
float map(vec3 p){ return min(metal(p),mag(p)); }
vec3 nor(vec3 p,bool isMetal){ const vec2 k=vec2(1,-1); const float e=.004;
  if(isMetal) return normalize(k.xyy*metal(p+k.xyy*e)+k.yyx*metal(p+k.yyx*e)+k.yxy*metal(p+k.yxy*e)+k.xxx*metal(p+k.xxx*e));
  return normalize(k.xyy*mag(p+k.xyy*e)+k.yyx*mag(p+k.yyx*e)+k.yxy*mag(p+k.yxy*e)+k.xxx*mag(p+k.xxx*e)); }
float shadow(vec3 p){ vec3 L=normalize(KEY); float t=.05, s=1.; for(int i=0;i<48;i++){ float h=map(p+L*t); s=min(s,7.*h/t); t+=clamp(h,.04,.5); if(s<.002||t>14.)break; } return clamp(s,0.,1.); }
float ao(vec3 p,vec3 n){ float a=0., w=1.; for(int i=1;i<=5;i++){ float h=.11*float(i); a+=w*max(0.,h-map(p+n*h)); w*=.7; } return clamp(1.-1.5*a,0.,1.); }
// 摄影棚：上方两盏柔光箱，四周是浅灰幕布和两条黑旗
float box(vec3 d,vec3 c,vec2 half_){ c=normalize(c); float z=dot(d,c); if(z<=0.) return 0.; vec3 x=normalize(cross(vec3(0,1,0),c)), y=cross(c,x); vec2 q=vec2(dot(d,x),dot(d,y))/z; vec2 e=smoothstep(half_+.06,half_-.06,abs(q)); return e.x*e.y; }
vec3 env(vec3 d){
  float h=clamp(d.y,0.,1.);
  vec3 c=mix(vec3(.62,.56,.52),vec3(.26,.28,.33),smoothstep(.05,.9,h));
  c=mix(c,vec3(.03,.028,.03),smoothstep(.2,.03,abs(d.x-.62))*smoothstep(.6,.1,h));
  c=mix(c,vec3(.02,.02,.025),smoothstep(.28,.05,abs(d.x+.78))*smoothstep(.45,.05,h));
  c+=vec3(5.2,5.0,4.6)*box(d,vec3(-.55,.78,.3),vec2(.34,.5));
  c+=vec3(2.2,2.3,2.6)*box(d,vec3(.8,.45,.15),vec2(.09,.55));
  c+=vec3(2.6,2.4,2.2)*box(d,vec3(.05,.55,-.83),vec2(.75,.1));
  c+=vec3(1.1)*box(d,vec3(0.,.97,.2),vec2(.3,.2));
  return c;
}
const vec3 RED=vec3(.74,.045,.018);
vec3 wall(vec3 rd){ float h=clamp(rd.y*3.+.55,0.,1.); return mix(vec3(.93,.80,.68),vec3(.70,.62,.62),h)+vec3(.35,.28,.2)*exp(-length(vec2(rd.x+.42,rd.y+.12))*3.2); }
vec3 table(vec3 p,bool fine){
  float s=1., a=1.; if(fine){ s=shadow(p+vec3(0,.012,0)); a=ao(p,vec3(0,1,0)); }
  float pool=exp(-dot(p.xz-vec2(-3.,-1.),p.xz-vec2(-3.,-1.))/170.);
  vec3 c=RED*(vec3(1.15,1.05,.95)*s*(.62+.55*pool)+vec3(.42,.40,.46)*a);
  c+=vec3(.05,.03,.02)*pool*s;
  // 实验垫上印的白格线和刻度：给台面一点尺度，也会映进银面里
  vec2 g=abs(fract(p.xz/2.+.5)-.5)*2.; float line=smoothstep(.035,.012,min(g.x,g.y));
  float ring_=smoothstep(.055,.025,abs(length(p.xz)-4.45))+smoothstep(.04,.015,abs(length(p.xz)-2.2));
  float tick=step(abs(p.z-4.55),.2+.14*step(abs(fract(p.x/2.5+.5)-.5),.06))*smoothstep(.028,.01,abs(fract(p.x*2.)-.5)/2.)*step(abs(p.x),7.5);
  c=mix(c,vec3(.95,.72,.62)*(.55*s+.45*a),clamp(line*.3+ring_*.75+tick*.85,0.,1.));
  return c;
}
vec3 paint(vec3 p,vec3 n,vec3 rd){
  vec3 q=mloc(p); vec3 base=q.z>0.?vec3(.62,.03,.02):vec3(.015,.09,.55); float tip=smoothstep(-.52,-.56,q.x); float gap=smoothstep(.035,.0,abs(q.x+.5));
  vec3 L=normalize(KEY); float dif=max(dot(n,L),0.), s=shadow(p+n*.02); vec3 r=reflect(rd,n);
  if(tip>.5){ return env(r)*vec3(.82,.84,.86)*(.55+.45*max(n.y,0.))+.02; }
  vec3 c=base*(dif*s*1.5+.32+.2*max(n.y,0.)); c+=env(r)*(.04+.5*pow(1.-max(dot(n,-rd),0.),5.)); c+=vec3(1.)*pow(max(dot(r,L),0.),60.)*s*.9;
  return c*(1.-gap*.6);
}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;
  vec3 f=normalize(AT-EYE), r=normalize(cross(f,vec3(0,1,0))), u=cross(r,f);
  vec3 rd=normalize(f*foc+r*uv.x+u*uv.y);
  float t=6., d; bool hit=false;
  for(int i=0;i<150;i++){ vec3 p=EYE+rd*t; d=map(p); if(d<.0015*t*.1){hit=true;break;} t+=d*.82; if(t>34.)break; }
  float tf = rd.y<0. ? -EYE.y/rd.y : 1e5;
  vec3 col;
  if(hit && t<tf+.02){
    vec3 p=EYE+rd*t;
    if(mag(p)<metal(p)){ col=paint(p,nor(p,false),rd); }
    else {
      vec3 n=nor(p,true), rr=reflect(rd,n);
      // 反射：先看有没有照到磁铁或别的银面，再看台面，最后才是棚顶
      float s=.04, h; bool got=false; for(int i=0;i<56;i++){ h=map(p+n*.01+rr*s); if(h<.004){got=true;break;} s+=h*.9; if(s>12.)break; }
      vec3 e;
      if(got){ vec3 p2=p+n*.01+rr*s; if(mag(p2)<metal(p2)) e=paint(p2,nor(p2,false),rr); else { vec3 r2=reflect(rr,nor(p2,true)); e= r2.y<0.? RED*.8 : env(r2)*.85; } }
      else if(rr.y<0.){ float tt=-p.y/rr.y; vec3 g=table(p+rr*tt,false); e=mix(g,env(vec3(rr.x,.02,rr.z)),smoothstep(3.,9.,tt)); }
      else e=env(rr);
      float fr=pow(1.-max(dot(n,-rd),0.),5.);
      col=e*mix(vec3(.80,.81,.84),vec3(1.),fr)*mix(.55,1.,clamp(p.y*1.6+.25,0.,1.));
    }
  } else if(rd.y<0. && (EYE+rd*tf).z>-9.) {
    vec3 p=EYE+rd*tf; col=table(p,true);
    col*=1.+.55*smoothstep(.06,0.,abs(p.z+8.93));                 // 台沿那道亮边
  } else col=wall(rd);
  o=vec4(col,1.);
}`;

let G, P, F;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '台面', from: 0, to: DUR, what: '磁铁把银色液体拉成三滴，撤走后三滴扑回合成一摊', view: '全场、主角', hero: '银色液体', cam: '固定', why: '台面固定，分合一眼能数' }],
  events: [{ t: 0.9, what: '开始拉颈' }, { t: 1.55, what: '断出第二滴' }, { t: 2.72, what: '断出第三滴' }, { t: 3.6, what: '磁铁撤走' }, { t: HIT, what: '撞在一起' }, { t: 5.0, what: '静下来' }],
  async load() { G = gl(W, H); P = G.program(SHADER); F = G.target(); },
  shutter: (t) => ((t > 0.1 && t < 3.2) || (t > 3.55 && t < 4.9) ? 4 : 1),
  draw(ctx, t) {
    const S = state(t), M = magnet(t);
    G.g.disable(G.g.BLEND);
    G.pass(P, F, {
      bA: [S.ax, 0, 0, S.rA], bB: [S.bx, 0, 0.12, S.rB], bC: [S.cx, 0, -0.1, S.rC], sA: S.A, sB: S.B, sC: S.C,
      jet: [0, S.jet.y, 0, S.jet.r], nB: S.nB, nC: S.nC, tB: S.tB, tC: S.tC, mp: M.p, yaw: M.yaw, lift: M.lift, T: t,
      foc: keys(t, [[0, 5.5], [0.85, 4.75], [1.9, 4.45], [3.5, 4.55], [4.25, 5.4], [5.5, 5.85]]),
    });
    G.finish(F, { t, exposure: 1.02, bloom: 0.1, cut: 1.3, vignette: 0.34, grain: 0.012 });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
