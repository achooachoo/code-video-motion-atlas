// 150 语义关键词触发：儿童房地板上的木头小火车。口播念到“北线”“南线”“会合”，对应的轨道、路牌、车站才亮。
import { engine } from '/film/rm.js';
import { seg, ease, clamp, lerp, hash } from '/kit/lib.js';

const DUR = 6;
const CUE = { north: 0.48, south: 2.05, meet: 4.03 };          // 三个关键词在原声里的起音（秒）
const X0 = -5.0, X1 = 5.3, A = -2.6, B = 0.9, Z = 1.95;       // 轨道起止、并线段、两条支线的间距
const S5 = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const zc = (x, side) => side * Z * (1 - S5(clamp((x - A) / (B - A))));

// 每条线按弧长查位置
function path(side) {
  const pts = [[X0, zc(X0, side), 0]];
  for (let x = X0 + 0.01, s = 0; x <= X1 + 1e-6; x += 0.01) {
    const p = pts[pts.length - 1], z = zc(x, side);
    s += Math.hypot(x - p[0], z - p[1]); pts.push([x, z, s]);
  }
  return {
    sOf: (x) => pts[Math.round((x - X0) / 0.01)][2],
    at(s) {
      let i = 1; while (i < pts.length - 1 && pts[i][2] < s) i++;
      const a = pts[i - 1], b = pts[i], u = (s - a[2]) / (b[2] - a[2] || 1), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
      return [a[0] + dx * u, a[1] + dz * u, dx / l, dz / l];
    },
  };
}
const NORTH = path(-1), SOUTH = path(1);
const LINK = 1.23;                                              // 车头中心到车厢中心
const BLUE0 = NORTH.sOf(-2.80), BLUE1 = NORTH.sOf(3.72);
const RED0 = SOUTH.sOf(-2.80), RED1 = SOUTH.sOf(1.35);

function trains(t) {
  const a = t - CUE.meet;
  const push = a > 0 ? 0.20 * (1 - Math.exp(-a * 3.2)) + 0.50 * seg(t, CUE.meet + 0.25, DUR, ease.glide) : 0;   // 撞上后扣在一起往前开
  const gap = a > 0 ? 0.11 * Math.sin(Math.min(a * 13, Math.PI)) * Math.exp(-a * 3) : 0;   // 弹开一下再吸住
  const sb = lerp(BLUE0, BLUE1, seg(t, 0.55, 3.15, ease.move)) + push;
  const u = clamp((t - 2.12) / (CUE.meet - 2.12));
  const sr = lerp(RED0, RED1, u * u * (1.5 - 0.5 * u)) + push - gap;             // 红车越跑越快，带着劲撞上去
  const hop = (d, h) => (t > d && t < d + 0.26 ? h * Math.sin(((t - d) / 0.26) * Math.PI) : 0);
  return {
    v: [NORTH.at(sb), NORTH.at(sb - LINK), SOUTH.at(sr), SOUTH.at(sr - LINK)],
    hop: [hop(CUE.meet + 0.34, 0.14) + hop(0.5, 0.06), hop(CUE.meet + 0.05, 0.06), hop(CUE.meet + 0.46, 0.14) + hop(2.07, 0.06), hop(CUE.meet + 0.56, 0.09)],
    wheel: [(sb - BLUE0) / 0.17, (sr - RED0) / 0.17],
  };
}

async function signs() {
  const W = 768, H = 256, words = ['北线', '南线', '会合站', '示意'], cv = document.createElement('canvas'); cv.width = W; cv.height = H * 4;
  const g = cv.getContext('2d'); await document.fonts.load('900 180px "Noto Sans SC"', words.join(''));
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
  words.forEach((w, i) => { g.font = `900 ${w.length > 2 ? 200 : 210}px "Noto Sans SC","Source Han Sans SC","Microsoft YaHei",sans-serif`; g.fillText(w, W / 2, i * H + H / 2 + 8); });
  return cv;
}

