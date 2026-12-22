// 天窗下的室内泳池：高跳台、企鹅、红泳圈。
export const SCENE = `
#define HAS_SUNLIGHT
uniform vec3 pp, ring; uniform float yaw, lean, roll, hturn, hnod, flap, wide, beak, rip, ripT, ringTilt, pShow; uniform int nDrop; uniform vec4 drops[24];
const vec3 SPLASH = vec3(-1.88, 0., -1.75);

vec3 toP(vec3 p){ vec3 q = p - pp; q.xz = rot(yaw)*q.xz; q.y -= .42; q.xy = rot(roll)*q.xy; q.yz = rot(lean)*q.yz; q.y += .42; return q; }
vec3 toHead(vec3 q){ vec3 h = q - vec3(0., .78, 0.); h.xz = rot(hturn)*h.xz; h.yz = rot(hnod)*h.yz; return h; }

void penguin(inout Hit hit, vec3 p){
  float bd = length(p - pp - vec3(0., .55, 0.)) - .85;
  if(bd > .3){ put(hit, bd, 2.); return; }
  vec3 q = toP(p);
  vec3 s = vec3(abs(q.x), q.y, q.z);
  float body = ell(q - vec3(0., .42, 0.), vec3(.30, .40, .27));
  body = smin(body, ell(q - vec3(0., .28, -.02), vec3(.29, .27, .28)), .08);
  vec3 h = toHead(q);
  float head = length(h - vec3(0., .12, .0)) - .235;
  body = smin(body, head, .09);
  body = smin(body, cap(q, vec3(0., .16, -.22), vec3(0., .08, -.40), .09, .02), .06);
  put(hit, body, 2.);
  /* 翅膀 */
  vec3 f = s - vec3(.255, .60, 0.);
  f.xy = rot(-flap)*f.xy;
  float fl = ell(f - vec3(.045, -.19, 0.), vec3(.052, .235, .105));
  put(hit, fl, 3.);
  /* 脚 */
  vec3 ft = s - vec3(.125, .035, .10);
  ft.xz = rot(.25)*ft.xz;
  float foot = ell(ft, vec3(.095, .042, .16));
  foot = smin(foot, ell(ft - vec3(.045, -.004, .12), vec3(.035, .030, .075)), .02);
  foot = smin(foot, ell(ft - vec3(-.045, -.004, .12), vec3(.035, .030, .075)), .02);
  put(hit, foot, 4.);
  /* 眼睛和嘴 */
  vec3 hs = vec3(abs(h.x), h.y, h.z);
  float er = .066 + .022*wide;
  vec3 ec = vec3(.084 + .008*wide, .175 + .012*wide, .190);
  put(hit, length(hs - ec) - er, 5.);
  vec3 en = normalize(vec3(.20, .06, 1.));
  put(hit, length(hs - ec - en*(er - .008)) - (.031 - .014*wide), 6.);
  float bu = cap(h, vec3(0., .095, .20), vec3(0., .085 + .02*beak, .37), .062, .012);
  float bl = cap(h, vec3(0., .065 - .02*beak, .19), vec3(0., .052 - .085*beak, .33), .045, .010);
  put(hit, min(bu, bl), 4.);
  if(beak > .1) put(hit, ell(h - vec3(0., .065 - .02*beak, .215), vec3(.035, .045*beak, .04)), 7.);
}

Hit map(vec3 p){
  Hit h; h.d = p.y + 2.2; h.m = 10.;
  vec3 a = vec3(abs(p.x), p.y, p.z);
  /* 池岸：两边和尽头 */
  float deck = max(min(2.55 - a.x, p.z + 6.6), p.y - .14);
  put(h, deck, 11.);
  put(h, min(3.75 - a.x, p.z + 8.0), 12.);
  if(!gNoGlass) put(h, p.y, 13.);
  penguin(h, p);
  /* 跳板和塔 */
  float board = rbox(p - vec3(0., 3.945, -1.60), vec3(.36, .055, 1.92), .035);
  put(h, board, 14.);
  put(h, rbox(p - vec3(0., 3.86, -2.55), vec3(.30, .05, 1.0), .02), 15.);
  float tw1 = max(max(length(vec2(abs(p.x) - .46, p.z + 3.45)) - .075, p.y - 4.75), -2.2 - p.y);
  put(h, tw1, 15.);
  put(h, cap(vec3(abs(p.x), p.y, p.z), vec3(.46, 4.72, -3.45), vec3(.46, 4.72, -1.7), .040, .040), 15.);
  put(h, cap(vec3(abs(p.x), p.y, p.z), vec3(.46, 4.72, -1.7), vec3(.46, 4.0, -1.55), .040, .040), 15.);
  vec3 lq = vec3(p.x, mod(p.y, .42) - .21, p.z + 3.62);
  put(h, max(cap(lq, vec3(-.46, 0., 0.), vec3(.46, 0., 0.), .035, .035), p.y - 3.8), 15.);
  /* 泳道浮标 */
  float fz = mod(p.z, .20) - .10;
  float flt = length(vec3(p.x - 1.28, p.y - .015, fz)) - .085;
  put(h, max(flt, max(-6.5 - p.z, p.z - 3.6)), 16.);
  /* 扶梯 */
  vec3 lr = vec3(a.x - 2.50, p.y, abs(p.z + 1.9) - .28);
  float lbd = rbox(vec3(lr.x - .17, p.y, lr.z), vec3(.22, 1.05, .05), 0.);
  if(lbd < .3){
    float rail = min(length(lr.xz) - .032, 1e3);
    rail = max(rail, max(p.y - .85, -1.0 - p.y));
    rail = min(rail, cap(lr, vec3(0., .85, 0.), vec3(.34, .72, 0.), .032, .032));
    rail = min(rail, cap(lr, vec3(.34, .72, 0.), vec3(.34, .14, 0.), .032, .032));
    put(h, rail, 17.);
  } else put(h, lbd - .05, 17.);
  /* 泳圈 */
  vec3 r = p - ring; r.xy = rot(ringTilt)*r.xy;
  put(h, torus(r, .52, .17), 18.);
  if(nDrop > 0 && length(p - SPLASH - vec3(0., .9, 0.)) < 2.6){
    float d = 1e3;
    for(int i=ZI;i<nDrop;i++) d = min(d, length(p - drops[i].xyz) - drops[i].w);
    put(h, d, 19.);
  } else if(nDrop > 0) put(h, length(p - SPLASH - vec3(0., .9, 0.)) - 2.3, 19.);
  return h;
}

/* 天窗：几条亮斑打在墙和池底上 */
float sunLight(vec3 p){
  if(p.y > 3.0) return 1.;
  vec2 g = p.xz + sunD.xz*((6. - p.y)/sunD.y);
  float a = smoothstep(.02, .12, abs(fract(g.x/1.9) - .5) - .08);
  float b = smoothstep(.02, .12, abs(fract(g.y/2.4) - .5) - .05);
  return .55 + .6*a*b;
}

float tile(vec2 g, float size, float w){ vec2 f = abs(fract(g/size) - .5); return smoothstep(.5 - w/size, .5 - w/size*.4, max(f.x, f.y)); }
float caustic(vec2 p){
  float c = 0.;
  for(int i=ZI;i<2+ZI;i++){
    vec2 q = p*(1.7 + float(i)*.9) + vec2(tw*.35, -tw*.27)*(float(i)*2. - 1.);
    q += .5*vec2(sin(q.y*1.7 + tw), sin(q.x*1.5 - tw*.8));
    c += pow(1. - abs(sin(q.x)*sin(q.y)), 9.);
  }
  return c*.5;
}

Mat material(vec3 p, float m, inout vec3 n, vec3 rd){
  Mat M = mat0(vec3(.5));
  if(m == 2.){
    vec3 q = toP(p), h = toHead(q);
    float belly = smoothstep(.0, -.035, length((q.xy - vec2(0., .36))*vec2(1.15, .78)) - .27)*smoothstep(.06, .13, q.z);
    float face = smoothstep(.012, -.012, min(length((vec2(abs(h.x), h.y) - vec2(.085, .165))*vec2(1., .9)) - .115, length(vec2(h.x, h.y - .06)) - .12))*smoothstep(.08, .14, h.z);
    float w = max(belly, face);
    M.col = mix(vec3(.012, .022, .045), vec3(.86, .87, .84), w);
    M.rough = mix(.35, .85, w); M.spec = mix(.5, .1, w); M.sss = .15*w;
  }
  else if(m == 3.){ M.col = vec3(.012, .022, .045); M.rough = .35; M.spec = .5; }
  else if(m == 4.){ M.col = vec3(1., .40, .01); M.rough = .4; M.spec = .35; M.sss = .25; }
  else if(m == 5.){ M.col = vec3(.92, .93, .92); M.rough = .15; M.spec = .5; M.emis = vec3(.08); }
  else if(m == 6.){ M.col = vec3(.006); M.rough = .05; M.spec = 1.6; }
  else if(m == 7.){ M.col = vec3(.35, .02, .03); }
  else if(m == 10.){
    float g = tile(p.xz, .42, .022);
    M.col = vec3(.30, .72, .74)*(.92 + .16*h21(floor(p.xz/.42)));
    float lane = step(abs(p.x), .16)*step(-5.4, p.z)*step(p.z, 2.8) + step(abs(p.x), .62)*step(abs(p.z + 5.4), .16);
    lane += step(abs(abs(p.x) - 1.9), .09)*step(-5.4, p.z);
    M.col = mix(M.col, vec3(.01, .07, .20), clamp(lane, 0., 1.));
    M.col = mix(M.col, vec3(.85, .92, .92), g*.8);
    M.emis = vec3(.35, .62, .60)*caustic(p.xz)*.55;
  }
  else if(m == 11.){
    if(p.y < .1){
      vec2 uv = abs(n.x) > .5 ? p.zy : p.xy;
      M.col = mix(vec3(.16, .60, .68), vec3(.9, .95, .95), tile(uv, .22, .016));
      M.col *= exp(vec3(.28, .08, .05)*min(p.y, 0.));
      M.emis = vec3(.25, .48, .48)*caustic(uv*1.3)*.4;
    } else {
      M.col = mix(vec3(.80, .83, .82), vec3(.36, .42, .43), tile(p.xz, .30, .014));
      float edge = step(abs(p.x), 2.80)*step(-6.85, p.z);
      M.col = mix(M.col, vec3(.02, .26, .45)*(1. + .8*step(.5, fract(p.z*2.6))), edge);
      M.rough = .35; M.spec = .35;
    }
  }
  else if(m == 12.){
    vec2 uv = abs(n.x) > .5 ? p.zy : p.xy;
    M.col = mix(vec3(.80, .82, .80), vec3(.42, .50, .52), tile(uv, .36, .015));
    M.col = mix(M.col, vec3(.03, .30, .40), step(abs(p.y - 1.25), .18));
    M.col = mix(M.col, vec3(.55, .05, .03), step(abs(p.y - .86), .06));
    if(abs(n.z) > .5 && p.y > 2.0){
      vec2 w = vec2(mod(p.x + .9, 1.8) - .9, p.y - 3.6);
      float win = max(abs(w.x) - .62, abs(w.y) - 1.25);
      if(win < 0.){ M.col = vec3(.1); M.emis = mix(vec3(.75, .92, 1.15), vec3(1.25, 1.2, 1.05), smoothstep(2.6, 4.8, p.y))*(.85 + .15*step(.04, abs(w.x))*step(.04, abs(w.y))); }
      else if(win < .08) M.col = vec3(.06, .16, .20);
    }
    M.rough = .3; M.spec = .25;
  }
  else if(m == 13.){
    vec2 w = vec2(0.);
    for(int i=ZI;i<3+ZI;i++){
      float fi = float(i);
      vec2 dir = vec2(cos(fi*2.3 + .4), sin(fi*2.3 + .4));
      float k = 3.2 + fi*2.1;
      w += dir*cos(dot(p.xz, dir)*k + tw*(1.6 + fi*.7))*.012;
    }
    vec2 d = p.xz - SPLASH.xz; float r = length(d) + 1e-4;
    w += d/r*cos(r*11. - ripT*13.)*rip*exp(-r*.75)*smoothstep(.1, .5, r)*smoothstep(ripT*2.6 + .3, ripT*2.6 - .5, r);
    n = normalize(vec3(-w.x, 1., -w.y));
    M.col = vec3(.34, .84, .86); M.glass = .93; M.ior = 1.22; M.spec = 1.4; M.rough = .06;
    M.emis = vec3(.0, .012, .016);
  }
  else if(m == 14.){
    M.col = vec3(.90, .93, .95);
    if(n.y > .7){ M.col = mix(vec3(.03, .28, .52), vec3(.04, .40, .66), step(.5, fract(p.z*9.))); M.col = mix(M.col, vec3(.95, .80, .10), step(-.02, p.z)); M.col = mix(M.col, vec3(.9, .92, .93), step(.30, abs(p.x))); }
    M.rough = .4; M.spec = .3;
  }
  else if(m == 15.){ M.col = vec3(.42, .47, .52); M.rough = .18; M.spec = .9; M.refl = .35; }
  else if(m == 16.){ float k = floor((p.z + .5)/1.0); M.col = mod(k, 2.) < .5 ? vec3(.80, .03, .02) : vec3(.90, .90, .86); if(p.x < 0.) M.col = mod(k, 2.) < .5 ? vec3(.02, .14, .60) : vec3(.90, .90, .86); M.rough = .3; M.spec = .5; }
  else if(m == 17.){ M.col = vec3(.70, .72, .75); M.rough = .1; M.spec = 1.2; M.refl = .45; }
  else if(m == 18.){
    vec3 r = p - ring; r.xy = rot(ringTilt)*r.xy;
    float a = atan(r.z, r.x);
    M.col = fract(a*1.2732) < .5 ? vec3(.86, .02, .015) : vec3(.93, .91, .86);
    M.rough = .18; M.spec = .8; M.sss = .15;
  }
  else if(m == 19.){ M.col = vec3(.75, .93, .95); M.rough = .08; M.spec = 1.4; M.sss = .6; M.emis = vec3(.10, .16, .17); }
  return M;
}

vec3 background(vec3 ro, vec3 rd){ return vec3(.55, .70, .80); }
`;
