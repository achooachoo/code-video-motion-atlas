// 195 薄膜开孔与泡泡破裂。正午院子：马约尔蓝墙、黄盆仙人掌。一颗彩虹泡飘过来，碰上一根长刺，从那一点开孔，膜边沿球面扫过去，碎成水珠。
import { gl, lens, NOISE } from '/kit/gl.js';
import { seg, ease, keys, clamp, lerp, hash, rng, layer } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 4.6, FPS = 24;
const TOUCH = 2.875, SWEEP = 11 / FPS;        // 碰到刺；膜用 11 帧退完
const RB = 0.70;                              // 泡半径
const TIP = [0.20, 2.16, 0.12];               // 长刺的尖
const K = ((v) => { const l = Math.hypot(...v); return v.map((x) => x / l); })([0.93, -0.20, 0.30]); // 从泡心指向触点
const HOME = TIP.map((v, i) => v - K[i] * RB);
const SUN = ((v) => { const l = Math.hypot(...v); return v.map((x) => x / l); })([0.50, 0.66, 0.70]);

const SCENE = `
uniform vec2 R; uniform vec3 cP,cX,cY,cZ; uniform float foc, T, hole, bub; uniform vec3 BC, KD, SUN; uniform int ZI; uniform sampler3D N;
uniform float RB;
out vec4 o;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float noise(vec3 p){ return textureLod(N, p, 0.).r; }
float cap(vec3 p, vec3 a, vec3 b, float r, float ribs, float depth){
  vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); vec3 q = pa-ba*h;
  float th = abs(ba.y)>abs(ba.x) ? atan(q.z,q.x) : atan(q.z,q.y);
  return length(q) - r*(1. + depth*(pow(abs(cos(th*ribs*.5)),.6)-.7));
}
float cactus(vec3 p){
  float d = cap(p, vec3(1.30,.72,0), vec3(1.30,2.78,0), .34, 11., .20);
  float a = cap(p, vec3(1.22,1.45,.04), vec3(.66,1.56,.09), .17, 9., .18);
  float b = cap(p, vec3(.64,1.57,.09), vec3(.60,2.26,.09), .19, 9., .20);
  d = smin(d, smin(a,b,.09), .07);
  float e = cap(p, vec3(1.45,1.9,0), vec3(1.86,2.02,-.05), .13, 8., .18);
  float f = cap(p, vec3(1.87,2.02,-.05), vec3(1.92,2.46,-.05), .145, 8., .2);
  return min(d, smin(e,f,.07))*.85;
}
float pot(vec3 p){
  vec2 q = vec2(length(p.xz-vec2(1.30,0.)), p.y);
  float t = clamp((q.y-.30)/.50,0.,1.); float r = mix(.40,.53,t);
  float body = max(q.x-r, abs(q.y-.55)-.25) - .015;
  float rim = length(max(abs(q-vec2(.52,.80))-vec2(.055,.05),0.))-.022;
  float soil = max(q.x-.50, abs(q.y-.76)-.02);
  body = max(body, -max(q.x-(r-.07), .74-q.y));
  return min(min(body,rim),soil);
}
float ledge(vec3 p){ vec3 q = abs(p-vec3(0,-.35,-.55))-vec3(6.,.62,1.1); return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.) - .03; }
float ball(vec3 p, vec3 c, float r){ return length(p-c)-r; }
vec2 map(vec3 p){
  vec2 d = vec2(cactus(p), 1.);
  float x = pot(p); if(x<d.x) d=vec2(x,2.);
  x = ledge(p); if(x<d.x) d=vec2(x,3.);
  // 台面上两颗小石头和一只小陶球
  x = min(ball(p,vec3(-2.05,.43,.2),.13), ball(p,vec3(2.55,.44,.1),.14)); if(x<d.x) d=vec2(x,4.);
  return d;
}
float shadow(vec3 p){
  float t=.02, sh=1.; for(int i=ZI;i<60;i++){ vec3 q=p+SUN*t; float d=map(q).x; sh=min(sh, 30.*d/t); t+=clamp(d,.012,.2); if(sh<.02||t>5.) break; }
  return clamp(sh,0.,1.);
}
vec3 wallColor(vec3 p){
  vec3 c = lin(mix(vec3(.13,.25,.80), vec3(.20,.36,.92), smoothstep(0.,3.6,p.y)));
  float n = noise(vec3(p.xy*.55, .2)), m = noise(vec3(p.xy*3.1, .7));
  c *= .90 + .14*n + .10*(m-.5);
  // 墙上一扇拱形壁龛
  vec2 q = p.xy - vec2(-2.45, 1.55); float arch = q.y>0. ? length(q)-.62 : abs(q.x)-.62; arch = max(arch, -q.y-1.5);
  float inside = smoothstep(.008,-.008, arch);
  c = mix(c, c*.62, inside);
  c *= 1. - .35*inside*smoothstep(.0,.16, arch+.17)*smoothstep(-.2,.5, q.y+q.x*.6);
  c += lin(vec3(.95,.96,.98))*.55*smoothstep(.022,.012,abs(arch-.035));
  return c;
}
// 房间里能反到泡泡上的东西：天、蓝墙、白台、太阳
vec3 envR(vec3 d){
  vec3 c = mix(vec3(.10,.16,.55), vec3(.55,.75,1.25), smoothstep(-.05,.5,d.y));
  c = mix(c, vec3(1.6,1.75,2.0), smoothstep(.55,.95,d.y));
  c = mix(c, vec3(1.05,.92,.78), smoothstep(-.15,-.5,d.y));
  c += vec3(2.2,2.1,1.9)*smoothstep(.04,-.02, max(abs(atan(d.x,d.z)+.75)-.22, abs(d.y-.42)-.2));   // 对面一扇白门
  c += vec3(14.)*smoothstep(.9935,.9975,dot(d,SUN)) + vec3(.7)*pow(max(dot(d,SUN),0.),40.);
  return c;
}
// 薄膜干涉色：光程差决定每个波长的强弱
vec3 film(float nm, float ct){
  float cT = sqrt(1.-(1.-ct*ct)/1.77); vec3 s = vec3(0), w = vec3(0);
  for(int i=ZI;i<11;i++){ float l = 400.+30.*float(i); float r = pow(sin(6.28318*1.33*nm*cT/l),2.);
    vec3 k = exp(-pow((vec3(l)-vec3(605,545,455))/vec3(45,42,36),vec3(2))) + vec3(.25,0,0)*exp(-pow((l-430.)/30.,2.)); s+=r*k; w+=k; }
  return s/w*2.;
}
// 从 ro 沿 rd 和鼓动的球相交：返回近、远两个距离
vec2 hitBubble(vec3 ro, vec3 rd){
  vec2 res = vec2(-1.);
  for(int s=ZI;s<2;s++){ float r = RB;
    for(int k=ZI;k<4;k++){ vec3 oc=ro-BC; float b=dot(oc,rd), c=dot(oc,oc)-r*r, h=b*b-c; if(h<0.) return vec2(-1.); float t = -b + (s==0?-1.:1.)*sqrt(h);
      vec3 n = normalize(ro+rd*t-BC);
      r = RB*(1. + .022*sin(3.*n.x+2.*n.y+T*5.3) + .016*sin(4.*n.y-3.*n.z-T*4.1) + .010*sin(5.*n.z+4.*n.x+T*6.7));
      if(s==0) res.x=t; else res.y=t; } }
  return res;
}
void main(){
  vec2 u = (gl_FragCoord.xy*2.-R)/R.y; vec3 rd = normalize(cX*u.x+cY*u.y+cZ*foc), ro=cP;
  float t=4., id=0.; for(int i=ZI;i<200;i++){ vec2 m=map(ro+rd*t); if(m.x<.0006*t*.3){ id=m.y; break; } t+=m.x*.85; if(t>11.) break; }
  float tW = (-1.62-ro.z)/rd.z;
  bool wall = id==0. || tW<t; if(wall) t=tW;
  vec3 p = ro+rd*t; vec3 n = vec3(0,0,1);
  if(!wall){ vec3 acc=vec3(0); for(int k=ZI;k<4;k++){ vec3 e=.5773*(2.*vec3(float(((k+3)>>1)&1),float((k>>1)&1),float(k&1))-1.); acc+=e*map(p+e*.0018).x; } n=normalize(acc); }
  float dif = max(dot(n,SUN),0.), sh = dif>0. ? shadow(p+n*.006) : 0.;
  vec3 sunC = vec3(1.35,1.28,1.12), sky = vec3(.34,.40,.56);
  vec3 alb, col;
  if(wall){ alb = wallColor(p);
    // 泡泡在墙上的淡影：一圈浅浅的环
    if(bub>0.){ vec3 sp = p + SUN*((BC.z-p.z)/SUN.z); float d = length(sp.xy-BC.xy)/RB; float ring = exp(-pow((d-.97)/.07,2.)); float core = smoothstep(1.0,.9,d);
      sh *= 1. - bub*(1.-smoothstep(.2,2.4,hole))*(.20*ring + .05*core*smoothstep(hole-.3,hole+.3, acos(clamp(dot(normalize(vec3(sp.xy-BC.xy, sqrt(max(0.,RB*RB-dot(sp.xy-BC.xy,sp.xy-BC.xy))))),KD),-1.,1.)))); }
    col = alb*(sunC*dif*sh + sky);
  } else {
    if(id==1.){
      float vr = noise(p*1.7);
      alb = lin(mix(vec3(.17,.50,.27), vec3(.34,.66,.30), smoothstep(.35,.7,vr)));
      alb *= .9 + .2*noise(p*7.);
    } else if(id==2.){
      alb = lin(vec3(.99,.73,.05));
      if(p.y>.755 && length(p.xz-vec2(1.30,0.))<.5) alb = lin(vec3(.36,.22,.14))*(.6+.8*noise(p*9.));
      float band = smoothstep(.012,.004,abs(p.y-.60)) + smoothstep(.012,.004,abs(p.y-.52));
      float zig = smoothstep(.016,.006, abs(p.y-.42 - .045*abs(fract(atan(p.z,p.x-1.30)*3.5)-.5)));
      alb = mix(alb, lin(vec3(.10,.17,.55)), clamp(band+zig,0.,1.));
    } else if(id==3.){ alb = lin(vec3(.95,.92,.86))*(.90+.18*noise(vec3(p.xz*2.3,p.y*2.))); }
    else { alb = lin(p.x<0. ? vec3(.93,.40,.20) : vec3(.20,.70,.66)); }
    col = alb*(sunC*dif*mix(.0,1.,sh) + sky*(.65+.35*n.y) + vec3(.20,.15,.10)*max(-n.y,0.));
    vec3 r = reflect(rd,n);
    col += vec3(1.)*pow(max(dot(r,SUN),0.), id==2.?70.:24.)*(id==2.?.55:.12)*sh;
    if(id==1.) col += lin(vec3(.75,.95,.55))*pow(1.-max(dot(n,-rd),0.),3.)*.22;
  }
  // 泡泡：先远面后近面
  if(bub>0.){
    vec2 h = hitBubble(ro,rd);
    for(int s=ZI;s<2;s++){
      float tb = s==0 ? h.y : h.x; if(tb<0. || tb>t) continue;
      vec3 q = ro+rd*tb; vec3 nn = normalize(q-BC);
      float al = acos(clamp(dot(nn,KD),-1.,1.)) + .16*(noise(nn*1.6+.3)-.5)*smoothstep(0.,.3,hole) + .06*(noise(nn*5.)-.5);
      if(al<hole) continue;
      float rim = hole>0. ? smoothstep(.17,.015, al-hole) : 0.;
      vec3 nv = s==0 ? -nn : nn; float ct = clamp(dot(nv,-rd),0.,1.);
      // 膜厚：上薄下厚的横纹，被慢慢打旋的气流扭弯
      vec3 f = nn; f += .38*sin(f.yzx*2.3 + vec3(T*.9, -T*.7, T*.5)); f += .19*sin(f.zxy*4.1 + vec3(-T*1.1, T*.8, 1.7));
      float nm = 420. - 205.*nn.y + 130.*sin(f.y*3.4 + f.x*1.3) + 60.*sin(f.x*5.2 - f.z*3.1);
      nm = mix(nm, 900., rim*.6);
      float F = .05 + .95*pow(1.-ct,2.4);
      vec3 fc = film(clamp(nm,120.,950.), ct);
      vec3 rf = envR(reflect(rd,nv)); float lum = dot(rf, vec3(.25,.6,.15));
      float k = s==0 ? .5 : 1.;
      float amt = (.07 + .80*pow(1.-ct,1.8))*k;
      col = mix(col, fc*(.55+.45*min(lum,1.6)), clamp(amt,0.,.82)) + rf*F*.22*k + rf*pow(max(dot(reflect(rd,nv),SUN),0.),300.)*.35*k;
      col += (fc*.65+vec3(.75))*rim*rim*.95*k;
    }
  }
  o = vec4(col,1.);
}`;
const POST = `uniform sampler2D A; uniform vec2 R; uniform float T; out vec4 o;
void main(){ vec2 u=gl_FragCoord.xy/R; vec2 e=.5/R; vec3 c=vec3(0);
  for(int i=0;i<2;i++) for(int j=0;j<2;j++){ vec3 s=textureLod(A,u+e*(vec2(i,j)-.5),0.).rgb; s = mix(s, .80+.20*(1.-exp(-(s-.80)/.35)), step(.80,s)); c+=s*.25; }
  c=pow(max(c,0.),vec3(1./2.2)); o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+T)*43758.5453)-.5)*.007,1.); }`;

