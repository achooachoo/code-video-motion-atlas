// 136 胶片颗粒与机门抖动：一段手工上色的老胶片，蒸汽火车进站。片门钉死不动，画面在里面晃；
// 中途胶片滑了一格，分格线和齿孔滚过去，又被卡回原位。
import { keys, ease, clamp, hash, noise } from '/kit/lib.js';
import { studio } from '/film/studio.js';

const W = 1920, H = 1080, FPS = 24, DUR = 7.0;
const SAMPLES = 24, STOP = 5.7;

const BODY = `
uniform float tz, wa, wave;
vec2 loco(vec3 p){
  vec3 q=p-vec3(0,0,tz);
  float b=sdBox(q-vec3(0,3.,-19.),vec3(2.2,3.,19.6));
  if(b>.6) return vec2(b,6.);
  vec2 r=vec2(sdCyl(vec3(q.x,q.z+3.4,q.y-2.85),1.28,2.7)-.04,6.);
  r=U(r,vec2(sdCyl(vec3(q.x,q.z+.62,q.y-2.85),1.36,.14)-.05,6.));
  r=U(r,vec2(sdTorus(vec3(q.x,q.z+.4,q.y-2.85),.86,.07),7.));
  r=U(r,vec2(min(sdRBox(q-vec3(0,2.85,-.38),vec3(.55,.07,.05),.03),length(q-vec3(0,2.85,-.36))-.16),7.));
  float ch=sdCyl(q-vec3(0,4.6,-1.3),.34+.1*smoothstep(.2,.7,q.y-4.6),.7)-.03;
  ch=min(ch,sdCyl(q-vec3(0,5.35,-1.3),.58,.1)-.04);
  r=U(r,vec2(ch,6.));
  r=U(r,vec2(min(sdCyl(vec3(q.x,q.z+2.6,q.y-2.85),1.36,.08)-.03, sdCyl(vec3(q.x,q.z+4.6,q.y-2.85),1.36,.08)-.03),7.));
  r=U(r,vec2(sdEll(q-vec3(0,4.15,-3.6),vec3(.55,.62,.55)),7.));
  r=U(r,vec2(sdRBox(q-vec3(0,3.3,-7.3),vec3(1.72,1.75,1.25),.12),6.));
  r=U(r,vec2(sdRBox(q-vec3(0,5.18,-7.3),vec3(1.9,.14,1.5),.1),6.));
  r=U(r,vec2(sdRBox(vec3(abs(q.x)-.92,q.y-4.25,q.z+6.03),vec3(.38,.42,.04),.08),12.));
  r=U(r,vec2(sdRBox(vec3(abs(q.x)-1.5,q.y-1.82,q.z+3.9),vec3(.3,.1,4.),.03),6.));
  r=U(r,vec2(sdRBox(q-vec3(0,1.42,-.12),vec3(1.78,.34,.18),.05),8.));
  vec3 bf=vec3(abs(q.x)-1.18,q.y-1.42,q.z-.3);
  r=U(r,vec2(min(sdCyl(vec3(bf.x,bf.z,bf.y),.13,.3), sdCyl(vec3(bf.x,bf.z-.32,bf.y),.34,.07)-.02),7.));
  vec3 cg=q-vec3(0,.62,.05);
  cg.z-=(-cg.y)*.55;
  float bars=max(sdBox(cg,vec3(1.45,.44,.07)), (abs(fract(q.x/.34)-.5)-.2)*.34);
  bars=min(bars,sdRBox(q-vec3(0,.2,.3),vec3(1.55,.08,.14),.03));
  r=U(r,vec2(bars,8.));
  r=U(r,vec2(sdRBox(q-vec3(0,4.52,-.62),vec3(.34,.34,.26),.05),7.));
  r=U(r,vec2(sdCyl(vec3(q.x,q.z+.33,q.y-4.52),.23,.05),10.));
  vec3 w=vec3(abs(q.x)-1.3,q.y-1.02,q.z);
  float wz=w.z+3.1; wz-=2.1*clamp(floor(wz/2.1+.5),-1.,1.);
  r=U(r,vec2(sdCyl(vec3(w.y,w.x,wz),.98,.11)-.03,9.));
  r=U(r,vec2(sdRBox(vec3(abs(q.x)-1.5,q.y-1.02-.36*sin(wa),q.z+3.1-.36*cos(wa)),vec3(.05,.09,2.2),.03),7.));
  r=U(r,vec2(sdRBox(q-vec3(0,1.6,-4.2),vec3(.9,.45,4.1),.08),6.));
  float cz=q.z+17.5; float k=clamp(floor(cz/9.+.5),-2.,0.); cz-=9.*k;
  float car=sdRBox(vec3(q.x,q.y-3.1,cz),vec3(1.7,1.55,4.2),.18);
  car=min(car,sdRBox(vec3(q.x,q.y-4.78,cz),vec3(1.5,.22,4.35),.2));
  r=U(r,vec2(car,11.));
  float wx=cz; wx-=1.55*clamp(floor(wx/1.55+.5),-2.,2.);
  r=U(r,vec2(sdRBox(vec3(abs(q.x)-1.69,q.y-3.55,wx),vec3(.05,.5,.52),.05),12.));
  vec3 cw=vec3(abs(q.x)-1.25,q.y-.62,abs(cz)-2.9);
  r=U(r,vec2(sdCyl(vec3(cw.y,cw.x,cw.z),.6,.1),6.));
  return r;
}
vec2 figure(vec3 p, float kind){
  float legs=sdCap(vec3(abs(p.x)-.13,p.y,p.z),vec3(0,.05,0),vec3(0,.95,0),.1);
  vec2 r=vec2(legs,13.);
  if(kind>.5&&kind<1.5){ float sk=sdCyl(p-vec3(0,.72,0),.48-.28*clamp(p.y/1.4,0.,1.),.68); r=U(r,vec2(sk*.85,14.)); }
  r=U(r,vec2(sdCap(p,vec3(0,1.05,0),vec3(0,1.72,0),.27),13.));
  r=U(r,vec2(length(p-vec3(0,2.17,0))-.2,15.));
  float hat=min(sdCyl(p-vec3(0,2.34,0),.32,.03),sdCyl(p-vec3(0,2.5,0),.19,kind<.5?.18:.1));
  r=U(r,vec2(hat,13.));
  float a=kind>1.5?2.3+.45*sin(wave):.22;
  r=U(r,vec2(sdCap(p,vec3(.3,1.68,0),vec3(.3+.62*sin(a),1.68-.62*cos(a),.05),.09),13.));
  r=U(r,vec2(sdCap(p,vec3(-.3,1.68,0),vec3(-.42,1.05,.05),.09),13.));
  return r;
}
vec2 map(vec3 p){
  vec2 r=vec2(p.y,1.);
  float plat=sdBox(p-vec3(-9.4,.5,-30.),vec3(7.,.5,60.));
  r=U(r,vec2(plat,2.));
  r=U(r,vec2(sdBox(p-vec3(-2.55,1.0,-30.),vec3(.14,.03,60.)),3.));
  float sz=fract(p.z/1.05)*1.05-.52;
  r=U(r,vec2(sdBox(vec3(p.x,p.y-.06,sz),vec3(1.75,.08,.17)),4.));
  r=U(r,vec2(sdBox(vec3(abs(p.x)-1.25,p.y-.22,p.z+30.),vec3(.06,.1,60.)),5.));
  r=U(r,loco(p));
  float lk=clamp(floor((p.z+4.)/11.+.5),-4.,0.); float lz=p.z+4.-11.*lk;
  float post=sdCyl(vec3(p.x+7.3,p.y-3.,lz),.09,2.1);
  post=min(post,sdCyl(vec3(p.x+7.3,p.y-1.25,lz),.2,.25));
  r=U(r,vec2(post,6.));
  r=U(r,vec2(sdRBox(vec3(p.x+7.3,p.y-5.35,lz),vec3(.24,.3,.24),.04),10.));
  r=U(r,vec2(sdCyl(vec3(p.x+7.3,p.y-5.74,lz),.34,.07),6.));
  vec3 f1=p-vec3(-4.3,1.,-6.5); if(sdBox(f1-vec3(0,1.4,0),vec3(.9,1.5,.7))<.5) r=U(r,figure(f1,0.)); else r.x=min(r.x,sdBox(f1-vec3(0,1.4,0),vec3(.9,1.5,.7)));
  vec3 f2=p-vec3(-5.4,1.,-8.4); if(sdBox(f2-vec3(0,1.4,0),vec3(.9,1.5,.7))<.5) r=U(r,figure(f2,1.)); else r.x=min(r.x,sdBox(f2-vec3(0,1.4,0),vec3(.9,1.5,.7)));
  vec3 f3=(p-vec3(-3.45,1.,-3.4))/.72; if(sdBox(f3-vec3(0,1.6,0),vec3(1.1,1.8,.8))<.5){ vec2 c=figure(f3,2.); r=U(r,vec2(c.x*.72,c.y)); } else r.x=min(r.x,sdBox(f3-vec3(0,1.6,0),vec3(1.1,1.8,.8))*.72);
  vec3 t=p-vec3(-5.9,1.,-.2);
  float trunk=sdRBox(t-vec3(0,.42,0),vec3(.75,.42,.45),.09);
  trunk=min(trunk,sdRBox(t-vec3(.1,1.08,0),vec3(.55,.24,.36),.08));
  r=U(r,vec2(trunk,17.));
  r=U(r,vec2(sdBox(vec3(abs(t.x)-.45,t.y-.42,t.z),vec3(.07,.44,.47)),7.));
  float tk=clamp(floor((p.z+6.)/4.6+.5),-16.,0.); float tzz=p.z+6.-4.6*tk;
  float h=fract(tk*.37+.2);
  vec3 tr=vec3(p.x-8.5-3.*h,p.y-2.6-1.4*h,tzz);
  float tree=sdEll(tr,vec3(1.9,2.3,2.))+.22*(vn(p.xy*2.3+p.z)-.5);
  r=U(r,vec2(tree*.6,16.));
  r=U(r,vec2(sdCyl(vec3(tr.x,p.y-1.,tzz),.18,1.2),4.));
  return r;
}
Mat material(float id, vec3 p, inout vec3 n){
  Mat m=Mat(vec3(.3),.9,0.,vec3(0));
  if(id<1.5) m.alb=vec3(.24,.2,.16)*(.6+.8*vn(p.xz*9.))*(.8+.4*fb(p.xz*.7));
  else if(id<2.5){ vec2 g=p.xz*vec2(1.,.55); float joint=min(abs(fract(g.x)-.5),abs(fract(g.y)-.5)); m.alb=vec3(.33,.29,.24)*(.85+.3*h21(floor(g)))*(.7+.3*smoothstep(.0,.04,.5-max(abs(fract(g.x)-.5),abs(fract(g.y)-.5))))*(.9+.2*vn(p.xz*14.)); if(p.y<.95) m.alb*=.5; }
  else if(id<3.5) m.alb=vec3(.8,.77,.68);
  else if(id<4.5) m.alb=vec3(.12,.07,.04)*(.7+.6*vn(p.xz*vec2(3.,30.)));
  else if(id<5.5) m=Mat(vec3(.6,.58,.55),.25,1.,vec3(0));
  else if(id<6.5) m=Mat(vec3(.026,.025,.028),.3,0.,vec3(0));
  else if(id<7.5) m=Mat(vec3(.85,.66,.34),.3,1.,vec3(0));
  else if(id<8.5) m=Mat(vec3(.72,.03,.015),.4,0.,vec3(0));
  else if(id<9.5){ vec3 q=p-vec3(0,0,tz); float wz=q.z+3.1; wz-=2.1*clamp(floor(wz/2.1+.5),-1.,1.); vec2 c=vec2(wz,q.y-1.02); float rr=length(c), an=atan(c.y,c.x)+wa;
    float spoke=step(.55,abs(sin(an*6.))); float rim=step(.8,rr)+step(rr,.24); m=Mat(mix(mix(vec3(.02),vec3(.6,.03,.015),spoke),vec3(.45),step(.9,rr)),.4,0.,vec3(0)); if(rim>.5&&rr<.9) m.alb=vec3(.6,.03,.015); }
  else if(id<10.5) m=Mat(vec3(.1),.15,0.,vec3(3.4,2.1,.7));
  else if(id<11.5){ float panel=step(.06,abs(fract((p.z-tz)*.645)-.5))*step(.05,abs(p.y-2.55)); m=Mat(mix(vec3(.45,.32,.16),vec3(.11,.15,.09),panel),.35,0.,vec3(0)); }
  else if(id<12.5) m=Mat(vec3(.02,.025,.03),.06,0.,vec3(0));
  else if(id<13.5) m.alb=vec3(.045,.04,.045);
  else if(id<14.5) m.alb=vec3(.5,.45,.4);
  else if(id<15.5) m=Mat(vec3(.6,.38,.27),.7,0.,vec3(0));
  else if(id<16.5) m.alb=vec3(.09,.14,.06)*(.5+1.1*vn(p.xy*4.+p.z*3.));
  else m=Mat(vec3(.22,.09,.03),.45,0.,vec3(0));
  float far=smoothstep(14.,80.,length(p.xz-vec2(-3.,6.)));
  m.alb*=1.-far; m.emit+=vec3(1.05,1.02,.98)*far*.9;
  return m;
}
vec3 sky(vec3 rd){
  vec3 c=mix(vec3(1.25,1.2,1.12),vec3(.42,.52,.72),smoothstep(0.,.45,rd.y));
  vec2 u=rd.xz/max(rd.y+.12,.08);
  float cl=smoothstep(.48,.85,fb(u*1.3+vec2(3.,1.))+.35*fb(u*4.)-.15);
  c=mix(c,vec3(1.6,1.52,1.42),cl*smoothstep(0.,.1,rd.y));
  float ridge=.055+.05*fb(vec2(atan(rd.x,-rd.z)*4.,2.))+.012*vn(vec2(atan(rd.x,-rd.z)*40.,7.));
  c=mix(c,vec3(.5,.52,.5),step(rd.y,ridge));
  return c;
}
vec3 LDIR(){ return normalize(vec3(-.55,.62,.55)); }
vec3 SUNC(){ return vec3(3.2,2.9,2.45); }
vec3 AMBC(){ return vec3(.7,.75,.85); }
vec3 BOUNCE(){ return vec3(.4,.32,.24); }
`;

