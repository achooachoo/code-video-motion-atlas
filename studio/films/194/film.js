// 194 黏性液桥拉细与断丝。阴天甜品台：草莓从一碗黑巧克力里提起来，拉出丝，越拉越细，断开，上头缩回、下头落回去荡出三圈涟漪。
import { gl, lens } from '/kit/gl.js';
import { seg, ease, keys, clamp, lerp, hash, rng, layer } from '/kit/lib.js';

const W = 1920, H = 1080, DUR = 5.0, FPS = 24;
const TB = 3.05;          // 断丝
const HIT = TB + 0.33;    // 下半截落回液面

const SCENE = `
uniform vec2 R; uniform vec3 cP,cX,cY,cZ; uniform float foc, T, zoom; uniform int ZI; uniform sampler2D BG;
uniform vec3 BP; uniform float spin, sway;                 // 草莓尖的位置、自转、摆角
uniform float L, rn, rT, rB, lt, lb, mode, yu, bu, yl, bl, coatDrop, imp, rest;
out vec4 o;
const vec3 KL = normalize(vec3(-.55,.72,.5));
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
// 反光里看到的房间：粉墙、顶上的白、左前方一扇大窗、后面两条长窗
vec3 env(vec3 d){
  vec3 c = mix(lin(vec3(.96,.71,.75))*.85, vec3(.80,.78,.82), smoothstep(.15,.85,d.y));
  c = mix(c, lin(vec3(.93,.83,.82))*.7, smoothstep(-.02,-.25,d.y));
  float az = atan(d.x,d.z), el = asin(clamp(d.y,-1.,1.));
  float win = smoothstep(.05,-.02, max(abs(az+.92)-.48, abs(el-.58)-.36));
  float bar = 1. - .75*max(smoothstep(.022,.008,abs(az+.92)), smoothstep(.022,.008,abs(el-.6)));
  c = mix(c, vec3(4.6,4.7,5.0)*bar, win);
  float back = smoothstep(.04,-.02, max(abs(abs(az)-3.14159)-.95, abs(el-.56)-.09));
  c = mix(c, vec3(2.3,2.25,2.3), back*(1.-.7*smoothstep(.04,.01,abs(az+2.75))));
  c = mix(c, vec3(3.4,3.2,3.3), smoothstep(.04,-.02, max(abs(az-2.05)-.09, abs(el-.35)-.42)));
  c = mix(c, vec3(1.7,1.6,1.7), smoothstep(.04,-.02, max(abs(az-1.15)-.16, abs(el-.2)-.3)));
  c = mix(c, vec3(3.6,3.7,3.9), smoothstep(.03,-.015, max(abs(az+.62)-.085, abs(el-.02)-.55)));
  c = mix(c, vec3(2.6,2.45,2.5), smoothstep(.12,-.05, max(abs(az+2.55)-.22, abs(el-.25)-.055)));   // 左后方一扇矮窗，落在液面上的那道亮
  return c;
}
// ── 草莓（局部坐标：尖在原点，朝上） ──
vec3 toBerry(vec3 p){ // 尖就在 BP，丝接在这里
  p -= BP; float c=cos(sway), s=sin(sway); p.xy = mat2(c,-s,s,c)*p.xy; c=cos(.27); s=sin(.27); p.yz = mat2(c,-s,s,c)*p.yz;
  c=cos(spin); s=sin(spin); p.xz = mat2(c,-s,s,c)*p.xz; return p;
}
float roundCone(vec2 q, float r1, float r2, float h){
  float b=(r1-r2)/h, a=sqrt(1.-b*b), k=dot(q,vec2(-b,a));
  if(k<0.) return length(q)-r1; if(k>a*h) return length(q-vec2(0.,h))-r2; return dot(q,vec2(a,b))-r1; }
float dipLine(float th){ return .60 + .045*sin(th*3.+1.) + .022*sin(th*7.) + .014*sin(th*13.+2.); }
// 籽：在（角度，高度）上错位排布，返回到最近一粒的距离
float seedDist(vec3 q){
  float th = atan(q.z,q.x), rowH=.125; float j=floor(q.y/rowH); float best=9.;
  for(int k=-1;k<=1;k++){ float jj=j+float(k); float n=max(4., floor(6.+14.*smoothstep(0.,.55,(jj+.5)*rowH)));
    float a = th/6.28318*n + .5*mod(jj,2.); float fa = fract(a)-.5;
    float rr = max(length(q.xz),.05);
    vec2 d = vec2(fa*6.28318/n*rr, q.y-(jj+.5)*rowH); best=min(best,length(d)); }
  return best;
}
float berryBase(vec3 q){
  vec3 s = q; s.z *= 1.07; s.x += .035*sin(q.y*2.6);
  float d = roundCone(vec2(length(s.xz), s.y-.11), .11, .50, .62);
  return smin(d, length((s-vec3(0,.74,0))*vec3(1.,1.25,1.))-.47, .1)*.9;
}
float berry(vec3 q){
  float d = berryBase(q);
  if(d<.08){
    float th = atan(q.z,q.x); float cl = smoothstep(.012,-.012, q.y-dipLine(th));
    float sd = q.y<.98 ? seedDist(q) : 1.;
    d += mix(.022*smoothstep(.040,.012,sd), -.005*smoothstep(.035,.0,sd), cl);
    d -= .020*cl + .010*smoothstep(.035,.0,abs(q.y-dipLine(th)+.028));   // 巧克力壳的厚边
  }
  return d;
}
float leaves(vec3 q){
  if(q.y<.7) return max(.72-q.y, .03);
  float th = atan(q.z,q.x), sec=6.28318/7.; float id = floor(th/sec+.5); th -= id*sec; float r = length(q.xz);
  float w = max(0., 1.-abs(th)/(sec*.52));
  float lim = .13 + (.34+.05*sin(id*4.1))*pow(w,1.6);
  float off = .024 + .17*smoothstep(.24,.50,r)*(.7+.3*sin(id*2.3));
  float shell = abs(berryBase(q)-off) - .013;
  return max(max(shell, (r-lim)*.8), .80-q.y)*.6;
}
float pick(vec3 q){
  vec3 a=vec3(0,1.02,0), b=vec3(.62,3.6,0); vec3 pa=q-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);
  return min(length(pa-ba*h)-.030, length(pa-ba*.11)-.052);
}
// ── 巧克力丝和液滴（绕竖轴旋转的截面） ──
float axisX(float y){ float u = clamp(y/max(L,.05),0.,1.); return BP.x*u*u*(3.-2.*u) + .018*sin(3.14159*u)*sin(T*5.2); }
float liquid(vec3 p){
  if(L<=0.) return 9.;
  float rad = length(vec2(p.x-axisX(p.y), p.z));
  float d = 9.;
  if(mode<.5){
    float y = p.y; float pr = rn + (rT-rn)*exp(-max(L+.02-y,0.)/lt) + (rB-rn)*exp(-max(y,0.)/lb);
    d = max((rad-pr)*.55, max(y-L-.08, -y-.05));
  } else {
    float tail = .0075;
    if(p.y>yu-.1){ float pr = tail + (rT-tail)*exp(-max(L+.02-p.y,0.)/lt);
      float c = max((rad-pr)*.55, max(p.y-L-.08, yu-p.y));
      float b = length(p-vec3(axisX(yu), yu, 0))-bu; d = smin(c,b,.045); }
    if(yl>-.05){ float pr = tail + (rB-tail)*exp(-max(p.y,0.)/lb);
      float c = max((rad-pr)*.55, max(p.y-yl, -p.y-.05));
      float b = length((p-vec3(axisX(yl), yl, 0))*vec3(1.,.82,1.))-bl; d = min(d, smin(c,b,.05)); }
    else if(rest>.04){ vec3 e = vec3(.22, .11*rest, .22); vec3 q = vec3(p.x-axisX(0.), p.y, p.z); d = min(d, (length(q/e)-1.)*e.y); }
  }
  return d;
}
float tipDrop(vec3 p){ return length((p-BP-vec3(0,.035,0))*vec3(1.,.85,1.)) - coatDrop; }
// ── 瓷碗 ──
float seg2(vec2 p, vec2 a, vec2 b){ vec2 pa=p-a, ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.)); }
float bowl(vec3 p){
  vec2 q = vec2(length(p.xz), p.y); if(length(vec2(max(q.x-1.62,0.), max(q.y-.3,0.)))>.3) return length(vec2(max(q.x-1.55,0.), max(q.y-.22,0.)))+.05;
  float d = min(min(seg2(q,vec2(.0,-.5),vec2(.98,-.5)), seg2(q,vec2(.98,-.5),vec2(1.32,-.34))), min(seg2(q,vec2(1.32,-.34),vec2(1.49,-.06)), seg2(q,vec2(1.49,-.06),vec2(1.52,.17))));
  return d - .065;
}
vec2 map(vec3 p){
  vec2 r = vec2(bowl(p), 1.);
  float liq = liquid(p);
  float bb = length(p-BP-vec3(0,.65,0))-.95;
  if(bb<.1){ vec3 q = toBerry(p);
    float be = berry(q); float td = tipDrop(p);
    liq = smin(liq, td, .05);
    if(be<r.x) r = vec2(be,3.);
    float lf = leaves(q); if(lf<r.x) r = vec2(lf,4.);
  } else if(bb<r.x) r = vec2(bb,3.);
  float pk = pick(toBerry(p)); if(pk<r.x) r = vec2(pk,5.);
  if(liq<r.x) r = vec2(liq,2.);
  return r;
}
// ── 液面：碗里的高度场 ──
float surfH(vec2 p){
  float h = 0.;
  float r = length(p);
  if(BP.y<0.){ float dep = -BP.y; float rc = .13 + .37*smoothstep(0.,.55,dep) - .0;
    float dd = length(p-vec2(BP.x,0))-rc; h += .045*exp(-max(dd,0.)/.09)*smoothstep(.0,.05,dep); }
  float ra = length(p - vec2(axisX(0.),0));
  if(L>0.) h += .035*exp(-ra/.33)*(mode<.5?1.:.5*rest);
  if(imp>0.){
    for(int k=0;k<3;k++){ float tk = imp - float(k)*.21; if(tk<0.) continue;
      float rho = .10 + .80*tk; float x = ra-rho; float amp = .040*(1.-.2*float(k))*exp(-tk*.9)/(1.+rho*1.2);
      h += amp*exp(-x*x/.0042)*cos(x*30.); }
    h -= .05*exp(-ra*ra/.012)*exp(-imp*7.)*cos(imp*26.);
  }
  h += .006*sin(p.x*3.1+p.y*1.7+T*.8)*sin(p.y*2.6-T*.6);
  return h + .012*smoothstep(1.2,1.45,r);
}
float shadow(vec3 p){
  float t=.03, sh=1.; for(int i=ZI;i<48;i++){ vec3 q=p+KL*t; float d=map(q).x; sh=min(sh, 6.*d/t+.0); t+=clamp(d,.035,.22); if(sh<.02||t>3.2) break; }
  return clamp(sh,0.,1.);
}
void main(){
  vec2 uv = gl_FragCoord.xy/R; vec2 u = (gl_FragCoord.xy*2.-R)/R.y; vec3 rd = normalize(cX*u.x+cY*u.y+cZ*foc), ro = cP;
  vec2 buv = (vec2(uv.x,1.-uv.y)-vec2(.5,.62))/zoom + vec2(.5,.62);
  vec3 col = lin(textureLod(BG, buv, 0.).rgb);
  // 物体
  float t=2.5, hit=-1., id=0.; for(int i=ZI;i<260;i++){ vec2 m=map(ro+rd*t); if(m.x<.0007*t*.4){ hit=t; id=m.y; break; } t+=m.x*.8; if(t>10.) break; }
  // 液面
  float tS = -1.;
  if(rd.y<-.01){ float ts = (0.-ro.y)/rd.y; for(int k=ZI;k<4;k++){ vec3 q=ro+rd*ts; ts += (surfH(q.xz)-q.y)/rd.y*.9; }
    vec3 q=ro+rd*ts; if(length(q.xz)<1.46) tS=ts; }
  bool isSurf = tS>0. && (hit<0. || tS<hit);
  vec3 p = ro+rd*(isSurf?tS:hit); vec3 n = vec3(0,1,0);
  if(isSurf){ float e=.006; n = normalize(vec3(surfH(p.xz-vec2(e,0))-surfH(p.xz+vec2(e,0)), 2.*e, surfH(p.xz-vec2(0,e))-surfH(p.xz+vec2(0,e)))); id=2.; }
  else if(hit>0.){ vec3 acc=vec3(0); for(int k=ZI;k<4;k++){ vec3 e = .5773*(2.*vec3(float(((k+3)>>1)&1), float((k>>1)&1), float(k&1))-1.); acc+=e*map(p+e*.0016).x; } n=normalize(acc); }
  if(isSurf || hit>0.){
    float sh = shadow(p+n*.008);
    vec3 r = reflect(rd,n); float ct = clamp(dot(n,-rd),0.,1.); float F = .04+.96*pow(1.-ct,5.);
    float dif = max(dot(n,KL),0.), amb = .6+.4*n.y;
    vec3 sky = vec3(.95,.93,.95);
    vec3 er = env(r);
    float spec = pow(max(dot(r,KL),0.),140.);
    bool choc = isSurf || id==2.;
    vec3 q = toBerry(p); float th = atan(q.z,q.x); float cl = smoothstep(.012,-.012, q.y-dipLine(th));
    if(id==3. && cl>.5) choc = true;
    if(choc){
      vec3 alb = lin(vec3(.27,.14,.085));
      float lamp = smoothstep(1.1,2.2,er.g); vec3 ec = er*mix(.30,1.,lamp);
      col = alb*(.45*amb*sky + .85*dif*mix(.4,1.,sh)) + ec*(.035+.62*pow(1.-ct,4.)) + vec3(4.)*spec*sh*.3 + vec3(.9)*pow(max(dot(r,normalize(vec3(-.65,-.2,.72))),0.),50.);
      // 细丝背后有一点暖色透光
      col += lin(vec3(.45,.2,.09))*pow(1.-ct,2.)*.10;
      if(isSurf){ float occ = 1.; if(BP.y>-.2 && L>0.) occ = 1.-.25*exp(-length(p.xz-vec2(BP.x+.25,-.2))/.35)*smoothstep(1.3,.2,BP.y);
        float wall = smoothstep(1.46,1.2,length(p.xz)); col *= occ*mix(.6,1.,wall); }
    } else if(id==3.){
      float sd = q.y<.98 ? seedDist(q) : 1.;
      vec3 alb = lin(mix(vec3(.90,.05,.09), vec3(.97,.20,.12), smoothstep(.8,1.15,q.y)));
      alb *= mix(1., .55, smoothstep(.050,.022,sd));
      float seed = smoothstep(.019,.012,sd);
      alb = mix(alb, lin(vec3(.95,.76,.30)), seed);
      float wrap = clamp((dot(n,KL)+.35)/1.35,0.,1.);
      col = alb*(.42*amb*sky + 1.05*wrap*mix(.5,1.,sh)) + alb*lin(vec3(1.,.5,.4))*.25*pow(1.-ct,2.) + er*F*.55 + er*.012 + vec3(1.)*pow(max(dot(r,KL),0.),60.)*.45*sh;
    } else if(id==4.){
      float vein = smoothstep(.0,.012,abs(sin(th*3.5))*length(q.xz));
      vec3 alb = lin(mix(vec3(.30,.55,.16), vec3(.20,.45,.12), vein));
      col = alb*(.55*amb*sky + 1.0*abs(dot(n,KL))*mix(.5,1.,sh)) + er*F*.2;
    } else if(id==5.){
      col = er*lin(vec3(1.,.82,.50))*(.75+.25*pow(1.-ct,3.)) + lin(vec3(1.,.8,.45))*.12*dif + vec3(2.)*spec;
    } else {
      vec3 alb = lin(vec3(.97,.955,.945));
      col = alb*(.66*amb*sky + .56*dif*mix(.5,1.,sh)) + er*F*.55 + vec3(1.)*spec*.6*sh;
      col *= mix(.84,1.,smoothstep(-.56,-.2,p.y));
      // 碗壁上一道金边
      float rim = smoothstep(.022,.012,abs(p.y-.205)) * step(1.3,length(p.xz));
      col = mix(col, er*lin(vec3(1.,.80,.46)) + vec3(.02,.014,.004), rim);
    }
  } else if(rd.y<0.){
    float tF = (-.565-ro.y)/rd.y; vec3 f = ro+rd*tF;
    if(f.z>-2.9){ float d = length(f.xz-vec2(.22,-.12))-1.22; col *= 1. - .42*exp(-pow(max(d,0.)/.22,1.3)) - .12*exp(-max(d,0.)/.9); }
  }
  o = vec4(col,1.);
}`;
const POST = `uniform sampler2D A; uniform vec2 R; uniform float T; out vec4 o;
void main(){ vec2 u=gl_FragCoord.xy/R; vec2 e=.5/R; vec3 c=vec3(0);
  for(int i=0;i<2;i++) for(int j=0;j<2;j++){ vec3 s=textureLod(A,u+e*(vec2(i,j)-.5),0.).rgb; s = mix(s, .82+.18*(1.-exp(-(s-.82)/.18)), step(.82,s)); c+=s*.25; }
  c=pow(max(c,0.),vec3(1./2.2)); o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+T)*43758.5453)-.5)*.007,1.); }`;