let G, P, PO, hdr, noiseT;
// 泡泡的路线：从左下晃晃悠悠飘上来，碰到长刺
const center = (t) => {
  const u = clamp(t / TOUCH), e = 1 - (1 - u) ** 1.8;
  const wob = (1 - e) * 1.0;
  return [lerp(-2.45, HOME[0], e) + 0.06 * Math.sin(t * 2.3) * wob, lerp(1.40, HOME[1], e) + 0.20 * Math.sin(u * Math.PI * 2.1) * (1 - u) + 0.02 * Math.sin(t * 3.7) * wob, HOME[2]];
};
const holeAt = (t) => (t < TOUCH ? 0 : 3.45 * Math.pow(clamp((t - TOUCH) / SWEEP), 1.15) + 0.06);
const reach = (al) => TOUCH + SWEEP * Math.pow(clamp((al - 0.06) / 3.45), 1 / 1.15);  // 膜边走到角度 al 的时刻

// 水珠：每颗从它原来的位置、在膜边扫到时飞出
const DROPS = (() => {
  const R = rng(41), a = [], c = center(TOUCH), N = 620;
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), ph = i * 2.39996;
    const n = [r * Math.cos(ph), y, r * Math.sin(ph)];
    const cs = clamp(n[0] * K[0] + n[1] * K[1] + n[2] * K[2], -1, 1), al = Math.acos(cs);
    let tg = n.map((v, j) => v * cs - K[j]); const l = Math.hypot(...tg) || 1; tg = tg.map((v) => v / l);
    const out = 0.45 + R() * 0.8, along = 0.5 + R() * 1.1;
    a.push({ p: n.map((v, j) => c[j] + v * RB), v: n.map((v, j) => v * out + tg[j] * along + (R() - 0.5) * 0.45), t0: reach(al) + R() * 0.03, s: i % 29 === 0 ? 8 + R() * 4 : 1.6 + R() ** 4 * 5, life: 0.55 + R() * 1.15, hue: R() });
  }
  return a;
})();
const project = (cam, q) => {
  const v = q.map((x, i) => x - cam.cP[i]), d = (a) => v[0] * a[0] + v[1] * a[1] + v[2] * a[2], z = d(cam.cZ);
  return [W / 2 + (d(cam.cX) / z) * cam.foc * H / 2, H / 2 - (d(cam.cY) / z) * cam.foc * H / 2, z];
};

