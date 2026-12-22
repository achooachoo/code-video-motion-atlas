// 116 烟雾与云团：红色蒸汽机车钻出隧道上石拱桥，一口一口喷出的白汽卷开、升高、散薄。
import { ray } from './ray.js';
import { seg, ease, clamp, hash } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 5.8;
const RAIL = 1.15, CHIM = 2.9, TOP = 4.42;            // 轨面高度、烟囱相对车身的位置、烟囱口高度
const N = 34;

const SCENE = `
uniform float XT, WA, WH;
uniform vec4 PUF[${N}]; uniform vec4 PUB[${N}];
const float RAIL = ${RAIL};
float pine(vec3 p, float cell, float z, float base, float hmax){
  float id = floor(p.x/cell), r = 1e5;
  for(int k=-1;k<=1;k++){ float i = id+float(k), h = h11(i*7.3+z);
    vec3 q = p - vec3((i+.5+(h11(i+z*3.)-.5)*.7)*cell, base, z + (h11(i*1.7)-.5)*1.4);
    float hh = hmax*(.6+.4*h), yy = clamp(q.y/hh, 0., 1.);
    float tier = fract(q.y*2.2);
    float rad = (1.-yy)*(cell*.62) * (.72+.34*(1.-tier));
    r = min(r, max(max(length(q.xz)-rad, q.y-hh), -q.y)*.55); }
  return r;
}
// 车轮：轮圈、轮毂、十根辐条
vec2 wheel(vec3 p, vec2 c, float R, float a){
  vec3 q = p - vec3(c, 0.); q.z = abs(q.z) - .86;
  float b = max(length(q.xy)-R-.05, abs(q.z)-.16);
  vec2 r = vec2(1e5, 0.);
  if(b>.1) return vec2(b, 24.);
  float rr = length(q.xy);
  U(r, max(abs(rr-R+.07)-.07, abs(q.z)-.07), 24.);
  U(r, max(abs(rr-R+.02)-.022, abs(q.z)-.085), 25.);
  float an = atan(q.y,q.x) + a, sec = 6.28318/10.; an = mod(an+sec*.5, sec)-sec*.5;
  vec2 s = vec2(cos(an), sin(an))*rr;
  U(r, max(max(abs(s.y)-.032, abs(q.z)-.035), rr-R+.08), 24.);
  U(r, max(rr-.13, abs(q.z)-.10), 25.);
  return r;
}
vec2 loco(vec3 w){
  vec3 p = w - vec3(XT, RAIL, 0.);
  float bound = sdBox(p-vec3(-.3,1.7,0.), vec3(4.6,2.1,1.25));
  if(bound>.3) return vec2(bound, 21.);
  vec2 r = vec2(1e5, 0.);
  // 车架和踏板
  U(r, sdRBox(p-vec3(.9,.78,0.), vec3(2.75,.11,.82), .04), 23.);
  // 锅炉、金箍、烟箱和前门
  vec3 b = p-vec3(1.45,1.62,0.);
  U(r, sdCyl(b.yxz, .74, 1.45), 21.);
  float band = min(min(abs(b.x+.9), abs(b.x)), abs(b.x-.9));
  U(r, max(sdCyl(b.yxz, .765, 1.45), band-.045), 26.);
  vec3 s = p-vec3(3.22,1.62,0.); U(r, sdRCyl(s.yxz, .80, .36, .06), 22.);
  U(r, sdRCyl((s-vec3(.38,0.,0.)).yxz, .56, .07, .05), 22.);
  U(r, sdTor((s-vec3(.45,0.,0.)).yxz, .38, .03), 26.);
  U(r, sdSphere(s-vec3(.50,0.,0.), .09), 26.);
  // 烟囱、汽包、汽笛
  vec3 c = p-vec3(${CHIM},2.72,0.);
  U(r, sdRCyl(c, .24, .42, .03), 22.);
  U(r, sdRCyl(c-vec3(0.,.44,0.), .36, .10, .06), 22.);
  U(r, sdTor(c-vec3(0.,.54,0.), .30, .05), 26.);
  U(r, sdEll(p-vec3(1.55,2.36,0.), vec3(.40,.48,.40)), 21.);
  U(r, sdSphere(p-vec3(1.55,2.82,0.), .09), 26.);
  U(r, sdCyl(p-vec3(.45,2.55,0.), .07, .28), 26.);
  U(r, sdSphere(p-vec3(.45,2.86,0.), .11), 26.);
  // 司机室
  vec3 k = p-vec3(-.75,1.92,0.);
  float cab = sdRBox(k, vec3(.78,1.06,.92), .05);
  cab = max(cab, -sdRBox(k-vec3(.05,.38,0.), vec3(.46,.42,1.2), .1));
  U(r, cab, 21.);
  U(r, max(sdRBox(k-vec3(.05,.38,0.), vec3(.52,.48,.945), .12), -sdRBox(k-vec3(.05,.38,0.), vec3(.45,.41,1.2), .1)), 26.);
  U(r, sdRBox(k-vec3(-.02,1.14,0.), vec3(1.02,.09,1.05), .07), 22.);
  // 汽缸、排障器、车灯
  vec3 cy = p-vec3(3.05,.62,0.); cy.z = abs(cy.z)-.82; U(r, sdRCyl(cy.yxz, .25, .38, .05), 22.);
  vec3 cc = p-vec3(3.95,.34,0.);
  float wedge = max(max(cc.x+cc.y*.8-.28, -cc.x-.35), max(abs(cc.y)-.34, abs(cc.z)-.86+cc.x*.6));
  U(r, max(wedge, -(abs(fract(cc.z*4.)-.5)-.22)*.25), 24.);
  U(r, sdRBox(p-vec3(3.55,2.55,0.), vec3(.17,.19,.19), .06), 26.);
  U(r, sdSphere(p-vec3(3.72,2.55,0.), .12), 27.);
  // 煤水车
  vec3 t = p-vec3(-3.15,1.25,0.);
  U(r, sdRBox(t, vec3(1.35,.72,.9), .09), 21.);
  U(r, max(sdRBox(t, vec3(1.22,.56,.925), .12), -sdRBox(t, vec3(1.14,.48,1.2), .1)), 26.);
  float coal = sdEll(t-vec3(0.,.70,0.), vec3(1.15,.42,.72)); if(coal<.2) coal += (vn(p*7.)-.5)*.16; U(r, coal*.8, 28.);
  U(r, sdBox(p-vec3(-1.65,.85,0.), vec3(.25,.07,.2)), 23.);
  // 轮子和连杆
  float a3 = WA*.62/.36;
  vec2 v;
  for(int i=ZI;i<3;i++){ v = wheel(p, vec2(-.55+1.4*float(i), .62), .62, WA); if(v.x<r.x) r=v; }
  v = wheel(p, vec2(3.55,.36), .36, a3); if(v.x<r.x) r=v;
  for(int i=ZI;i<2;i++){ v = wheel(p, vec2(-3.9+1.5*float(i), .40), .40, WA*.62/.40); if(v.x<r.x) r=v; }
  vec2 pin = .28*vec2(cos(-WA), sin(-WA));
  vec3 rz = vec3(p.x,p.y,abs(p.z));
  U(r, sdCap(rz, vec3(-.55+pin.x,.62+pin.y,1.03), vec3(2.25+pin.x,.62+pin.y,1.03), .06), 29.);
  U(r, sdCap(rz, vec3(2.25+pin.x,.62+pin.y,1.05), vec3(3.0+pin.x*.2,.62,1.02), .045), 29.);
  return r;
}
vec2 map(vec3 p){
  vec2 r = vec2(p.y+7., 1.);
  // 石拱桥
  vec3 q = p; q.x = mod(p.x+.9, 4.2)-2.1;
  float br = sdBox(p-vec3(2.,-3.1,0.), vec3(16.,4.0,1.15));
  float hole = min(length(q.xy-vec2(0.,-1.45))-1.62, max(abs(q.x)-1.62, q.y+1.45));
  br = max(br, -hole);
  U(r, br, 2.);
  U(r, sdBox(vec3(p.x-2.,p.y-.93,abs(p.z)-1.2), vec3(16.,.09,.14)), 3.);
  // 桥墩凸柱
  vec3 pil = vec3(q.x, p.y, abs(p.z)-1.16); pil.x = abs(pil.x)-2.1;
  U(r, max(sdBox(pil-vec3(0.,-3.3,0.), vec3(.26,3.9,.14)), -(p.x+9.)), 3.);
  // 铁轨和枕木
  U(r, sdBox(vec3(p.x, p.y-(RAIL-.07), abs(p.z)-.86), vec3(20.,.07,.045)), 4.);
  float sx = mod(p.x, .55)-.275;
  U(r, sdBox(vec3(sx, p.y-(RAIL-.19), p.z), vec3(.11,.055,1.08)), 5.);
  // 左边山体和隧道口
  if(p.x<-4.5){
    float n = (vn(p*.9)-.5)*1.1 + (vn(p*2.9)-.5)*.28;
    float hill = sdRBox(p-vec3(-11.0,-1.4,-1.0), vec3(4.35,7.2,3.0), 2.3);
    hill += n;
    hill = max(hill, p.x+7.55+(vn(p*2.2)-.5)*.12);
    float mouth = min(length(vec2(p.z, p.y-(RAIL+2.1)))-1.45, max(abs(p.z)-1.45, max(p.y-(RAIL+2.1), RAIL-.3-p.y)));
    hill = max(hill, -mouth);
    U(r, hill*.8, 6.);
    for(int k=ZI;k<9;k++){ float fk=float(k); vec3 bc = vec3(-10.0+h11(fk*3.1)*2.4, 4.6+h11(fk*5.7)*1.1, -2.2+h11(fk*9.3)*3.0);
      U(r, (sdSphere(p-bc, .42+.3*h11(fk)) + (vn(p*5.)-.5)*.3)*.8, 8.); }
    vec3 m = p-vec3(-7.55,RAIL,0.);
    float ring = max(abs(min(length(vec2(m.z, m.y-2.1))-1.66, max(abs(m.z)-1.66, m.y-2.1)))-.22, abs(m.x)-.2);
    U(r, max(ring, -m.y-.1), 3.);
    U(r, sdBox(p-vec3(-9.6,RAIL+1.8,0.), vec3(.1,2.,1.5)), 7.);
  }
  // 三层松林
  if(p.z<-3.){
    U(r, pine(p, 1.25, -5.6, -5.6, 7.2), 8.);
    U(r, pine(p, 1.55, -10.5, -4.6, 8.2), 9.);
    U(r, pine(p, 2.0, -17.0, -3.4, 8.8), 10.);
  }
  vec2 l = loco(p); if(l.x<r.x) r = l;
  return r;
}
Mt material(float id, vec3 p, vec3 n){
  if(id<1.5) return mt(vec3(.03,.07,.04), .95);
  if(id<3.5){
    vec2 g = vec2(p.x*1.7, p.y*3.1); g.x += .5*mod(floor(g.y),2.);
    vec2 f = fract(g); float joint = step(f.x,.05)+step(f.y,.09);
    vec3 c = mix(vec3(.38,.27,.17), vec3(.52,.40,.27), h21(floor(g))) * (.85+.3*vn(p*9.));
    if(id>2.5) c = vec3(.50,.41,.30)*(.85+.3*vn(p*9.));
    if(p.x<-7.) c *= .62;
    Mt m = mt(mix(c, c*.45, min(joint,1.)*step(id,2.5)), .9); m.s=.2; return m; }
  if(id<4.5){ Mt m = mt(vec3(.45,.44,.43), .3); m.m=.8; return m; }
  if(id<5.5) return mt(vec3(.09,.05,.03)*(.8+.4*vn(p*11.)), .9);
  if(id<6.5){ vec3 c = mix(vec3(.17,.13,.10), vec3(.34,.27,.20), vn(p*1.8));
    c = mix(c, vec3(.06,.16,.04), clamp(smoothstep(.1,.6,n.y)+smoothstep(.55,.7,vn(p*1.1+3.)),0.,1.)); Mt m = mt(c, .9); m.s=.2; return m; }
  if(id<7.5) return mt(vec3(.004), .9);
  if(id<10.5){ vec3 c = id<8.5 ? vec3(.018,.075,.045) : id<9.5 ? vec3(.04,.12,.10) : vec3(.10,.21,.23);
    Mt m = mt(c*(.7+.6*vn(p*3.)), .95); m.s=.1; return m; }
  if(id<21.5){ Mt m = mt(vec3(.62,.035,.022), .2); m.s=1.3; return m; }
  if(id<22.5){ Mt m = mt(vec3(.018,.019,.022), .3); m.s=1.2; return m; }
  if(id<23.5) return mt(vec3(.03,.03,.033), .5);
  if(id<24.5){ Mt m = mt(vec3(.55,.03,.02), .28); return m; }
  if(id<25.5){ Mt m = mt(vec3(.82,.80,.74), .3); return m; }
  if(id<26.5){ Mt m = mt(vec3(.93,.63,.20), .22); m.m=.9; return m; }
  if(id<27.5){ Mt m = mt(vec3(.9,.9,.8), .1); m.e = vec3(1.3,1.05,.6); return m; }
  if(id<28.5){ Mt m = mt(vec3(.012), .25); m.s=1.5; return m; }
  Mt m = mt(vec3(.70,.70,.72), .22); m.m=1.; return m;
}
vec3 sunDir(){ return normalize(vec3(.66,.52,.54)); }
vec3 sunCol(){ return vec3(1.75,1.40,1.02); }
vec3 skyCol(){ return vec3(.34,.46,.68); }
vec3 gndCol(){ return vec3(.16,.17,.14); }
vec3 skyAt(vec3 rd){
  float y = rd.y;
  vec3 c = mix(vec3(.95,.80,.62), vec3(.22,.50,.80), smoothstep(-.02,.16,y));
  c = mix(c, vec3(.05,.20,.52), smoothstep(.12,.40,y));
  c += vec3(.55,.36,.16)*pow(max(dot(rd, normalize(vec3(.8,.12,-.6))),0.),6.);
  return c;
}
vec3 env(vec3 rd, vec3 p){ return rd.y>0. ? skyAt(rd)*1.1 + smoothstep(.93,.99,dot(rd,sunDir()))*vec3(3.) : mix(vec3(.10,.12,.08), vec3(.5,.45,.35), smoothstep(-.6,0.,rd.y)); }
vec3 background(vec3 ro, vec3 rd){
  vec3 c = skyAt(rd);
  float x = rd.x/max(-rd.z,.2);
  float h1 = .112 + .05*sin(x*4.1+1.3) + .022*sin(x*11.+.4) + .008*sin(x*29.);
  float h2 = .055 + .04*sin(x*5.3+3.9) + .018*sin(x*13.+2.) + .007*sin(x*37.);
  c = mix(c, vec3(.30,.44,.62), smoothstep(h1+.002,h1-.002,rd.y));
  c = mix(c, vec3(.17,.30,.40), smoothstep(h2+.002,h2-.002,rd.y));
  c = mix(c, vec3(.55,.60,.62), smoothstep(.02,-.12,rd.y)*.75);      // 谷底的晨雾
  return c;
}
// —— 白汽：一团团球，边缘用噪声啃出菜花状的卷 ——
float puffDen(vec3 p, int i){
  vec4 a = PUF[i], b = PUB[i];
  vec3 d = p - a.xyz; float q = length(d)/a.w;
  if(q>1.45) return 0.;
  d.xy = rot(b.z*(mod(b.y,2.)<1.?.75:-.75))*d.xy;               // 整团边升边翻卷
  vec3 s = d/a.w*1.75 + b.y*3.17 + vec3(0., -b.z*.5, 0.);
  float n = 1.-abs(vn(s)*2.-1.); float n2 = 1.-abs(vn(s*2.3+4.)*2.-1.); float n3 = vn(s*5.7+9.);
  float bil = n*.66 + n2*.27 + n3*.07;
  return clamp(((1.-q)*1.9 + (bil-.68)*3.6)*1.5, 0., 1.) * b.x;
}
float density(vec3 p){
  float d = 0.;
  for(int i=ZI;i<${N};i++){ if(PUB[i].x<=0.) continue; d += puffDen(p,i); if(d>1.) break; }
  return min(d,1.);
}
vec3 finalColor(vec3 col, vec3 ro, vec3 rd, float t, float id, vec2 q){
  float tn = 1e5, tf = 0.;
  for(int i=ZI;i<${N};i++){ if(PUB[i].x<=0.) continue; vec3 oc = ro-PUF[i].xyz; float R = PUF[i].w*1.45; float b = dot(oc,rd), h = b*b - dot(oc,oc) + R*R;
    if(h>0.){ h = sqrt(h); tn = min(tn, -b-h); tf = max(tf, -b+h); } }
  tf = min(tf, t); tn = max(tn, 0.);
  if(tf<=tn) return col;
  float st = max((tf-tn)/110., .045);
  float x = tn + st*h21(gl_FragCoord.xy + fract(T*7.13)*57.);
  float Tr = 1.; vec3 acc = vec3(0.);
  vec3 L = sunDir();
  float mu = dot(rd, L);
  for(int i=ZI;i<118;i++){
    if(x>tf || Tr<.02) break;
    vec3 p = ro+rd*x;
    float d = density(p);
    if(d>.004){
      float sum = 0., ls = .09, l = .07;
      for(int k=ZI;k<5;k++){ sum += density(p+L*l)*ls; l += ls; ls *= 1.55; }
      float sh = exp(-sum*3.3);
      vec3 amb = mix(vec3(.17,.23,.40), vec3(.46,.56,.76), clamp((p.y-3.)/4.,0.,1.));
      vec3 lit = sunCol()*(sh*.80 + .10*exp(-sum*.7))*(1.+.35*pow(max(mu,0.),3.)) + amb*.66;
      float a = 1.-exp(-d*st*9.);
      acc += Tr*a*lit; Tr *= 1.-a;
    }
    x += st;
  }
  return col*Tr + acc;
}`;

