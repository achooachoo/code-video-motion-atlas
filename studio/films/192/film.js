// 192 磁流体尖峰簇。向日葵黄的影棚里，一碟黑色磁流体；红马蹄磁铁压下来，液面鼓起、分成尖峰、追着磁铁走，最后被带走一撮。
import { gl, lens } from '/kit/gl.js';
import { seg, ease, keys, clamp } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 5.6, FPS = 24;
const YANK = 4.3; // 磁铁猛地抬起

const SCENE = `
uniform vec2 R; uniform vec3 cP,cX,cY,cZ; uniform float foc, T, str, mound, yank, beard; uniform vec3 TA, TB; uniform sampler2D HT;
uniform int ZI; uniform vec2 C; uniform vec3 MG; uniform float tiltM; out vec4 o;
const vec3 L = normalize(vec3(-.35,1.,.45));
vec3 toLin(vec3 c){ return pow(c, vec3(2.2)); }
// 影棚：黄色背景纸，顶上一块大柔光箱，左右两条灯带
vec3 env(vec3 d){
  vec3 c = toLin(mix(vec3(.93,.66,.02), vec3(1.,.82,.10), smoothstep(-.1,.7,d.y)));
  vec2 p = vec2(atan(d.x,d.z), asin(clamp(d.y,-1.,1.)));
  float box = smoothstep(.03,0.,max(abs(p.x+.20)-.80, abs(p.y-.92)-.24));
  float s1 = smoothstep(.02,0.,max(abs(p.x-1.30)-.11, abs(p.y-.34)-.34));
  float s2 = smoothstep(.02,0.,max(abs(p.x+1.55)-.07, abs(p.y-.30)-.28));
  float back = smoothstep(.03,0.,max(abs(abs(p.x)-3.0)-.55, abs(p.y-.42)-.06));
  c = mix(c, vec3(4.2,4.1,3.9)*(1.-.35*smoothstep(.1,-.24,p.y-.92)), box);
  c = mix(c, vec3(3.0,3.1,3.3), s1); c = mix(c, vec3(1.8,1.9,2.2), s2); c = mix(c, vec3(1.6), back);
  return c;
}
float surf(vec2 p){ return textureLod(HT, p/4.8+.5, 0.).r; }
float box3(vec3 p, vec3 b, float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
// 马蹄磁铁：返回 距离 和 材质（1 红漆 2 银头）
const float MS = .76;
vec2 magnet(vec3 p){
  p = (p - MG)/MS; float c=cos(tiltM), s=sin(tiltM); p.xy = mat2(c,-s,s,c)*p.xy;
  p.y -= .62;
  vec2 q = vec2(length(p.xy)-.46, p.z); float arc = box3(vec3(q.x,0.,q.y), vec3(.17,.1,.15), .06);
  arc = max(arc, -p.y);
  float leg = box3(vec3(abs(p.x)-.46, p.y+.23, p.z), vec3(.17,.235,.15), .02);
  float tip = box3(vec3(abs(p.x)-.46, p.y+.55, p.z), vec3(.17,.09,.15), .025);
  float red = min(arc, leg);
  return red < tip ? vec2(red*MS,1.) : vec2(tip*MS,2.);
}
// 磁铁带走的那一撮：贴在两个银头下面的小尖刺
float fuzz(vec3 p){
  p = (p - MG)/MS; float c=cos(tiltM), s=sin(tiltM); p.xy = mat2(c,-s,s,c)*p.xy;
  if(beard<=0.) return 9.;
  vec3 q = vec3(abs(p.x)-.46, p.y - (.62-.64), p.z);
  float d = length(q*vec3(1.,1.6,1.05)) - .215*beard;
  for(int i=ZI;i<9;i++){
    float fi=float(i); float an = fi*2.39996; float rr = i==0?0.:(i<4?.11:.19);
    vec3 a = vec3(cos(an)*rr*.8, -.01, sin(an)*rr);
    vec3 b = a + vec3(cos(an)*rr*.55, -(.36 - rr*.6)*beard, sin(an)*rr*.55);
    vec3 pa=q-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);
    float cone = length(pa-ba*h) - mix(.08*beard,.004,h);
    float k=.045; float hh = clamp(.5+.5*(cone-d)/k,0.,1.); d = mix(cone,d,hh)-k*hh*(1.-hh);
  }
  return d*MS;
}
float threads(vec3 p){
  if(yank<=0. || yank>.42) return 9.;
  float d = 9.;
  for(int i=ZI;i<2;i++){
    vec3 a = i==0?TA:TB; vec3 b = vec3(C.x + (i==0?-.18:.2), .75, C.y+.05);
    vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);
    float neck = 1. - .93*exp(-pow((h-.55)/.22,2.))*smoothstep(.0,.2,yank);
    float bead = 1. + .7*smoothstep(.12,.3,yank)*max(0.,sin(h*19.+float(i)*2.));
    float r = .075*neck*bead*(1.-smoothstep(.26,.42,yank));
    if(yank>.2 && h>.45 && h<.66) r = 0.;
    d = min(d, (length(pa-ba*h) - r)*.8);
  }
  return d;
}
float torus(vec3 p, float R0, float r){ return length(vec2(length(p.xz)-R0, p.y))-r; }
float solids(vec3 p){ return min(min(magnet(p).x, min(fuzz(p), threads(p))), torus(p-vec3(0,.10,0), 2.14, .13)); }
float shadowM(vec3 p){
  float t=.05, sh=1.; for(int i=ZI;i<40;i++){ vec3 q=p+L*t; float d=min(magnet(q).x, fuzz(q)); sh=min(sh, 7.*d/t); t+=clamp(d,.05,.3); if(sh<.02||t>5.) break; } return clamp(sh,0.,1.);
}
void main(){
  vec2 u = (gl_FragCoord.xy*2.-R)/R.y; vec3 rd = normalize(cX*u.x+cY*u.y+cZ*foc), ro=cP;
  // 背景纸：地面卷上墙
  vec3 col = toLin(mix(vec3(1.,.74,.02), vec3(1.,.83,.08), smoothstep(-.45,.25,rd.y)));
  float tF = rd.y<0. ? (-.02-ro.y)/rd.y : 1e9;
  // 液面（每个大函数只在一两处调用，不然显卡编译器要编一分多钟）
  float tL = 1e9; {
    float t = rd.y<0. ? max((1.75-ro.y)/rd.y, 0.) : 1e9;
    if(t<1e8){ float pt=t, pd=1.; for(int i=ZI;i<280;i++){ vec3 p=ro+rd*t; float r=length(p.xz);
        if(p.y<-.02) break;
        float d = p.y - surf(p.xz);
        if(d<.0012 && r<2.03){ tL = d<0. ? mix(pt,t,pd/max(pd-d,1e-5)) : t; break; }
        pt=t; pd=d; t += (r>2.3 ? .06 : clamp(d*.24, .0035, .12)); if(t>30.) break; } }
  }
  float tS = 1e9; { float t=1.0; for(int i=ZI;i<170;i++){ float d=solids(ro+rd*t); if(d<.0012){ tS=t; break; } t+=d*.85; if(t>20.) break; } }
  int kind = (tL<tS && tL<1e8) ? 1 : (tS<1e8 ? 2 : 0);
  vec3 p = ro+rd*(kind==1 ? tL : (kind==2 ? tS : min(tF,40.)));
  vec3 n = vec3(0,1,0);
  if(kind>0){ vec3 acc=vec3(0); for(int k=ZI;k<4;k++){ vec3 e = k==0?vec3(1,-1,-1):(k==1?vec3(-1,-1,1):(k==2?vec3(-1,1,-1):vec3(1,1,1)));
        if(kind==1){ vec2 o2 = k==0?vec2(1,0):(k==1?vec2(-1,0):(k==2?vec2(0,1):vec2(0,-1))); acc += vec3(o2.x, 0., o2.y) * surf(p.xz + o2*.004); }
        else acc += e*solids(p+e*.003); }
    n = kind==1 ? normalize(vec3(-acc.x, .008, -acc.z)) : normalize(acc); }
  float sh = (kind>0 || tF<40.) ? shadowM(p + n*.012) : 1.;
  if(kind==0 && tF<40.){
    vec3 floorC = toLin(vec3(1.,.77,.015))*1.02;
    float r = length(p.xz - vec2(.28,-.20));
    floorC *= 1. - .48*exp(-pow(max(r-2.0,0.)/.34,1.3)) - .10*exp(-pow(max(r-2.1,0.)/1.3,2.));
    floorC *= mix(.62,1.,sh);
    floorC *= 1. + .10*exp(-dot(p.xz-vec2(-2.,1.),p.xz-vec2(-2.,1.))/14.);
    col = mix(floorC, col, smoothstep(9.,22.,tF));
  } else if(kind==1){
    vec3 r = reflect(rd,n); float ct = clamp(dot(n,-rd),0.,1.);
    float F = .055 + .945*pow(1.-ct,4.2);
    // 尖峰根部暗一些
    float hh = p.y - .12 - mound*exp(-dot(p.xz-C,p.xz-C)/.9);
    float occ = mix(.45,1., clamp(str>.05 ? hh/(str*.5)+.15 : 1., 0., 1.));
    vec3 er = env(r); float lamp = smoothstep(.9,1.8,er.g);
    er *= mix(vec3(.16,.14,.14), vec3(.62), lamp);
    er += vec3(.9,.92,1.) * smoothstep(.55,.0,length(vec2((r.x+.55)*.6, r.y-.62))) * .9;
    col = vec3(.0022,.0018,.0028) + er*F*occ*mix(.45,1.,sh)*1.15;
    col += vec3(1.)*pow(max(dot(r,L),0.),260.)*3.*sh;
  } else if(kind==2){
    vec3 r=reflect(rd,n); float ct=clamp(dot(n,-rd),0.,1.), F=.04+.96*pow(1.-ct,5.);
    vec2 m=magnet(p); float fz=min(fuzz(p), threads(p)), tr=torus(p-vec3(0,.10,0),2.14,.13);
    float dif = max(dot(n,L),0.), amb = .55+.45*n.y;
    vec3 er = env(r);
    if(fz < m.x && fz < tr){ vec3 ek = er*mix(vec3(.16,.14,.14), vec3(.7), smoothstep(.9,1.8,er.g)); col = vec3(.004) + ek*(.06+.94*pow(1.-ct,4.)); col += vec3(3.)*pow(max(dot(r,L),0.),200.); }
    else if(tr < m.x){ // 白瓷碟
      vec3 alb = toLin(vec3(.95,.94,.91)); float inner = smoothstep(2.2,2.0,length(p.xz));
      col = alb*(.42*amb + .68*dif*mix(.45,1.,sh)) + toLin(vec3(1.,.8,.1))*.22*max(-n.y+.25,0.);
      col *= 1.-.25*inner*smoothstep(.14,.02,p.y);
      col += er*F*.55 + vec3(1.)*pow(max(dot(r,L),0.),90.)*.8; }
    else if(m.y<1.5){ col = toLin(vec3(.93,.05,.07))*(.52*amb+.85*dif) + er*(F*.55+.012)*vec3(1.,.85,.85) + vec3(1.)*pow(max(dot(r,L),0.),70.)*1.2 + toLin(vec3(1.,.75,.05))*.18*max(-n.y,0.); }
    else { col = vec3(dot(er,vec3(.25,.6,.15)))*vec3(.70,.76,.86) + vec3(.16,.18,.22)*(dif+.6*amb) + vec3(2.)*pow(max(dot(r,L),0.),50.); }
  }
  o = vec4(col,1.);
}`;
const HEIGHT = `
uniform vec2 R; uniform float T, str, mound, ring, lat; uniform vec2 C; uniform vec3 MG; out vec4 o;
float hexSum(vec2 p, out float top){
  float a = lat; vec2 q = p - C*.55;
  float fy = q.y/(a*.8660254); float j0 = floor(fy+.5);
  float h = 0.; top = 0.;
  for(int dj=-1; dj<=1; dj++){ float j = j0+float(dj); float fx = q.x/a - j*.5; float i0 = floor(fx+.5);
    for(int di=-1; di<=1; di++){ float i = i0+float(di);
      vec2 s = vec2((i+j*.5)*a, j*a*.8660254);
      vec2 w = s + C*.55; float r = length(w - C);
      float wob = fract(sin(i*12.9898+j*78.233)*43758.5453);
      float A = str*exp(-r*r/(.80*.80))*(.88+.24*wob);
      vec2 rel = q - s;
      vec2 lean = (MG.xz - w) * A*.16;                    // 峰尖朝磁铁歪
      float t = clamp(1. - length(rel)/(a*.74), 0., 1.);
      rel -= lean*t*t;
      float d = sqrt(dot(rel,rel)+.00035);
      float k = max(0., 1. - d/(a*.74));
      float v = A*pow(k,2.3);
      h += v; top = max(top, v);
    } }
  return h;
}
float surfC(vec2 p){
  float r = length(p);
  float rc = length(p - C);
  float top; float h = .12 + mound*exp(-rc*rc/(.95*.95)) - mound*.16*smoothstep(.9,2.0,rc);
  if(str>.001 && rc<2.2) h += hexSum(p, top);
  h += ring*sin(rc*11. - T*17.)*exp(-rc*.9)*smoothstep(0.,.35,rc);
  h -= .11*smoothstep(1.86,2.02,r);
  return h;
}
void main(){ vec2 p = (gl_FragCoord.xy/R-.5)*4.8; o = vec4(surfC(p),0.,0.,1.); }`;
const POST = `uniform sampler2D A; uniform vec2 R; uniform float T; out vec4 o;
void main(){ vec2 u=gl_FragCoord.xy/R; vec3 c=textureLod(A,u,0.).rgb; c*=1.-.16*dot(u-.5,u-.5);
  vec3 h = .78+.22*(1.-exp(-(c-.78)/.22)); c = mix(c,h,step(.78,c)); c=pow(max(c,0.),vec3(1./2.2));
  o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+T)*43758.5453)-.5)*.008,1.); }`;