// 仙人掌的刺座：沿棱排列，只画朝向镜头这半边
const SPINES = (() => {
  const a = [], R = rng(19);
  const col = (x, z, y0, y1, r, ribs, dy, len, skip) => {
    for (let k = 0; k < ribs; k++) {
      const th = (k / ribs) * Math.PI * 2;
      for (let y = y0 + (k % 2) * dy * 0.5; y < y1; y += dy) {
        const n = [Math.cos(th), 0, Math.sin(th)]; if (n[2] < -0.15) continue;
        const rr = r * 1.06, p = [x + n[0] * rr, y, z + n[2] * rr];
        if (skip && skip(p)) continue;
        a.push({ p, n, len: len * (0.7 + R() * 0.6), seed: R() });
      }
    }
  };
  col(1.30, 0, 0.92, 2.95, 0.34, 11, 0.21, 0.085, (p) => (p[0] < 1.05 && p[1] > 1.35 && p[1] < 1.75) || (p[0] > 1.58 && p[1] > 1.8 && p[1] < 2.15));
  col(0.60, 0.09, 1.74, 2.38, 0.19, 9, 0.17, 0.065);
  col(1.92, -0.05, 2.18, 2.58, 0.145, 8, 0.16, 0.055);
  return a;
})();
function drawSpines(ctx, cam) {
  ctx.save(); ctx.lineCap = 'round';
  for (const s of SPINES) {
    const [x, y, z] = project(cam, s.p); const face = s.n[2];
    ctx.fillStyle = `rgba(246,232,196,${0.75 + 0.25 * face})`; ctx.beginPath(); ctx.ellipse(x, y, 4.6 * (0.45 + 0.55 * Math.max(0.1, face)), 4.6, 0, 0, 7); ctx.fill();
    for (let k = 0; k < 4; k++) {
      const an = k * 1.7 + s.seed * 6, q = [s.p[0] + (s.n[0] * 0.8 + Math.cos(an) * 0.6) * s.len, s.p[1] + Math.sin(an) * 0.75 * s.len, s.p[2] + (s.n[2] * 0.8 + Math.cos(an) * s.n[0] * 0.3) * s.len];
      const [x2, y2] = project(cam, q);
      ctx.strokeStyle = 'rgba(30,50,20,0.28)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x - 3, y + 4); ctx.lineTo(x2 - 7, y2 + 9); ctx.stroke();
      ctx.strokeStyle = '#fff3cf'; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
    }
  }
  ctx.restore();
}
function longSpine(ctx, cam, shake) {
  const a = project(cam, [0.42, 2.10, 0.11]), b = project(cam, [TIP[0], TIP[1] + shake, TIP[2]]);
  const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), px = -d[1] / l, py = d[0] / l;
  ctx.save();
  ctx.fillStyle = 'rgba(20,40,20,0.3)'; ctx.beginPath(); ctx.moveTo(a[0] - 6 + px * 5, a[1] + 12 + py * 5); ctx.lineTo(b[0] - 10, b[1] + 16); ctx.lineTo(a[0] - 6 - px * 5, a[1] + 12 - py * 5); ctx.fill();
  const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, '#e9b968'); g.addColorStop(0.5, '#fff1c4'); g.addColorStop(1, '#ffffff');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(a[0] + px * 6.5, a[1] + py * 6.5); ctx.lineTo(b[0], b[1]); ctx.lineTo(a[0] - px * 6.5, a[1] - py * 6.5); ctx.fill();
  ctx.fillStyle = '#f6e8c4'; ctx.beginPath(); ctx.arc(a[0], a[1], 9, 0, 7); ctx.fill();
  ctx.restore();
}
// 顶上那朵花：被气浪一推，晃几下
function flower(ctx, cam, t) {
  const a = t - TOUCH - 0.1, sway = a > 0 ? 0.30 * Math.exp(-a * 2.2) * Math.sin(a * 13) : 0.025 * Math.sin(t * 2);
  const [x, y] = project(cam, [1.30, 3.13, 0.12]);
  ctx.save(); ctx.translate(x, y + 14); ctx.rotate(sway);
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 9; i++) {
    const an = -Math.PI + (i / 8) * Math.PI + (ring ? 0.18 : 0), len = (ring ? 52 : 76) * (1 - 0.12 * Math.abs(i - 4) / 4);
    ctx.save(); ctx.rotate(an + Math.PI / 2);
    const g = ctx.createLinearGradient(0, 0, 0, -len); g.addColorStop(0, ring ? '#ff9a3c' : '#c81a6e'); g.addColorStop(1, ring ? '#ff4f87' : '#ff66ad');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-18, -len * 0.45, -12, -len * 0.95, 0, -len); ctx.bezierCurveTo(12, -len * 0.95, 18, -len * 0.45, 0, 0); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#ffd21f'; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc((hash(i, 3) - 0.5) * 36, -18 - hash(i, 4) * 18, 3.6, 0, 7); ctx.fill(); }
  ctx.restore();
}
// 左上角一枝虚掉的三角梅
function bougain(g) {
  const s = layer('boug', 640, 420, (c) => {
    const R = rng(23);
    c.filter = 'blur(7px)';
    c.strokeStyle = '#5b3a28'; c.lineWidth = 9; c.beginPath(); c.moveTo(-10, 40); c.bezierCurveTo(130, 40, 210, 110, 330, 96); c.stroke(); c.beginPath(); c.moveTo(90, 52); c.quadraticCurveTo(120, 170, 80, 250); c.stroke();
    const leaf = (x, y, s, col, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * 0.8, s, 0); c.quadraticCurveTo(0, s * 0.8, -s, 0); c.fill(); c.restore(); };
    for (let i = 0; i < 40; i++) leaf(R() * 340, 20 + R() * R() * 200, 22 + R() * 16, ['#2f7d3a', '#4c9a3f', '#1f5f36'][i % 3], R() * 6);
    for (const [cx, cy, n] of [[70, 70, 26], [220, 80, 22], [320, 100, 12], [80, 250, 18], [20, 160, 14]]) for (let i = 0; i < n; i++) leaf(cx + (R() - 0.5) * 100, cy + (R() - 0.5) * 80, 18 + R() * 14, ['#e8197e', '#ff3d97', '#c8106c', '#ff6ab0'][i % 4], R() * 6);
  });
  g.drawImage(s, 0, 0);
}
function drops(ctx, cam, t) {
  if (t < TOUCH) return;
  ctx.save();
  for (const d of DROPS) {
    const a = t - d.t0; if (a < 0 || a > d.life) continue;
    const at = (a) => { const k = 2.4, e = (1 - Math.exp(-k * a)) / k; return [d.p[0] + d.v[0] * e, d.p[1] + d.v[1] * e - 3.2 * (a - e) / k * 1.6, d.p[2] + d.v[2] * e]; };
    const q = at(a), fade = 1 - seg(a, d.life * 0.65, d.life), s = d.s * (1 - 0.35 * a / d.life);
    if (q[1] < 0.31) { // 落到台面上，摊成一个小水点
      const [x, y] = project(cam, [q[0], 0.31, q[2]]); ctx.fillStyle = `rgba(120,140,180,${0.45 * fade})`; ctx.beginPath(); ctx.ellipse(x, y, s * 1.5, s * 0.55, 0, 0, 7); ctx.fill(); continue; }
    const [x, y] = project(cam, q), [x0, y0] = project(cam, at(Math.max(0, a - 0.035)));
    ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(12,24,100,${0.30 * fade})`; ctx.lineWidth = s + 2.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
    ctx.strokeStyle = `hsla(${180 + d.hue * 160},95%,86%,${fade})`; ctx.lineWidth = s; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
    if (s > 3.5) { ctx.fillStyle = `rgba(255,255,255,${fade})`; ctx.beginPath(); ctx.arc(x + s * 0.14, y - s * 0.18, s * 0.28, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '院子', from: 0, to: DUR, what: '泡泡飘到仙人掌长刺上，从触点开孔，膜扫过整颗泡碎成水珠', view: '主角', hero: '泡泡直径占画面高四成，仙人掌占八成', cam: '慢推', why: '一个机位看清孔沿球面扩开' }],
  events: [{ t: TOUCH, what: '刺扎破泡泡' }],
  audio: { cues: [{ t: TOUCH, file: 'assets/pop.wav', gain: 1.0, lead: 0.008 }, { t: TOUCH + 0.35, file: 'assets/drips.wav', gain: 0.5 }] },
  async load() { G = gl(W, H); P = G.program(SCENE); PO = G.program(POST); hdr = G.target(W * 2, H * 2); noiseT = G.noise3(NOISE, 96); },
  draw(ctx, t) {
    const push = seg(t, 0, 3.0, ease.glide);
    const cam = lens([0.0, 1.82, 8.3 - 0.45 * push], [0.0, 1.69 + 0.02 * push, 0], 25.5);
    const bub = t < TOUCH + SWEEP + 0.02 ? 1 : 0;
    const V = { cP: cam.cP, cX: cam.cX, cY: cam.cY, cZ: cam.cZ, foc: cam.foc, T: Math.min(t, TOUCH), ZI: 0, N: noiseT, BC: center(Math.min(t, TOUCH)), KD: K, SUN, RB, hole: holeAt(t), bub };
    G.pass(P, hdr, V);
    G.pass(PO, null, { A: hdr, T: t });
    ctx.drawImage(G.canvas, 0, 0);
    drawSpines(ctx, cam);
    const a = t - TOUCH; longSpine(ctx, cam, a > 0 ? 0.02 * Math.exp(-a * 5) * Math.sin(a * 40) : 0);
    flower(ctx, cam, t);
    drops(ctx, cam, t);
    bougain(ctx);
  },
};
