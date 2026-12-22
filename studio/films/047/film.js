// 047 跨屏传递：三个窗口是三个地方，同一架红色双翼机匀速飞过两道缝，到雪山这一窗投下包裹。
// 三个窗口用同一台相机、同一个世界坐标各画一遍，只换地面，所以飞机和影子在缝两边天然对齐。
import { ray } from './ray.js';
import { seg, ease, keys, clamp, lerp, spring } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 6.0;
const REL = 2.97, LAND = 4.55;

const SCENE = `
uniform float BIOME, PROP, CHUTE, SAG;
uniform vec3 PL, PK, MAN; uniform float ARMS, DOOR;
const vec3 CABIN = vec3(9.1,0.,-1.1);
float nz2(vec2 q){ return vn(vec3(q.x, 0., q.y)); }
float ridge(vec2 q){ float a=0., w=.6; for(int i=ZI;i<4;i++){ float n = 1.-abs(nz2(q)*2.-1.); a += n*n*w; q = q*2.1+3.7; w*=.45; } return a; }
float hgt(vec2 q){
  if(BIOME<.5){ vec2 i = (q-vec2(-10.6,3.6))*vec2(.8,1.); float d = length(i) - .55*nz2(q*1.1); return d<1.6 ? max(0., (1.6-d)*.34)-.02 : -.02; }
  if(BIOME<1.5) return 0.;
  float flatK = smoothstep(2.0, 4.6, length((q-vec2(8.3,.1))*vec2(.9,1.05)));
  return ridge(q*.23+vec2(1.3,4.1))*3.2*flatK*smoothstep(3.0,-2.0,q.y*.6+abs(q.x-8.)*.1) + (nz2(q*.9)*.22)*flatK;
}
float wing(vec3 q, vec2 hb, float rc, float th){ vec2 d=abs(q.xz)-hb+rc; float d2 = length(max(d,0.))+min(max(d.x,d.y),0.)-rc; vec2 w=vec2(d2, abs(q.y)-th); return min(max(w.x,w.y),0.)+length(max(w,0.))-.025; }
float plane(vec3 p){                         // 机头朝 +x
  vec3 q = (p-PL)/1.05; q.yz = rot(.16*sin(PL.x*.5))*q.yz;
  if(length(q)>3.6) return (length(q)-3.2)*1.05;
  float d = sdEll(q-vec3(.15,0.,0.), vec3(1.35,.44,.42));
  d = smin(d, sdCap(q, vec3(-.4,.06,0.), vec3(-1.85,.14,0.), .19), .18);
  d = max(d, -sdSphere(q-vec3(-.05,.62,0.), .34));
  d = min(d, wing(q-vec3(.38,-.14,0.), vec2(.38,2.15), .36, .03));
  d = min(d, wing(q-vec3(.55,.80,0.), vec2(.42,2.4), .40, .035));
  vec3 s = vec3(q.x, q.y, abs(q.z));
  d = min(d, sdCap(s, vec3(.28,-.14,1.45), vec3(.50,.80,1.45), .045));
  d = min(d, sdCap(s, vec3(.62,.30,.30), vec3(.52,.80,.42), .04));
  d = min(d, wing(q-vec3(-1.78,.17,0.), vec2(.30,.85), .28, .02));
  d = min(d, sdRBox(q-vec3(-1.86,.52,0.), vec3(.27,.40,.045), .04));
  d = min(d, sdRCyl((s-vec3(.75,-.72,.52)).xzy, .24, .09, .06));
  d = min(d, sdCap(s, vec3(.62,-.3,.25), vec3(.75,-.70,.48), .05));
  return d*1.05;
}
float planeBits(vec3 p, out float id){
  vec3 q = (p-PL)/1.05; q.yz = rot(.16*sin(PL.x*.5))*q.yz; id = 3.;
  if(length(q)>3.6) return 1e5;
  float d = sdRCyl((q-vec3(1.33,0.,0.)).yxz, .40, .14, .06); id = 4.;
  float h = sdSphere(q-vec3(-.02,.50,0.), .21); if(h<d){ d=h; id=5.; }
  float sc = sdCap(q, vec3(-.2,.40,0.), vec3(-1.0,.58+.12*sin(T*22.),.10*sin(T*17.)), .07); if(sc<d){ d=sc; id=6.; }
  vec3 b = q-vec3(1.55,0.,0.); b.yz = rot(PROP)*b.yz;
  float pr = min(sdRBox(b, vec3(.035,.92,.085), .03), sdSphere(q-vec3(1.55,0.,0.), .13)); if(pr<d){ d=pr; id=4.; }
  return d*1.05;
}
float chute(vec3 p){
  vec3 c = PK + vec3(SAG*1.55, mix(1.85,.14,SAG), -.35*SAG);
  vec3 q = p-c; q.y /= mix(.72,.22,SAG);
  float R = .98*CHUTE;
  return max(abs(length(q)-R)-.035, .12*R-q.y) * mix(.72,.22,SAG);
}
float cabin(vec3 p, out float id){          // 山墙朝着镜头，屋脊前后走，俯看能看出两个坡面
  vec3 q = p-CABIN; id = 20.;
  if(length(q)>3.4) return length(q)-3.0;
  float d = sdRBox(q-vec3(0.,.55,0.), vec3(.98,.55,.92), .04);
  vec2 rf = vec2(abs(q.x), q.y-1.05); vec2 nn = vec2(.66,.75);
  float roof = max(max(dot(rf,nn)-.66, -(dot(rf,nn)-.46)), abs(q.z)-1.05);
  roof = max(roof, -(q.y-.72));
  if(roof<d){ d=roof; id=21.; }
  float gable = max(max(dot(rf,nn)-.50, abs(q.z)-.92), -(q.y-1.05)); if(gable<d){ d=gable; id=20.; }
  float ch = sdRBox(q-vec3(.55,1.75,-.45), vec3(.16,.42,.16), .03); if(ch<d){ d=ch; id=22.; }
  float door = sdRBox(q-vec3(-.36,.45,.93), vec3(.25,.45,.03), .02); if(door<d){ d=door; id=23.; }
  float win = sdRBox(q-vec3(.45,.66,.93), vec3(.27,.23,.02), .02); if(win<d){ d=win; id=24.; }
  float rw = sdRCyl((q-vec3(0.,1.34,.93)).xzy, .17, .03, .02); if(rw<d){ d=rw; id=24.; }
  return d;
}
float man(vec3 p, out float id){
  vec3 q = (p-MAN)/1.35; id = 30.;
  if(length(q-vec3(0.,.5,0.))>1.3) return (length(q-vec3(0.,.5,0.))-1.1)*1.35;
  float d = sdCap(q, vec3(0.,.28,0.), vec3(0.,.58,0.), .19);
  float leg = min(sdCap(q, vec3(-.09,0.,0.), vec3(-.09,.28,0.), .085), sdCap(q, vec3(.09,0.,0.), vec3(.09,.28,0.), .085)); if(leg<d){ d=leg; id=33.; }
  float head = sdSphere(q-vec3(0.,.92,0.), .18); if(head<d){ d=head; id=31.; }
  float hat = max(sdSphere(q-vec3(0.,.96,0.), .20), -(q.y-.98)); hat = min(hat, sdSphere(q-vec3(0.,1.18,0.), .075)); if(hat<d){ d=hat; id=32.; }
  float a = mix(-1.2, .95 + .35*sin(T*13.), ARMS);
  for(int s=-1;s<=1;s+=2){ vec3 sh = vec3(float(s)*.18,.62,0.); float ar = sdCap(q, sh, sh+vec3(float(s)*cos(a)*.42, sin(a)*.42, .04), .07); if(ar<d){ d=ar; id=30.; } }
  return d*1.35;
}
float tree(vec3 q){                          // 松树
  float c1 = max(length(q.xz) - (1.0-q.y)*.34, abs(q.y-.62)-.36); float c2 = max(length(q.xz) - (1.35-q.y)*.27, abs(q.y-.98)-.3);
  return min(min(c1,c2)*.8, sdCyl(q-vec3(0.,.15,0.), .07, .18));
}
vec2 map(vec3 p){
  float h = hgt(p.xz);
  vec2 r = vec2((p.y-h)*(BIOME>1.5?.55:1.), 1.);
  if(BIOME<.5){
    vec3 b = p-vec3(-5.6+T*.22, 0., 2.6); b.xz = rot(-.35)*b.xz;
    if(length(b)<2.2){
      U(r, max(sdEll(b-vec3(0.,.1,0.), vec3(.95,.30,.34)), b.y-.22), 10.);
      U(r, sdCap(b, vec3(.1,.2,0.), vec3(.1,1.6,0.), .035), 11.);
      float sail = max(max(max(-(b.y-.34), (b.x-.06)), -(b.x+.78) + (b.y-.34)*.6), abs(b.z - .10*sin((b.y-.3)*2.3))-.03); U(r, max(sail, b.y-1.55), 12.);
    } else U(r, length(b)-2.0, 10.);
    vec3 palm = p-vec3(-10.7,.45,3.5);
    if(length(palm)<2.){ U(r, sdCap(palm, vec3(0.), vec3(.25,1.1,0.), .09), 11.); for(int i=ZI;i<6;i++){ float a = 1.047*float(i); vec3 l = palm-vec3(.25,1.12,0.); l.xz = rot(a)*l.xz; l.y += l.x*l.x*.55; U(r, sdEll(l-vec3(.42,0.,0.), vec3(.48,.05,.14))*.7, 13.); } }
  } else if(BIOME<1.5){
    vec2 c0 = floor(p.xz/.78-.5); float td = max(p.y-.7, .35);          // 看相邻四格，影子才不出方块
    for(int i=ZI;i<4;i++){
      vec2 cell = c0 + vec2(i&1, i>>1); float zc = (cell.y+.5)*.78, zRow = floor((zc+1.55)/3.1+.5)*3.1-1.55;
      if(h21(cell)<.35 || abs(zc-zRow)>.45) continue;
      vec2 f = p.xz-(cell+.5)*.78 - (vec2(h21(cell+3.), h21(cell+9.))-.5)*.08;
      td = min(td, sdSphere(vec3(f.x, p.y-.34, f.y), .25+.09*h21(cell+1.)));
    }
    U(r, td, 14.);
    vec3 barn = p-vec3(-1.9,0.,-3.4);
    if(length(barn)<2.6){ U(r, sdRBox(barn-vec3(0.,.45,0.), vec3(.85,.45,.55), .03), 15.); vec2 rf = vec2(abs(barn.z), barn.y-.85); U(r, max(max(dot(rf, normalize(vec2(.55,.83)))-.34, -(barn.y-.86)), abs(barn.x)-.95), 16.); U(r, sdRCyl(barn-vec3(1.4,.75,0.), .36, .75, .2), 17.); } else U(r, length(barn)-2.4, 15.);
    vec3 tr = p-vec3(.6-T*.42, .0, 3.1);
    if(length(tr)<1.6){ U(r, sdRBox(tr-vec3(-.1,.36,0.), vec3(.42,.16,.22), .05), 18.); U(r, sdRBox(tr-vec3(.2,.62,0.), vec3(.17,.17,.18), .04), 18.); vec3 s = vec3(tr.x, tr.y, abs(tr.z)); U(r, sdRCyl((s-vec3(.22,.27,.28)).xzy, .27, .08, .04), 19.); U(r, sdRCyl((s-vec3(-.40,.17,.26)).xzy, .17, .06, .03), 19.); } else U(r, length(tr)-1.4, 18.);
  } else {
    vec2 c0 = floor(p.xz/.95-.5); float td = max(p.y-hgt(p.xz)-1.6, .45);
    for(int i=ZI;i<4;i++){
      vec2 cell = c0 + vec2(i&1, i>>1), c = (cell+.5)*.95 + (vec2(h21(cell+2.), h21(cell+5.))-.5)*.4;
      if(h21(cell+11.)<.52 || length((c-vec2(8.3,.1))*vec2(.75,1.1))<2.9) continue;
      float k = 0.8+.4*h21(cell); vec3 q = p-vec3(c.x, p.y<4.6 ? hgt(c)-.05 : 0., c.y); td = min(td, tree(q/k)*k);
    }
    U(r, td, 25.);
    float id; float d = cabin(p, id); U(r, d, id);
    if(DOOR>.01){ float m = man(p, id); U(r, m, id); }
    for(int i=ZI;i<5;i++){ float k = fract(T*.55+float(i)*.2); vec3 c = CABIN+vec3(.62+k*.9+.1*sin(k*9.), 2.2+k*1.9, -.25-k*.3); U(r, sdSphere(p-c, .09+.22*sin(k*3.14)*(.6+.4*k)), 26.); }
  }
  U(r, plane(p), 2.);
  float bid; float bd = planeBits(p, bid); U(r, bd, bid);
  if(PK.x>-50.){
    vec3 k = p-PK; if(length(k)<1.){ U(r, sdRBox(k, vec3(.34,.27,.34), .035), 7.); } else U(r, length(k)-.8, 7.);
    if(CHUTE>.02){
      U(r, chute(p), 8.);
      vec3 c = PK + vec3(SAG*1.55, mix(1.97,.16,SAG), -.35*SAG);
      for(int i=ZI;i<6;i++){ float a = 1.047*float(i)+.5; U(r, sdCap(p, PK+vec3(0.,.25,0.), c+vec3(cos(a)*.95*CHUTE, .02, sin(a)*.95*CHUTE), .016), 9.); }
    }
  }
  return r;
}
Mt material(float id, vec3 p, vec3 n){
  vec3 c = vec3(.5); float rough=.7, spec=.3; vec3 e = vec3(0);
  vec3 q = (p-PL)/1.05; q.yz = rot(.16*sin(PL.x*.5))*q.yz;
  if(id<1.5){
    if(BIOME<.5){
      float w = nz2(rot(.6)*p.xz*.55+vec2(T*.12,0.))*.5 + nz2(rot(-1.1)*p.xz*1.3-vec2(T*.3,T*.1))*.3 + nz2(rot(2.2)*p.xz*2.9)*.2;
      c = mix(vec3(.004,.10,.24), vec3(.01,.25,.38), smoothstep(.25,.75,w));
      float fo = smoothstep(.985,1., sin(p.x*1.1+p.z*4.2+nz2(p.xz*.8)*5.+T*1.6))*smoothstep(.55,.72,nz2(p.xz*.9+vec2(-T*.2,0.)));
      c = mix(c, vec3(.75,.85,.86), fo);
      vec3 b = p-vec3(-5.6+T*.22, 0., 2.6); b.xz = rot(-.35)*b.xz;
      float wake = smoothstep(.16,.02,abs(abs(b.z)-(-b.x)*.28)) * smoothstep(-.6,-1.2,b.x) * smoothstep(-4.6,-1.5,b.x);
      c = mix(c, vec3(.7,.84,.86), wake*.8);
      vec2 i = (p.xz-vec2(-10.6,3.6))*vec2(.8,1.); float di = length(i)-.55*nz2(p.xz*1.1);
      c = mix(c, vec3(.03,.42,.40), smoothstep(2.6,1.7,di));
      c = mix(c, vec3(.82,.66,.34), smoothstep(1.62,1.52,di));
      c = mix(c, vec3(.9,.95,.95), smoothstep(.07,0.,abs(di-1.66-.05*sin(T*3.))));
      c = mix(c, vec3(.06,.30,.04), smoothstep(.75,.55,di));
      if(p.y<.01 && di>1.66){ rough=.16; spec=.6; } else { rough=.8; spec=.1; }
    } else if(BIOME<1.5){
      vec2 u = p.xz; u.x += sin(u.y*.45)*.5;
      vec2 g = vec2(floor((u.x)/2.7), floor((u.y+1.55)/3.1+.5));
      float half1 = step(h21(g+4.)*.6+.2, fract(u.x/2.7)); vec2 id2 = g + vec2(half1*.37, half1*.61);
      float k = h21(id2);
      c = k<.22 ? vec3(.86,.55,.04) : k<.42 ? vec3(.16,.38,.03) : k<.58 ? vec3(.40,.17,.06) : k<.76 ? vec3(.45,.60,.05) : k<.9 ? vec3(.06,.26,.07) : vec3(.90,.72,.10);
      float st = abs(fract((h21(id2+7.)<.5 ? u.x : u.y)*4.2)-.5); c *= 1. - .22*smoothstep(.2,.32,st);
      c *= .9+.2*nz2(p.xz*3.);
      float hedge = min(abs(fract(u.x/2.7)-.5), abs(fract((u.y+1.55)/3.1)-.5)*1.15); c = mix(c, vec3(.07,.16,.02), smoothstep(.465,.485,hedge));
      float road = abs(p.z - 1.45 - .9*sin(p.x*.42+1.)); c = mix(c, vec3(.66,.52,.34), smoothstep(.30,.24,road));
      if(p.x>.6-T*.42+.5 && p.x<3.4 && abs(abs(p.z-3.1)-.27)<.07) c *= .5;
    } else {
      c = vec3(.82,.86,.92)*(.95+.1*nz2(p.xz*2.));
      if(n.y<.72 && p.y>.5) c = mix(c, vec3(.13,.13,.17), smoothstep(.72,.55,n.y));
      float path = smoothstep(.34,.18, abs(length((p.xz-vec2(8.0,.1))*vec2(1.,1.4))-.0) ) ; c = mix(c, vec3(.55,.60,.70), path*.5);
      float river = abs(p.x - 5.6 - .8*sin(p.z*.6) - nz2(p.xz)*.3); if(p.y<.3) c = mix(c, vec3(.03,.22,.36), smoothstep(.36,.28,river));
      rough=.55; spec=.3;
    }
  }
  else if(id<2.5){
    c = vec3(.78,.035,.02); rough=.25; spec=1.1;
    if(abs(abs(q.z)-2.12)<.11 && q.y>-.3) c = vec3(.95,.90,.75);
    float rl = length(vec2(q.x-.55, abs(q.z)-1.38)); if(q.y>.72 && rl<.34){ c = vec3(.95,.90,.75); if(rl<.17) c = vec3(.03,.12,.45); }
    if(abs(q.x+.85)<.11 && abs(q.z)<.5) c = vec3(.95,.90,.75);
    if(q.y<-.55) c = vec3(.04);
    if(abs(abs(q.z)-1.45)<.06 && q.y>-.05 && q.y<.70) c = vec3(.30,.16,.06);
  }
  else if(id<3.5) c = vec3(.5);
  else if(id<4.5){ c = vec3(.22,.20,.18); rough=.3; spec=1.; }
  else if(id<5.5){ c = vec3(.22,.10,.04); if(q.x>.08) c = vec3(.85,.50,.33); }
  else if(id<6.5){ c = vec3(.98,.75,.05); }
  else if(id<7.5){ c = vec3(.55,.30,.10); vec3 k = p-PK; if(abs(k.x)<.06||abs(k.z)<.06) c = vec3(.85,.04,.03); rough=.6; }
  else if(id<8.5){ vec3 k = p-PK-vec3(SAG*1.55,0.,-.35*SAG); float a = atan(k.z,k.x); c = fract(a/6.2831*4.)<.5 ? vec3(.98,.33,.02) : vec3(.95,.92,.84); rough=.45; e = c*.08; }
  else if(id<9.5){ c = vec3(.25,.18,.12); }
  else if(id<10.5){ c = vec3(.70,.10,.03); rough=.4; }
  else if(id<11.5) c = vec3(.30,.15,.05);
  else if(id<12.5){ c = vec3(.95,.93,.86); e = vec3(.10); }
  else if(id<13.5) c = vec3(.04,.34,.05);
  else if(id<14.5){ c = mix(vec3(.02,.13,.015), vec3(.10,.30,.02), nz2(p.xz*5.)); rough=.9; spec=.1; }
  else if(id<15.5){ c = vec3(.66,.05,.03); if(abs(p.z+2.85)<.02 && abs(p.x+1.9)<.3) c=vec3(.9); }
  else if(id<16.5){ c = vec3(.16,.19,.22); rough=.4; }
  else if(id<17.5){ c = vec3(.72,.74,.76); rough=.3; spec=1.; }
  else if(id<18.5){ c = vec3(.02,.30,.12); rough=.3; spec=1.; }
  else if(id<19.5){ c = vec3(.025); rough=.6; }
  else if(id<20.5){ c = vec3(.36,.15,.05) * (.75+.25*step(.15,fract(p.y*5.))); }
  else if(id<21.5){ vec3 k = p-CABIN; c = n.y>.35 ? vec3(.88,.91,.96) : vec3(.20,.08,.03); if(abs(k.z)>.99 || k.y<.82) c = vec3(.40,.14,.04); if(n.y>.35 && abs(k.x)<.06) c = vec3(.55,.62,.75); rough=.6; }
  else if(id<22.5){ c = vec3(.30,.09,.05); if(p.y>2.05) c = vec3(.88,.91,.96); }
  else if(id<23.5){ c = DOOR>.01 ? vec3(.05,.025,.012) : vec3(.52,.06,.03); if(DOOR>.01) e = vec3(.20,.09,.02); }
  else if(id<24.5){ vec3 k = p-CABIN-(p.y>1.05?vec3(0.,1.34,.93):vec3(.45,.66,.93)); c = vec3(.9,.55,.10); e = vec3(.55,.30,.05); if(abs(k.x)<.025||abs(k.y)<.025){ c=vec3(.2,.08,.03); e=vec3(0); } }
  else if(id<25.5){ c = vec3(.012,.085,.055); if(n.y>.55 && nz2(p.xz*7.)>.42) c = vec3(.85,.89,.95); rough=.85; spec=.1; }
  else if(id<26.5){ c = vec3(.80,.80,.82); rough=.9; spec=0.; e = vec3(.10); }
  else if(id<30.5){ c = vec3(.04,.18,.62); }
  else if(id<31.5){ c = vec3(.80,.42,.25); }
  else if(id<32.5){ c = vec3(.80,.04,.02); }
  else c = vec3(.04,.04,.06);
  Mt m = mt(c, rough); m.s = spec; m.e = e; return m;
}
vec3 sunDir(){ return normalize(vec3(-.50,.74,-.34)); }       // 正午，日光从画面左上来
vec3 env(vec3 rd, vec3 p){ return mix(vec3(.30,.40,.50), vec3(.42,.66,.95), clamp(rd.y,0.,1.)) + smoothstep(.96,.995,dot(rd, sunDir()))*vec3(3.,2.8,2.4); }
vec3 sunCol(){ return vec3(1.30,1.20,1.04); }
vec3 skyCol(){ return vec3(.34,.46,.66); }
vec3 gndCol(){ return BIOME<.5 ? vec3(.05,.14,.2) : BIOME<1.5 ? vec3(.20,.18,.08) : vec3(.42,.46,.54); }
vec3 background(vec3 ro, vec3 rd){ return vec3(.4,.55,.7); }`;

