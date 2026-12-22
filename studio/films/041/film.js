// 041 逐级组装界面：河边的烟火控制台。底板 → 结构 → 内容 → 主按钮，一层层在三维里装起来，按下“点火”，对岸真的放出三发。
import { gl, lens } from '/kit/gl.js';
import { seg, ease, keys, spring, clamp, lerp, hash } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 6.5;
const PW = 1180, PH = 820;                       // 面板大小（z=0 处 1 单位 = 1 像素）
const PRESS = 3.66;
const FONT = '"HarmonyOS Sans SC","Noto Sans SC","Microsoft YaHei",sans-serif';
// 三发烟花：发射时刻、炸开时刻、位置（画面像素）、半径、颜色、样式（0 牡丹 1 垂柳 2 星环）、发射船横坐标
const SHELLS = [
  { go: 3.80, at: 4.36, c: [1555, 318], r: 345, col: [1.0, 0.16, 0.38], kind: 0, from: 1430, name: '牡丹', hex: '#ff6b93', sub: '1 号船　24 发' },
  { go: 4.10, at: 4.78, c: [1760, 415], r: 250, col: [1.0, 0.66, 0.18], kind: 1, from: 1640, name: '垂柳', hex: '#ffc247', sub: '2 号船　16 发' },
  { go: 4.42, at: 5.18, c: [1400, 170], r: 215, col: [0.20, 0.82, 1.0], kind: 2, from: 1830, name: '星环', hex: '#55dcf5', sub: '3 号船　12 发' },
];

// 尾声两发只在天上，不进清单
const ENCORE = [
  { go: 5.20, at: 5.70, c: [1640, 262], r: 300, col: [1.0, 0.20, 0.42], kind: 0, from: 1640, lamp: 0 },
  { go: 5.38, at: 5.90, c: [1385, 405], r: 215, col: [0.30, 1.0, 0.52], kind: 0, from: 1430, lamp: 1 },
];
const SKY = [...SHELLS, ...ENCORE];

// ───────────── 烟花粒子（画在单独一层，场景里还要拿它做倒影）─────────────
const FW_V = `#version 300 es
precision highp float; precision highp int;
uniform vec2 C, From; uniform float Rr, age, kind, seed, rise; uniform vec3 col; out vec3 v; out vec2 q;
float h(int i, int k){ uint x=uint(i)*374761393u+uint(k)*668265263u+uint(seed)*2246822519u; x=(x^(x>>13))*1274126177u; x^=x>>16; return float(x)/4294967295.; }
vec2 pos(int i, float t){
  float drag = kind==1. ? 2.2 : 3.6, g = kind==1. ? 62. : 26.;
  float e = 1.-exp(-drag*t);
  vec2 d; float sp;
  if(kind==2. && i<84){ float a=float(i)/84.*6.2832; d=vec2(cos(a), sin(a)*.42); d=mat2(.94,-.34,.34,.94)*d; sp=1.+.025*h(i,2); }
  else { float z=h(i,0)*2.-1., a=h(i,1)*6.2832, s=sqrt(1.-z*z); d=vec2(cos(a)*s, sin(a)*s); sp = kind==2. ? .30+.18*h(i,2) : (i<150 ? .34+.22*h(i,2) : .84+.2*h(i,2)); }
  return C + d*Rr*sp*e + vec2(0., g*t*t);
}
void main(){
  int i=gl_InstanceID; vec2 c=vec2(gl_VertexID&1, gl_VertexID>>1);
  vec2 a,b; float w, br;
  if(rise>0.){                                   // 升空的弹体：一条越拖越长的火线
    if(i>40){ gl_Position=vec4(9); return; }
    float u=rise - float(i)*.012; if(u<0.){ gl_Position=vec4(9); return; }
    float u2=max(u-.02,0.);
    float ea=1.-pow(1.-u,1.8), eb=1.-pow(1.-u2,1.8);
    a=mix(From,C,ea)+vec2(sin(u*14.)*5.+(h(i,7)-.5)*float(i)*.35,0.); b=mix(From,C,eb)+vec2(sin(u2*14.)*5.,0.);
    w=3.2*(1.-float(i)/44.); br=5.*pow(1.-float(i)/41.,2.);
    v=vec3(1.,.72,.38)*br;
  } else {
    if(age<=0.){ gl_Position=vec4(9); return; }
    int n = kind==1. ? 260 : (kind==2. ? 240 : 460); if(i>=n){ gl_Position=vec4(9); return; }
    float life = (kind==1. ? 2.9 : 2.7)*(.75+.5*h(i,3)); float k=age/life; if(k>=1.){ gl_Position=vec4(9); return; }
    float trail = kind==1. ? .55 : (kind==2. ? .07 : .22);
    a=pos(i,age); b=pos(i,max(age-trail,0.));
    w = (kind==1. ? 2.1 : 3.0)*(1.-.5*k); if(kind==2. && i<84) w=6.5*(1.-.45*k);
    br = (1.9+2.2*exp(-age*6.))*pow(1.-k,1.05)*(.6+.8*h(i,4))*(.3+.7*smoothstep(0.,.22,age));
    if(kind==2.) br *= i<84 ? 1.25 : .55;
    br *= 1. - .6*step(.45,k)*step(.5,fract(h(i,5)+age*9.));          // 尾声闪烁
    vec3 cc = col; if(kind==0. && i<150) cc=vec3(1.,.74,.28); if(kind==2. && i>=300) cc=vec3(1.,.9,.7);
    v = mix(cc, vec3(1.,.93,.82), exp(-age*11.)*(kind==2. ? .45 : 1.)) * br;
  }
  vec2 d=a-b; float L=length(d); d = L>1e-4 ? d/L : vec2(0,1);
  vec2 s = mix(b-d*w, a+d*w, c.x) + vec2(-d.y,d.x)*w*(c.y*2.-1.);
  q=vec2(c.x, c.y*2.-1.);
  gl_Position=vec4(s.x/960.-1., 1.-s.y/540., 0., 1.);
}`;
const FW_F = `in vec3 v; in vec2 q; out vec4 o; void main(){ o=vec4(v*exp(-q.y*q.y*2.6)*smoothstep(0.,.75,q.x)*smoothstep(1.,.9,q.x),1.); }`;