const COLOR = `void main(){ vec2 u=gl_FragCoord.xy/R; o=vec4(tone(texture(A,u).rgb),1.); }`;
// 胶片：泛黄单色加手工上色（红、琥珀保留），颗粒每帧都换
const FILM = `
uniform float gain, frameId; uniform sampler2D F;
float g1(vec2 p){ uvec2 q=uvec2(p); uint h=q.x*1597334673u^q.y*3812015801u; h=(h^(h>>15u))*2246822519u; return float(h^(h>>13u))/4294967295.; }
void main(){
  vec2 u=gl_FragCoord.xy/R;
  vec3 c=texture(F,vec2(u.x,1.-u.y)).rgb;
  c=c*.6+.1*(texture(F,vec2(u.x,1.-u.y)+vec2(1.5,0)/R).rgb+texture(F,vec2(u.x,1.-u.y)-vec2(1.5,0)/R).rgb+texture(F,vec2(u.x,1.-u.y)+vec2(0,1.5)/R).rgb+texture(F,vec2(u.x,1.-u.y)-vec2(0,1.5)/R).rgb);
  float l=dot(c,vec3(.3,.55,.15));
  l=smoothstep(-.03,.97,l);
  vec3 sep=mix(vec3(.11,.065,.035),vec3(1.,.93,.76),pow(l,1.05));
  float tint=clamp((c.r-max(c.g,c.b*1.05)-.12)*3.,0.,1.);
  sep=mix(sep,c*vec3(1.08,.96,.82),tint*.9);
  vec2 cell=floor(gl_FragCoord.xy/2.2)+vec2(mod(frameId*131.,997.),mod(frameId*71.,613.));
  float n=g1(cell)+g1(cell+37.)-1.;
  float blot=g1(floor(gl_FragCoord.xy/7.)+vec2(frameId*17.,frameId*29.))-.5;
  sep+=(n*.17+blot*.05)*(1.1-abs(l-.45));
  float v=length((u-.5)*vec2(1.25,1.45));
  sep*=gain*(1.-.55*smoothstep(.55,1.15,v));
  o=vec4(sep,1.);
}`;