let R;
const trainX = (t) => -9.35 + 1.6 * t + 0.08 * t * t;
function puffs(t) {
  const list = [];
  const push = (tb, x0, y0, z0, o) => {
    const age = t - tb; if (age < 0) return;
    const h = hash(tb * 91.7, 5), h2 = hash(tb * 37.3, 11), k = o.k || 1;
    const x = x0 + 0.5 * (1 - Math.exp(-2.2 * age)) - 0.07 * age * age + Math.sin(age * 2.4 + h * 6.3) * 0.2 * Math.min(age, 1.4) * k;
    const y = y0 + o.rise * (1 - Math.exp(-1.7 * age)) + 0.3 * age * k;
    const z = z0 + (h2 - 0.5) * 0.7 * Math.min(age, 2);
    const r = (o.r0 + o.grow * (1 - Math.exp(-age * 1.05))) * (0.82 + 0.36 * h);
    const den = Math.min(1, age * 14) * Math.exp(-age * o.fade);
    list.push({ p: [x, y, z, r], b: [den, h * 40, age, 0] });
  };
  for (let k = 0; k < 60; k++) {                                  // 烟囱：一口一口
    const tb = -0.62 + k * 0.25; if (tb > t) break;
    const x0 = trainX(tb) + CHIM; if (x0 < -7.1) continue;
    push(tb, x0, TOP, 0, { r0: 0.23, grow: 0.95, rise: 1.85, fade: 0.27 });
  }
  list.splice(0, Math.max(0, list.length - (N - 8)));
  for (let k = 0; k < 8; k++) {                                   // 汽笛：3.6 秒一声，往上直喷
    const tb = 3.6 + k * 0.075; if (tb > t) break;
    push(tb, trainX(tb) + 0.45, RAIL + 3.0, 0.1, { r0: 0.09, grow: 0.42, rise: 1.5, fade: 1.7, k: 0.5 });
  }
  const PUF = new Float32Array(N * 4), PUB = new Float32Array(N * 4);
  list.forEach((o, i) => { PUF.set(o.p, i * 4); PUB.set(o.b, i * 4); });
  return { PUF, PUB };
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '出洞', from: 0, to: DUR, what: '机车钻出隧道，白汽一口口喷出、卷开、升高、散薄', view: '全场', hero: '白汽和红色机车', cam: '慢摇', why: '跟着烟囱看，汽团从窄变宽' }],
  events: [{ t: 0.2, what: '出隧道' }, { t: 3.6, what: '汽笛' }],
  async load() { R = ray(W, H, SCENE, { steps: 130, stepk: 0.8, far: 48, shsteps: 34, shk: 12, shfar: 9, aor: 0.4, finalColor: true }); },
  shutter: () => 6,
  draw(ctx, t) {
    const x = trainX(t), u = seg(t, 0, DUR, ease.glide);
    const chuff = Math.sin(((t + 0.62) / 0.25) * Math.PI * 2);
    R.view([0, 0, W, H], {
      RO: [-1.5 + 2.2 * u, 3.5 + 0.012 * chuff, 17.7 - 0.5 * u], TA: [-0.95 + 1.45 * u, 3.9, 0], FOV: 32, T: t,
      XT: x, WA: (x + 9.35) / 0.62, WH: 0,
    }, puffs(t));
    ctx.drawImage(R.canvas, 0, 0);
  },
};