// ───────────── 河边蓝调时刻 ─────────────
const SCENE = `
uniform vec2 R; uniform float T, par; uniform sampler2D F;
uniform vec3 L0, L1, L2; uniform vec2 C0, C1, C2; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),u.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+17.; a*=.5; } return s; }
const float HZ = 716.;
vec3 glowAt(vec2 p){ return L0*exp(-length(p-C0)/330.) + L1*exp(-length(p-C1)/270.) + L2*exp(-length(p-C2)/250.); }

vec3 sky(vec2 p){
  float v = clamp(p.y/HZ, 0., 1.);
  vec3 c = mix(vec3(.004,.008,.034), vec3(.020,.050,.160), smoothstep(0.,.62,v));
  c = mix(c, vec3(.19,.085,.175), smoothstep(.52,.86,v));
  c = mix(c, vec3(.95,.34,.095), pow(smoothstep(.76,1.02,v),2.2));
  c += vec3(.55,.20,.06)*exp(-length((p-vec2(430.,HZ))*vec2(1.,2.6))/340.);        // 太阳刚落下的地方
  float cl = fbm(vec2(p.x*.0022+T*.012, p.y*.0105));
  float band = smoothstep(.50,.78,cl)*smoothstep(.18,.55,v)*smoothstep(1.0,.80,v);
  c = mix(c, mix(vec3(.022,.030,.085), vec3(.62,.19,.12), smoothstep(.62,.95,v)), band*.85);
  vec2 g = floor(p/3.); float s = step(.99855, h(g))*smoothstep(.55,.05,v);
  c += vec3(.8,.85,1.)*s*(.4+.6*sin(T*5.+h(g+3.)*30.))*.8;
  c += glowAt(p)*.13*(.55+.9*fbm(p*.008+vec2(T*.2,0.)));                            // 烟被照亮
  return c;
}
// 对岸：远山、楼群、桥。返回颜色和遮挡
vec4 land(vec2 p){
  vec3 c=vec3(0); float a=0.;
  float x = p.x + par*14.;
  float ridge = HZ - 70. - 75.*fbm(vec2(x*.0034, 3.1)) - 20.*fbm(vec2(x*.02,8.));
  if(p.y>ridge-1.5){ c = mix(vec3(.040,.040,.100), vec3(.16,.070,.110), smoothstep(ridge,HZ,p.y)) + glowAt(p)*.05; a=smoothstep(ridge-1.5,ridge+1.5,p.y); }
  for(int k=0;k<2;k++){
    float fx = p.x + par*(30.+22.*float(k)) + float(k)*311.;
    float wd = k==0 ? 34. : 54.;
    float id = floor(fx/wd), u = fract(fx/wd);
    float r = h(vec2(id, 5.+float(k)));
    float tall = (k==0 ? 40.+120.*r*r : 18.+84.*r*r) + 90.*step(.9,h(vec2(id,9.)));
    float top = HZ - tall;
    float roof = h(vec2(id,2.))>.7 ? abs(u-.5)*18. : 0.;
    if(p.y > top+roof && u>.04 && u<.96){
      vec3 b = k==0 ? vec3(.030,.030,.078) : vec3(.011,.013,.036);
      b += glowAt(p)*(.035 + .25*smoothstep(3.,0.,p.y-(top+roof)));                   // 楼顶被烟花勾亮
      vec2 w = vec2(u*wd/8.5, (p.y-top)/11.);
      float on = step(.58 - .08*float(k), h(floor(w)+id*7.+float(k)*91.));
      vec2 f = fract(w);
      float win = on*step(.28,f.x)*step(f.x,.72)*step(.30,f.y)*step(f.y,.68)*step(top+10.,p.y)*step(p.y,HZ-8.);
      b += win*mix(vec3(1.5,.72,.25), vec3(.55,.8,1.3), step(.86,h(floor(w)+3.)))*(k==0?.42:.80);
      c=b; a=1.;
    }
  }
  // 拱桥
  float bx = p.x + par*44.;
  if(bx>1010.){
    float deck = HZ-34.;
    float arch = deck + 6. + 26.*pow(abs(fract((bx-1010.)/190.)-.5)*2., 2.4);
    if(p.y>deck-7. && (p.y<deck+7. || (p.y<HZ+4. && p.y<arch+2.) || (p.y<HZ+4. && abs(fract((bx-1010.)/190.)-.5)>.44))){ c=vec3(.010,.012,.030)+glowAt(p)*.05; a=1.; }
    float lx = (fract((bx-1010.)/63.3)-.5)*63.3;
    float d = length(vec2(lx, p.y-(deck-15.)));
    float lamp = smoothstep(3.6,1.6,d);
    c += vec3(5.,2.4,.8)*lamp + vec3(1.,.46,.14)*exp(-d/7.)*.5; a=max(a,lamp);
  }
  return vec4(c,a);
}
vec3 world(vec2 p){
  vec3 c = sky(p);
  c += texture(F, vec2(p.x/R.x, 1.-p.y/R.y)).rgb;
  vec4 l = land(p); c = mix(c, l.rgb, l.a) + l.rgb*(1.-l.a);
  return c;
}
float boat(vec2 p, vec2 at){           // 平底发射船：船身、三根炮筒
  vec2 q=p-at;
  float hull = step(0.,q.y)*step(q.y,17.)*step(abs(q.x), 58.-q.y*1.1);
  float tubes = step(-17.,q.y)*step(q.y,0.)*step(abs(mod(q.x+9.,18.)-9.),4.)*step(abs(q.x),24.);
  return max(hull,tubes);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, R.y-gl_FragCoord.y);
  vec3 c;
  if(p.y<HZ) c = world(p);
  else{
    float d = (p.y-HZ)/(R.y-HZ);
    float w = n(vec2(p.x*.010 + T*.35, p.y*.16 - T*1.3)) - .5;
    float w2 = n(vec2(p.x*.031 - T*.5, p.y*.33 - T*2.2)) - .5;
    vec2 m = vec2(p.x + (w*30.+w2*14.)*(.35+d), HZ - (p.y-HZ)*1.25 + (w*26.+w2*12.)*(.3+d));
    vec3 refl = vec3(0);
    for(int i=0;i<5;i++) refl += world(m + vec2(0., (float(i)-2.)*(3.+22.*d)));   // 倒影沿竖向拉长
    refl/=5.;
    c = refl*mix(.78,.34,d) + vec3(.004,.010,.028)*d;
    c += vec3(.20,.16,.26)*smoothstep(.16,.42,w2)*(1.-d)*.35;                      // 水面细碎高光
    c += glowAt(vec2(p.x, HZ-(p.y-HZ)))*.20*smoothstep(-.1,.4,w2+w);
    for(int i=0;i<3;i++){
      vec2 at = vec2(1430.+float(i)*(i==1?210.:200.) - par*55., 800. + (i==1?34.:0.) + sin(T*1.7+float(i)*2.)*1.6);
      float s = boat(p, at); c = mix(c, vec3(.006,.008,.018)+glowAt(at)*.05, s);
      float dl = length(p-at-vec2(46.,-6.)); c += vec3(6.,2.6,.7)*smoothstep(4.,1.5,dl) + vec3(1.,.45,.12)*exp(-dl/9.)*.55;
      float rf = step(17.,p.y-at.y)*exp(-(p.y-at.y-17.)/55.)*smoothstep(12.,2.,abs(p.x-at.x-46.+w*18.))*step(.02,w2);
      c += vec3(2.0,.85,.22)*rf;
    }
  }
  // 近景：这一岸的栏杆和灯串
  float x = p.x + par*130.;
  float rail = step(1018.,p.y)*step(p.y,1034.) + step(1034.,p.y)*step(abs(mod(x,150.)-75.),7.) + step(1062.,p.y)*step(p.y,1070.);
  if(rail>0.){ c = vec3(.004,.004,.010) + vec3(.55,.24,.10)*smoothstep(1022.,1018.,p.y)*.5 + glowAt(p)*.3*smoothstep(1022.,1018.,p.y); }
  float sag = 26. + 44.*pow(sin(fract(x/640.)*3.14159),1.);
  float fadeX = smoothstep(760.,520.,p.x);
  c = mix(c, vec3(.004,.004,.010), smoothstep(2.2,.8,abs(p.y-sag))*fadeX);
  float cell = floor(x/80.); vec2 bc = vec2((cell+.5)*80., 26.+44.*sin(fract((cell+.5)*80./640.)*3.14159)+11.);
  float db = length(vec2(x,p.y)-bc);
  c += (vec3(3.2,1.6,.55)*smoothstep(8.5,5.,db) + vec3(1.,.5,.18)*exp(-db/15.)*.30*step(db,70.))*fadeX;
  o = vec4(c,1.);
}`;
const BLUR = `uniform sampler2D A; uniform vec2 R, D; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy/R; vec3 c=vec3(0); float s=0.; for(int i=-14;i<=14;i++){ float w=exp(-float(i*i)/72.); c+=textureLod(A,u+D*float(i)/R,0.).rgb*w; s+=w; } o=vec4(c/s,1.); }`;