let R;
const X = (t) => -15.2 + 7.3 * t;
function state(t) {
  const PL = [X(t), 4.5 + 0.18 * Math.sin(t * 3.1), 0.2 + 0.22 * Math.sin(t * 1.7)];
  const tr = (X(REL) - X(0)) / 7.3;                                  // 投下时刻
  let PK = [-99, 0, 0], CHUTE = 0, SAG = 0;
  if (t > tr) {
    const tau = t - tr, dur = LAND - tr, u = clamp(tau / dur, 0, 1);
    const y0 = 3.9, fall = tau < 0.28 ? 7 * tau * tau : 7 * 0.28 * 0.28 + 2.7 * (tau - 0.28) + 0.45 * (1 - Math.exp(-(tau - 0.28) * 8));
    const y = Math.max(0.27, y0 - fall * (y0 - 0.27) / (7 * 0.0784 + 2.7 * (dur - 0.28) + 0.45));
    PK = [X(tr) + 1.25 * (1 - Math.exp(-tau / 0.2)) + 0.16 * Math.sin(tau * 5) * (1 - u), y, 0.3 + 0.95 * ease.move(u)];
    CHUTE = tau > 0.14 ? spring(tau - 0.14, 2.4, 0.5) : 0;
    SAG = seg(t, LAND, LAND + 0.5, ease.move);
  }
  const walk = seg(t, LAND + 0.05, LAND + 0.75, ease.move);
  const DOOR = seg(t, LAND - 0.1, LAND + 0.02);
  const hop = t > LAND + 0.8 ? 0.22 * Math.abs(Math.sin((t - LAND - 0.8) * 8)) : 0.06 * Math.abs(Math.sin(walk * 12)) * (walk < 1 ? 1 : 0);
  const MAN = [lerp(8.68, 7.55, walk), hop, lerp(-0.05, 1.75, walk)];
  return { PL, PK, CHUTE, SAG, DOOR, MAN, ARMS: seg(t, LAND + 0.7, LAND + 0.95, ease.arrive), PROP: t * 47 };
}
const GAP = 8, PW = (W - GAP * 2) / 3;

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '三窗', from: 0, to: DUR, what: '红色双翼机匀速飞过海、田、雪山三个窗口，在雪山投下包裹', view: '全场', hero: '红色双翼机和降落伞包裹', cam: '停', why: '窗口不动，才看得出同一架飞机在穿行' }],
  events: [{ t: 1.25, what: '过第一道缝' }, { t: 2.11, what: '过第二道缝' }, { t: 2.97, what: '投下包裹' }, { t: LAND, what: '包裹落地' }],
  async load() { R = ray(W, H, SCENE, { steps: 120, stepk: 0.85, far: 60, shsteps: 46, shk: 14, shfar: 12, aor: 0.45 }); },
  shutter: () => 8,
  draw(ctx, t) {
    const vars = state(t), base = [0, 20, 13.5];
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 3; i++) {
      const x = i * (PW + GAP);
      const u = i === 2 ? seg(t, 4.1, 5.3, ease.move) : 0, z = 1 + 0.6 * u;          // 飞机走了以后第三窗推近
      const TA = [lerp(8.23, 8.1, u) - 642 / (78 * z), 0, lerp(0, 0.35, u)];
      const RO = base.map((v, n) => TA[n] + v / z);
      R.view([0, 0, W, H], { RO, TA, FOV: 31, T: t, ...vars, BIOME: i }, {}, [Math.floor(x), 0, Math.ceil(PW) + 1, H]);
      ctx.drawImage(R.canvas, x, 0, PW, H, x, 0, PW, H);
    }
  },
};