let G, P, PH, PO, hdr, ht;
// 磁铁的路线：落下 → 带着尖峰往左再往右 → 压低 → 猛地抬起
const magnetAt = (t) => keys(t, [
  [0, [0.75, 2.45, 0.0]], [0.85, [0.05, 1.74, 0.0], ease.glide], [1.4, [0.0, 1.72, 0.0]],
  [2.25, [-0.82, 1.68, 0.10]], [2.55, [-0.82, 1.68, 0.10]], [3.4, [0.66, 1.66, -0.06]],
  [4.02, [0.15, 1.36, 0.04], ease.glide], [YANK, [0.15, 1.40, 0.04]], [YANK + 0.34, [0.42, 1.98, 0.0], ease.arrive], [DUR, [0.50, 2.02, 0.0], ease.glide]]);

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '一碟', from: 0, to: DUR, what: '红磁铁压下来，黑液面鼓起分峰，追着磁铁走，被带走一撮', view: '主角', hero: '一碟磁流体，占画面宽八成', cam: '慢推', why: '一个机位看清尖峰跟着磁铁换位' }],
  events: [{ t: 0.3, what: '磁铁落下' }, { t: 1.0, what: '鼓包分峰' }, { t: 2.3, what: '左移' }, { t: 3.4, what: '右移' }, { t: YANK, what: '抬起带走一撮' }],
  async load() { G = gl(W, H); P = G.program(SCENE); PH = G.program(HEIGHT); PO = G.program(POST); hdr = G.target(W * 2, H * 2); ht = G.target(1536, 1536); },
  draw(ctx, t) {
    const m = magnetAt(t), lag = magnetAt(t - 0.14);
    const near = (s) => clamp((2.6 - magnetAt(s - 0.1)[1]) / 0.95);
    const after = t - YANK;
    const str = keys(t, [[0.55, 0], [1.25, 0.84, ease.glide], [2.3, 0.80], [3.4, 0.86], [4.02, 1.08, ease.glide], [YANK, 1.12], [YANK + 0.09, 1.34, ease.arrive], [YANK + 0.5, 0.16, ease.glide], [YANK + 1.1, 0, ease.glide]]);
    const mound = keys(t, [[0.15, 0], [0.75, 0.30, ease.glide], [1.3, 0.16], [4.02, 0.22], [YANK + 0.1, 0.30], [YANK + 0.45, -0.05, ease.glide], [YANK + 0.8, 0.07, ease.glide], [DUR, 0.03, ease.glide]]);
    const push = seg(t, 0.2, 4.0, ease.glide) - 0.6 * seg(t, YANK, YANK + 0.8);
    const cam = lens([0.1 - 0.15 * push, 3.3 - 0.2 * push, 6.75 - 0.3 * push], [0.02, 0.72, 0], 35);
    const tl = (magnetAt(t - 0.08)[0] - magnetAt(t + 0.08)[0]) * 0.55 + 0.06;
    const tipAt = (sx) => { const lx = sx * 0.46 * 0.76, ly = (0.62 - 0.64) * 0.76; return [m[0] + lx * Math.cos(tl) + ly * Math.sin(tl), m[1] - lx * Math.sin(tl) + ly * Math.cos(tl), m[2]]; };
    const V = { TA: tipAt(-1), TB: tipAt(1), cP: cam.cP, cX: cam.cX, cY: cam.cY, cZ: cam.cZ, foc: cam.foc, T: t, ZI: 0,
      str: str * (0.96 + 0.04 * near(t)), mound, lat: 0.44, C: [lag[0], lag[2]], MG: m, tiltM: (magnetAt(t - 0.08)[0] - magnetAt(t + 0.08)[0]) * 0.55 + 0.06,
      beard: after < 0 ? 0 : clamp(1 - Math.exp(-after * 16) * Math.cos(after * 22)), ring: after > 0.25 ? 0.05 * Math.exp(-(after - 0.25) * 1.7) * clamp((after - 0.25) * 6) : 0, yank: after };
    G.pass(PH, ht, V);
    G.pass(P, hdr, { ...V, HT: ht });
    G.pass(PO, null, { A: hdr, T: t });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