// ───────────── 界面：三维里的一片片板子 ─────────────
const UI_V = `#version 300 es
precision highp float;
uniform vec3 C, cP, cX, cY, cZ; uniform vec2 Hs, shift; uniform float foc, tilt, scl, pad;
out vec2 l; out vec3 wp;
void main(){
  vec2 c = vec2(gl_VertexID&1, gl_VertexID>>1)*2.-1.;
  l = c*(Hs+pad);
  vec3 p = vec3(l.x*scl, l.y*scl*cos(tilt), l.y*scl*sin(tilt));
  wp = C + p;
  vec3 d = wp - cP; float z = dot(d,cZ);
  gl_Position = vec4(dot(d,cX)*foc/(16./9.) + shift.x*z, dot(d,cY)*foc + shift.y*z, 0., z);
}`;
const UI_F = `
uniform vec2 R, Hs; uniform float rad, al, mode, hot, scl; uniform vec3 C, col, flash; uniform sampler2D tex, blurT;
uniform vec4 SP[12], SQ[12]; uniform int ns;
in vec2 l; in vec3 wp; out vec4 o;
float rr(vec2 p, vec2 h, float r){ vec2 q=abs(p)-h+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);vec3 v=a*x;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(b*v,0.,1.);}
float shade(){                                   // 上面各层投下来的软影
  float m=1.;
  for(int j=0;j<ns;j++){
    float dz = SP[j].z - wp.z; if(dz<3.) continue;
    vec2 q = wp.xy + vec2(.34,-.52)*dz;           // 光从左上前方来
    float d = rr(q-SP[j].xy, SQ[j].xy, SP[j].w), s = 5.+dz*.20;
    m *= 1. - SQ[j].z*(.52 - min(dz,600.)*.0004)*smoothstep(s,-s,d);
  }
  return m;
}
void main(){
  float d = rr(l, Hs, rad), aa = max(fwidth(d), .7), cov = clamp(.5 - d/aa, 0., 1.);
  vec2 su = gl_FragCoord.xy/R;
  vec2 nr = normalize(vec2(dFdx(d), dFdy(d)) + 1e-6);
  float lit = max(dot(nr, normalize(vec2(-.5,.86))), 0.);
  if(mode<.5){                                   // 0 毛玻璃底板
    vec3 bg = pow(aces(texture(blurT, su).rgb*1.15), vec3(1./2.2));
    vec3 c = mix(bg, vec3(.045,.070,.145), .60);
    c += vec3(.10,.12,.20)*smoothstep(-.3,1.2,(l.y - l.x*.45)/Hs.y)*.55;
    c += .035*smoothstep(60.,0.,abs(l.x*.62 + l.y - 210.));                       // 玻璃上的一道反光
    c *= mix(1., shade(), .9);
    float rim = smoothstep(-3.2,-.4,d);
    c += rim*(.16 + .55*lit + .20*max(dot(nr,vec2(.8,-.6)),0.));
    c += flash*(.06 + .9*smoothstep(-30.,0.,d)*(.3+max(nr.x,0.)) + .08*smoothstep(-.2,1.,l.x/Hs.x));
    o = vec4(c,1.)*cov*al;
  } else if(mode<1.5){                           // 1 结构层的玻璃块
    vec3 c = col*(1. + .16*l.y/Hs.y);
    c *= shade();
    float rim = smoothstep(-2.6,-.4,d);
    float a = .86;
    c += rim*(.20 + .50*lit) + flash*(.05 + rim*.6);
    c = mix(c, vec3(1.,.8,.55), hot*.0);
    c += col*hot*1.6 + vec3(hot*.10);
    o = vec4(c*a,a)*cov*al;
  } else if(mode<2.5){                           // 2 内容（字和图）
    vec2 uv = l/(2.*Hs)*vec2(1,-1)+.5;
    vec4 t = texture(tex, uv, -.35);
    if(any(lessThan(uv,vec2(0)))||any(greaterThan(uv,vec2(1)))) t=vec4(0);
    t.rgb += flash*.10*t.a;
    o = t*al;
  } else if(mode<3.5){                           // 3 内容的投影
    vec2 uv = l/(2.*Hs)*vec2(1,-1)+.5;
    if(any(lessThan(uv,vec2(0)))||any(greaterThan(uv,vec2(1)))) discard;
    o = vec4(0,0,0, textureLod(tex, uv, 2.8+hot*2.4).a*al*.55);
  } else if(mode<4.5){                           // 4 主按钮
    vec3 c = col*(.90 + .26*l.y/Hs.y);
    c += vec3(.22,.14,.08)*smoothstep(-4.,Hs.y,l.y);
    float rim = smoothstep(-4.,-.6,d); c += rim*(.12+.55*lit);
    vec2 uv = l/(2.*Hs)*vec2(1,-1)+.5;
    vec4 t = texture(tex, uv, -.35); c = c*(1.-t.a) + t.rgb;
    c += hot*.45 + flash*.10;
    o = vec4(c,1.)*cov*al;
  } else if(mode<5.5){                           // 5 一层的边框：只在拆开时看得见
    float line = smoothstep(2.2,.6,abs(d+1.6));
    float a = (line*(.55+.45*lit) + cov*.035)*al;
    o = vec4(col*a, a);
  } else if(mode<6.5){                           // 6 发光圆环
    float r = length(l), w = min(rad*.10, 7.), a = smoothstep(w+2.,w-1.,abs(r-rad)) * al;
    a += smoothstep(rad,0.,r)*al*hot;
    o = vec4(col*a, a);
  } else if(mode<7.5){                           // 7 大片柔影
    float a = al*smoothstep(90.,-90.,rr(l, Hs, rad+40.));
    o = vec4(0,0,0,a);
  } else {                                       // 8 侧面厚度
    vec3 c = mix(vec3(.05,.09,.19), vec3(.45,.62,.95), lit*.7) + flash*.5;
    o = vec4(c,1.)*cov*al*.72*smoothstep(-16.,-5.,d);
  }
}`;

