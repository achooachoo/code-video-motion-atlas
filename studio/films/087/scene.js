// 早餐桌：红格桌布、蓝色珐琅杯、发条恐龙、草莓和定在半空的牛奶。
export const SCENE = `
uniform float phi, dinoX, keyA, stepA, jaw, puddle, splat; uniform int nMilk; uniform vec4 milkA[64]; uniform vec4 milkB[64]; uniform vec3 mc; uniform float mr;
const vec3 PIV = vec3(.30, 0., 0.);

vec3 toMug(vec3 p){ vec3 q = p - PIV; q.xy = rot(phi)*q.xy; q.x += .30; return q; }

void mug(inout Hit h, vec3 p){
  vec3 q = toMug(p);
  float bd = length(q - vec3(0., .36, 0.)) - .62;
  if(bd > .25){ put(h, bd, 3.); return; }
  float out_ = cyl(q - vec3(0., .36, 0.), .30, .36, .035);
  float in_ = max(length(q.xz) - .265, .10 - q.y);
  float shell = max(out_, -in_);
  put(h, shell, 3.);
  put(h, torus(q - vec3(0., .72, 0.), .283, .020), 4.);
  vec3 hd = q - vec3(0., .38, -.33);
  put(h, max(length(vec2(length(hd.yz*vec2(1., 1.15)) - .17, hd.x)) - .038, hd.z - .04), 3.);
  put(h, max(length(q.xz) - .262, abs(q.y - .30) - .24 ), 5.);
}

void dino(inout Hit h, vec3 p){
  vec3 q = p - vec3(dinoX, 0., 0.);
  float bd = length(q - vec3(-.10, .50, 0.)) - .95;
  if(bd > .3){ put(h, bd, 6.); return; }
  float bob = .025*abs(sin(stepA));
  vec3 b = q - vec3(0., bob, 0.);
  float body = ell(b - vec3(-.06, .44, 0.), vec3(.34, .27, .23));
  body = smin(body, cap(b, vec3(.08, .52, 0.), vec3(.24, .78, 0.), .15, .12), .08);
  vec3 hq = b - vec3(.30, .84, 0.);
  float head = ell(hq - vec3(.02, .02, 0.), vec3(.19, .165, .17));
  head = smin(head, ell(hq - vec3(.17, .0, 0.), vec3(.165, .105, .125)), .06);
  body = smin(body, head, .05);
  vec3 jq = hq - vec3(.02, -.075, 0.); jq.xy = rot(jaw*.45)*jq.xy;
  float lj = ell(jq - vec3(.13, -.03, 0.), vec3(.15, .050, .105));
  body = smin(body, lj, .02);
  float tail = cap(b, vec3(-.28, .42, 0.), vec3(-.60, .28, 0.), .17, .085);
  tail = smin(tail, cap(b, vec3(-.60, .28, 0.), vec3(-.86, .34, 0.), .085, .02), .05);
  body = smin(body, tail, .08);
  put(h, body, 6.);
  /* 腿 */
  for(int i=ZI;i<2+ZI;i++){
    float s = i == 0 ? 1. : -1.;
    float a = sin(stepA + (i == 0 ? 0. : 3.14159));
    vec3 foot = vec3(-.06 + .13*a, .055 + .055*max(0., cos(stepA + (i == 0 ? 0. : 3.14159))), .17*s);
    float leg = cap(q, vec3(-.12, .40 + bob, .16*s), foot + vec3(0., .05, 0.), .115, .075);
    leg = smin(leg, ell(q - foot - vec3(.07, -.005, 0.), vec3(.14, .058, .095)), .03);
    put(h, leg, 6.);
    put(h, cap(b, vec3(.14, .52, .17*s), vec3(.30, .42 + .02*a, .20*s), .045, .030), 6.);
    vec3 e = hq - vec3(.085, .085, .128*s);
    put(h, length(e) - .056, 8.);
    put(h, length(e - vec3(.030, .002, .040*s)) - .027, 9.);
  }
  /* 背板 */
  for(int i=ZI;i<6+ZI;i++){
    float fi = float(i);
    vec3 c = i == 0 ? vec3(.16, .94, 0.) : i == 1 ? vec3(.04, .84, 0.) : i == 2 ? vec3(-.11, .72, 0.) : i == 3 ? vec3(-.27, .66, 0.) : i == 4 ? vec3(-.42, .54, 0.) : vec3(-.56, .44, 0.);
    float sz = i == 0 ? .060 : i == 5 ? .050 : .082;
    vec3 v = b - c; v.xy = rot(-.35 - fi*.06)*v.xy;
    put(h, ell(v, vec3(sz*.75, sz, .032)), 7.);
  }
  /* 发条钥匙 */
  vec3 k = b - vec3(-.10, .46, .23);
  put(h, cap(k, vec3(0.), vec3(0., 0., .14), .028, .028), 10.);
  k.z -= .17; k.xy = rot(keyA)*k.xy;
  float loop_ = length(vec2(length(vec2(abs(k.x) - .085, k.y)) - .060, k.z)) - .026;
  put(h, min(loop_, cap(k, vec3(-.03, 0., 0.), vec3(.03, 0., 0.), .030, .030)), 10.);
}

void berry(inout Hit h, vec3 p, vec3 c, float s, float tilt){
  vec3 q = p - c; q.xy = rot(tilt)*q.xy;
  float bd = length(q) - s*1.6;
  if(bd > .2){ put(h, bd, 11.); return; }
  float d = smin(length(q - vec3(0., .25*s, 0.)) - .80*s, cap(q, vec3(0., .1*s, 0.), vec3(0., -.82*s, 0.), .60*s, .12*s), .25*s);
  put(h, d, 11.);
  vec3 l = q - vec3(0., 1.0*s, 0.);
  float a = atan(l.z, l.x), r = length(l.xz);
  float star = max(r - s*(.62 + .30*cos(a*6.)), abs(l.y + r*.22) - .022);
  put(h, star*.6, 12.);
  put(h, cap(l, vec3(0.), vec3(.04*s, .45*s, 0.), .022, .018), 12.);
}

Hit map(vec3 p){
  Hit h; h.d = p.y + 2.3; h.m = 30.;
  /* 桌子和桌布 */
  float top = rbox(p - vec3(0., -.11, 0.), vec3(2.25, .11, 1.95), .07);
  if(p.y < -.02){
    float fold = .045*sin((p.x + p.z)*9.)*smoothstep(-.05, -.5, p.y);
    float drape = max(rbox(p - vec3(0., -.32, 0.), vec3(2.25 + fold, .32, 1.95 + fold), .05), -rbox(p - vec3(0., -.45, 0.), vec3(2.17, .45, 1.87), .02));
    top = min(top, drape*.8);
    vec3 lg = vec3(abs(p.x) - 1.9, p.y + 1.3, abs(p.z) - 1.6);
    put(h, rbox(lg, vec3(.09, 1.1, .09), .03), 22.);
  }
  put(h, top, 1.);
  mug(h, p);
  dino(h, p);
  /* 草莓盘 */
  vec3 pl = p - vec3(.85, 0., .98);
  if(length(pl - vec3(0., .15, 0.)) < .8){
    put(h, cyl(pl - vec3(0., .028, 0.), .46, .028, .02), 13.);
    put(h, torus(pl - vec3(0., .055, 0.), .45, .026), 14.);
    berry(h, p, vec3(.68, .20, .90), .155, .35);
    berry(h, p, vec3(1.02, .19, 1.02), .145, -.5);
    berry(h, p, vec3(.85, .19, 1.22), .14, 1.1);
    berry(h, p, vec3(.90, .40, .96), .135, -.15);
  } else put(h, length(pl - vec3(0., .15, 0.)) - .68, 13.);
  berry(h, p, vec3(-.75, .14, .95), .15, 1.35);
  /* 花瓶和雏菊 */
  vec3 v = p - vec3(-.95, 0., -1.05);
  if(length(v - vec3(0., .85, 0.)) < 1.15){
    float vase = smin(ell(v - vec3(0., .28, 0.), vec3(.25, .29, .25)), cyl(v - vec3(0., .62, 0.), .085, .13, .02), .09);
    put(h, vase, 15.);
    for(int i=ZI;i<4+ZI;i++){
      vec3 tip = i == 0 ? vec3(.02, 1.55, .0) : i == 1 ? vec3(.34, 1.28, .12) : i == 2 ? vec3(-.32, 1.32, .08) : vec3(.08, 1.16, .30);
      put(h, cap(v, vec3(0., .66, 0.), tip, .016, .014), 12.);
      vec3 f = v - tip;
      f.yz = rot(-.55)*f.yz;
      float a = atan(f.z, f.x), r = length(f.xz);
      put(h, max(r - .135*(.72 + .28*abs(cos(a*6.))), abs(f.y) - .016)*.7, 16.);
      put(h, ell(f - vec3(0., .022, 0.), vec3(.050, .034, .050)), 17.);
    }
  } else put(h, length(v - vec3(0., .85, 0.)) - 1.0, 15.);
  /* 吐司盘 */
  vec3 t = p - vec3(1.30, 0., -.95);
  if(length(t - vec3(0., .3, 0.)) < .85){
    put(h, cyl(t - vec3(0., .028, 0.), .50, .028, .02), 14.);
    vec3 s = t - vec3(-.02, .38, 0.); s.xz = rot(.5)*s.xz; s.yz = rot(-.22)*s.yz;
    float bread = max(min(rbox(s - vec3(0., -.06, 0.), vec3(.30, .27, .07), .05), ell(s - vec3(0., .19, 0.), vec3(.33, .16, .09))), abs(s.z) - .065);
    put(h, bread, 18.);
    vec3 s2 = t - vec3(.05, .11, .18); s2.xz = rot(-.3)*s2.xz;
    put(h, rbox(s2, vec3(.29, .055, .25), .045), 18.);
    put(h, rbox(s2 - vec3(.02, .075, 0.), vec3(.08, .022, .07), .018), 19.);
  } else put(h, length(t - vec3(0., .3, 0.)) - .72, 14.);
  /* 鸡蛋杯和糖罐 */
  vec3 e = p - vec3(-.20, 0., 1.38);
  if(length(e - vec3(0., .25, 0.)) < .5){
    put(h, min(cyl(e - vec3(0., .03, 0.), .15, .03, .02), cap(e, vec3(0., .05, 0.), vec3(0., .15, 0.), .05, .05)), 20.);
    put(h, max(length(e - vec3(0., .23, 0.)) - .14, e.y - .24), 20.);
    put(h, ell(e - vec3(0., .29, 0.), vec3(.11, .15, .11)), 21.);
  } else put(h, length(e - vec3(0., .25, 0.)) - .36, 20.);
  vec3 sg = p - vec3(.10, 0., -1.40);
  put(h, smin(ell(sg - vec3(0., .24, 0.), vec3(.28, .25, .28)), cyl(sg - vec3(0., .47, 0.), .19, .035, .02), .03), 23.);
  put(h, length(sg - vec3(0., .57, 0.)) - .065, 14.);
  /* 牛奶 */
  if(nMilk > 0){
    float bd = length(p - mc) - mr;
    if(bd > .2) put(h, bd, 24.);
    else {
      float d = 1e3;
      for(int i=ZI;i<nMilk;i++) d = smin(d, cap(p, milkA[i].xyz, milkB[i].xyz, milkA[i].w, milkB[i].w), .055);
      if(d < .1) d += (n3(p*14.) - .5)*.018;
      put(h, d*.85, 24.);
    }
  }
  if(puddle > 0.){
    vec2 c = p.xz - vec2(1.32, .06);
    float r = puddle*(.55 + .09*sin(atan(c.y, c.x)*5. + 1.) + .05*sin(atan(c.y, c.x)*11.));
    put(h, smax(length(c*vec2(.85, 1.15)) - r, abs(p.y) - .016, .014)*.8, 24.);
  }
  /* 房间四面墙 */
  float wall = min(5.6 - abs(p.x), 5.6 - abs(p.z));
  put(h, max(wall, p.y - 3.3), 31.);
  return h;
}

float gingham(float x){ return smoothstep(-.06, .06, sin(x*3.14159/.19)); }

Mat material(vec3 p, float m, inout vec3 n, vec3 rd){
  Mat M = mat0(vec3(.5));
  if(m == 1.){
    vec2 uv = p.xz;
    if(p.y < -.03) uv = abs(n.x) > abs(n.z) ? vec2(p.y, p.z) : vec2(p.x, p.y);
    float a = gingham(uv.x), b = gingham(uv.y);
    M.col = mix(vec3(.93, .89, .82), vec3(.66, .025, .020), (a + b)*.5);
    if(a*b > .5) M.col = vec3(.48, .008, .008);
    M.col *= .93 + .14*n2(uv*90.);
    M.rough = .95; M.spec = .04; M.sss = .1;
  }
  else if(m == 3.){
    vec3 q = toMug(p);
    M.col = vec3(.012, .085, .42); M.rough = .12; M.spec = .9; M.refl = .12;
    vec2 g = vec2(atan(q.z, q.x)*.30/.19, q.y/.17); g.x += .5*mod(floor(g.y), 2.);
    if(length((fract(g) - .5)*vec2(.19, .17)) < .036 && length(q.xz) > .28) M.col = vec3(.90, .90, .86);
    if(length(q.xz) < .275 && q.y > .1) M.col = vec3(.82, .82, .78);
  }
  else if(m == 4.){ M.col = vec3(.015, .02, .06); M.rough = .15; M.spec = .9; }
  else if(m == 5. || m == 24.){ M.col = vec3(.93, .91, .84); M.rough = .12; M.spec = .7; M.sss = .55; M.emis = vec3(.045, .045, .05); }
  else if(m == 6.){
    vec3 q = p - vec3(dinoX, 0., 0.);
    M.col = vec3(.055, .42, .10)*(.9 + .2*n3(q*30.));
    float belly = smoothstep(.40, .30, q.y - .05*q.x)*smoothstep(-.35, -.20, q.x)*step(abs(q.z), .19);
    belly = max(belly, smoothstep(.02, -.04, q.x - .02 - (q.y - .5)*.6)*0.);
    M.col = mix(M.col, vec3(.72, .78, .22), belly);
    if(length(q - vec3(.45, .775, 0.)) < .2 && abs(q.y - .765 + .02*jaw) < .008) M.col = vec3(.01, .05, .02);
    float sp = splat*smoothstep(.62, .80, n3(q*11. + 3.) + .3*smoothstep(.6, 1., q.y)*smoothstep(-.1, .3, q.x));
    M.col = mix(M.col, vec3(.93, .91, .84), clamp(sp, 0., 1.)*step(.45, q.y));
    M.rough = .2; M.spec = .7;
  }
  else if(m == 7.){ M.col = vec3(.95, .34, .015); M.rough = .2; M.spec = .7; M.sss = .2; }
  else if(m == 8.){ M.col = vec3(.93, .93, .90); M.rough = .1; M.spec = .7; M.emis = vec3(.05); }
  else if(m == 9.){ M.col = vec3(.008); M.rough = .05; M.spec = 1.5; }
  else if(m == 10.){ M.col = vec3(.95, .62, .08); M.rough = .18; M.spec = 1.2; M.refl = .4; }
  else if(m == 11.){
    M.col = vec3(.72, .012, .018); M.rough = .25; M.spec = .6; M.sss = .35;
    float s = smoothstep(.20, .12, length(fract(p*14. + vec3(0., .5*floor(p.x*14.), .25)) - .5));
    M.col = mix(M.col, vec3(.95, .68, .12), s);
  }
  else if(m == 12.){ M.col = vec3(.04, .24, .03)*(.8 + .4*n3(p*40.)); M.sss = .4; }
  else if(m == 13.){ M.col = vec3(.85, .86, .84); M.rough = .15; M.spec = .6; }
  else if(m == 14.){ M.col = vec3(.03, .24, .34); M.rough = .15; M.spec = .7; }
  else if(m == 15.){ M.col = vec3(.02, .26, .30); M.rough = .08; M.spec = 1.1; M.refl = .2; }
  else if(m == 16.){ M.col = vec3(.92, .91, .86); M.sss = .5; }
  else if(m == 17.){ M.col = vec3(.95, .55, .01); M.sss = .3; }
  else if(m == 18.){ M.col = mix(vec3(.82, .52, .18), vec3(.40, .15, .03), smoothstep(.45, .75, fbm2(p.xy*13. + p.z*9.))*.6); if(fract(n3(p*24.)*3.) < .12) M.col *= .75; M.rough = .8; }
  else if(m == 19.){ M.col = vec3(.98, .80, .16); M.rough = .25; M.spec = .6; M.sss = .3; }
  else if(m == 20.){ M.col = vec3(.90, .38, .03); M.rough = .12; M.spec = .9; }
  else if(m == 21.){ M.col = vec3(.80, .50, .28)*(.95 + .1*n3(p*60.)); M.rough = .35; M.spec = .4; }
  else if(m == 22.){ M.col = vec3(.30, .14, .05)*(.8 + .4*n2(vec2(p.x*30. + p.z*30., p.y*3.))); }
  else if(m == 23.){ M.col = vec3(.60, .02, .015); M.rough = .12; M.spec = .9; M.refl = .12; }
  else if(m == 30.){ vec2 g = fract(p.xz/.8) - .5; M.col = mix(vec3(.36, .20, .09), vec3(.52, .33, .17), h21(floor(p.xz/.8))); M.col *= 1. - .4*step(.48, max(abs(g.x), abs(g.y))); }
  else if(m == 31.){
    bool xw = abs(p.x) > abs(p.z);
    float u = xw ? p.z : p.x; float side = xw ? sign(p.x) : 2.*sign(p.z);
    M.col = vec3(.98, .76, .12)*(.95 + .10*fbm2(vec2(u, p.y)*3.));
    M.col = mix(M.col, vec3(.95, .93, .85), step(p.y, .05));
    M.col = mix(M.col, vec3(.02, .24, .28), step(p.y, .05)*step(.47, abs(fract(u*1.8) - .5)));
    if(side == -1.){
      vec2 w = vec2(u + .1, p.y - 1.35);
      float fr = max(abs(w.x) - 1.55, abs(w.y) - 1.15);
      if(fr < .0){
        M.col = vec3(.02); M.emis = mix(vec3(1.35, 1.45, 1.55), vec3(.55, .85, 1.35), smoothstep(-.6, 1.1, w.y));
        M.emis = mix(M.emis, vec3(.16, .42, .10), smoothstep(.02, -.05, w.y + .55 - .35*fbm2(vec2(u*2.2, 1.))));
        if(abs(w.x) < .05 || abs(w.y - .1) < .045){ M.col = vec3(.93, .93, .9); M.emis = vec3(.1); }
      } else if(fr < .13){ M.col = vec3(.93, .93, .9); }
      float curtain = step(1.68, abs(w.x))*step(abs(w.x), 2.35)*step(w.y, 1.4);
      if(curtain > .5) M.col = vec3(.75, .06, .03)*(.75 + .35*sin(u*22.));
    } else if(side == -2.){
      for(float y = 1.0; y < 2.2; y += .9){
        if(abs(p.y - y + .05) < .06 && abs(u) < 2.4) M.col = vec3(.34, .16, .05);
        float i = floor((u + 2.4)/.55);
        vec2 j = vec2(mod(u + 2.4, .55) - .275, p.y - y - .22 - .08*h11(i + y));
        if(abs(u) < 2.3 && rbox(vec3(j, 0.), vec3(.15 + .05*h11(i*3. + y), .20 + .08*h11(i + y), .1), .09) < 0.)
          M.col = mod(i + y*2., 3.) < 1. ? vec3(.02, .14, .50) : mod(i + y*2., 3.) < 2. ? vec3(.65, .04, .02) : vec3(.04, .34, .22);
      }
    } else if(side == 1.){
      vec2 c = vec2(mod(u + .75, 1.5) - .75, p.y - .95);
      if(abs(u) < 3. && p.y < 2.0 && p.y > -.05){ M.col = vec3(.03, .30, .34); if(max(abs(c.x) - .62, abs(c.y) - .82) < 0.) M.col = vec3(.04, .38, .42); if(length(vec2(abs(c.x) - .55, c.y)) < .06) M.col = vec3(.9, .6, .1); }
      float cl = length(vec2(u - .2, p.y - 2.6)); if(cl < .46) M.col = cl > .38 ? vec3(.65, .04, .02) : vec3(.93, .92, .86);
    } else {
      vec2 g = vec2(u/.9, (p.y - .1)/.9); g.x += .5*mod(floor(g.y), 2.);
      vec2 f = fract(g) - .5; float r = length(f), a = atan(f.y, f.x);
      if(r < .20 + .07*cos(a*5.)) M.col = vec3(.95, .93, .82);
      if(r < .09) M.col = vec3(.85, .10, .03);
    }
    M.rough = .9; M.spec = .02;
  }
  return M;
}

vec3 background(vec3 ro, vec3 rd){ return mix(vec3(.98, .80, .28), vec3(1., .93, .65), smoothstep(0., .5, rd.y)); }
`;
