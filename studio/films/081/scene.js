// 河岸、苹果树、河狸：整个场景是一段光线步进着色器。长度单位约为米。
export const FRAG = `
uniform vec2 R, jit, lensJ;
uniform vec3 cP, cX, cY, cZ; uniform float foc, focD, weight, tw;
uniform vec3 sunD, sunC, skyTop, skyHor, amb, fogC; uniform float night, lampAmt;
uniform float depth, fall, drop, shakeLeaf, tongue; uniform int ZI;
uniform vec3 bPos; uniform vec2 bYaw, bPit; uniform float hPit, hYaw, lid, tailA, puff;
uniform vec3 pawL, pawR;
uniform vec4 chipA[120]; uniform vec4 chipB[120]; uniform int nChip; uniform vec3 pileC; uniform float pileG;
uniform vec4 apple; uniform float appleState, appleSpin;
out vec4 o;

const float BS = 1.15;
const float YN = 1.02;
const vec3 TC = vec3(0.78, 0.0, -0.10);
const vec3 NECK = vec3(0.08, 0.90, 0.0);
const vec3 MOON = vec3(-.3515, .0600, -.9343);

float h11(float p){ p = fract(p*.1031); p *= p+33.33; p *= p+p; return fract(p); }
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float h31(vec3 p){ p = fract(p*.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+1.), f.x), f.y); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(h31(i), h31(i+vec3(1,0,0)), f.x), mix(h31(i+vec3(0,1,0)), h31(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i+vec3(0,0,1)), h31(i+vec3(1,0,1)), f.x), mix(h31(i+vec3(0,1,1)), h31(i+vec3(1,1,1)), f.x), f.y), f.z); }
float fbm2(vec2 p){ float a = 0., s = .5; for(int i=0;i<4;i++){ a += s*n2(p); p = p*2.03 + 7.1; s *= .5; } return a; }

mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float smin(float a, float b, float k){ float h = clamp(.5+.5*(b-a)/k, 0., 1.); return mix(b, a, h) - k*h*(1.-h); }
float ell(vec3 p, vec3 r){ float k0 = length(p/r), k1 = length(p/(r*r)); return k0*(k0-1.)/max(k1, 1e-4); }
float cap(vec3 p, vec3 a, vec3 b, float ra, float rb){ vec3 pa = p-a, ba = b-a; float h = clamp(dot(pa,ba)/dot(ba,ba), 0., 1.); return length(pa-ba*h) - mix(ra, rb, h); }
float rbox(vec3 p, vec3 b, float r){ vec3 q = abs(p)-b+r; return length(max(q,0.)) + min(max(q.x, max(q.y,q.z)), 0.) - r; }

struct Hit { float d; float m; };
void put(inout Hit h, float d, float m){ if(d < h.d){ h.d = d; h.m = m; } }

// 河岸线：z 小于它的地方是河
float bankZ(float x){ return -1.75 + .22*sin(x*1.3+1.) + .08*sin(x*3.9) + 1.15*smoothstep(1.7, 3.3, x); }
float groundH(vec2 p){
  float k = smoothstep(-.28, .22, p.y - bankZ(p.x));
  return mix(-.55, .0, k) + (n2(mat2(.80,.60,-.60,.80)*p*2.3)-.5)*.06;
}

// ---------- 树 ----------
float trunkR(vec3 q){
  float a = atan(q.z, q.x);
  return .40 + .20*exp(-max(q.y,0.)*5.) - .012*q.y + .014*sin(a*13. + 5.*n2(vec2(a*2., q.y*1.3))) + (n2(vec2(a*9., q.y*5.))-.5)*.03;
}
float notchR(vec3 q, out float wood){
  float R0 = trunkR(q);
  float nw = .12 + .30*depth;
  float a = atan(q.z, q.x);
  float v = max(0., 1. - abs(q.y - YN)/nw);
  float cut = depth*(R0 - .035)*pow(v, 1.15);
  float tooth = (abs(fract(a*7. + q.y*5.)-.5) - .25)*.05 + (abs(fract(a*3. - q.y*13.)-.5)-.25)*.025;
  wood = smoothstep(.004, .016, cut);
  return R0 - cut + tooth*wood*min(1., depth*3.);
}
// 上半截绕着缺口处倒下
vec3 unfall(vec3 p){
  vec3 hinge = vec3(TC.x + .03, YN, TC.z);
  vec3 dir = normalize(vec3(.80, 0., -.60));
  vec3 axis = normalize(cross(vec3(0,1,0), dir));
  vec3 q = p - hinge + vec3(0., drop, 0.); float c = cos(-fall), s = sin(-fall);
  q = q*c + cross(axis, q)*s + axis*dot(axis, q)*(1.-c);
  return q + hinge;
}
void treePart(inout Hit h, vec3 p, bool upper){
  vec3 q = p - TC;
  float wood; float r = notchR(q, wood);
  float d = (length(q.xz) - r)*.62;
  if(upper) d = max(d, max(YN - p.y, p.y - (YN+4.4)));
  else d = max(d, p.y - (YN + .004));
  put(h, d, wood > .5 ? 3. : 2.);
}
void upperExtras(inout Hit h, vec3 p){
  // 挂苹果的侧枝
  float d = cap(p, vec3(TC.x-.30, YN+.92, TC.z+.05), vec3(TC.x-.82, YN+1.33, .16), .075, .042);
  d = min(d, cap(p, vec3(TC.x-.82, YN+1.33, .16), vec3(TC.x-1.10, YN+1.36, .26), .042, .020));
  put(h, d*.9, 2.);
  float lf = 1e9;
  for(int i=ZI;i<18+ZI;i++){
    float fi = float(i);
    vec3 c = vec3(TC.x-.62, YN+1.41, .12) + vec3(h11(fi+1.)*.80-.56, h11(fi+11.)*.30-.07, h11(fi+21.)*.40-.18);
    vec3 l = p - c; l.xy *= rot(h11(fi+31.)*2.4-1.2 + shakeLeaf*sin(tw*30.+fi)*.25); l.xz *= rot(h11(fi+41.)*3.);
    l.z *= 1. + 1.6*smoothstep(.0, .09, abs(l.x)); l.y -= l.x*l.x*1.4;
    lf = min(lf, ell(l, vec3(.098, .012, .056)));
  }
  put(h, lf*.85, 14.);
  // 树冠
  vec3 cr = p - vec3(TC.x, YN+3.55, TC.z);
  float bound = length(cr) - 1.65;
  if(bound > .2){ put(h, bound, 16.); return; }
  float f = 1e9;
  for(int i=ZI;i<7+ZI;i++){
    float fi = float(i);
    vec3 c = vec3(h11(fi+3.)*1.7-.85, h11(fi+5.)*1.2-.5, h11(fi+7.)*1.1-.55);
    f = min(f, length(cr-c) - (.42 + .22*h11(fi+9.)));
  }
  if(f < .25) f += (n3(p*11.)-.5)*.17 + (n3(p*26.)-.5)*.08;
  put(h, f*.55, 16.);
}

// ---------- 河狸 ----------
vec3 toBeaver(vec3 p){
  vec3 q = (p - bPos)/BS;
  q.xz = vec2(bYaw.x*q.x + bYaw.y*q.z, -bYaw.y*q.x + bYaw.x*q.z);
  vec3 piv = vec3(0., .32, 0.);
  q -= piv; q.xy = vec2(bPit.x*q.x + bPit.y*q.y, -bPit.y*q.x + bPit.x*q.y); q += piv;
  return q;
}
vec3 toHead(vec3 q){
  vec3 h = q - NECK;
  h.xz = rot(-hYaw)*h.xz; h.xy = rot(hPit)*h.xy;
  return h + NECK;
}
void beaver(inout Hit hit, vec3 p){
  vec3 q = toBeaver(p);
  float bound = (length(q - vec3(.0, .72, 0.)) - 1.30)*BS;
  if(bound > .15){ put(hit, bound + .12, 5.); return; }
  vec3 qs = vec3(q.x, q.y, abs(q.z));
  float body = ell(q - vec3(-.02, .50, 0.), vec3(.41+puff*.03, .50, .41+puff*.02));
  body = smin(body, ell(q - vec3(.07, .70, 0.), vec3(.30+puff*.03, .33, .31)), .14);
  body = smin(body, ell(qs - vec3(.02, .26, .25), vec3(.29, .26, .18)), .07);
  vec3 h = toHead(q);
  vec3 hs = vec3(h.x, h.y, abs(h.z));
  float head = ell(h - vec3(.13, 1.14, 0.), vec3(.345, .315, .325));
  head = smin(head, ell(hs - vec3(.29, 1.04, .135), vec3(.185, .155, .165)), .09);
  float fur = smin(body, head, .11);
  float ear = ell(hs - vec3(-.02, 1.43, .215), vec3(.055, .105, .092));
  fur = smin(fur, ear, .035);
  // 胳膊
  vec3 sh = vec3(.14, .76, .30);
  vec3 sl = vec3(sh.x, sh.y, -sh.z);
  vec3 eL = mix(sl, pawL, .5) + vec3(-.02, -.08, -.08);
  vec3 eR = mix(sh, pawR, .5) + vec3(-.02, -.08, .08);
  float arm = min(smin(cap(q, sl, eL, .125, .092), cap(q, eL, pawL, .092, .07), .04), smin(cap(q, sh, eR, .125, .092), cap(q, eR, pawR, .092, .07), .04));
  fur = smin(fur, arm, .05);
  if(fur < .06) fur += (n3(q*vec3(55.,30.,55.))-.5)*.014;
  put(hit, fur*BS*.9, 5.);
  vec3 pl = q - pawL, pr = q - pawR;
  float paw = min(ell(pl, vec3(.078, .060, .068)), ell(pr, vec3(.078, .060, .068)));
  for(int k=ZI-1;k<2+ZI;k++){
    vec3 off = vec3(.062, -.004 - .006*abs(float(k)), .040*float(k));
    paw = smin(paw, min(cap(pl, vec3(.02,0,off.z*.6), off, .030, .021), cap(pr, vec3(.02,0,off.z*.6), off, .030, .021)), .022);
  }
  float foot = ell(qs - vec3(.31, .065, .27), vec3(.22, .068, .115));
  put(hit, min(paw, foot)*BS, 11.);
  float muz = ell(h - vec3(.425, 1.015, 0.), vec3(.135, .115, .19));
  put(hit, smin(muz, ell(hs - vec3(.45, 1.01, .07), vec3(.12, .10, .11)), .03)*BS, 7.);
  put(hit, ell(h - vec3(.565, 1.082, 0.), vec3(.058, .050, .092))*BS, 8.);
  // 两颗橙门牙
  if(tongue > .5){ vec3 tg = h - vec3(.515, .855, .135); tg.yz = rot(.55)*tg.yz; put(hit, rbox(tg, vec3(.022, .048, .105), .022)*BS, 21.); }
  float teeth = rbox(vec3(h.x - .505, h.y - .878, abs(h.z) - .034), vec3(.026, .082, .030), .016);
  put(hit, teeth*BS, 9.);
  vec3 ey = hs - vec3(.395, 1.205, .160);
  if(lid < .5){
    put(hit, (length(ey) - .062)*BS, 10.);
  } else {
    float arc = max(abs(length(ey.zy - vec2(0., -.030)) - .050) - .013, -ey.y + .000);
    arc = max(arc, abs(ey.x - .035) - .030);
    put(hit, arc*BS*.8, 8.);
  }
  // 扁尾巴
  vec3 t = q - vec3(-.30, .13, 0.);
  t.xy = rot(tailA)*t.xy;
  float tail = ell(t - vec3(-.44, 0., 0.), vec3(.40, .052, .235));
  put(hit, smin(tail, cap(t, vec3(.05,.02,0.), vec3(-.14,0.,0.), .13, .06), .05)*BS*.9, 12.);
}

// ---------- 苹果 ----------
void appleSDF(inout Hit hit, vec3 p){
  vec3 a = p - apple.xyz;
  float r = apple.w;
  float bd = length(a) - r*1.9;
  if(bd > .1){ put(hit, bd, 13.); return; }
  a.xy = rot(appleSpin)*a.xy;
  float d = length(vec3(a.x, a.y*1.04, a.z)) - r;
  d += .028*exp(-length(a.xz)*length(a.xz)*260.)*smoothstep(0., r, abs(a.y));
  if(appleState > .5 && appleState < 1.5){
    d = max(d, -(length(a - vec3(.02, .01, r*1.10)) - r*.66));
    d = max(d, -(length(a - vec3(-r*.80, r*.25, r*.80)) - r*.40));
  }
  float m = 13.;
  if(appleState > .5) { if(length(a) < r*.93) m = 18.; }
  if(appleState > 1.5){
    float core = cap(a, vec3(0,-r*.62,0), vec3(0,r*.62,0), r*.27, r*.27);
    core = smin(core, length(a - vec3(0, r*.70, 0)) - r*.45, .03);
    core = smin(core, length(a + vec3(0, r*.70, 0)) - r*.45, .03);
    core = max(core, abs(a.y) - r*.92);
    d = core + (n3(a*60.)-.5)*.014;
    m = abs(a.y) > r*.62 ? 13. : 18.;
  }
  put(hit, d*.9, m);
  put(hit, cap(a, vec3(0, r*.80, 0), vec3(.025, r*1.45, .01), .013, .011), 19.);
}

// ---------- 木屑 ----------
void chips(inout Hit hit, vec3 p){
  if(pileG > .01){
    vec3 m = p - pileC;
    float d = ell(m, vec3(1.05, .26, .72)*vec3(pileG, pileG, pileG));
    if(d < .12) d += (n3(p*19.)-.5)*.085 + (n3(p*43.)-.5)*.03;
    put(hit, d*.6, 4.);
  }
  vec3 b = abs(p - vec3(.2, 1.0, .25)) - vec3(1.95, 1.25, 1.3);
  float bd = length(max(b, 0.));
  if(bd > .08){ put(hit, bd + .25, 4.); return; }
  float best = 1e9;
  for(int i=ZI;i<nChip;i++){
    vec3 c = p - chipA[i].xyz;
    float l = length(c) - .13*chipB[i].y;
    if(l > best) continue;
    c.xz = rot(chipA[i].w)*c.xz; c.xy = rot(chipB[i].x)*c.xy;
    c.z += c.x*c.x*.9;
    best = min(best, rbox(c, vec3(.085, .016, .042)*chipB[i].y, .010));
  }
  put(hit, best*.85, 4.);
}

// ---------- 石头和小花 ----------
float rock(vec3 p, vec3 c, vec3 r){ float d = ell(p-c, r); if(d < .15) d += (n3(p*7.)-.5)*.09 + (n3(p*19.)-.5)*.03; return d*.75; }
void props(inout Hit hit, vec3 p){
  float d = rock(p, vec3(-2.05, .08, -.55), vec3(.48, .30, .34));
  d = min(d, rock(p, vec3(-1.45, .02, -1.05), vec3(.22, .15, .2)));
  d = min(d, rock(p, vec3(-.65, -.08, -1.62), vec3(.26, .17, .24)));
  put(hit, d, 15.);
  for(int i=ZI;i<9+ZI;i++){
    float fi = float(i);
    vec3 c = i < 5 ? vec3(-2.05 + h11(fi+2.)*.75, .17 + h11(fi+4.)*.14, .25 + h11(fi+6.)*.55)
                   : vec3(1.75 + h11(fi+2.)*.6, .12 + h11(fi+4.)*.12, .75 + h11(fi+6.)*.4);
    float bd = max(length(p.xz - c.xz) - .09, p.y - c.y - .06);
    if(bd > .03){ put(hit, bd + .02, 17.); continue; }
    vec3 l = p - c; l.y += l.x*l.x*.5;
    float fl = 1e9;
    for(int k=ZI;k<5+ZI;k++){ float a = float(k)*1.2566 + fi; vec3 m = l - vec3(cos(a)*.038, 0., sin(a)*.038); fl = min(fl, ell(m, vec3(.036, .011, .036))); }
    put(hit, fl*.85, 17.);
    put(hit, length(l - vec3(0,.012,0)) - .022, 20.);
    put(hit, cap(p, vec3(c.x+.02, 0., c.z), c - vec3(0,.02,0), .008, .006), 19.);
  }
}

Hit map(vec3 p){
  Hit h; h.d = (p.y - groundH(p.xz))*.62; h.m = 1.;
  treePart(h, p, false);
  vec3 u = unfall(p);
  treePart(h, u, true);
  upperExtras(h, u);
  chips(h, p);
  props(h, p);
  beaver(h, p);
  appleSDF(h, p);
  return h;
}

// ---------- 天和远景 ----------
float pines(vec2 p, float wid, float hgt, float seed){
  float best = 0.;
  float cell = floor(p.x/wid);
  for(int k=-1;k<=1;k++){
    float i = cell + float(k);
    float cx = (i + .5 + .5*(h11(i*7.31+seed)-.5))*wid;
    float hh = hgt*(.55 + .75*h11(i*3.77+seed+1.));
    float yy = p.y/hh;
    if(yy > 1.) continue;
    float tier = fract(yy*7. + h11(i+seed)*3.);
    float half_ = wid*.82*(1.-yy)*(.62 + .38*(1.-tier)) + (n2(p*13.+seed)-.5)*wid*.16;
    float dx = abs(p.x - cx);
    best = max(best, smoothstep(.02, -.02, dx - half_));
  }
  return best;
}
vec3 sky(vec3 rd){
  float y = clamp(rd.y, 0., 1.);
  vec3 c = mix(skyHor, skyTop, pow(smoothstep(0., .17, y), .9));
  float s = max(dot(rd, sunD), 0.);
  c += sunC*(.10*pow(s, 8.) + .25*pow(s, 90.))*(1.-night*.7);
  float cl = fbm2(vec2(rd.x*3.2 + rd.z, rd.y*11.)*1.3);
  c = mix(c, skyHor*1.25 + sunC*.10, smoothstep(.52, .78, cl)*.55*(1.-night));
  if(night > .5){
    vec2 sp = rd.xy/max(-rd.z, .1)*90.;
    float st = h21(floor(sp));
    c += step(.975, st)*smoothstep(.28, .06, length(fract(sp)-.5))*(st-.975)*50.*step(.02, rd.y);
  }
  return c;
}
vec3 background(vec3 ro, vec3 rd){
  vec3 c = sky(rd);
  float moonClear = night > .5 ? smoothstep(.9988, .9997, dot(rd, MOON)) : 0.;
  if(rd.z > -.05) return c;
  // 从远到近三层松林
  for(int k=2;k>=0;k--){
    float Z = k==0 ? -8.5 : k==1 ? -13. : -21.;
    float t = (Z - ro.z)/rd.z; vec3 p = ro + rd*t;
    float base = k==0 ? .10 : k==1 ? .35 : .9;
    float wid = k==0 ? .62 : k==1 ? .85 : 1.3;
    float hgt = k==0 ? 1.55 : k==1 ? 2.1 : 2.7;
    float gap = k==0 ? smoothstep(.3, 2.2, abs(p.x - 2.6))*.75 + .25 : 1.;
    float hill = k==2 ? 1.1*fbm2(vec2(p.x*.16, 3.)) : .25*fbm2(vec2(p.x*.5, float(k)));
    float a = pines(vec2(p.x + float(k)*3.1, p.y - base - hill), wid, hgt*gap, float(k)*17.);
    a = max(a, step(p.y, base + hill));
    if(a > 0.){
      vec3 green = vec3(.030, .068, .042)*(.8 + .5*n2(p.xy*6.));
      float side = .5 + .5*sin(p.x*9. + p.y*3.);
      vec3 lit = green*(amb*1.6 + sunC*.20*side*max(0., sunD.y+.35));
      float haze = k==0 ? .16 : k==1 ? .42 : .68;
      vec3 col = mix(lit, fogC, haze);
      col = mix(col, fogC, .55*exp(-max(p.y,0.)*1.6));
      c = mix(c, col, a*(1. - .92*moonClear));
    }
  }
  if(night > .5){
    float md = dot(rd, MOON);
    float disc = smoothstep(.99976, .99983, md);
    float spot = .78 + .22*n2(rd.xy*190.) - .12*smoothstep(.55,.75,n2(rd.xy*90.+3.));
    c = mix(c, vec3(3.4, 3.5, 3.3)*spot, disc);
    c += vec3(.16,.25,.45)*pow(max(md,0.), 900.) + vec3(.03,.06,.13)*pow(max(md,0.), 60.);
  }
  return c;
}
vec3 waterNormal(vec3 p){
  vec2 w = vec2(n2(p.xz*vec2(2.2,7.) + vec2(tw*.7, tw*.45)) - .5, n2(p.xz*vec2(3.1,9.) - vec2(tw*.55, tw*.3) + 5.) - .5);
  return normalize(vec3(w.x*.10, 1., w.y*.14));
}
vec3 water(vec3 p, vec3 rd, vec3 n, vec3 rf, bool got, float hm){
  vec3 refl = got ? (hm == 16. ? vec3(.04,.09,.03)*(amb+sunC*.3) : vec3(.10,.07,.045)*(amb*1.3+sunC*.3)) : background(p, rf);
  float fr = .22 + .78*pow(1. - max(dot(-rd, n), 0.), 4.);
  vec3 deep = vec3(.010, .035, .040)*(amb*2. + sunC*.2);
  vec3 c = mix(deep, refl, fr);
  c += sunC*pow(max(dot(rf, sunD), 0.), 220.)*1.6;
  float edge = smoothstep(.20, .0, abs(p.z - bankZ(p.x) + .10));
  c += edge*vec3(.25,.27,.25)*(amb + sunC*.15)*smoothstep(.55,.75,n2(p.xz*9.+tw*1.4));
  return c;
}

vec3 albedo(vec3 p, float m, vec3 n, out float rough, out float sss){
  rough = .9; sss = 0.;
  if(m == 1.){
    vec2 r1 = mat2(.80,.60,-.60,.80)*p.xz, r2 = mat2(.28,.96,-.96,.28)*p.xz;
    float a = fbm2(r1*2.1), b = .5*n2(r1*23.) + .5*n2(r2*37.);
    vec3 soil = mix(vec3(.16,.095,.045), vec3(.26,.165,.075), b);
    vec3 grass = mix(vec3(.060,.150,.018), vec3(.20,.29,.040), .5*n2(r2*29.) + .5*n2(r1*53.));
    float g = smoothstep(.40, .54, a + .10*b + .11*smoothstep(.2, 1.9, length(p.xz - vec2(.4,.2))));
    vec3 c = mix(soil, grass, g);
    c *= .72 + .56*n2(r2*vec2(90., 46.));
    return mix(c*.45, c, smoothstep(-.14, .0, p.y));
  }
  if(m == 2.){
    vec3 q = fall > .001 ? unfall(p) - TC : p - TC; if(q.y < YN) q = p - TC;
    float a = atan(q.z, q.x);
    float w = n2(vec2(a*3., q.y*2.4))*1.6;
    float fur = smoothstep(.02, .30, abs(n2(vec2(a*12. + w, q.y*2.1)) - .5));
    float plate = smoothstep(.02, .18, abs(n2(vec2(a*5. + 3., q.y*9. + w)) - .5));
    vec3 c = mix(vec3(.040,.022,.014), vec3(.215,.138,.082), fur*(.45 + .55*plate));
    c *= .72 + .56*n2(vec2(a*46., q.y*38.));
    c = mix(c, vec3(.11,.17,.045), smoothstep(.52,.66, fbm2(vec2(a*7., q.y*9.)) + .10*n2(vec2(a*40., q.y*40.)))*smoothstep(.55,.05,q.y));
    return c;
  }
  if(m == 3.){
    vec3 q = p - TC; if(length(q.xz) > .62 || (fall > .3 && p.y > YN+.3)) q = unfall(p) - TC;
    float a = atan(q.z, q.x);
    vec3 c = mix(vec3(.62,.36,.14), vec3(.88,.62,.30), n2(vec2(a*9. + q.y*6., q.y*38.)));
    c *= .75 + .25*smoothstep(.02, .2, length(q.xz));
    c = mix(c, vec3(.35,.17,.06), step(.8, fract(length(q.xz)*19.))*.6);
    rough = .7; return c;
  }
  if(m == 4.){
    float v = n3(p*8.);
    return mix(vec3(.50,.27,.095), vec3(.92,.66,.33), v*1.3-.15) * (.85 + .3*n3(p*60.));
  }
  if(m == 5. || m == 12. || m == 7. || m == 11.){
    vec3 q = toBeaver(p);
    if(m == 12.){
      vec3 t = q - vec3(-.30, .13, 0.); t.xy = rot(tailA)*t.xy;
      vec2 g = vec2(t.x + t.z, t.x - t.z)*15.;
      float line = max(smoothstep(.36, .48, abs(fract(g.x)-.5)), smoothstep(.36, .48, abs(fract(g.y)-.5)));
      rough = .5; return mix(vec3(.085,.060,.050), vec3(.022,.016,.014), line);
    }
    if(m == 11.) { rough = .55; return vec3(.060,.034,.022); }
    vec3 h = toHead(q);
    if(m == 7.){
      vec3 c = vec3(.66,.43,.24)*(.9+.2*n3(h*50.));
      vec2 wk = vec2(h.y - .99, abs(h.z) - .10);
      c *= 1. - .6*smoothstep(.018, .008, length(fract(wk*24.)-.5)/24.)*step(length(wk), .07);
      return c;
    }
    float s = n3(q*vec3(16.,6.,16.)), f = n3(q*vec3(70.,22.,70.));
    vec3 c = mix(vec3(.155,.062,.022), vec3(.42,.195,.065), s*.65 + f*.55 - .1);
    float belly = smoothstep(.12, .33, q.x + .06*(f-.5))*smoothstep(.98, .80, q.y)*smoothstep(.34, .20, abs(q.z) + .03*(f-.5))*smoothstep(.06,.2,q.y);
    c = mix(c, vec3(.60,.37,.17)*(.85+.3*f), belly);
    if(length(vec3(h.x-.02, h.y-1.43, abs(h.z)-.215)) < .14 && h.x > -.005 && h.y > 1.36) c = mix(c, vec3(.30,.10,.07), smoothstep(.075,.045, length(vec2(h.y-1.45, abs(h.z)-.218))));
    float blush = smoothstep(.13, .02, length(vec3(h.x-.36, h.y-1.05, abs(h.z)-.24)));
    c = mix(c, vec3(.55,.17,.10), blush*.5);
    sss = .25; return c;
  }
  if(m == 8.){ rough = .25; return vec3(.018,.010,.008); }
  if(m == 9.){ rough = .25; vec3 h = toHead(toBeaver(p)); float gap = smoothstep(.002,.007, abs(h.z)); return vec3(.93,.45,.045)*gap + vec3(.25,.1,.02)*(1.-gap); }
  if(m == 10.){ rough = .06; return vec3(.012,.008,.006); }
  if(m == 13.){
    rough = .18; vec3 a = p - apple.xyz; a.xy = rot(appleSpin)*a.xy;
    vec3 c = mix(vec3(.58,.012,.010), vec3(.90,.14,.015), smoothstep(.4,.8, n3(a*13.+2.)));
    c = mix(c, vec3(.85,.55,.05), smoothstep(.07, .13, a.y)*.55);
    sss = .4; return c*(.9+.2*n3(a*90.));
  }
  if(m == 14.){ rough = .4; sss = 1.; return mix(vec3(.085,.29,.012), vec3(.30,.55,.04), n3(p*9.)); }
  if(m == 15.){
    vec3 c = mix(vec3(.13,.13,.125), vec3(.28,.26,.23), n3(p*15.));
    return mix(c, vec3(.08,.16,.02), smoothstep(.35,.8, n.y + (n3(p*6.)-.5)*.8));
  }
  if(m == 16.){ sss = .7; return mix(vec3(.030,.105,.012), vec3(.155,.30,.030), n3(p*17.)); }
  if(m == 17.) return vec3(.88,.86,.80);
  if(m == 18.) { sss = .5; return vec3(.90,.76,.45)*(.9+.2*n3(p*40.)); }
  if(m == 19.) return vec3(.09,.16,.02);
  if(m == 20.) return vec3(.90,.55,.03);
  if(m == 21.) { rough = .4; return vec3(.75,.12,.14); }
  return vec3(.5);
}

vec3 shade(vec3 p, vec3 rd, float m, vec3 n, float sh, float ao){
  float rough, sss;
  vec3 al = albedo(p, m, n, rough, sss);
  if(m == 1.){
    vec2 r1 = mat2(.80,.60,-.60,.80)*p.xz, r2 = mat2(.28,.96,-.96,.28)*p.xz;
    n = normalize(n + .75*vec3(n2(r1*41.)-.5, 0., n2(r2*43.+31.)-.5));
  }
  float nd = dot(n, sunD);
  vec3 c = al*sunC*max(nd, 0.)*sh;
  c += al*sunC*sss*.18*sh*clamp(.5 + .5*nd, 0., 1.);
  c += al*amb*(.55 + .45*n.y)*ao*1.25;
  c += al*sunC*.07*ao*max(dot(n, normalize(vec3(-sunD.x, .1, -sunD.z))), 0.);
  c += al*vec3(.55,.45,.35)*.16*ao*max(-n.y, 0.)*(sunC.r*.25);
  // 朝镜头这面的补光，脸和肚皮不会掉进黑里
  c += al*(amb*.55 + skyHor*.12)*ao*max(dot(n, normalize(vec3(.1,.35,1.))), 0.);
  if(night > .5 && (m == 5. || m == 7.)) c += al*vec3(.30,.17,.08)*ao*max(dot(n, normalize(vec3(.6,.1,.8))), 0.);
  float fres = pow(1. - max(dot(n, -rd), 0.), 3.);
  float rimK = (m == 5. || m == 16.) ? .55 : .2;
  c += (sunC*.22 + skyHor*.45)*fres*rimK*ao*(.35 + .65*sh)*mix(vec3(1.), al*4., .5);
  float sp = pow(max(dot(n, normalize(sunD - rd)), 0.), mix(220., 8., rough));
  c += sunC*sp*sh*(1.-rough)*(m == 10. ? 3. : .7);
  c += skyHor*fres*(1.-rough)*.35*ao;
  if(m == 10.){
    vec3 cl = normalize(vec3(-.35, .55, .75));
    c += vec3(3.2)*smoothstep(.955, .985, dot(n, cl));
    c += vec3(1.4)*smoothstep(.985, .995, dot(n, normalize(vec3(.45,-.1,.9))));
  }
  float fz = 1. - exp(-max(-p.z - 1.0, 0.)*.09);
  c = mix(c, fogC, fz);
  return c;
}

void main(){
  vec2 u = ((gl_FragCoord.xy + jit)*2. - R)/R.y;
  vec3 rd0 = normalize(cX*u.x + cY*u.y + cZ*foc);
  vec3 focus = cP + rd0*(focD/dot(rd0, cZ));
  vec3 ro = cP + cX*lensJ.x + cY*lensJ.y;
  vec3 rd = normalize(focus - ro);
  float tWat = rd.y < -.001 ? (-.15 - ro.y)/rd.y : 1e9;
  if(tWat > 30.) tWat = 1e9;
  // 整个着色器只在这一处调用场景函数：找表面、算朝向、算环境遮挡、算影子、算倒影都排在同一个循环里，显卡编译快得多
  int st = 0, k = 0; float t = 1.2, m = -1., hm = 0.;
  vec3 p = vec3(0.), n = vec3(0.), wn = vec3(0.), rf = vec3(0.), q;
  float ao = 1., occ = 0., ow = 1., res = 1., ts = .03, tt = .05; bool got = false, isWater = false;
  for(int i=ZI;i<260+ZI;i++){
    vec3 e = .5773*(2.*vec3((((k+3)>>1)&1), ((k>>1)&1), (k&1))-1.);
    if(st == 0) q = ro + rd*t;
    else if(st == 1) q = p + e*.0025;
    else if(st == 2) q = p + n*(.035*float(k+1));
    else if(st == 3) q = p + n*.022 + sunD*ts;
    else q = p + rf*tt;
    Hit h = map(q);
    if(st == 0){
      bool hit = abs(h.d) < .00018*t;
      if(!hit){ t += h.d; k++; }
      bool gone = !hit && (t > 16. || k >= 190 || t > tWat);
      if(hit && tWat >= t){ m = h.m; p = q + rd*h.d; st = 1; k = 0; }
      else if(hit || gone){
        if(tWat < 1e8){
          isWater = true; p = ro + rd*tWat; wn = waterNormal(p); rf = reflect(rd, wn); rf.y = abs(rf.y); st = 4; k = 0;
        } else break;
      }
    } else if(st == 1){
      n += e*h.d; k++;
      if(k == 4){ n = normalize(n); st = 2; k = 0; }
    } else if(st == 2){
      occ += ow*max(0., .035*float(k+1) - h.d*((h.m < 3.5 && h.m != 1.) || h.m == 1. ? 1.6 : 1.)); ow *= .72; k++;
      if(k == 5){ ao = clamp(1. - 3.6*occ, 0., 1.); if(dot(n, sunD) <= -.3){ res = 0.; break; } st = 3; k = 0; }
    } else if(st == 3){
      res = min(res, 9.*h.d/ts); ts += clamp(h.d, .025, .22); k++;
      if(res < .002 || ts > 7. || k >= 56) break;
    } else {
      if(h.d < .006){ got = true; hm = h.m; break; }
      tt += max(h.d, .03); k++;
      if(tt > 6. || k >= 40) break;
    }
  }
  res = clamp(res, 0., 1.); res = res*res*(3.-2.*res);
  vec3 c;
  if(isWater){
    c = water(p, rd, wn, rf, got, hm);
    c = mix(c, fogC, 1. - exp(-max(-p.z - 1.5, 0.)*.07));
  } else if(m < 0.) c = background(ro, rd);
  else c = shade(p, rd, m, n, res, ao);
  o = vec4(min(c, vec3(12.))*weight, 1.);
}`;