// ───────────── 界面上的字和图（按面板像素画，两倍分辨率）─────────────
function sheet(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
  const x = c.getContext('2d'); x.scale(2, 2); x.textBaseline = 'middle'; draw(x); return c;
}
const txt = (x, s, px, py, size, weight = 700, fill = '#fff', align = 'left', track = 0) => { x.font = `${weight} ${size}px ${FONT}`; x.letterSpacing = track + 'px'; x.textAlign = align; x.fillStyle = fill; x.fillText(s, px, py); };
function rrect(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }

function drawTitle(x) {
  txt(x, '河畔烟火', 4, 45, 62, 700, '#fff', 'left', 4);
  txt(x, '三号码头　周六 20:00', 312, 50, 36, 500, '#c3d0f0');
}
function drawWeather(x, done) {
  rrect(x, 2, 2, 316, 68, 34); x.fillStyle = done ? 'rgba(255,120,80,.22)' : 'rgba(120,235,180,.16)'; x.fill();
  x.beginPath(); x.arc(36, 36, 10, 0, 7); x.fillStyle = done ? '#ff8a5c' : '#7df0b6'; x.fill();
  txt(x, done ? '燃放中' : '风速 2 米/秒', 62, 37, 37, 700, done ? '#ffc4ad' : '#bff7da');
}
const PINS = [[160, 292], [352, 236], [508, 176]];
function drawMap(x) {
  x.save(); rrect(x, 0, 0, 630, 470, 24); x.clip();
  // 两岸街格
  x.strokeStyle = 'rgba(150,175,235,.16)'; x.lineWidth = 2;
  for (let i = -6; i < 18; i++) { x.beginPath(); x.moveTo(i * 58, 0); x.lineTo(i * 58 + 150, 470); x.stroke(); }
  for (let j = 0; j < 10; j++) { x.beginPath(); x.moveTo(0, j * 56 + 10); x.lineTo(630, j * 56 - 60); x.stroke(); }
  // 河
  const river = () => { x.beginPath(); x.moveTo(-20, 290); x.bezierCurveTo(150, 190, 260, 300, 390, 190); x.bezierCurveTo(470, 120, 540, 110, 660, 70); x.lineTo(660, 215); x.bezierCurveTo(560, 240, 500, 250, 440, 300); x.bezierCurveTo(300, 420, 150, 320, -20, 420); x.closePath(); };
  river(); const g = x.createLinearGradient(0, 100, 0, 420); g.addColorStop(0, '#2f6fc4'); g.addColorStop(1, '#17418a'); x.fillStyle = g; x.fill();
  x.strokeStyle = '#7db8ff'; x.lineWidth = 3; x.stroke();
  x.strokeStyle = 'rgba(190,220,255,.35)'; x.lineWidth = 2.5; x.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const px = 20 + hash(i, 1) * 600, py = 335 - px * 0.34 + (hash(i, 2) - 0.5) * 70; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 16 + hash(i, 3) * 16, py - 4); x.stroke(); }
  // 桥
  x.strokeStyle = '#dbe6ff'; x.lineWidth = 9; x.beginPath(); x.moveTo(236, 165); x.lineTo(292, 395); x.stroke();
  // 观众区
  rrect(x, 356, 362, 236, 72, 16); x.fillStyle = 'rgba(255,255,255,.10)'; x.fill();
  txt(x, '观礼台', 474, 399, 40, 700, '#e6ecff', 'center', 4);
  txt(x, '清水河', 36, 380, 37, 500, '#d4e4ff', 'left', 8);
  x.restore();
  // 三条船
  PINS.forEach(([px, py], i) => {
    x.beginPath(); x.arc(px, py, 30, 0, 7); x.fillStyle = SHELLS[i].hex; x.fill();
    x.lineWidth = 5; x.strokeStyle = '#fff'; x.stroke();
    txt(x, String(i + 1), px, py + 2, 36, 800, '#14203f', 'center');
  });
}
function drawRow(x, s, done) {
  x.save(); x.translate(56, 68);
  x.strokeStyle = s.hex; x.fillStyle = s.hex; x.lineCap = 'round';
  if (s.kind === 0) for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; x.lineWidth = 5; x.beginPath(); x.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); x.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); x.stroke(); }
  if (s.kind === 1) for (let i = -3; i <= 3; i++) { x.lineWidth = 4.5; x.beginPath(); x.moveTo(0, -26); x.quadraticCurveTo(i * 13, -30 + Math.abs(i) * 3, i * 12, 30 - Math.abs(i) * 4); x.stroke(); }
  if (s.kind === 2) { x.lineWidth = 0; for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; x.beginPath(); x.arc(Math.cos(a) * 32, Math.sin(a) * 19 - Math.cos(a) * 8, 4.6, 0, 7); x.fill(); } x.beginPath(); x.arc(0, 0, 7, 0, 7); x.fill(); }
  x.restore();
  txt(x, s.name, 118, 49, 50, 700, '#fff', 'left', 6);
  txt(x, s.sub, 118, 104, 36, 500, '#c3d0f0');
  if (done) { x.strokeStyle = s.hex; x.lineWidth = 8; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(346, 68); x.lineTo(362, 86); x.lineTo(394, 50); x.stroke(); }
}
function drawStat(x) {
  [['烟花', '52 发'], ['时长', '6 分钟'], ['观礼', '320 人']].forEach(([k, v], i) => {
    txt(x, k, 8 + i * 190, 23, 37, 500, '#a9bae6');
    txt(x, v, 8 + i * 190, 79, 48, 700, '#fff');
  });
}
function drawBtn(x, fired) {
  if (!fired) {
    x.save(); x.translate(146, 66);
    x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, r = i % 2 ? 10 : (i % 4 ? 22 : 32); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill();
    x.restore();
    txt(x, '点火', 318, 70, 76, 800, '#fff', 'center', 18);
  } else txt(x, '已点火', 236, 70, 68, 800, '#fff', 'center', 12);
}
function drawHand(x) {                            // 鼠标指针
  x.translate(20, 14); x.lineJoin = 'round';
  x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 92); x.lineTo(23, 72); x.lineTo(39, 108); x.lineTo(57, 100); x.lineTo(41, 66); x.lineTo(71, 64); x.closePath();
  x.fillStyle = '#fff'; x.fill(); x.lineWidth = 6; x.strokeStyle = '#111a36'; x.stroke();
}

