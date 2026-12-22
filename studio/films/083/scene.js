// 雪地、毛毡孩子、雪人、蒸汽火车。
export const SCENE = `
#define HAS_FOG
uniform float scn, mouth, eyes, squash, stuck, hatKid, tyaw, wh, trainOn, pr;
uniform vec3 kp, hL, hR, carrot, tp, pc; uniform float kyaw, hyaw, hpit; uniform vec4 hat; uniform int nPuff; uniform vec4 puffs[40];
const vec3 MANP = vec3(0.72, 0., 0.05);

vec3 toKid(vec3 p){ vec3 q = p - kp; q.xz = rot(kyaw)*q.xz; q.y /= 1. - .06*squash; return q; }
vec3 toHead(vec3 q){ vec3 h = q - vec3(0., .90, 0.); h.xz = rot(hyaw)*h.xz; h.yz = rot(hpit)*h.yz; return h; }
vec3 toTrain(vec3 p){ vec3 q = p - tp; float c = cos(tyaw), s = sin(tyaw); return vec3(c*q.x - s*q.z, q.y, s*q.x + c*q.z); }
vec3 toHat(vec3 p){ vec3 q = p - hat.xyz; q.xy = rot(-hat.w)*q.xy; return q; }

float groundH(vec2 p){
  float h = .05*(n2(p*1.1) - .5) + .018*(n2(p*4.3) - .5);
  if(scn < .5){
    h -= .045*smoothstep(.55, .15, length((p - kp.xz)*vec2(1., 1.3)));
    h += .09*smoothstep(.75, .30, length(p - MANP.xz));
    for(int i=ZI;i<6+ZI;i++){ float fi = float(i); vec2 c = vec2(-1.45 + fi*.17, 1.35 - fi*.16 + .12*mod(fi, 2.)); h -= .035*smoothstep(.12, .04, length((p - c)*vec2(1., 1.5))); }
    h += .14*smoothstep(1.2, .3, abs(p.y + 5.2));
  } else {
    vec2 q = vec2(p.x - tp.x, p.y - tp.z);
    float side = q.x*sin(tyaw) + q.y*cos(tyaw);
    h += .10*smoothstep(1.0, .55, abs(side)) + .12*smoothstep(.7, 1.6, abs(side))*n2(p*1.7);
  }
  return h;
}

void kid(inout Hit hit, vec3 p){
  vec3 q = toKid(p);
  float bd = length(q - vec3(0., .85, 0.)) - 1.05;
  if(bd > .12){ put(hit, bd + .08, 6.); return; }
  vec3 s = vec3(abs(q.x), q.y, q.z);
  put(hit, ell(s - vec3(.155, .085, .06), vec3(.125, .095, .18)), 8.);
  put(hit, cap(s, vec3(.13, .12, .02), vec3(.12, .36, .0), .10, .11), 7.);
  float coat = cap(q, vec3(0., .43, 0.), vec3(0., .80, 0.), .30, .205);
  coat = smin(coat, ell(q - vec3(0., .42, 0.), vec3(.335, .17, .30)), .06);
  vec3 sl = vec3(-.225, .76, 0.), sr = vec3(.225, .76, 0.);
  float arms = min(cap(q, sl, hL, .11, .082), cap(q, sr, hR, .11, .082));
  coat = smin(coat, arms, .045);
  if(coat < .05) coat += (n3(q*38.) - .5)*.006;
  put(hit, coat, 6.);
  put(hit, min(length(q - hL) - .092, length(q - hR) - .092) + (n3(q*60.)-.5)*.006, 14.);
  put(hit, torus(q - vec3(0., .545, .0), .296, .020), 8.);
  float scarf = torus((q - vec3(0., .895, 0.))*vec3(1., 1.0, 1.05), .175, .072);
  scarf = smin(scarf, cap(q, vec3(.09, .86, .21), vec3(.14, .57, .34), .058, .048), .03);
  put(hit, scarf + (n3(q*55.)-.5)*.007, 12.);
  vec3 h = toHead(q);
  vec3 hs = vec3(abs(h.x), h.y, h.z);
  float head = ell(h - vec3(0., .27, 0.), vec3(.285, .27, .27));
  head = smin(head, length(hs - vec3(.27, .24, -.01)) - .065, .03);
  put(hit, head, 9.);
  put(hit, length(h - vec3(0., .235, .272)) - .040, 9.);
  if(eyes < .5) put(hit, length(hs - vec3(.105, .295, .243)) - .036, 13.);
  else {
    vec3 e = hs - vec3(.105, .280, .262);
    float arc = max(abs(length(e.xy) - .045) - .011, -e.y + .006);
    put(hit, max(arc, abs(e.z) - .025)*.8, 13.);
  }
  float mo = .012 + .040*mouth;
  put(hit, ell(h - vec3(0., .150, .252), vec3(.042 + .012*eyes, mo, .030)), 15.);
  if(eyes < .5) put(hit, cap(hs, vec3(.07, .365 + .025*mouth, .255), vec3(.15, .358 + .025*mouth, .235), .011, .011), 18.);
  vec3 fr = h - vec3(0., .385, .0);
  float hair = max(ell(h - vec3(0., .30, -.02), vec3(.298, .265, .285)), -(h.z - .10 + .35*(h.y - .30)));
  put(hit, hair + (n3(h*vec3(40., 12., 40.))-.5)*.02, 18.);
  float cp = max(ell(h - vec3(0., .375, -.005), vec3(.305, .255, .295)), -(h.y - .405 + .10*h.z));
  float ribs = .006*sin(atan(h.x, h.z)*44.);
  put(hit, cp + ribs*.6, 10.);
  put(hit, torus((h - vec3(0., .412, -.005)) * vec3(1., 1., 1.03) + vec3(0., .10*h.z*1., 0.), .285, .045) + ribs, 10.);
  if(hatKid < .5){
    float pom = length(h - vec3(0., .665 + .03*squash, -.04)) - .095;
    put(hit, pom + (n3(h*48.)-.5)*.035, 11.);
  }
}

void snowman(inout Hit hit, vec3 p){
  vec3 q = p - MANP;
  float bd = length(q - vec3(0., .85, 0.)) - 1.15;
  if(bd > .12){ put(hit, bd + .08, 2.); return; }
  float b = length(q - vec3(0., .36, 0.)) - .43;
  b = smin(b, length(q - vec3(0., .92, 0.)) - .295, .07);
  b = smin(b, length(q - vec3(0., 1.36, 0.)) - .225, .05);
  if(b < .06) b += (n3(q*17.) - .5)*.022 + (n3(q*44.) - .5)*.008;
  put(hit, b, 2.);
  put(hit, length(q - vec3(-.10, 1.42, .195)) - .030, 4.);
  put(hit, length(q - vec3(.055, 1.42, .215)) - .030, 4.);
  put(hit, length(q - vec3(-.03, .99, .285)) - .033, 4.);
  put(hit, length(q - vec3(-.025, .84, .295)) - .033, 4.);
  float arm = cap(q, vec3(.24, .95, 0.), vec3(.66, 1.22, .05), .030, .018);
  arm = min(arm, cap(q, vec3(.52, 1.13, .03), vec3(.60, 1.34, .05), .018, .012));
  arm = min(arm, cap(q, vec3(-.24, .95, 0.), vec3(-.55, .86, .18), .030, .016));
  put(hit, arm, 5.);
  float sc = torus(q - vec3(0., 1.16, 0.), .185, .052);
  sc = smin(sc, cap(q, vec3(.10, 1.14, .19), vec3(.19, .90, .31), .045, .035), .02);
  put(hit, sc + (n3(q*55.)-.5)*.006, 19.);
}

void wheel(inout Hit hit, vec3 q, vec3 c, float r, float a){
  vec3 w = q - c; w.z = abs(q.z) - c.z;
  float bd = max(length(w.xy) - r - .04, abs(w.z) - .09);
  if(bd > .06){ put(hit, bd + .03, 23.); return; }
  w.xy = rot(a)*w.xy;
  float d = length(vec2(length(w.xy) - (r - .045), w.z)) - .046;
  float sec = .7854, an = mod(atan(w.y, w.x) + sec*.5, sec) - sec*.5;
  vec2 sp = vec2(cos(an), sin(an))*length(w.xy);
  d = min(d, rbox(vec3(sp - vec2(r*.45, 0.), w.z), vec3(r*.45, .022, .022), .01));
  d = min(d, max(length(w.xy) - r*.24, abs(w.z) - .05));
  put(hit, d, 23.);
  put(hit, length(w - vec3(0., 0., .05)) - .045, 22.);
}

void trainSDF(inout Hit hit, vec3 p){
  vec3 q = toTrain(p);
  float bb = max(max(q.x - 1.95, -4.9 - q.x), max(q.y - 2.2, abs(q.z) - .75));
  if(bb > .1){ put(hit, bb + .06, 20.); return; }
  put(hit, rbox(q - vec3(.20, .55, 0.), vec3(1.40, .075, .44), .02), 20.);
  vec3 b = q - vec3(.62, 1.05, 0.);
  float boiler = max(length(b.yz) - .41, abs(b.x) - .72) - .012;
  put(hit, boiler, 20.);
  for(int i=ZI;i<3+ZI;i++){ float x = -.05 + float(i)*.52; put(hit, length(vec2(length(b.yz) - .418, b.x - x + .62)) - .022, 22.); }
  put(hit, max(length(b.yz) - .435, abs(b.x - .79) - .10) - .015, 25.);
  put(hit, length(vec2(length(b.yz) - .30, b.x - .91)) - .022, 22.);
  put(hit, max(length(b.yz) - .075, abs(b.x - .93) - .03) - .008, 22.);
  vec3 ch = q - vec3(1.08, 1.62, 0.);
  float chim = max(length(ch.xz) - (.125 + .05*smoothstep(.0, .28, ch.y) + .055*smoothstep(.22, .30, ch.y)), abs(ch.y) - .30) - .012;
  put(hit, chim, 20.);
  put(hit, torus(ch - vec3(0., .30, 0.), .22, .030), 22.);
  put(hit, smin(cap(q, vec3(.45, 1.30, 0.), vec3(.45, 1.56, 0.), .17, .15), cap(q, vec3(.45, 1.42, 0.), vec3(.45, 1.42, 0.), .19, .19), .05), 22.);
  put(hit, cap(q, vec3(-.02, 1.40, .10), vec3(-.02, 1.68, .12), .035, .045), 22.);
  put(hit, length(q - vec3(1.40, 1.52, 0.)) - .115, 20.);
  put(hit, length(q - vec3(1.50, 1.52, 0.)) - .072, 27.);
  vec3 cab = q - vec3(-.58, 1.22, 0.);
  float cb = rbox(cab, vec3(.46, .62, .50), .03);
  float win = min(rbox(cab - vec3(.02, .22, 0.), vec3(.27, .22, .7), .05), rbox(cab - vec3(.6, .24, .24), vec3(.2, .18, .15), .04));
  win = min(win, rbox(cab - vec3(.6, .24, -.24), vec3(.2, .18, .15), .04));
  put(hit, max(cb, -win), 21.);
  put(hit, rbox(cab - vec3(0., .2, 0.), vec3(.40, .40, .44), .02), 25.);
  vec3 rf = cab - vec3(0., .66, 0.); rf.y += .28*rf.z*rf.z;
  put(hit, rbox(rf, vec3(.58, .05, .58), .03)*.85, 20.);
  put(hit, rbox(q - vec3(.20, .66, .0), vec3(1.38, .030, .47), .012), 21.);
  vec3 cc = q - vec3(1.66, .34, 0.);
  float wedge = max(rbox(cc, vec3(.26, .24, .46), .02), dot(cc.xy, normalize(vec2(1., 1.))) - .06);
  wedge = max(wedge, -(abs(mod(q.z + .06, .12) - .06) - .030));
  put(hit, wedge*.8, 21.);
  put(hit, rbox(q - vec3(1.62, .57, 0.), vec3(.07, .08, .52), .02), 21.);
  float a = wh;
  for(int i=ZI;i<3+ZI;i++) wheel(hit, q, vec3(-.62 + float(i)*.66, .37, .52), .34, a);
  wheel(hit, q, vec3(1.32, .25, .46), .22, a*1.55);
  vec2 cr = .15*vec2(cos(-a), sin(-a));
  vec3 rq = vec3(q.x, q.y, abs(q.z));
  put(hit, cap(rq, vec3(-.62 + cr.x, .37 + cr.y, .62), vec3(.70 + cr.x, .37 + cr.y, .62), .032, .032), 24.);
  put(hit, cap(rq, vec3(.04 + cr.x, .37 + cr.y, .63), vec3(1.15, .50, .60), .028, .028), 24.);
  put(hit, max(length((rq - vec3(1.22, .50, .50)).yz) - .12, abs(rq.x - 1.22) - .20) - .015, 20.);
  /* 煤水车和客车 */
  vec3 t = q - vec3(-1.72, .98, 0.);
  put(hit, rbox(t, vec3(.52, .40, .48), .05), 20.);
  put(hit, ell(t - vec3(0., .40, 0.), vec3(.46, .17, .40)) + (n3(q*14.) - .5)*.09, 32.);
  put(hit, rbox(t - vec3(0., .12, 0.), vec3(.54, .04, .50), .015), 22.);
  wheel(hit, q, vec3(-1.45, .27, .48), .24, a*1.4);
  wheel(hit, q, vec3(-2.0, .27, .48), .24, a*1.4);
  vec3 c = q - vec3(-3.55, 1.20, 0.);
  float car = rbox(c, vec3(1.20, .62, .48), .08);
  float wx = mod(c.x + .22, .44) - .22;
  float cw = max(rbox(vec3(wx, c.y - .12, abs(c.z) - .5), vec3(.14, .20, .07), .04), abs(c.x) - 1.05);
  put(hit, max(car, -cw), 28.);
  put(hit, max(rbox(c - vec3(0., .12, 0.), vec3(1.12, .24, .445), .02), -1e3), 29.);
  vec3 rr = c - vec3(0., .66, 0.); rr.y += .30*rr.z*rr.z;
  put(hit, rbox(rr, vec3(1.27, .055, .54), .04)*.85, 2.);
  put(hit, rbox(c - vec3(0., -.30, 0.), vec3(1.21, .025, .49), .01), 22.);
  wheel(hit, q, vec3(-2.75, .27, .46), .24, a*1.4);
  wheel(hit, q, vec3(-4.3, .27, .46), .24, a*1.4);
}

Hit map(vec3 p){
  Hit h; h.d = (p.y - groundH(p.xz))*.75; h.m = 1.;
  if(scn < .5){
    kid(h, p);
    snowman(h, p);
    if(stuck > .5) put(h, cap(p, carrot + vec3(.0, 0., 0.), carrot + vec3(-.19, .005, .15), .050, .010), 3.);
    else put(h, cap(toKid(p), hR + vec3(0., .03, .06), hR + vec3(.04, .06, .25), .050, .010), 3.);
    float bd = length(p - hat.xyz) - .45;
    if(bd > .1) put(h, bd + .06, 16.);
    else {
      vec3 q = toHat(p);
      float ha = cyl(q - vec3(0., .17, 0.), .145, .15, .025);
      ha = min(ha, cyl(q - vec3(0., .025, 0.), .245, .020, .012));
      put(h, ha, 16.);
      put(h, max(cyl(q - vec3(0., .075, 0.), .153, .034, .008), -(length(q.xz) - .12)), 19.);
    }
    /* 木栅栏 */
    vec3 f = p - vec3(0., 0., -2.5);
    float fb = max(abs(f.z) - .12, f.y - .95);
    if(fb > .1) put(h, fb + .05, 17.);
    else {
      float x = mod(f.x, .62) - .31;
      float post = rbox(vec3(x, f.y - .36, f.z), vec3(.055, .40, .055), .015);
      post = min(post, rbox(vec3(f.x, f.y - .52, f.z - .06), vec3(30., .035, .02), .01));
      post = min(post, rbox(vec3(f.x, f.y - .26, f.z - .06), vec3(30., .035, .02), .01));
      put(h, post, 17.);
      put(h, ell(vec3(x, f.y - .775, f.z), vec3(.095, .06, .095)), 2.);
    }
  } else {
    vec3 q = toTrain(p);
    float side = abs(q.z) - .50;
    put(h, rbox(vec3(side, p.y - .10, 0.), vec3(.030, .035, 1.), .01), 30.);
    float sl = mod(q.x + wh*0., .36) - .18;
    put(h, rbox(vec3(sl, p.y - .06, q.z), vec3(.07, .035, .82), .012), 31.);
  }
  if(trainOn > .5){
    trainSDF(h, p);
    float bd = length(p - pc) - pr;
    if(bd > .12) put(h, bd + .06, 26.);
    else {
      float s = 1e9;
      for(int i=ZI;i<nPuff;i++) s = smin(s, length(p - puffs[i].xyz) - puffs[i].w, .10);
      if(s < .2) s += (n3(p*5.2) - .5)*.20 + (n3(p*13.) - .5)*.07;
      put(h, s*.75, 26.);
    }
  }
  return h;
}

vec3 fogIt(vec3 c, vec3 p){
  float d = length(p - cP);
  float f = 1. - exp(-max(d - 8., 0.)*.045);
  return mix(c, vec3(.80, .85, .93), f);
}

Mat material(vec3 p, float m, inout vec3 n, vec3 rd){
  Mat M = mat0(vec3(.5));
  if(m == 1. || m == 2.){
    M.col = vec3(.86, .89, .93);
    n = normalize(n + (m == 1. ? .16 : .24)*vec3(n2(p.xz*31.)-.5, n2(p.yz*29.)-.5, n2(p.xz*27.+13.)-.5));
    M.rough = .75; M.spec = .10; M.sss = .25;
    float sp = h31(floor(p*130.));
    M.emis = vec3(step(.9965, sp))*.5*max(dot(n, normalize(sunD - rd)), 0.);
  } else if(m == 3.){ M.col = vec3(.93, .34, .02)*(.85 + .3*n2(vec2(p.x*40., p.y*9.))); M.rough = .6; M.sss = .2; }
  else if(m == 4.){ M.col = vec3(.02); M.rough = .4; M.spec = .4; }
  else if(m == 5.){ M.col = vec3(.16, .09, .045); }
  else if(m == 6.){
    vec3 q = toKid(p);
    float weave = .90 + .20*n2(vec2(atan(q.x, q.z)*70., q.y*85.));
    M.col = vec3(.90, .52, .015)*weave;
    float seam = smoothstep(.012, .004, abs(q.x + .005))*step(q.y, .80)*step(.0, q.z);
    M.col *= 1. - .45*seam;
    if(length(vec3(q.x - .045, mod(q.y, .14) - .07, q.z - .29 + .2*(q.y-.5))) < .030 && q.y > .44 && q.y < .80) M.col = vec3(.25, .10, .03);
    M.sss = .25; M.rough = .95;
  }
  else if(m == 7.){ M.col = vec3(.025, .06, .17); M.rough = .9; }
  else if(m == 8.){ M.col = vec3(.11, .045, .02); M.rough = .55; M.spec = .3; }
  else if(m == 9.){
    vec3 h = toHead(toKid(p));
    M.col = vec3(.93, .57, .40);
    M.col = mix(M.col, vec3(.88, .25, .18), smoothstep(.10, .02, length(vec2(abs(h.x) - .165, h.y - .21)))*step(.1, h.z)*.75);
    M.sss = .45; M.rough = .65; M.spec = .12;
  }
  else if(m == 10. || m == 11. || m == 14.){ M.col = vec3(.72, .028, .025)*(.85 + .3*n3(p*70.)); if(m == 11.) M.col = vec3(.93, .90, .84); M.sss = .25; M.rough = .95; }
  else if(m == 12.){ vec3 q = toKid(p); float st = step(.5, fract((atan(q.x, q.z)*3.2 + q.y*9.))); M.col = mix(vec3(.02, .34, .42), vec3(.90, .88, .80), st*.85); M.sss = .25; M.rough = .95; }
  else if(m == 13.){ M.col = vec3(.02, .012, .01); M.rough = .1; M.spec = 1.2; }
  else if(m == 15.){ M.col = vec3(.20, .02, .02); M.rough = .5; }
  else if(m == 18.){ M.col = vec3(.13, .055, .02)*(.8 + .4*n2(p.xy*90.)); M.rough = .7; }
  else if(m == 16.){ M.col = vec3(.035, .035, .045); M.rough = .8; M.sss = .1; }
  else if(m == 19.){ M.col = vec3(.70, .05, .04)*(.85 + .3*n3(p*60.)); M.rough = .9; M.sss = .2; }
  else if(m == 17.){ M.col = mix(vec3(.20, .11, .055), vec3(.36, .22, .11), n2(vec2(p.x*30., p.y*4.))); if(n.y > .7) M.col = vec3(.86, .89, .93); }
  else if(m == 20.){ M.col = vec3(.018, .022, .034); M.rough = .25; M.spec = .7; M.refl = .28; }
  else if(m == 21.){ M.col = vec3(.55, .015, .012); M.rough = .3; M.spec = .6; M.refl = .12; }
  else if(m == 22.){ M.col = vec3(.90, .58, .16); M.rough = .2; M.spec = 1.0; M.refl = .45; }
  else if(m == 23.){ M.col = vec3(.68, .018, .014); M.rough = .35; M.spec = .5; }
  else if(m == 24.){ M.col = vec3(.55, .57, .62); M.rough = .2; M.spec = .9; M.refl = .35; }
  else if(m == 25.){ M.col = vec3(.012, .012, .016); M.rough = .3; M.spec = .4; }
  else if(m == 26.){ M.col = vec3(.90, .91, .94); M.rough = 1.; M.spec = 0.; M.sss = .9; M.emis = vec3(.10, .11, .13); }
  else if(m == 27.){ M.col = vec3(1., .8, .4); M.emis = vec3(3., 2.1, .8); }
  else if(m == 28.){ M.col = vec3(.33, .025, .035); M.rough = .35; M.spec = .5; M.refl = .1; }
  else if(m == 29.){ M.col = vec3(.2, .1, .04); M.emis = vec3(1.5, .85, .28)*(.8 + .4*step(.5, fract(p.x*2.2))); }
  else if(m == 30.){ M.col = vec3(.35, .30, .27); M.rough = .25; M.spec = .7; M.refl = .2; }
  else if(m == 31.){ M.col = vec3(.11, .065, .035)*(.7 + .6*n2(p.xz*30.)); if(n2(p.xz*9.) > .62 && n.y > .7) M.col = vec3(.84, .87, .92); }
  else if(m == 32.){ M.col = vec3(.015, .015, .02); M.rough = .3; M.spec = .5; }
  return M;
}

float pines(vec2 p, float wid, float hgt, float seed, out float cap_){
  float best = 0.; cap_ = 0.;
  float cell = floor(p.x/wid);
  for(int k=-1;k<=1;k++){
    float i = cell + float(k);
    float cx = (i + .5 + .5*(h11(i*7.31+seed)-.5))*wid;
    float hh = hgt*(.55 + .75*h11(i*3.77+seed+1.));
    float yy = p.y/hh;
    if(yy > 1.) continue;
    float tier = fract(yy*6. + h11(i+seed)*3.);
    float half_ = wid*.78*(1.-yy)*(.55 + .45*(1.-tier)) + (n2(p*13.+seed)-.5)*wid*.14;
    float v = smoothstep(.02, -.02, abs(p.x - cx) - half_);
    if(v > best){ best = v; cap_ = smoothstep(.55, .9, tier)*smoothstep(.2, .6, n2(p*7. + seed)); }
  }
  return best;
}

vec3 background(vec3 ro, vec3 rd){
  float y = clamp(rd.y, 0., 1.);
  vec3 c = mix(vec3(.84, .88, .95), vec3(.40, .56, .86), smoothstep(.0, .28, y));
  float cl = fbm2(vec2(rd.x*2.6 + rd.z*1.3, rd.y*9.)*1.5 + 3.);
  c = mix(c, vec3(.98, .97, .98), smoothstep(.45, .75, cl)*.8);
  if(rd.z > -.05) return mix(vec3(.66, .72, .86), c, smoothstep(-.1, .1, rd.y));
  /* 两道雪山 */
  for(int k=ZI;k<2+ZI;k++){
    float Z = k == 0 ? -60. : -38.;
    float t = (Z - ro.z)/rd.z; vec3 p = ro + rd*t;
    float x = p.x*(k == 0 ? .055 : .08) + float(k)*7.;
    float ridge = (k == 0 ? 3.0 : 1.2) + (k == 0 ? 9. : 6.)*abs(fbm2(vec2(x, 1.)) - .48) + 1.2*fbm2(vec2(x*4., 2.));
    if(p.y < ridge){
      float shade = smoothstep(.45, .62, fbm2(vec2(p.x*.22 + p.y*.16, p.y*.09)));
      vec3 m = mix(vec3(.93, .94, .97), vec3(.52, .64, .86), shade);
      c = mix(m, c, k == 0 ? .50 : .22);
    }
  }
  /* 雪松 */
  for(int k=ZI;k<2+ZI;k++){
    float Z = k == 0 ? -17. : -10.5;
    float t = (Z - ro.z)/rd.z; vec3 p = ro + rd*t;
    float cp_;
    float a = pines(vec2(p.x + float(k)*3.3, p.y), k == 0 ? 1.25 : 1.05, k == 0 ? 3.2 : 2.3, float(k)*13., cp_);
    if(k == 1) a *= smoothstep(.5, 2.0, abs(p.x - .8)) ;
    float base = step(p.y, .10 + .25*fbm2(vec2(p.x*.4, float(k))));
    vec3 col = mix(vec3(.035, .10, .13), vec3(.80, .85, .92), cp_);
    col = mix(col, vec3(.72, .79, .92), k == 0 ? .42 : .12);
    c = mix(c, col, a);
    c = mix(c, vec3(.82, .86, .93), base);
  }
  return c;
}
`;