// ── 背景：粉墙、大理石台面、虚掉的马卡龙和牛奶瓶 ──
function backdrop() {
  return layer('bg194', W, H, (g) => {
    const R = rng(4), EDGE = 668;
    let q = g.createLinearGradient(0, 0, W, EDGE); q.addColorStop(0, '#f9c9d0'); q.addColorStop(0.55, '#f4b2bf'); q.addColorStop(1, '#eb9fb0'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    // 左边窗子漏在墙上的一片光
    g.filter = 'blur(40px)'; g.fillStyle = 'rgba(255,240,238,0.55)'; g.beginPath(); g.moveTo(-60, -40); g.lineTo(520, -40); g.lineTo(250, EDGE); g.lineTo(-60, EDGE); g.fill();
    g.fillStyle = 'rgba(255,240,238,0.35)'; g.beginPath(); g.moveTo(600, -40); g.lineTo(760, -40); g.lineTo(470, EDGE); g.lineTo(330, EDGE); g.fill(); g.filter = 'none';
    // 台面
    q = g.createLinearGradient(0, EDGE, 0, H); q.addColorStop(0, '#e9d3d2'); q.addColorStop(0.2, '#f6eae6'); q.addColorStop(1, '#fbf4f0'); g.fillStyle = q; g.fillRect(0, EDGE, W, H - EDGE);
    g.filter = 'blur(3px)'; g.lineCap = 'round';
    for (let i = 0; i < 9; i++) { let x = R() * W, y = EDGE + 30 + R() * 380; g.strokeStyle = `rgba(170,130,140,${0.10 + R() * 0.12})`; g.lineWidth = 1.5 + R() * 3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += 40 + R() * 60; y += (R() - 0.45) * 36; g.lineTo(x, y); } g.stroke(); }
    g.filter = 'blur(2px)'; g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(0, EDGE - 3, W, 6); g.filter = 'none';
    const shadowAt = (x, y, rx) => { g.filter = 'blur(14px)'; g.fillStyle = 'rgba(140,80,100,0.28)'; g.beginPath(); g.ellipse(x + rx * 0.3, y + 4, rx, rx * 0.22, 0, 0, 7); g.fill(); g.filter = 'none'; };
    // 马卡龙三个一摞
    const mac = (x, y, w, c1, c2) => { const h = w * 0.46; const dome = (yy, up) => { const lg = g.createLinearGradient(x - w / 2, yy - h / 2, x + w / 2, yy + h / 2); lg.addColorStop(0, c2); lg.addColorStop(1, c1); g.fillStyle = lg; g.beginPath(); g.roundRect(x - w / 2, up ? yy - h * 0.42 : yy, w, h * 0.42, up ? [h * 0.4, h * 0.4, 8, 8] : [8, 8, h * 0.3, h * 0.3]); g.fill(); }; dome(y - h * 0.08, true); g.fillStyle = '#fff6ee'; g.beginPath(); g.roundRect(x - w * 0.46, y - h * 0.1, w * 0.92, h * 0.2, 8); g.fill(); dome(y + h * 0.06, false); };
    g.save(); shadowAt(300, 772, 130); g.filter = 'blur(5px)'; mac(300, 738, 220, '#8fcfae', '#c4ecd4'); mac(312, 642, 208, '#f0c35c', '#ffe39a'); mac(292, 552, 196, '#b39ad8', '#d9c8f2'); g.restore();
    // 牛奶瓶和条纹吸管
    g.save(); shadowAt(1640, 790, 110); g.filter = 'blur(5px)';
    g.strokeStyle = '#ffffff'; g.lineWidth = 26; g.beginPath(); g.moveTo(1648, 560); g.lineTo(1712, 268); g.stroke(); g.strokeStyle = '#e8607c'; g.setLineDash([24, 24]); g.stroke(); g.setLineDash([]);
    const b = new Path2D(); b.moveTo(1590, 392); b.lineTo(1682, 392); b.lineTo(1682, 450); b.bezierCurveTo(1740, 490, 1740, 500, 1740, 560); b.lineTo(1740, 760); b.quadraticCurveTo(1740, 790, 1708, 790); b.lineTo(1564, 790); b.quadraticCurveTo(1532, 790, 1532, 760); b.lineTo(1532, 560); b.bezierCurveTo(1532, 500, 1532, 490, 1590, 450); b.closePath();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fill(b); g.save(); g.clip(b); q = g.createLinearGradient(1532, 0, 1740, 0); q.addColorStop(0, '#fffdf8'); q.addColorStop(0.6, '#fbf2e8'); q.addColorStop(1, '#e3cfc9'); g.fillStyle = q; g.fillRect(1520, 505, 240, 300); g.restore();
    g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 7; g.stroke(b); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(1556, 540, 16, 220); g.restore();
  });
}
// 前景：左下角一颗虚掉的草莓、几粒巧克力豆
function foreground(g) {
  g.save(); g.filter = 'blur(12px)';
  const berry2 = (x, y, s, a) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    const q = g.createRadialGradient(-40, -40, 10, 0, 0, 170); q.addColorStop(0, '#ff6a70'); q.addColorStop(0.5, '#e01b33'); q.addColorStop(1, '#8e0b22'); g.fillStyle = q;
    g.beginPath(); g.moveTo(0, 150); g.bezierCurveTo(-80, 110, -140, 10, -120, -50); g.bezierCurveTo(-100, -110, -30, -96, 0, -84); g.bezierCurveTo(30, -96, 100, -110, 120, -50); g.bezierCurveTo(140, 10, 80, 110, 0, 150); g.fill();
    g.fillStyle = '#3f8a2a'; for (let k = -3; k <= 3; k++) { g.beginPath(); g.ellipse(k * 26, -88 + Math.abs(k) * 7, 15, 44, k * 0.55, 0, 7); g.fill(); } g.restore(); };
  g.fillStyle = 'rgba(120,60,80,0.25)'; g.beginPath(); g.ellipse(190, 1058, 170, 34, 0, 0, 7); g.fill();
  berry2(130, 962, 0.95, 1.05);
  const R = rng(8); for (let i = 0; i < 6; i++) { const x = 1620 + R() * 260, y = 985 + R() * 70; g.fillStyle = '#4a2314'; g.beginPath(); g.ellipse(x, y, 26, 18, R() * 3, 0, 7); g.fill(); g.fillStyle = 'rgba(255,230,220,0.45)'; g.beginPath(); g.ellipse(x - 7, y - 6, 9, 5, 0, 0, 7); g.fill(); }
  g.restore();
}