// ───────────── 版面与时间 ─────────────
const at = (x, y, w, h) => ({ x: x + w / 2 - PW / 2, y: PH / 2 - y - h / 2, w, h });   // 面板左上角坐标 → 世界坐标
const L = {
  title: at(52, 36, 740, 92), weather: at(812, 46, 320, 72),
  head: at(50, 140, 1080, 6),
  map: at(50, 172, 630, 470),
  rows: [0, 1, 2].map((i) => at(710, 172 + i * 162, 420, 146)),
  statBox: at(50, 668, 590, 118), stat: at(78, 674, 560, 108),
  btnBox: at(662, 668, 468, 118), btn: at(662, 668, 468, 126),
};
let G, P, T, buf;

function upload(canvas) {
  const g = G.g, tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, canvas);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  g.generateMipmap(g.TEXTURE_2D);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
  return { tex, kind: g.TEXTURE_2D };
}

// 一个部件飞到位：从前上方斜着落下来，略过头再收住
function fly(t, a, dz = 520, dy = -110, tilt = -0.55, f = 2.3) {
  const p = spring(t - a, f, 0.74);
  return { dz: dz * (1 - p), dy: dy * (1 - p), tilt: tilt * (1 - p), al: seg(t, a, a + 0.14, ease.linear) };
}