const scene = `
const float A0=-2.6, B0=.9, ZS=1.95;
const vec3 NB=vec3(-3.5,.98,-2.85), SB=vec3(-3.5,.90,.86), MB=vec3(3.0,1.20,-.80), TG=vec3(3.75,.06,2.2);
const vec3 BLUE=vec3(.008,.11,.52), RED=vec3(.60,.022,.012), GOLD=vec3(.95,.52,.02);
float S5(float u){ return u*u*u*(u*(u*6.-15.)+10.); }
float dS5(float u){ return 30.*u*u*(u-1.)*(u-1.); }
// 到某条线中心的横向距离
float lat(vec2 p,float side){ float u=clamp((p.x-A0)/(B0-A0),0.,1.); float z=side*ZS*(1.-S5(u)); float dz=-side*ZS*dS5(u)/(B0-A0); return abs(p.y-z)/sqrt(1.+dz*dz); }
float sunMask(vec3 p){
  vec2 q=p.xz-LD.xz*(p.y/LD.y);
  float a=q.x*.93+q.y*.37, b=q.y-q.x*.16;
  float in_=smoothstep(-.22,.22,a+5.2)*smoothstep(-.22,.22,4.6-a)*smoothstep(-.22,.22,b+3.3)*smoothstep(-.22,.22,3.1-b);
  float bar=(1.-smoothstep(.07,.2,abs(a+.35)))+(1.-smoothstep(.07,.2,abs(b+.05)));
  return mix(.30,1.,in_*(1.-clamp(bar,0.,1.)*.85)); }
float trackD(vec3 p){
  float ln=lat(p.xz,-1.), ls=lat(p.xz,1.);
  float d=max(max(min(ln,ls)-.50, abs(p.x-.15)-5.15), abs(p.y-.06)-.06);
  float g=min(max(abs(ln-.31)-.06, .065-p.y), max(abs(ls-.31)-.06, .065-p.y));
  return max(d*.8,-g*.8); }
vec3 vloc(vec3 p,int i){ vec4 V=U[i]; vec2 d=p.xz-V.xy; return vec3(dot(d,V.zw), p.y-U[7][i], dot(d,vec2(-V.w,V.z))); }
// 一节车：返回 (距离, 部件号) 部件 0 车漆 1 木轮 2 金属 3 深色 4 原木/货
vec2 car(vec3 q,bool engine){
  float hl=engine?.625:.525;
  vec2 m=vec2(sdB(q-vec3(0,.40,0),vec3(hl,.085,.27),.045),0.);
  vec3 w=vec3(abs(q.x)-(engine?.37:.30), q.y-.30, abs(q.z)-.325);
  m=U2(m,vec2(sdCyl(w.xzy,.175,.055,.022),1.));
  m=U2(m,vec2(sdCyl((w-vec3(0,0,.052)).xzy,.045,.022,.012),2.));
  m=U2(m,vec2(sdCyl((vec3(abs(q.x)-hl-.02,q.y-.42,q.z)).yxz,.07,.03,.015),2.));
  if(engine){
    m=U2(m,vec2(sdCyl((q-vec3(.14,.67,0)).yxz,.215,.40,.05),0.));
    m=U2(m,vec2(sdCyl((q-vec3(.555,.67,0)).yxz,.17,.025,.012),4.));
    m=U2(m,vec2(sdS(q-vec3(.59,.67,0),.055),2.));
    m=U2(m,vec2(sdB(q-vec3(-.39,.77,0),vec3(.215,.30,.265),.035),0.));
    m=U2(m,vec2(sdB(q-vec3(-.39,1.115,0),vec3(.29,.055,.32),.045),4.));
    m=U2(m,vec2(sdCyl(q-vec3(.37,.97,0),.085,.14,.02),3.));
    m=U2(m,vec2(sdCyl(q-vec3(.37,1.125,0),.125,.045,.02),0.));
    m=U2(m,vec2(sdS(q-vec3(.04,.89,0),.11),4.));
  } else {
    m=U2(m,vec2(sdB(q-vec3(0,.60,0),vec3(.47,.13,.29),.04),0.));
    for(int k=-1;k<=1;k++){ float x=float(k)*.29; float h=k==0?.20:.15; m=U2(m,vec2(sdCyl(q-vec3(x,.73+h,0),.12,h,.045),5.+float(k))); }
  }
  return m; }
vec3 signLoc(vec3 p,vec3 c){ vec3 q=p-c; q.yz=rot(.42)*q.yz; return q; }
float postD(vec3 p,vec3 c){ return sdCyl(p-vec3(c.x,c.y*.5,c.z-.07),.055,c.y*.5,.02); }
vec2 map(vec3 p){
  vec2 m=vec2(p.y,20.);
  m=U2(m,vec2(p.z+3.9,21.));
  m=U2(m,vec2(sdB(p-vec3(0,.17,-3.86),vec3(20.,.17,.06),.02),22.));
  if(p.y<1.0) m=U2(m,vec2(trackD(p),23.)); else m.x=min(m.x,p.y-.12);
  for(int i=0;i<4;i++){
    vec3 q=vloc(p,i); float bb=sdB(q-vec3(0,.72,0),vec3(.78,.62,.48),0.);
    if(bb<.8){ vec2 c=car(q,i==0||i==2); if(c.x<m.x) m=vec2(c.x,100.+float(i)*10.+c.y); } else m.x=min(m.x,bb);
  }
  // 车站
  float sb=sdB(p-vec3(3.45,1.,-1.2),vec3(1.5,1.1,.75),0.);
  if(sb<.9){
    m=U2(m,vec2(sdB(p-vec3(3.3,.07,-1.20),vec3(1.28,.07,.56),.03),24.));
    m=U2(m,vec2(sdB(p-vec3(3.0,.52,-1.38),vec3(.64,.40,.32),.03),25.));
    vec3 r=p-vec3(3.0,.90,-1.38);
    float roof=max(max(dot(vec2(abs(r.x),r.y),vec2(.514,.857))-.42,-r.y),abs(r.z)-.42);
    m=U2(m,vec2(roof-.015,26.));
    m=U2(m,vec2(sdS(p-vec3(3.0,1.83,-1.38),.12),27.));
    m=U2(m,vec2(sdCyl(p-vec3(3.0,1.74,-1.38),.05,.06,.01),29.));
    m=U2(m,vec2(sdB(signLoc(p,MB),vec3(.62,.23,.035),.025),32.));
    vec3 f=p-vec3(4.32,0,-1.30);
    m=U2(m,vec2(sdCyl(f-vec3(0,.85,0),.035,.75,.01),29.));
    m=U2(m,vec2(sdS(f-vec3(0,1.63,0),.06),31.));
    float fy=U[4].w; vec3 fc=f-vec3(.27,fy,0); fc.z-=.05*sin(fc.x*11.-T*9.)*smoothstep(-.24,.1,fc.x);
    m=U2(m,vec2(sdB(fc,vec3(.24,.16,.014),.008)*.7,31.));
  } else m.x=min(m.x,sb);
  // 两块路牌
  float a=sdB(p-NB,vec3(.75,.6,.35),0.); if(a<.9){ m=U2(m,vec2(sdB(signLoc(p,NB+vec3(0,U[6].w,0)),vec3(.64,.31,.045),.03),30.)); } else m.x=min(m.x,a);
  float b=sdB(p-SB,vec3(.75,.6,.35),0.); if(b<.9){ m=U2(m,vec2(sdB(signLoc(p,SB+vec3(0,U[5].w,0)),vec3(.64,.31,.045),.03),33.)); } else m.x=min(m.x,b);
  m=U2(m,vec2(min(postD(p,NB),postD(p,SB)),28.));
  // 示意小木牌
  { vec3 q=p-TG; q.xz=rot(-.12)*q.xz; m=U2(m,vec2(sdB(q,vec3(.50,.06,.27),.03),34.)); }
  // 木头小树、积木、皮球
  if(p.y<2.6){
    for(int i=0;i<6;i++){ vec3 c= i==0?vec3(-1.45,0,-2.75): i==1?vec3(-.45,0,-3.15): i==2?vec3(.85,0,-2.35): i==3?vec3(5.45,0,-1.55): i==4?vec3(1.35,0,2.95): vec3(-5.35,0,.15);
      vec3 q=p-c; float k=(i==1||i==4)?.8:1.;
      float bb=length(q-vec3(0,.6,0))-.85; if(bb<.7){ q/=k;
        float trunk=sdCyl(q-vec3(0,.14,0),.085,.14,.02)*k; float top=sdCone(q,vec3(0,.36,0),vec3(0,1.18,0),.36,.05)*k;
        m=U2(m,vec2(trunk,29.)); m=U2(m,vec2(top,40.+float(i))); } else m.x=min(m.x,bb); }
    vec3 c1=p-vec3(-1.95,.24,.05); c1.xz=rot(.5)*c1.xz; m=U2(m,vec2(sdB(c1,vec3(.24),.035),50.));
    vec3 c2=p-vec3(-2.55,.17,-.22); c2.xz=rot(-.3)*c2.xz; m=U2(m,vec2(sdB(c2,vec3(.17),.03),51.));
    vec3 c3=p-vec3(2.15,.22,2.35); m=U2(m,vec2(max(sdB(c3,vec3(.46,.22,.17),.03), .17-length(vec2(c3.x,c3.y+.22))),52.));
    m=U2(m,vec2(sdS(p-vec3(-.75,.34,2.75),.34),54.));
  } else m.x=min(m.x,p.y-1.2);
  return m; }
vec3 env(vec3 rd,float rough){
  vec3 c=mix(vec3(.30,.22,.14),vec3(.62,.52,.38),smoothstep(-.2,.3,rd.y));
  c=mix(c,vec3(.80,.78,.74),smoothstep(.3,.9,rd.y));
  float w=smoothstep(.55,.85,dot(rd,normalize(vec3(-.8,.5,.25))));
  return c+vec3(2.6,2.3,1.9)*w*(1.-rough*.5); }
float grain(vec2 q,float seed){ float n=vn(q*vec2(.9,3.)+seed); return vn(vec2(q.x*1.6+seed, q.y*26.+n*1.6)); }
Mat paint(vec3 q,vec3 base,float seed){
  float g=grain(q.xy+q.z*.7,seed);
  Mat m=M(base*(.86+.26*g),.24); m.f0=.05; return m; }
vec3 wood(vec2 q,vec3 base,float seed){ float g=grain(q,seed), r=smoothstep(.45,.62,vn(q*vec2(.7,5.)+seed*3.1)); return base*(.80+.30*g)*(1.-.16*r); }
float txt(vec2 uv,float row){ if(uv.x<=0.||uv.x>=1.||uv.y<=0.||uv.y>=1.) return 0.; return textureLod(TX,vec2(uv.x,(uv.y+row)/4.),0.).a; }
Mat board(vec3 p,vec3 c,vec2 half_,float row,vec3 col,float on){
  vec3 q=signLoc(p,c);
  Mat m=M(wood(q.xy,vec3(.50,.30,.13),row),.4);
  if(q.z>.02){
    float frame=step(half_.x-.05,abs(q.x))+step(half_.y-.05,abs(q.y));
    float H=half_.y*1.90, W=H*3.0; vec2 uv=vec2(q.x/W+.5, .5-q.y/H);
    float a=txt(uv,row)*(row==2.?on:1.);
    vec3 face=mix(wood(q.xy,vec3(.74,.56,.32),row+2.),col,on);
    face=mix(face,mix(vec3(.05,.022,.01),vec3(1.),on),a);
    m.alb=mix(face,col*.6,clamp(frame,0.,1.));
    m.emit=on*(col*.30*(1.-a)+vec3(.55,.52,.46)*a);
  }
  return m; }
Mat material(float id,vec3 p,vec3 n,vec3 rd){
  if(id>=100.){
    int v=int((id-100.)/10.); int part=int(id-100.-float(v)*10.+.5);
    vec3 q=vloc(p,v); vec3 base=v<2?BLUE:RED;
    if(part==0){ Mat m=paint(q,base,float(v));
      if((v==0||v==2)&&abs(q.z)>.24&&abs(q.x+.39)<.11&&abs(q.y-.84)<.12) m=M(vec3(.90,.72,.36),.3);
      if(abs(q.y-.40)<.022&&abs(q.z)>.25) m.alb=GOLD;
      return m; }
    if(part==1){ Mat m=M(wood(q.xy*2.2,vec3(.70,.46,.22),float(v)),.35);
      float x=q.x-sign(q.x)*((v==0||v==2)?.37:.30); vec2 w=vec2(x,q.y-.30); w=rot(-U[4][v<2?0:1])*w;
      if(abs(q.z)>.34){ float spoke=max(step(abs(w.x),.022),step(abs(w.y),.022))*step(length(w),.14); m.alb=mix(m.alb,base*.8,spoke); m.alb*=1.-.35*smoothstep(.012,.0,abs(length(w)-.135)); }
      return m; }
    if(part==2){ Mat m=M(vec3(.62,.60,.56),.25); m.metal=1.; return m; }
    if(part==3) return M(vec3(.025,.025,.030),.3);
    if(part==4) return M(wood(q.xz*1.6,vec3(.72,.50,.25),float(v)+4.),.28);
    vec3 cargo= part==4?vec3(.7,.5,.25): part==5?(v<2?GOLD:vec3(.02,.30,.16)): part==6?vec3(.80,.74,.60): (v<2?vec3(.05,.34,.20):GOLD);
    return paint(q,cargo,float(part)); }
  if(id<20.5){
    float row=floor(p.z/.82); float off=h12(vec2(row,3.))*4.; float pl=floor((p.x+off)/3.4);
    float tone=h12(vec2(row,pl));
    vec3 c=wood(vec2(p.x+off,p.z+h12(vec2(pl,row))*7.),mix(vec3(.60,.38,.19),vec3(.74,.51,.29),tone),tone*9.);
    float seam=smoothstep(.012,.0,abs(fract(p.z/.82+.5)-.5)*.82)+smoothstep(.012,.0,abs(fract((p.x+off)/3.4+.5)-.5)*3.4);
    c*=1.-.45*clamp(seam,0.,1.);
    Mat m=M(c,.33); return m; }
  if(id<21.5){ return M(vec3(.80,.63,.40)*(.96+.07*vn(p.xy*14.)),.9); }
  if(id<22.5) return M(vec3(.86,.83,.76),.4);
  if(id<23.5){
    float ln=lat(p.xz,-1.), ls=lat(p.xz,1.);
    vec3 c=wood(p.xz*vec2(1.,1.4),vec3(.30,.155,.062),1.7);
    // 拼接处的榫头
    float jx=mod(p.x+4.3,1.6)-.8; float l=min(ln,ls);
    float peg=min(abs(jx), min(length(vec2(jx-.11,l))-.075, max(abs(jx-.05)-.05,l-.035)));
    c*=1.-.55*smoothstep(.016,.004,abs(peg))*step(abs(p.y-.12),.02);
    float inN=step(abs(ln-.31),.075), inS=step(abs(ls-.31),.075), groove=step(p.y,.108);
    if(groove*max(inN,inS)>.5) c*=.55;
    vec3 e=vec3(0);
    float onN=smoothstep(.0,.12,U[5].x-p.x)*step(p.x,B0+.05), onS=smoothstep(.0,.12,U[5].y-p.x)*step(p.x,B0+.05), onM=smoothstep(.0,.12,U[5].z-p.x)*step(B0+.05,p.x);
    float gN=exp(-pow(max(abs(ln-.31)-.05,0.)*11.,2.)), gS=exp(-pow(max(abs(ls-.31)-.05,0.)*11.,2.));
    vec3 eb=vec3(.02,.42,1.55), er=vec3(1.75,.10,.02), eg=vec3(1.7,.92,.10);
    float cN=onN*gN, cS=onS*gS; float cM=onM*max(gN,gS);
    float w=max(max(cN,cS),cM);
    vec3 col= cM>0.?eg: (cN>=cS?eb:er);
    float core=(groove>.5?1.:.42);
    c=mix(c,col*.08,w*.85); e=col*w*core;
    Mat m=M(c,.35); m.emit=e; return m; }
  if(id<24.5) return M(wood(p.xz,vec3(.62,.44,.24),2.2),.4);
  if(id<25.5){ vec3 q=p-vec3(3.0,.52,-1.38); Mat m=M(vec3(.90,.80,.55)*(.95+.08*grain(q.xy,3.)),.4);
    if(q.z>.29){
      vec2 w=vec2(abs(q.x)-.40,q.y-.05);
      if(abs(w.x)<.13&&abs(w.y)<.15){ float bar=step(abs(w.x),.012)+step(abs(w.y),.012); m=M(mix(vec3(.05,.12,.18),vec3(1.,.62,.15),U[4].z),.2); m.emit=vec3(1.9,1.05,.25)*U[4].z*(1.-clamp(bar,0.,1.)); if(bar>.5) m=M(vec3(.3,.16,.06),.4); }
      if(abs(q.x)<.15&&q.y<.14) m=M(wood(q.yx*2.,vec3(.34,.10,.04),5.),.3);
    }
    return m; }
  if(id<26.5){ vec3 q=p-vec3(3.0,.90,-1.38); Mat m=M(vec3(.04,.26,.20),.3); m.alb*=1.-.3*smoothstep(.02,.0,abs(fract(q.y*9.)-.5)-.42); return m; }
  if(id<27.5){ Mat m=M(mix(vec3(.75,.68,.55),GOLD,U[4].z),.2); m.emit=vec3(2.6,1.5,.25)*U[4].z; return m; }
  if(id<28.5) return M(wood(p.xy*3.,vec3(.55,.34,.16),7.),.4);
  if(id<29.5) return M(wood(p.xy*4.,vec3(.48,.28,.12),8.),.4);
  if(id<30.5) return board(p,NB+vec3(0,U[6].w,0),vec2(.64,.31),0.,BLUE,U[6].x);
  if(id<31.5){ Mat m=M(vec3(.90,.55,.02),.35); m.emit=vec3(.25,.14,.0)*U[4].z; return m; }
  if(id<32.5) return board(p,MB,vec2(.62,.23),2.,vec3(.62,.32,.008),U[6].z);
  if(id<33.5) return board(p,SB+vec3(0,U[5].w,0),vec2(.64,.31),1.,RED,U[6].y);
  if(id<34.5){ vec3 q=p-TG; q.xz=rot(-.12)*q.xz; Mat m=M(wood(q.xz,vec3(.80,.66,.44),9.),.45);
    if(n.y>.8){ float H=.48, W=H*3.0; vec2 uv=vec2(q.x/W+.5, q.z/H+.5); m.alb=mix(m.alb,vec3(.07,.035,.015),txt(uv,3.)); }
    return m; }
  if(id<46.5){ float k=id-40.; vec3 c=mod(k,3.)<.5?vec3(.03,.22,.09):mod(k,3.)<1.5?vec3(.09,.34,.06):vec3(.02,.26,.19); Mat m=M(c*(.85+.3*grain(p.xy*3.,k)),.3); return m; }
  if(id<50.5) return paint(p*1.5,GOLD,1.);
  if(id<51.5) return paint(p*1.5,vec3(.55,.03,.02),2.);
  if(id<52.5) return paint(p*1.5,vec3(.02,.20,.45),3.);
  if(id<53.5) return paint(p*1.5,vec3(.72,.20,.02),4.);
  vec3 q=p-vec3(-.75,.34,2.75); q.xy=rot(.5)*q.xy; float k=atan(q.z,q.x); vec3 c=fract(k*.9549)<.5?vec3(.80,.74,.62):vec3(.55,.04,.02); if(abs(q.y)>.27) c=vec3(.02,.14,.45); Mat m=M(c,.18); return m; }
vec3 atmos(vec3 c,vec3 rd,float t){ return c; }
`;