// ---- 火车走位 ----
const tzAt = (t) => { const u = clamp(t / STOP); return -3.3 - 40 * (1 - u) ** 1.9; };
const CAM = { eye: [-4.7, 4.0, 9.5], at: [-1.05, 2.95, -8], fov: 34.5 };
const frame = (t) => ({ cam: { ...CAM, ap: 0.015, focus: 13 }, u: { tz: tzAt(t), wa: -tzAt(t) / 0.98, wave: t * 9 } });

// ---- 蒸汽（画在三维画面上，用同一个机位投影）----
const project = (P) => {
  const n = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const cZ = n(CAM.at.map((v, i) => v - CAM.eye[i])), cX = n(x(cZ, [0, 1, 0])), cY = x(cX, cZ), v = P.map((q, i) => q - CAM.eye[i]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], f = 1 / Math.tan((CAM.fov * Math.PI) / 360), z = dot(v, cZ);
  return z < 0.5 ? null : [W / 2 + (dot(v, cX) * f / z) * H / 2, H / 2 - (dot(v, cY) * f / z) * H / 2, (f / z) * H / 2];
};
let puff;
function puffImg() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  for (let i = 0; i < 70; i++) {
    const a = hash(i, 1) * 6.283, r = Math.sqrt(hash(i, 2)) * 76, px = 128 + Math.cos(a) * r, py = 128 + Math.sin(a) * r, s = 22 + 30 * hash(i, 3);
    const v = Math.round(clamp(0.82 + (-(py - 128) + (px - 128) * -0.6) / 260) * 250);
    const g = x.createRadialGradient(px, py, 0, px, py, s); g.addColorStop(0, `rgba(${v},${v},${v},0.55)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); x.fillStyle = g; x.beginPath(); x.arc(px, py, s, 0, 6.283); x.fill();
  }
  return c;
}
function smoke(x, t) {
  const list = [];
  for (let k = -12; k < DUR * 9; k++) {                      // 烟囱
    const born = k / 9; if (born > t) break;
    const a = t - born, z0 = tzAt(born) - 1.3, side = hash(k, 5) - 0.5;
    const speed = born < STOP ? 1 : 0.4;
    list.push([[side * 0.9 * a, 5.9 + 2.1 * a ** 0.75 * speed + 0.2 * hash(k, 6), z0 - 1.2 * a], 0.55 + 0.8 * a ** 0.7, 0.85 * Math.exp(-a * 0.75), k]);
  }
  for (let k = 0; k < 60; k++) {                              // 停稳时两侧喷汽
    const born = STOP - 0.45 + hash(k, 7) * 0.9, a = t - born; if (a < 0) continue;
    const s = k % 2 ? 1 : -1, tz = tzAt(born);
    list.push([[s * (1.7 + 2.6 * (1 - Math.exp(-2.2 * a)) * (0.5 + hash(k, 8))), 0.85 + 0.55 * a * (0.5 + hash(k, 9)), tz - 0.6 - 2.4 * hash(k, 10)], 0.3 + 0.75 * a ** 0.6, 0.6 * Math.exp(-a * 1.35), k + 500]);
  }
  list.sort((a, b) => a[0][2] - b[0][2]);
  for (const [P, r, alpha, k] of list) {
    const q = project(P); if (!q) continue;
    const d = r * q[2]; x.save(); x.globalAlpha = alpha; x.translate(q[0], q[1]); x.rotate(hash(k, 11) * 6.283 + t * (hash(k, 12) - 0.5)); x.drawImage(puff, -d * 1.3, -d * 1.3, d * 2.6, d * 2.6); x.restore();
  }
}

// ---- 片门：固定的金属板，开一个画框和两道齿孔窗 ----
const AP = { x: 232, y: 46, w: 1456, h: 988 };
function gate(x) {
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#34302b'); g.addColorStop(0.5, '#1d1a17'); g.addColorStop(1, '#2a2622');
  x.fillStyle = g; x.beginPath(); x.rect(0, 0, W, H);
  x.roundRect(AP.x, AP.y, AP.w, AP.h, 34);
  for (const sx of [70, W - 70 - 96]) x.roundRect(sx, AP.y, 96, AP.h, 16);
  x.fill('evenodd');
  for (let i = 0; i < 2600; i++) { x.fillStyle = hash(i, 1) > 0.5 ? 'rgba(255,240,215,0.07)' : 'rgba(0,0,0,0.25)'; const px = hash(i, 2) * W, py = hash(i, 3) * H; if ((px > AP.x - 4 && px < AP.x + AP.w + 4 && py > AP.y - 4 && py < AP.y + AP.h + 4) || (px > 66 && px < 170) || (px > W - 170 && px < W - 66)) continue; x.fillRect(px, py, 30 * hash(i, 4), 1.5); }
  x.lineWidth = 5; x.strokeStyle = 'rgba(255,225,170,0.55)'; x.beginPath(); x.roundRect(AP.x - 3, AP.y - 3, AP.w + 6, AP.h + 6, 37); x.stroke();
  x.lineWidth = 3; x.strokeStyle = 'rgba(255,225,170,0.35)'; for (const sx of [70, W - 70 - 96]) { x.beginPath(); x.roundRect(sx - 2, AP.y - 2, 100, AP.h + 4, 18); x.stroke(); }
  for (const [sx, sy] of [[34, 34], [W - 34, H - 34], [34, H - 34], [202, H / 2], [W - 202, H / 2]]) {
    const sg = x.createRadialGradient(sx - 4, sy - 5, 1, sx, sy, 17); sg.addColorStop(0, '#f3dcae'); sg.addColorStop(0.6, '#9c7c46'); sg.addColorStop(1, '#4a3920');
    x.fillStyle = sg; x.beginPath(); x.arc(sx, sy, 16, 0, 6.283); x.fill(); x.strokeStyle = '#2a1f10'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(sx - 9, sy - 6); x.lineTo(sx + 9, sy + 6); x.stroke();
  }
}
// 胶片上的一段：画面、分格黑条、齿孔，一起在片门后面移动
const PITCH = 1080;
function strip(x, pic, dx, dy) {
  x.fillStyle = '#0d0907'; x.fillRect(0, 0, W, H);
  const off = ((dy % PITCH) + PITCH) % PITCH;
  for (let k = -1; k <= 1; k++) x.drawImage(pic, 222 + dx, 32 + off + k * PITCH, 1476, 1016);
  const hole = 270, ho = ((dy % hole) + hole) % hole;
  for (const sx of [86, W - 86 - 64]) for (let k = -1; k < 5; k++) {
    x.fillStyle = '#ffeec4'; x.beginPath(); x.roundRect(sx + dx * 1.0, k * hole + ho + 90, 64, 92, 14); x.fill();
    x.strokeStyle = 'rgba(255,190,90,0.6)'; x.lineWidth = 6; x.stroke();
  }
}
// 灰尘、头发、划痕：每帧各不相同
function dirt(x, f, t) {
  x.save(); x.beginPath(); x.roundRect(AP.x, AP.y, AP.w, AP.h, 34); x.clip();
  for (let i = 0; i < 9; i++) {
    if (hash(f, i, 1) < 0.45) continue;
    const px = AP.x + hash(f, i, 2) * AP.w, py = AP.y + hash(f, i, 3) * AP.h, r = 1.5 + hash(f, i, 4) ** 3 * 14;
    x.fillStyle = hash(f, i, 5) > 0.25 ? 'rgba(25,14,6,0.8)' : 'rgba(255,246,225,0.85)';
    x.beginPath(); for (let a = 0; a < 8; a++) { const rr = r * (0.5 + hash(f, i, a, 6)); x.lineTo(px + Math.cos(a * 0.785) * rr, py + Math.sin(a * 0.785) * rr); } x.fill();
  }
  const hair = Math.floor(f / 7);
  if (hash(hair, 21) > 0.35) {
    const px = AP.x + hash(hair, 22) * AP.w, py = AP.y + (hash(hair, 23) > 0.5 ? 10 : AP.h - 150);
    x.strokeStyle = 'rgba(20,10,4,0.75)'; x.lineWidth = 3; x.beginPath(); x.moveTo(px, py);
    x.bezierCurveTo(px + 60 * (hash(hair, 24) - 0.5) * 4, py + 40 + 3 * (f % 2), px + 90, py + 70, px + 50 * (hash(hair, 25) - 0.5) * 3, py + 140); x.stroke();
  }
  for (const [base, a, life] of [[520, 0.5, 2.3], [1270, 0.4, 3.1], [1500, 0.3, 1.7]]) {
    if ((t * 1.0 + base) % life > life * 0.6) continue;
    const sx = base + 26 * noise(t * 1.7 + base) + 2 * (hash(f, base) - 0.5);
    x.strokeStyle = `rgba(255,248,230,${a})`; x.lineWidth = 2; x.beginPath(); x.moveTo(sx, AP.y); x.lineTo(sx + 5, AP.y + AP.h); x.stroke();
  }
  // 边上偶尔漏进来的光
  const leak = Math.max(0, Math.sin(Math.PI * clamp((t - 4.0) / 1.0)));
  if (leak > 0) { x.globalCompositeOperation = 'screen'; const g = x.createRadialGradient(AP.x, 640, 10, AP.x, 640, 640); g.addColorStop(0, `rgba(255,120,30,${0.75 * leak})`); g.addColorStop(1, 'rgba(255,120,30,0)'); x.fillStyle = g; x.fillRect(AP.x, AP.y, AP.w, AP.h); }
  x.restore();
}

let S, PC, PF, col, cx;
export default {
  w: W, h: H, fps: FPS, dur: DUR,
  shots: [{ id: '一镜', from: 0, to: DUR, what: '老胶片里蒸汽火车进站，中途滑格又卡回', hero: '迎面开来的火车头', cam: '停', why: '机器抖的是胶片，机位和片门都不动' }],
  events: [{ t: 2.5, what: '胶片滑格' }, { t: 3.4, what: '卡回原位' }, { t: STOP, what: '停车喷汽' }],
  async load() {
    S = studio(W, H, BODY); PC = S.post(COLOR); PF = S.post(FILM); puff = puffImg();
    col = document.createElement('canvas'); col.width = W; col.height = H; cx = col.getContext('2d');
  },
  draw(ctx, t) {
    const f = Math.floor(t * FPS + 0.001);
    S.render(SAMPLES, t, FPS, frame);
    cx.drawImage(S.show(PC, { A: S.acc }), 0, 0);
    smoke(cx, t);
    const flicker = 1 + 0.075 * noise(t * 13) + 0.05 * (hash(f, 99) - 0.5);
    const pic = S.show(PF, { A: S.acc, F: S.texture('film', col), gain: flicker, frameId: f });
    // 机门抖动：慢漂加逐帧的小跳；2.5 秒起滑格
    const slip = keys(t, [[0, 0], [2.5, 0], [2.95, 520, ease.leave], [3.15, 455, ease.glide], [3.3, 470], [3.42, -34, ease.leave], [3.52, 16, ease.glide], [3.62, 0, ease.glide]]);
    const dx = 9 * noise(t * 2.3) + 4.5 * (hash(f, 71) - 0.5) * 2;
    const dy = 8 * noise(t * 3.1 + 9) + 5.5 * (hash(f, 72) - 0.5) * 2 + slip;
    strip(ctx, pic, dx, dy);
    dirt(ctx, f, t);
    ctx.drawImage(layer2(), 0, 0);
  },
};
let gateC;
function layer2() { if (!gateC) { gateC = document.createElement('canvas'); gateC.width = W; gateC.height = H; gate(gateC.getContext('2d')); } return gateC; }