export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [
    { id: '组装', from: 0, to: 2.75, what: '底板、结构、内容、主按钮按顺序装到空中', view: '主角', hero: '控制台，占画面高八成', cam: '横移', why: '斜着看才看得出层' },
    { id: '合拢', from: 2.75, to: 3.66, what: '四层压成一块，指针移到点火键', view: '细节', hero: '控制台', cam: '快推', why: '转到正面好读' },
    { id: '放烟火', from: 3.66, to: DUR, what: '按下点火，三条船依次升空开花，清单逐条打勾', view: '全场', hero: '控制台和烟花', cam: '停', why: '按钮有了结果' },
  ],
  events: [{ t: 0.1, what: '底板升起' }, { t: 0.66, what: '结构落位' }, { t: 1.3, what: '内容落位' }, { t: 2.62, what: '主按钮砸下' }, { t: PRESS, what: '按下' }, { t: 4.36, what: '第一发' }, { t: 5.18, what: '第三发' }],
  async load() {
    await Promise.all([500, 700, 800].map((w) => document.fonts.load(`${w} 40px "HarmonyOS Sans SC"`, '河畔烟火点已')));
    G = gl(W, H);
    P = { fw: G.program(FW_F, FW_V), scene: G.program(SCENE), blur: G.program(BLUR), ui: G.program(UI_F, UI_V) };
    buf = { fw: G.target(), sc: G.target(), a: G.target(W / 4, H / 4), b: G.target(W / 4, H / 4) };
    T = {
      title: upload(sheet(740, 92, drawTitle)), w0: upload(sheet(320, 72, (x) => drawWeather(x, false))), w1: upload(sheet(320, 72, (x) => drawWeather(x, true))),
      map: upload(sheet(630, 470, drawMap)), stat: upload(sheet(560, 108, drawStat)),
      rows: SHELLS.map((s) => [upload(sheet(420, 146, (x) => drawRow(x, s, false))), upload(sheet(420, 146, (x) => drawRow(x, s, true)))]),
      b0: upload(sheet(468, 126, (x) => drawBtn(x, false))), b1: upload(sheet(468, 126, (x) => drawBtn(x, true))),
      hand: upload(sheet(110, 140, drawHand)),
    };
  },
  shutter: (t) => (t < 2.9 ? 12 : t < 3.45 || (t > 3.7 && t < 5.4) ? 6 : 3),
  draw(ctx, t) {
    const g = G.g;
    // ── 烟花与河景 ──
    const L3 = SHELLS.map((s) => { const a = t - s.at; return a < 0 ? [0, 0, 0] : s.col.map((v) => v * (1.5 * Math.exp(-a * 5) + 0.75 * Math.exp(-a * 0.9))); });
    for (const s of ENCORE) { const a = t - s.at; if (a >= 0) s.col.forEach((v, n) => { L3[s.lamp][n] += v * (1.1 * Math.exp(-a * 5) + 0.6 * Math.exp(-a * 0.9)); }); }
    G.pass(P.fw, buf.fw, {}, (g) => {
      g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
      const u = (n) => g.getUniformLocation(P.fw.p, n);
      SKY.forEach((s, i) => {
        const rise = t >= s.go && t < s.at ? (t - s.go) / (s.at - s.go) : 0;
        if (!rise && t < s.at) return;
        g.uniform2f(u('C'), ...s.c); g.uniform2f(u('From'), s.from, 800); g.uniform1f(u('Rr'), s.r); g.uniform1f(u('age'), t - s.at);
        g.uniform1f(u('kind'), s.kind); g.uniform1f(u('seed'), i + 1); g.uniform1f(u('rise'), rise); g.uniform3f(u('col'), ...s.col);
        g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, 420);
      });
      g.disable(g.BLEND);
    });
    const yaw = keys(t, [[0, -0.50], [0.7, -0.60, ease.glide], [2.7, -0.50, ease.glide], [3.42, -0.13, ease.glide], [DUR, -0.075, ease.linear]]);
    const pit = keys(t, [[0, 0.15], [2.7, 0.11], [3.42, 0.02, ease.glide]]);
    const dist = keys(t, [[0, 2290], [2.7, 2260], [3.42, 2085, ease.glide], [DUR, 2115, ease.linear]]);
    const par = Math.sin(yaw) + 0.3;                                            // 背景跟着机位错开
    G.pass(P.scene, buf.sc, { T: t, par, F: buf.fw, L0: L3[0], L1: L3[1], L2: L3[2], C0: SHELLS[0].c, C1: SHELLS[1].c, C2: SHELLS[2].c });
    G.pass(P.blur, buf.a, { A: buf.sc, D: [1.6, 0] }); G.pass(P.blur, buf.b, { A: buf.a, D: [0, 1.6] }); G.pass(P.blur, buf.a, { A: buf.b, D: [2.6, 0] }); G.pass(P.blur, buf.b, { A: buf.a, D: [0, 2.6] });
    G.finish(buf.sc, { t, exposure: 1.18, bloom: 0.42, cut: 0.9, vignette: 0.42, grain: 0.018, fade: 0.7 + 0.3 * seg(t, 0, 0.25) });

    // ── 界面 ──
    const eye = [dist * Math.sin(yaw) * Math.cos(pit), dist * Math.sin(pit), dist * Math.cos(yaw) * Math.cos(pit)];
    const cam = lens(eye, [0, 0, 60], 30);
    const shift = [keys(t, [[0, -0.37], [2.7, -0.36], [3.42, -0.285, ease.glide]]), keys(t, [[0, 0.04], [3.42, 0.03]])];
    const gap = keys(t, [[0, 1], [2.78, 1], [2.92, 1.07, ease.glide], [3.34, 0, ease.move]]);       // 1 拆开 0 合拢，合拢前先松一下
    const z1 = 12 + gap * 140, z2 = 18 + gap * 252, z3 = 30 + gap * 405;
    const lock = t > 3.32 ? Math.exp(-(t - 3.32) * 7) * 0.34 : 0;            // 四层扣上那一下
    const flash = [0, 1, 2].map((k) => Math.min(0.5, (L3[0][k] + L3[1][k] + L3[2][k]) * 0.16) + lock * [0.7, 0.85, 1][k]);
    const pf = fly(t, 0.08, -260, -620, 0.9, 1.7);                              // 底板先从下面翻上来
    const hit = t - 2.62, shake = hit > 0 ? Math.exp(-hit * 11) * Math.sin(hit * 55) : 0;
    const press = seg(t, PRESS - 0.09, PRESS, ease.leave) * (1 - 0.65 * seg(t, PRESS + 0.1, PRESS + 0.34, ease.arrive));
    const fired = t >= PRESS;

    const items = [], casters = [];
    // o: {x,y,w,h} 世界版面；z；mode；额外参数
    const put = (o, z, mode, ex = {}) => {
      const it = { C: [o.x + (ex.dx || 0), o.y + (ex.dy || 0), z + (ex.dz || 0)], Hs: [o.w / 2, o.h / 2], mode, al: ex.al ?? 1, rad: ex.rad ?? 20, col: ex.col || [1, 1, 1], tex: ex.tex || T.map, hot: ex.hot || 0, scl: ex.scl || 1, tilt: ex.tilt || 0, pad: ex.pad ?? 3, ord: ex.ord ?? z + (ex.dz || 0) };
      if (it.al > 0.002) items.push(it);
      if (ex.cast && it.al > 0.01) casters.push(it);
    };
    const slab = (o, z, mode, ex, depth, n) => { for (let i = n; i >= 1; i--) put(o, z - (depth * i) / n, 8, { ...ex, cast: false, ord: (ex.ord ?? z + (ex.dz || 0)) - 0.5 - i * 0.05 }); put(o, z, mode, ex); };

    const plate = { x: 0, y: 0, w: PW, h: PH };
    const sink = -14 * shake;
    put({ x: 26, y: -34, w: PW, h: PH }, -70, 7, { al: 0.34 * pf.al, rad: 40, pad: 100, dy: pf.dy, tilt: pf.tilt, ord: -999 });
    slab(plate, sink, 0, { ...pf, rad: 38, ord: -500 }, 26, 9);

    // 三张“层框”：拆开时标出结构层、内容层、操作层各在哪个高度
    const sheetA = (a) => seg(t, a, a + 0.3) * gap * 0.75;
    put(plate, z1, 5, { al: sheetA(0.62), rad: 38, col: [0.55, 0.75, 1], ord: z1 - 4, dz: (1 - seg(t, 0.55, 1.0, ease.arrive)) * 180 });
    put(plate, z2, 5, { al: sheetA(1.22), rad: 38, col: [0.72, 0.9, 1], ord: z2 - 4, dz: (1 - seg(t, 1.15, 1.6, ease.arrive)) * 180 });
    put(plate, z3, 5, { al: sheetA(2.1) * 0.9, rad: 38, col: [1, 0.66, 0.5], ord: z3 - 4, dz: (1 - seg(t, 2.05, 2.5, ease.arrive)) * 180 });

    // 结构层
    const tileC = [0.105, 0.155, 0.31];
    slab(L.head, z1, 1, { ...fly(t, 0.62), col: [0.55, 0.68, 0.95], rad: 3, cast: true }, 7, 3);
    slab(L.map, z1, 1, { ...fly(t, 0.72), col: [0.055, 0.095, 0.22], rad: 26, cast: true }, 10, 4);
    L.rows.forEach((r, i) => {
      const k = t - SHELLS[i].at, lit = k > 0 ? Math.exp(-k * 3.2) * 0.2 + 0.05 : 0;
      slab(r, z1, 1, { ...fly(t, 0.84 + i * 0.1), col: k > 0 ? tileC.map((v, n) => lerp(v, SHELLS[i].col[n], 0.16)) : tileC, rad: 24, cast: true, hot: lit }, 12, 4);
    });
    slab(L.statBox, z1, 1, { ...fly(t, 1.1), col: [0.07, 0.11, 0.24], rad: 22, cast: true }, 9, 3);
    put(L.btnBox, z1, 5, { ...fly(t, 1.14), al: fly(t, 1.14).al * 0.9, col: [1, 0.55, 0.42], rad: 30 });

    // 内容层
    const content = (o, tex, a, ex = {}) => {
      const f = fly(t, a, 420, -90, -0.5, 2.4), sh = 6 + gap * 110;
      put(o, z1 + 0.5, 3, { tex, al: f.al * (ex.al ?? 1) * (1 - 0.55 * gap), dx: 0.3 * sh, dy: -0.46 * sh + f.dy, ord: z1 + 0.6, hot: gap });
      put(o, z2, 2, { tex, ...f, al: f.al * (ex.al ?? 1) });
    };
    content(L.title, T.title, 1.22);
    const wx = seg(t, PRESS, PRESS + 0.15);
    content(L.weather, T.w0, 1.32, { al: 1 - wx }); if (wx > 0) content(L.weather, T.w1, 1.32, { al: wx });
    content(L.map, T.map, 1.42);
    L.rows.forEach((r, i) => { const done = seg(t, SHELLS[i].at, SHELLS[i].at + 0.12); content(r, T.rows[i][done > 0.5 ? 1 : 0], 1.60 + i * 0.13); });
    content(L.stat, T.stat, 2.0);

    // 点火后地图上的三个船位依次发光
    SHELLS.forEach((s, i) => {
      const k = t - s.go; if (k < 0) return;
      const px = L.map.x - L.map.w / 2 + PINS[i][0], py = L.map.y + L.map.h / 2 - PINS[i][1];
      for (let n = 0; n < 2; n++) { const u = ((k - n * 0.2) * 1.5) % 1; if (k - n * 0.2 > 0 && k - n * 0.2 < 1.0) put({ x: px, y: py, w: 180, h: 180 }, z2 + 1, 6, { rad: 32 + 52 * u, al: 1 - u, col: s.col.map((v) => Math.min(1, v + 0.15)), ord: z2 + 2 }); }
    });

    // 操作层：主按钮。先在高处亮相、往后一收，再砸进座里
    if (t > 2.08) {
      const app = seg(t, 2.08, 2.34, ease.arrive);
      const lift = keys(t, [[2.08, 260], [2.34, 90, ease.arrive], [2.5, 150, ease.glide], [2.62, 0, ease.leave], [2.72, 26, ease.arrive], [2.84, 0, ease.move]]);
      const bz = z3 + lift - press * 16 - (1 - gap) * 0;
      const glowUp = (1 - gap) * (t < PRESS ? 0.5 + 0.5 * Math.sin((t - 3.3) * 14) : 0);
      put({ x: L.btnBox.x, y: L.btnBox.y, w: L.btnBox.w + 16, h: L.btnBox.h + 16 }, z1 + 2, 7, { al: 0.0 });
      slab(L.btnBox, bz, 4, { al: app, rad: 30, col: fired ? [0.93, 0.36, 0.14] : [1.0, 0.27, 0.16], tex: fired ? T.b1 : T.b0, cast: true, scl: 1 - 0.035 * press + 0.03 * glowUp, dy: (1 - app) * -60 + lift * 0.34, tilt: -(1 - app) * 0.5, hot: fired ? Math.exp(-(t - PRESS) * 7) * 0.9 : 0 }, 24, 7);
    }
    // 砸下和按下各有一圈波纹
    const ring = (t0, rmax, col, z) => { const k = (t - t0) / 0.55; if (k > 0 && k < 1) put({ x: L.btnBox.x, y: L.btnBox.y, w: rmax * 2.4, h: rmax * 2.4 }, z, 6, { rad: 40 + rmax * ease.arrive(k), al: (1 - k) ** 1.5, col, ord: z + 5 }); };
    ring(2.62, 250, [1, 0.6, 0.45], z3 - 6); ring(PRESS, 300, [1, 0.85, 0.65], z3 + 6);

    // 指针
    if (t > 2.95 && t < 5.3) {
      const hx = keys(t, [[2.95, 720], [3.52, L.btnBox.x + 96, ease.glide], [PRESS + 0.45, L.btnBox.x + 96], [5.2, 760, ease.move]]);
      const hy = keys(t, [[2.95, -560], [3.52, L.btnBox.y - 22, ease.glide], [PRESS + 0.45, L.btnBox.y - 22], [5.2, -640, ease.move]]);
      const s = 1 - 0.13 * press, o = { x: hx + 35, y: hy - 56, w: 110, h: 140 }, z = z3 + 46 - press * 30;
      put(o, z3 + 2, 3, { tex: T.hand, dx: 22 - press * 14, dy: -30 + press * 20, al: 0.8, ord: 2000 });
      put(o, z, 2, { tex: T.hand, scl: s, ord: 2001, al: seg(t, 2.95, 3.1) });
    }

    items.sort((a, b) => a.ord - b.ord);
    const SP = new Float32Array(48), SQ = new Float32Array(48);
    casters.slice(0, 12).forEach((c, i) => { SP.set([c.C[0], c.C[1], c.C[2], c.rad], i * 4); SQ.set([c.Hs[0] * c.scl, c.Hs[1] * c.scl, c.al, 0], i * 4); });
    G.pass(P.ui, null, { ...cam, shift, blurT: buf.b, flash }, (g) => {
      const U = P.ui.u, loc = (n) => U[n]?.at ?? null;
      g.uniform4fv(g.getUniformLocation(P.ui.p, 'SP[0]'), SP); g.uniform4fv(g.getUniformLocation(P.ui.p, 'SQ[0]'), SQ);
      g.uniform1i(loc('ns'), Math.min(12, casters.length));
      g.uniform1i(loc('tex'), 1); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      for (const it of items) {
        g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, it.tex.tex);
        g.uniform3fv(loc('C'), it.C); g.uniform2fv(loc('Hs'), it.Hs); g.uniform3fv(loc('col'), it.col);
        for (const k of ['mode', 'al', 'rad', 'hot', 'scl', 'tilt', 'pad']) g.uniform1f(loc(k), it[k]);
        g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
      }
      g.disable(g.BLEND); g.activeTexture(g.TEXTURE0);
    });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
