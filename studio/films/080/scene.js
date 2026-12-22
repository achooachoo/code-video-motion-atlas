// 夜里的胡桃木桌：一盏台灯，一串象牙白到朱红的多米诺，一块跷板弹起彩色糖豆。
export const SCENE = `
#define HAS_SUNLIGHT
uniform vec4 dom[24]; uniform int nDom; uniform vec3 marble; uniform float roll, lever; uniform vec4 bead[30]; uniform vec3 bc; uniform float br;
uniform vec2 see, seeDir;
const float TH = .11, HG = .70, WD = .40;

float sunLight(vec3 p){ vec2 d = p.xz - vec2(-.4, .1); return 1.15*exp(-dot(d*vec2(.8, 1.), d*vec2(.8, 1.))/7.5) + .04; }

vec3 domLocal(vec3 p, vec4 D){
  vec3 q = p - vec3(D.x, 0., D.y);
  float c = cos(D.z), s = sin(D.z);
  q.xz = vec2(c*q.x + s*q.z, -s*q.x + c*q.z);
  float ca = cos(D.w), sa = sin(D.w);
  return vec3(ca*q.x - sa*q.y, sa*q.x + ca*q.y, q.z);
}

Hit map(vec3 p){
  Hit h; h.d = p.y; h.m = 1.;
  if(p.z < -2.3) h.d = max(p.y, -2.3 - p.z);
  for(int i=ZI;i<nDom;i++){
    float bd = length(p - vec3(dom[i].x, .3, dom[i].y)) - .85;
    if(bd > min(h.d, .15)){ h.d = min(h.d, bd); continue; }
    vec3 q = domLocal(p, dom[i]);
    put(h, rbox(q - vec3(-TH*.5, HG*.5, 0.), vec3(TH*.5, HG*.5, WD*.5), .028), 10. + float(i));
  }
  put(h, length(p - marble) - .14, 3.);
  /* 跷板 */
  vec3 q = p - vec3(see.x, 0., see.y);
  float bdS = length(q - vec3(0., .25, 0.)) - .9;
  if(bdS > .15) put(h, bdS, 5.);
  else {
    q.xz = vec2(seeDir.x*q.x + seeDir.y*q.z, -seeDir.y*q.x + seeDir.x*q.z);
    float wedge = max(max(abs(q.z) - .2, dot(vec2(abs(q.x), q.y - .17), vec2(.83, .56))), -q.y);
    put(h, wedge - .006, 4.);
    vec3 b = q - vec3(0., .19, 0.); b.xy = rot(-lever)*b.xy;
    put(h, rbox(b, vec3(.52, .026, .17), .012), 5.);
    put(h, max(torus(b - vec3(.36, .055, 0.), .13, .018), -b.y), 6.);
  }
  float bb = length(p - bc) - br;
  if(bb > .12) put(h, bb, 7.);
  else for(int i=ZI;i<30+ZI;i++) put(h, length(p - bead[i].xyz) - bead[i].w, 40. + float(i));
  /* 台灯 */
  vec3 l = p - vec3(-2.25, 1.42, -.9);
  float bdL = length(l - vec3(-.2, -.5, 0.)) - 1.3;
  if(bdL > .2) put(h, bdL, 8.);
  else {
    vec3 s = l; s.xy = rot(.55)*s.xy;
    float r = length(s.xz);
    float shell = abs(r - (.30 - s.y*.55)) - .018;
    put(h, max(shell*.85, abs(s.y) - .22), 8.);
    put(h, length(s - vec3(0., -.04, 0.)) - .12, 9.);
    put(h, cap(l, vec3(-.05, .2, 0.), vec3(-.55, -.1, 0.), .03, .03), 4.);
    put(h, cap(l, vec3(-.55, -.1, 0.), vec3(-.42, -1.40, 0.), .03, .03), 4.);
    put(h, cyl(l - vec3(-.42, -1.39, 0.), .26, .035, .02), 8.);
  }
  /* 后排的书和杯子 */
  vec3 k = p - vec3(.55, 0., -1.65);
  float bk = length(k - vec3(.3, .25, 0.)) - 1.25;
  if(bk > .2) put(h, bk, 20.);
  else {
    put(h, rbox(k - vec3(0., .09, 0.), vec3(.66, .09, .36), .02), 34.);
    vec3 k2 = k - vec3(.04, .255, .02); k2.xz = rot(.12)*k2.xz; put(h, rbox(k2, vec3(.56, .075, .32), .02), 35.);
    vec3 k3 = k - vec3(-.03, .41, 0.); k3.xz = rot(-.1)*k3.xz; put(h, rbox(k3, vec3(.48, .08, .28), .02), 36.);
    vec3 m = k - vec3(1.05, .24, .2);
    put(h, max(cyl(m, .19, .24, .03), -max(length(m.xz) - .16, -m.y + .0)), 37.);
    put(h, length(vec2(length((m - vec3(.21, .0, 0.)).xy) - .11, m.z)) - .028, 37.);
  }
  return h;
}

Mat material(vec3 p, float m, inout vec3 n, vec3 rd){
  Mat M = mat0(vec3(.5));
  if(m == 1.){
    float g = fbm2(vec2(p.x*.7 + 2.*fbm2(p.xz*vec2(.6, 2.)), p.z*14.));
    M.col = mix(vec3(.055, .022, .010), vec3(.20, .085, .032), smoothstep(.25, .72, g));
    M.col *= .9 + .2*n2(p.xz*vec2(5., 90.));
    M.rough = .28; M.spec = .25; M.refl = .10;
  }
  else if(m >= 10. && m < 34.){
    int i = int(m - 10.);
    float u = float(i)/float(max(nDom - 1, 1));
    vec3 ivory = vec3(.82, .74, .56), red = vec3(.62, .045, .012), orange = vec3(.85, .30, .02);
    M.col = u < .5 ? mix(ivory, orange, u*2.) : mix(orange, red, u*2. - 1.);
    vec3 q = domLocal(p, dom[i]) - vec3(-TH*.5, HG*.5, 0.);
    if(abs(q.x) > TH*.5 - .012){
      int a = 1 + int(mod(float(i)*5., 6.)), b = 1 + int(mod(float(i)*3. + 2., 6.));
      vec2 c = vec2(q.z, q.y);
      float line_ = step(abs(c.y), .009)*step(abs(c.x), .15);
      int k = c.y > 0. ? a : b; c.y = abs(c.y) - HG*.25;
      vec2 g = c/.095;
      float pip = 0.;
      if(k == 1 || k == 3 || k == 5) pip = max(pip, step(length(g), .34));
      if(k > 1) pip = max(pip, step(length(g - vec2(1., 1.)), .34) + step(length(g + vec2(1., 1.)), .34));
      if(k > 3) pip = max(pip, step(length(g - vec2(-1., 1.)), .34) + step(length(g - vec2(1., -1.)), .34));
      if(k == 6) pip = max(pip, step(length(g - vec2(1., 0.)), .34) + step(length(g + vec2(1., 0.)), .34));
      if(pip + line_ > 0.) M.col = u < .3 ? vec3(.015, .01, .008) : vec3(.90, .84, .68);
    }
    M.rough = .16; M.spec = .7; M.sss = .15; M.refl = .05;
  }
  else if(m == 3.){ vec3 q = normalize(p - marble); q.xy = rot(roll)*q.xy; M.col = mix(vec3(.01, .09, .28), vec3(.75, .85, .9), smoothstep(.1, .25, sin(q.y*5. + q.x*3.)*q.z)); M.rough = .05; M.spec = 1.6; M.refl = .25; }
  else if(m == 4.){ M.col = vec3(.55, .34, .10); M.rough = .2; M.spec = 1.; M.refl = .35; }
  else if(m == 5.){ M.col = vec3(.60, .38, .16)*(.85 + .3*n2(p.xz*vec2(6., 40.))); M.rough = .45; M.spec = .25; }
  else if(m == 6.){ M.col = vec3(.80, .52, .15); M.rough = .15; M.spec = 1.2; M.refl = .4; }
  else if(m == 8.){ M.col = vec3(.015, .14, .10); M.rough = .18; M.spec = 1.; M.refl = .15; vec3 l = p - vec3(-2.25, 1.42, -.9); l.xy = rot(.55)*l.xy; if(p.y > .4 && length(l.xz) < .30 - l.y*.55) { M.col = vec3(.8, .6, .3); M.emis = vec3(1.3, .85, .35); M.refl = 0.; } }
  else if(m == 9.){ M.col = vec3(1.); M.emis = vec3(5., 3.6, 1.8); }
  else if(m == 34.){ M.col = abs(p.y - .09) < .055 && p.z > -1.32 ? vec3(.75, .68, .50) : vec3(.02, .15, .17); }
  else if(m == 35.){ M.col = vec3(.60, .30, .04); }
  else if(m == 36.){ M.col = vec3(.30, .030, .018); }
  else if(m == 37.){ M.col = vec3(.70, .66, .56); M.rough = .12; M.spec = .9; M.refl = .12; }
  else if(m >= 40.){
    float k = mod(m, 5.);
    M.col = k < 1. ? vec3(.85, .04, .10) : k < 2. ? vec3(.95, .60, .02) : k < 3. ? vec3(.02, .45, .62) : k < 4. ? vec3(.10, .55, .12) : vec3(.60, .10, .55);
    M.rough = .1; M.spec = 1.2; M.sss = .3; M.emis = M.col*.06;
  }
  return M;
}

vec3 background(vec3 ro, vec3 rd){
  vec3 c = mix(vec3(.030, .026, .040), vec3(.012, .012, .022), clamp(rd.y*3. + .5, 0., 1.));
  c += vec3(.20, .11, .04)*exp(-dot(rd.xy - vec2(-.45, .02), rd.xy - vec2(-.45, .02))*9.);
  return c;
}
`;
