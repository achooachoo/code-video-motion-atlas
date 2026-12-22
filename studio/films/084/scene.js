// 染坊的院子：正午太阳，赭黄墙、陶土地、晾着的靛蓝布，一缸靛水、一架滑轮、一只橘猫。
export const SCENE = `
uniform float poleY, stoneY, tied, chead, cpitch, paw, nose, liqAmp, swing, dropR;
uniform vec3 drop, pawT;
const float LIQ = .62, Y0 = .56, Y1 = 2.42, T0 = .9, T1 = 2.9;
const vec3 CAT = vec3(1.16, 0., .66); const float CS = 1.3;

float sheet(vec3 p, vec3 c, float w, float len, float seed, float sw){
  vec3 q = p - c;
  float bd = rbox(q - vec3(0., -len*.5, 0.), vec3(w*.5 + .02, len*.5 + .05, .30), 0.);
  if(bd > .08) return bd;
  float s = clamp(-q.y/len, 0., 1.);
  float off = s*(.050*sin(q.x*9. + seed + tw*1.1) + .024*sin(q.x*21. + seed*3.)) + sw*s*s*sin(tw*2.2 + seed + q.x*1.6);
  float hem = .025*sin(q.x*7. + seed) + .012*sin(q.x*23.);
  float d2 = max(abs(q.x) - w*.5, max(q.y - .02, -q.y - len - hem));
  return max((abs(q.z - off) - .011)*.62, d2);
}
void line(inout Hit h, vec3 p, vec3 a, vec3 b, float r, float m){ put(h, cap(p, a, b, r, r), m); }

vec3 toCatHead(vec3 q){ vec3 h = q - vec3(-.05, .50, .04); h.xz = rot(chead)*h.xz; h.xy = rot(cpitch)*h.xy; return h; }
void cat(inout Hit hit, vec3 p){
  vec3 q = (p - CAT)/CS;
  float bd = (length(q - vec3(0., .34, 0.)) - .55)*CS;
  if(bd > .1){ put(hit, bd + .05, 20.); return; }
  Hit c; c.d = 1e9; c.m = 20.;
  q.xz = rot(-.55)*q.xz;
  float b = ell(q - vec3(.04, .19, -.02), vec3(.19, .21, .20));
  b = smin(b, cap(q, vec3(.02, .20, .0), vec3(-.04, .38, .03), .15, .105), .06);
  b = smin(b, ell(q - vec3(.11, .08, -.02), vec3(.15, .09, .17)), .04);
  float leg = cap(q, vec3(-.09, .30, .09), vec3(-.11, .04, .13), .048, .040);
  b = smin(b, leg, .02);
  vec3 sh = vec3(-.07, .32, -.06);
  vec3 pe = mix(vec3(-.11, .04, -.06), pawT, paw);
  b = smin(b, cap(q, sh, pe, .050, .045), .025);
  b = min(b, length(q - pe) - .050);
  float tail = cap(q, vec3(.20, .07, -.05), vec3(.20, .045, .17), .052, .046);
  tail = min(tail, cap(q, vec3(.20, .045, .17), vec3(-.03, .045, .24), .046, .036));
  b = smin(b, tail, .025);
  put(c, b, 20.);
  vec3 h = toCatHead(q);
  float hd = ell(h, vec3(.135, .120, .125));
  vec3 hs = vec3(h.x, h.y, abs(h.z));
  hd = smin(hd, ell(hs - vec3(-.095, -.035, .035), vec3(.055, .045, .050)), .02);
  float ear = cap(hs, vec3(-.01, .07, .075), vec3(-.015, .190, .105), .048, .006);
  hd = smin(hd, ear, .018);
  put(c, hd, 20.);
  put(c, length(hs - vec3(-.118, .022, .052)) - .024, 22.);
  put(c, length(h - vec3(-.150, -.015, 0.)) - .019, 23.);
  put(hit, c.d*CS, c.m);
}

Hit map(vec3 p){
  Hit h; h.d = p.y; h.m = 1.;
  /* 靛缸 */
  vec3 v = p - vec3(0., .36, 0.);
  float rr = .74 + .06*smoothstep(-.36, .0, v.y)*smoothstep(.36, .0, v.y);
  float vd = max(length(v.xz) - rr, abs(v.y) - .36) - .01;
  vd = max(vd, -max(length(v.xz) - .66, -(v.y - .10)));
  if(vd < .1) vd += .004*sin(atan(v.z, v.x)*26.);
  put(h, vd*.9, 3.);
  put(h, torus(v - vec3(0., .36, 0.), .715, .045), 3.);
  put(h, torus(v - vec3(0., .14, 0.), .805, .026), 4.);
  put(h, torus(v - vec3(0., -.22, 0.), .775, .026), 4.);
  float rip = liqAmp*sin(length(p.xz)*28. - tw*14.)*.012;
  put(h, max(length(p.xz) - .665, abs(p.y - (LIQ - .08) - rip) - .03)*.9, 5.);
  /* 正在提起来的布 */
  float cl = sheet(p, vec3(0., poleY, 0.), 1.12, 1.62, 1.7, swing);
  put(h, max(cl, (LIQ - .06) - p.y), 2.);
  line(h, p, vec3(-.66, poleY, 0.), vec3(.66, poleY, 0.), .030, 6.);
  /* 木架和绳子 */
  float fb = max(max(abs(p.x) - 1.75, abs(p.z) - .35), p.y - 3.25);
  if(fb > .1) put(h, fb + .05, 6.);
  else {
    vec3 a = vec3(abs(p.x), p.y, p.z);
    line(h, a, vec3(1.36, 0., 0.), vec3(1.30, 3.0, 0.), .060, 6.);
    line(h, a, vec3(1.36, .0, .28), vec3(1.33, .75, .0), .035, 6.);
    line(h, p, vec3(-1.55, 3.0, 0.), vec3(1.55, 3.0, 0.), .055, 6.);
    put(h, cyl((a - vec3(.55, 2.92, 0.)).xzy, .085, .040, .01), 4.);
    line(h, a, vec3(.55, 2.92, .02), vec3(.55, poleY, .02), .011, 7.);
    line(h, p, vec3(.60, 2.95, .08), vec3(1.52, 2.95, .08), .011, 7.);
    put(h, cyl((p - vec3(1.52, 2.92, .08)).xzy, .070, .035, .01), 4.);
    line(h, p, vec3(1.52, 2.90, .10), vec3(1.52, stoneY + .15, .10), .011, 7.);
    float st = ell(p - vec3(1.52, stoneY, .10), vec3(.17, .185, .16)) + (n3(p*14.) - .5)*.025;
    put(h, st, 8.);
    put(h, torus((p - vec3(1.52, stoneY, .10)), .165, .016), 7.);
    line(h, p, vec3(1.40, .56, .20), vec3(1.56, .56, .20), .028, 4.);
    if(tied > .5) line(h, p, vec3(1.52, stoneY - .17, .10), vec3(1.48, .57, .21), .011, 7.);
    else line(h, p, vec3(1.48, .57, .21), vec3(1.62, .03, .42), .011, 7.);
  }
  cat(h, p);
  put(h, length(p - drop) - dropR, 24.);
  /* 两侧晾着的布：近、中、远 */
  for(int i=ZI;i<6+ZI;i++){
    vec3 c; float w, len, seed;
    if(i == 0){ c = vec3(-1.92, 2.55, 2.9); w = 1.0; len = 2.0; seed = 4.; }
    else if(i == 1){ c = vec3(1.95, 2.75, 3.1); w = 1.0; len = 2.1; seed = 9.; }
    else if(i == 2){ c = vec3(-2.20, 2.70, .9); w = 1.05; len = 2.15; seed = 2.; }
    else if(i == 3){ c = vec3(2.55, 2.55, -.2); w = 1.05; len = 1.9; seed = 6.; }
    else if(i == 4){ c = vec3(-1.55, 2.30, -2.0); w = 1.2; len = 1.55; seed = 12.; }
    else { c = vec3(.35, 2.42, -2.5); w = 1.25; len = 1.45; seed = 15.; }
    put(h, sheet(p, c, w, len, seed, .10), 10. + float(i));
    line(h, p, c + vec3(-w*.5 - .14, .02, 0.), c + vec3(w*.5 + .14, .02, 0.), .032, 6.);
    if(i < 4) line(h, p, vec3(c.x + sign(c.x)*(w*.5 + .10), 0., c.z), vec3(c.x + sign(c.x)*(w*.5 + .10), c.y + .12, c.z), .040, 6.);
  }
  /* 后墙、屋檐、门窗 */
  float wz = p.z + 3.9;
  if(wz > .9) put(h, wz - .8, 30.);
  else {
    float wall = max(abs(p.z + 4.05) - .15, p.y - 2.55);
    float door = rbox(p - vec3(-2.55, .80, -3.9), vec3(.48, .95, .2), .03);
    float wx = abs(p.x - 2.0);
    float win = rbox(vec3(p.x - 2.0, p.y - 1.45, p.z + 3.9), vec3(.42, .46, .2), .03);
    put(h, max(wall, -min(door, win))*.95, 30.);
    put(h, rbox(p - vec3(-2.55, .79, -4.08), vec3(.47, .93, .03), .01), 31.);
    put(h, rbox(p - vec3(2.0, 1.45, -4.12), vec3(.42, .46, .02), .01), 34.);
    put(h, rbox(vec3(wx - .62, p.y - 1.45, p.z + 3.86), vec3(.18, .47, .035), .01), 31.);
    put(h, rbox(p - vec3(2.0, .93, -3.86), vec3(.56, .05, .10), .01), 32.);
    vec3 r = p - vec3(0., 2.66, -3.92);
    r.yz = rot(-.45)*r.yz;
    float tx = mod(r.x, .22) - .11;
    float roof = max(length(vec2(tx, r.y)) - .085, abs(r.z) - .34);
    put(h, min(roof, rbox(r + vec3(0., .05, 0.), vec3(9., .04, .34), .01))*.9, 33.);
  }
  /* 陶罐和盆栽 */
  vec3 j = p - vec3(-2.25, .0, -3.2);
  if(length(j - vec3(.35, .4, 0.)) < 1.3){
    put(h, smin(ell(j - vec3(0., .34, 0.), vec3(.33, .36, .33)), cyl(j - vec3(0., .72, 0.), .15, .07, .02), .08), 32.);
    put(h, smin(ell(j - vec3(.66, .24, .15), vec3(.24, .25, .24)), cyl(j - vec3(.66, .50, .15), .11, .05, .02), .06), 35.);
  } else put(h, length(j - vec3(.35, .4, 0.)) - 1.15, 32.);
  vec3 k = p - vec3(2.75, 0., -3.1);
  if(length(k - vec3(0., .7, 0.)) < 1.1){
    put(h, cyl(k - vec3(0., .22, 0.), .24 - .06*smoothstep(.2, -.2, k.y - .22), .22, .03), 32.);
    float leaves = length(k - vec3(0., .82, 0.)) - .40;
    if(leaves < .15) leaves += (n3(p*9. + .3*sin(tw*2.)) - .5)*.30;
    put(h, leaves*.6, 36.);
  } else put(h, length(k - vec3(0., .7, 0.)) - .95, 36.);
  /* 地上的木轨：镜头走的路 */
  float rz = max(1.05 - p.z, p.z - 9.);
  put(h, max(rbox(vec3(abs(p.x) - .46, p.y - .045, 0.), vec3(.030, .025, 1.), .008), rz), 37.);
  float sz = mod(p.z, .42) - .21;
  put(h, max(rbox(vec3(p.x, p.y - .012, sz), vec3(.60, .016, .065), .006), rz), 38.);
  return h;
}

float flower(vec2 uv, float cell){
  vec2 g = uv/cell; g.x += .5*mod(floor(g.y), 2.);
  vec2 f = fract(g) - .5;
  float r = length(f), a = atan(f.y, f.x);
  float ring = smoothstep(.055, .02, abs(r - .27 - .05*cos(a*6.)));
  return max(ring, smoothstep(.11, .07, r));
}

Mat material(vec3 p, float m, inout vec3 n, vec3 rd){
  Mat M = mat0(vec3(.5));
  if(m == 1.){
    vec2 g = p.xz/.55; g.x += .5*mod(floor(g.y), 2.);
    vec2 f = fract(g) - .5;
    float gap = smoothstep(.47, .49, max(abs(f.x), abs(f.y)));
    M.col = vec3(.56, .23, .11)*(.82 + .34*h21(floor(g))) * (.9 + .2*fbm2(p.xz*7.));
    M.col = mix(M.col, vec3(.22, .11, .06), gap);
    float wet = smoothstep(1.35, .8, length(p.xz*vec2(1., 1.15)) + .5*(fbm2(p.xz*3.) - .5));
    M.col = mix(M.col, vec3(.05, .045, .11), wet*.8);
    M.rough = mix(.9, .25, wet); M.spec = mix(.08, .5, wet);
  }
  else if(m == 2.){
    float s = poleY - p.y;
    vec2 uv = vec2(p.x, s);
    float v = clamp((LIQ + s - Y0)/(Y1 - Y0), .001, .999);
    float tex = T0 + (T1 - T0)*(.5 - sin(asin(1. - 2.*v)/3.));
    float age = tw - tex + .12*(n2(uv*5.) - .5);
    vec3 dye = mix(vec3(.015, .24, .13), vec3(.008, .055, .33), smoothstep(.15, 1.45, age));
    dye *= .85 + .3*fbm2(uv*9.);
    float fl = flower(uv + vec2(.02, .05), .34);
    fl = max(fl, smoothstep(.014, .006, abs(abs(uv.x) - .50)));
    M.col = mix(dye, vec3(.80, .78, .68), fl*.92);
    float wet = 1. - smoothstep(.6, 2.2, age);
    M.rough = mix(.95, .3, wet); M.spec = mix(.03, .35, wet); M.sss = .3;
  }
  else if(m >= 10. && m < 16.){
    float i = m - 10.;
    vec2 uv = vec2(p.x, p.y);
    vec3 base = i == 1. || i == 4. ? vec3(.02, .14, .36) : i == 3. ? vec3(.05, .27, .42) : vec3(.008, .045, .26);
    float pat = i == 0. ? smoothstep(.55, .62, abs(fract(uv.y*3.2 + .12*sin(uv.x*9.)) - .5)*2.)*.0 + smoothstep(.022, .008, abs(fract(uv.y*3.) - .5)/3.)
              : i == 1. ? flower(uv, .42) : i == 2. ? flower(uv, .26)*.9 : i == 3. ? smoothstep(.035, .015, abs(fract(uv.x*5.) - .5)/5.)
              : i == 4. ? smoothstep(.55, .75, n2(uv*9.))*.8 : flower(uv, .5);
    M.col = mix(base*(.85 + .3*fbm2(uv*8.)), vec3(.78, .76, .66), pat*.9);
    M.rough = .95; M.spec = .03; M.sss = .35;
    M.emis = M.col*sunC*max(-dot(n, sunD), 0.)*.22;
  }
  else if(m == 3.){ float a = atan(p.z, p.x); M.col = vec3(.34, .16, .055)*(.75 + .5*n2(vec2(a*9., p.y*30.)))*(.85 + .3*n2(vec2(a*30., p.y*3.))); if(length(p.xz) < .69 && p.y < .70) M.col = vec3(.01, .02, .09); M.rough = .6; M.spec = .2; }
  else if(m == 4.){ M.col = vec3(.035, .03, .028); M.rough = .35; M.spec = .5; }
  else if(m == 5.){ M.col = vec3(.004, .018, .085); M.rough = .05; M.spec = 1.2; M.refl = .35; }
  else if(m == 6.){ M.col = vec3(.40, .23, .085)*(.75 + .5*n2(vec2(p.x*3. + p.y*3., (p.y + p.x + p.z)*40.))); M.rough = .6; }
  else if(m == 7.){ M.col = vec3(.52, .36, .16)*(.8 + .4*step(.5, fract((p.x + p.y)*60.))); M.rough = .9; }
  else if(m == 8.){ M.col = vec3(.30, .28, .25)*(.7 + .6*n3(p*30.)); M.rough = .85; }
  else if(m == 20.){
    vec3 q = (p - CAT)/CS; q.xz = rot(-.55)*q.xz;
    float st = smoothstep(.55, .75, sin(q.y*75. + 3.*n3(q*9.) + q.x*14.)*.5 + .5);
    M.col = mix(vec3(.82, .32, .035), vec3(.50, .14, .012), st)*(.85 + .3*n3(q*120.));
    float belly = smoothstep(.02, -.06, q.x + .06)*smoothstep(.40, .20, q.y);
    M.col = mix(M.col, vec3(.85, .72, .50), belly*.9);
    vec3 hh = toCatHead(q);
    if(length(hh) < .17){ M.col = mix(M.col, vec3(.88, .76, .55), smoothstep(.075, .045, length(hh - vec3(-.12, -.042, 0.))));
      M.col = mix(M.col, vec3(.015, .09, .40), nose*smoothstep(.080, .050, length(hh - vec3(-.140, -.012, .010)) + .030*(n3(hh*55.) - .5))); }
    M.sss = .3; M.rough = .95; M.spec = .04;
  }
  else if(m == 22.){ M.col = vec3(.02, .015, .005); M.rough = .05; M.spec = 1.5; }
  else if(m == 23.){ M.col = mix(vec3(.45, .12, .10), vec3(.01, .07, .34), nose); M.rough = .4; M.spec = .4; }
  else if(m == 24.){ M.col = vec3(.01, .09, .42); M.rough = .05; M.spec = 1.4; M.refl = .2; }
  else if(m == 30.){
    M.col = vec3(.86, .50, .13)*(.86 + .28*fbm2(p.xy*2.3))*(.94 + .12*n2(p.xy*31.));
    M.col = mix(M.col, vec3(.55, .25, .07), smoothstep(.5, .15, p.y + .25*fbm2(p.xy*4.)));
    M.col = mix(M.col, vec3(.92, .66, .30), smoothstep(.62, .7, fbm2(p.xy*1.3 + 4.))*.5);
  }
  else if(m == 31.){ M.col = vec3(.02, .22, .24)*(.8 + .4*step(.08, fract(p.x*7.))); M.rough = .5; M.spec = .25; }
  else if(m == 32.){ M.col = vec3(.55, .19, .075)*(.85 + .3*fbm2(p.xy*11.)); M.rough = .7; }
  else if(m == 33.){ M.col = vec3(.42, .11, .05)*(.7 + .6*h11(floor(p.x/.22))); M.rough = .6; }
  else if(m == 34.){ M.col = vec3(.04, .03, .025); }
  else if(m == 35.){ M.col = vec3(.04, .17, .14); M.rough = .2; M.spec = .6; }
  else if(m == 36.){ M.col = mix(vec3(.03, .16, .02), vec3(.20, .36, .03), n3(p*23.)); M.sss = .5; }
  else if(m == 37.){ M.col = vec3(.24, .12, .045)*(.8 + .4*n2(vec2(p.x*60., p.z*3.))); M.rough = .4; M.spec = .3; }
  else if(m == 38.){ M.col = vec3(.19, .10, .045)*(.7 + .6*n2(vec2(p.x*4., p.z*50.))); }
  return M;
}

vec3 background(vec3 ro, vec3 rd){
  float y = clamp(rd.y, 0., 1.);
  vec3 c = mix(vec3(.62, .78, .95), vec3(.07, .24, .68), smoothstep(0., .42, y));
  float cl = fbm2(vec2(rd.x*2.2, rd.y*5.)*1.7 + vec2(1.3 + tw*.012, 2.));
  c = mix(c, vec3(1.05, 1.02, .98), smoothstep(.52, .78, cl)*smoothstep(.02, .2, y));
  return c;
}
`;