// 牌子亮起：0.2 秒点亮，同时往上蹦一下
const lit = (t, a) => seg(t, a, a + 0.2, ease.arrive);
const bump = (t, a, h) => (t > a && t < a + 0.45 ? h * Math.sin(((t - a) / 0.45) * Math.PI) : 0);

const eng = engine({
  scene, samples: 20,
  light: { LD: [-0.66, 0.66, 0.36], KEY: [3.3, 2.75, 2.05], SKYC: [0.52, 0.52, 0.56], GNDC: [0.36, 0.26, 0.16], FILLD: [0.45, 0.35, 0.82], FILLC: [0.20, 0.20, 0.22], maxT: 40, stepK: 0.85, aoR: 0.18, shK: 11 },
  finish: { exposure: 0.88, bloom: 0.22, cut: 1.15, vignette: 0.28 },
  texture: signs,
  params(t) {
    const T = trains(t), U = T.v.map((v) => [v[0], v[1], v[2], v[3]]);
    const on = seg(t, CUE.meet, CUE.meet + 0.16);
    const flag = lerp(0.42, 1.40, seg(t, CUE.meet + 0.05, CUE.meet + 0.55, ease.arrive));
    U[4] = [T.wheel[0], T.wheel[1], on, flag];
    U[5] = [lerp(-5.2, B + 0.2, seg(t, CUE.north, CUE.north + 0.35, ease.glide)), lerp(-5.2, B + 0.2, seg(t, CUE.south, CUE.south + 0.35, ease.glide)),
      lerp(B - 0.1, X1 + 0.2, seg(t, CUE.meet, CUE.meet + 0.35, ease.glide)), bump(t, CUE.south, 0.16)];
    U[6] = [lit(t, CUE.north), lit(t, CUE.south), lit(t, CUE.meet), bump(t, CUE.north, 0.16)];
    U[7] = T.hop;
    const k = seg(t, 0, CUE.meet, ease.glide), j = seg(t, CUE.meet + 0.05, DUR - 0.25, ease.glide);
    const shake = t > CUE.meet ? 0.03 * Math.exp(-(t - CUE.meet) * 10) * Math.sin((t - CUE.meet) * 55) : 0;
    const eye = [lerp(lerp(-0.55, -0.20, k), 0.15, j), lerp(lerp(6.55, 6.35, k), 5.80, j) + shake, lerp(lerp(8.45, 8.20, k), 7.55, j)];
    const at = [lerp(lerp(-0.22, 0.0, k), 0.30, j), 0.34 + shake, lerp(-0.12, -0.20, j)];
    const d = Math.hypot(at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]);
    return { eye, at, fov: 34, ap: 0.028, focus: d - 0.2, U };
  },
  particles(t) {
    const out = [];
    // 两个烟囱各冒几小团白汽
    for (const [v, t0] of [[0, CUE.meet + 0.36], [2, CUE.meet + 0.48], [0, CUE.meet + 0.95], [2, CUE.meet + 1.12]]) {
      const a = t - t0; if (a < 0 || a > 0.9) continue;
      const [x, z, c, s] = trains(t0).v[v];
      for (let i = 0; i < 26; i++) {
        const h = (j) => hash(v, i, j, t0 * 10 | 0), r = 0.05 + 0.20 * (1 - Math.exp(-3 * a));
        const p = [x + c * 0.37 + (h(1) - 0.5) * r * 1.6 - c * 0.25 * a, 1.22 + 0.75 * (1 - Math.exp(-2.2 * a)) + (h(2) - 0.5) * r, z + s * 0.37 + (h(3) - 0.5) * r * 1.6];
        out.push({ p, q: p, size: 0.035 + 0.06 * a * h(4) + 0.02 * h(5), a: 0.30 * (1 - a / 0.9), c: [0.92, 0.90, 0.86] });
      }
    }
    // 车钩撞上时迸出的几颗小星
    const a = t - CUE.meet;
    if (a >= 0 && a < 0.45) {
      const [x, z] = trains(CUE.meet).v[1];
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + hash(i, 7) * 0.4, sp = 1.6 + 1.2 * hash(i, 9);
        const f = (u) => { const q = (1 - Math.exp(-6 * u)) / 6 * sp; return [x - 0.57 + Math.cos(ang) * q * 0.55, 0.5 + Math.abs(Math.sin(ang)) * q * 1.5, z + 0.36 + Math.cos(ang) * q * 0.35]; };
        out.push({ p: f(a), q: f(Math.max(0, a - 0.05)), size: 0.022, a: (1 - a / 0.45), c: [2.6, 1.7, 0.45] });
      }
    }
    return out;
  },
});

export default {
  w: 1920, h: 1080, fps: 24, dur: DUR,
  audio: { voice: '声音.wav' },
  shots: [{ id: '地板', from: 0, to: DUR, what: '口播念到北线、南线、会合时，对应轨道、路牌和车站依次亮起', hero: '蓝红两列木头小火车', cam: '俯看，会合后推近车站', why: '听到哪个词，亮哪一样' }],
  events: [{ t: CUE.north, what: '“北线”亮起，蓝车出发' }, { t: CUE.south, what: '“南线”亮起，红车出发' }, { t: CUE.meet, what: '“会合”，两车扣上，车站亮灯升旗' }],
  load: eng.load, draw: eng.draw,
};