let G, P, PO, hdr, bgTex;
// 草莓尖的高度：先往下一沉，再提起来；断开那一下轻轻弹高
const tipY = (t) => keys(t, [[0, -0.34], [0.35, -0.40, ease.glide], [1.25, 0.06, ease.move], [2.35, 0.82, ease.glide], [TB, 1.02, ease.glide], [DUR, 1.10, ease.glide]])
  + (t > TB ? 0.05 * Math.exp(-(t - TB) * 4) * Math.sin((t - TB) * 16) : 0);

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '一碗', from: 0, to: DUR, what: '草莓从黑巧克力里提起来，拉丝、变细、断开、落回荡出涟漪', view: '主角', hero: '草莓和那根巧克力丝，占画面高八成', cam: '慢推', why: '一个机位看清还连着的几帧' }],
  events: [{ t: 0.35, what: '提起草莓' }, { t: TB, what: '丝断开' }, { t: HIT, what: '落回液面' }],
  async load() { G = gl(W, H); P = G.program(SCENE); PO = G.program(POST); hdr = G.target(W * 2, H * 2); bgTex = G.image(backdrop()); },
  draw(ctx, t) {
    const push = seg(t, 0.0, TB, ease.glide);
    const cam = lens([0, 2.42 - 0.08 * push, 6.45 - 0.35 * push], [0.02, 0.80, 0], 30.5);
    const y = tipY(t), post = t >= TB, a = t - TB;
    const L = post ? tipY(TB) : y;
    // 丝最细处：拉得越久越细
    const rn = keys(t, [[0.9, 0.30], [1.45, 0.17], [1.95, 0.075], [2.4, 0.030], [2.8, 0.016], [TB, 0.008]]);
    const rB = keys(t, [[0.9, 0.46], [1.8, 0.36], [TB, 0.26]]);
    const yb = 0.46 * tipY(TB);
    // 上半截缩回草莓尖，下半截掉回去
    const yu = post ? lerp(yb, y - 0.03, ease.arrive(clamp(a / 0.36))) : 0;
    const bu = post ? 0.012 + 0.05 * clamp(a / 0.25) * (1 - seg(t, TB + 0.3, TB + 0.5)) : 0;
    const fall = HIT - TB, yl = post ? (a < fall ? yb * (1 - (a / fall) ** 2) : -1) : 0;
    const bl = post ? 0.014 + 0.062 * clamp(a / 0.2) : 0;
    const V = {
      cP: cam.cP, cX: cam.cX, cY: cam.cY, cZ: cam.cZ, foc: cam.foc, T: t, ZI: 0, BG: bgTex, zoom: 1 + 0.045 * push,
      BP: [0.10 * seg(t, 0.6, TB, ease.glide), y, 0], spin: -0.35 + 0.30 * t,
      sway: 0.035 * Math.sin(t * 2.1) * seg(t, 0.4, 1.4) + (post ? -0.11 * Math.exp(-a * 2.2) * Math.sin(a * 9) : 0),
      L: L > 0 ? L : 0, rn, rT: keys(t, [[1, 0.2], [2.2, 0.11], [TB, 0.085]]), rB: post ? rB * (1 - 0.35 * seg(t, HIT, HIT + 0.6)) : rB,
      lt: 0.05 + 0.09 * clamp(L), lb: 0.05 + 0.10 * clamp(L), mode: post ? 1 : 0, yu, bu, yl, bl,
      coatDrop: post ? 0.045 + 0.035 * ease.arrive(clamp((a - 0.1) / 0.5)) + 0.006 * Math.sin(a * 17) * Math.exp(-a * 3) : (y > -0.02 ? 0.05 : 0.0),
      imp: t > HIT ? t - HIT : -1, rest: Math.exp(-Math.max(0, t - HIT) * 7),
    };
    G.pass(P, hdr, V);
    G.pass(PO, null, { A: hdr, T: t });
    ctx.drawImage(G.canvas, 0, 0);
    foreground(ctx);
  },
};
