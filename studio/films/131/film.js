// 131 反射与折射扰动：瓷砖墙上画着一群往左游的鱼，其中一条前面摆着空玻璃杯。
// 水龙头往杯里注水，水面升到哪里，杯后的鱼就从哪里开始掉头、变胖。全部逐像素追光线算出来。
import { gl, lens } from '/kit/gl.js';
import { seg, ease, keys, hash } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 7.0, SAMPLES = 40;
// 单位厘米。台面 y=0，玻璃杯立在原点，瓷砖墙在 z=ZW
const RO = 4.0, RI = 3.74, GH = 13.5, BASE = 1.1, ZW = -12.5, TS = 5.6, FY = 5.6;
const ON = 0.66, OFF = 4.42, SPOUT = 14.5, DRIPS = [4.82, 5.78];

// 水面高度：单调的三次插值，注水快慢连续，不会一顿一顿
const PTS = [[0.82, 1.1], [1.25, 3.0], [1.75, 5.3], [2.3, 6.85], [3.0, 7.55], [3.5, 8.6], [4.05, 9.9], [4.6, 10.7]];
const SL = PTS.map((p, i) => (i === 0 ? 3.2 : i === PTS.length - 1 ? 0 : (PTS[i + 1][1] - PTS[i - 1][1]) / (PTS[i + 1][0] - PTS[i - 1][0])));
const level = (t) => {
  if (t <= PTS[0][0]) return PTS[0][1];
  if (t >= PTS.at(-1)[0]) return PTS.at(-1)[1];
  const i = PTS.findIndex((p) => p[0] > t) - 1, [a, ya] = PTS[i], [b, yb] = PTS[i + 1], h = b - a, u = (t - a) / h, u2 = u * u, u3 = u2 * u;
  return ya * (2 * u3 - 3 * u2 + 1) + SL[i] * h * (u3 - 2 * u2 + u) + yb * (-2 * u3 + 3 * u2) + SL[i + 1] * h * (u3 - u2);
};
const G_ = 981;                                            // 重力，厘米每秒方
const hitAt = (from) => from + Math.sqrt((2 * (SPOUT - level(from + 0.15))) / G_);

// 气泡（正半径）和水滴、水花（负半径）都是小球
function balls(t) {
  const a = [];
  const tIn = hitAt(ON);
  for (let i = 0; i < 56; i++) {
    const born = tIn + (i / 56) * (OFF - tIn) + hash(i, 1) * 0.06, age = t - born;
    if (age < 0) continue;
    const top = level(t), deep = Math.min(top - BASE - 0.15, 1.0 + 3.6 * hash(i, 2));       // 水流把气泡压下去多深
    if (deep <= 0.1) continue;
    const down = 0.16, rise = 6 + 9 * hash(i, 3);
    const y = age < down ? level(born) - deep * Math.sin((age / down) * 1.5708) : level(born) - deep + rise * (age - down);
    if (y > top - 0.08) continue;
    const an = hash(i, 4) * 6.283, sp = 0.25 + 2.3 * Math.sqrt(hash(i, 5)) * Math.min(1, age / 0.3);
    a.push([Math.cos(an) * sp + 0.12 * Math.sin(t * 9 + i), y, Math.sin(an) * sp, 0.05 + 0.15 * hash(i, 6) ** 2]);
  }
  for (const [k, d] of DRIPS.entries()) {                  // 关水以后掉下来的两滴
    const form = seg(t, d - 0.45, d), fall = t - d, land = level(t), y = SPOUT - 0.25 - 0.5 * G_ * Math.max(0, fall) ** 2;
    if (form > 0 && y > land) a.push([0, y - 0.1 * form, 0, -(0.1 + 0.22 * form)]);
    const s = t - (d + Math.sqrt((2 * (SPOUT - 0.25 - land)) / G_));
    if (s > 0 && s < 0.28) for (let i = 0; i < 6; i++) {
      const an = i * 1.05 + k, v = 4 + 3 * hash(i, k, 7), yy = land + (11 + 6 * hash(i, k, 8)) * s - 0.5 * G_ * s * s * 0.25;
      if (yy > land) a.push([Math.cos(an) * (0.2 + v * s), yy, Math.sin(an) * (0.2 + v * s), -(0.07 + 0.06 * hash(i, k, 9))]);
    }
  }
  const s0 = t - tIn;
  if (s0 > 0 && t < OFF + 0.1) for (let i = 0; i < 9; i++) {   // 水柱砸进水面时溅起的小珠
    const p = (s0 / 0.22 + hash(i, 11)) % 1, an = hash(i, 12, Math.floor(s0 / 0.22 + hash(i, 11))) * 6.283, v = 0.6 + 1.6 * hash(i, 13);
    const y = level(t) + 4.2 * p * (1 - p) * (0.5 + hash(i, 14));
    a.push([Math.cos(an) * (0.35 + v * p), y, Math.sin(an) * (0.35 + v * p), -(0.05 + 0.06 * hash(i, 15))]);
  }
  for (const [k, born] of [5.05, 5.5, 5.98].entries()) {      // 水静下来以后，鱼嘴前面冒出几个泡
    const age = t - born;
    if (age < 0) continue;
    const y = 6.55 + 2.3 * age + 0.3 * age * age, r = (0.2 + 0.06 * k) * seg(age, 0, 0.18, ease.arrive);
    if (y < level(t) - r) a.push([2.3 + 0.16 * Math.sin(age * 7 + k * 2), y, 2.3, r]);
  }
  return a.slice(0, 72);
}

const SCENE = `
uniform vec2 R, jit, ap; uniform vec3 cP,cX,cY,cZ; uniform float foc, focus, T, lvl, rip, wob, turb, handle, sTop, sBot, wgt, nb;
uniform sampler2D WALL; uniform vec4 B[72]; uniform float dt1, dt2, nstep, nmax;
out vec4 o;
const float RO=${RO.toFixed(3)}, RI=${RI.toFixed(3)}, GH=${GH.toFixed(3)}, BASE=${BASE.toFixed(3)}, ZW=${ZW.toFixed(3)}, TS=${TS.toFixed(3)}, FY=${FY.toFixed(3)}, SR=0.30;
const vec3 L=normalize(vec3(-0.52,0.62,0.58));
const vec3 SUN=vec3(3.1,2.35,1.55);

float h21(vec2 p){ uvec2 q=uvec2(ivec2(p)+32768); uint h=q.x*374761393u+q.y*668265263u; h=(h^(h>>13u))*1274126177u; return float(h^(h>>16u))/4294967295.; }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float fb(vec2 p){ return vn(p)*.55+vn(p*2.03)*.3+vn(p*4.1)*.15; }

float box2(vec2 p, vec2 c, vec2 h, float s){ vec2 q=abs(p-c)-h; return 1.-smoothstep(-s,s,max(q.x,q.y)); }
vec3 env(vec3 d){
  float ph=atan(d.x,d.z), el=asin(clamp(d.y,-1.,1.));
  vec3 c=mix(vec3(.16,.085,.045), vec3(.075,.07,.085), smoothstep(-.25,.5,el));
  c+=vec3(.20,.13,.08)*exp(-pow(ph*1.1,2.))*smoothstep(.9,0.,abs(el));
  vec2 a=vec2(ph,el);
  float win=box2(a,vec2(-1.55,.26),vec2(.30,.42),.025);
  float bars=smoothstep(.012,.03,abs(ph+1.55))*smoothstep(.012,.03,abs(el-.30));
  c+=vec3(7.5,5.9,4.0)*win*(.08+.92*bars);
  c+=vec3(1.5,2.1,3.2)*box2(a,vec2(2.15,.15),vec2(.07,.55),.03);
  c+=vec3(1.6,1.35,1.1)*box2(a,vec2(.2,1.15),vec2(.7,.16),.12);
  return c;
}

float patchLight(vec2 p){
  vec2 q=vec2(p.x+.42*(p.y-8.), p.y-.16*p.x);
  float m=box2(q,vec2(-4.5,10.),vec2(14.,11.5),.7);
  m*=smoothstep(.22,.75,abs(q.x+9.6))*smoothstep(.22,.75,abs(q.x-5.4))*smoothstep(.22,.75,abs(q.y-15.2));
  return m;
}

float capsule(vec3 p, vec3 a, vec3 b, float r){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
float cyl(vec2 d){ return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float tap(vec3 p){
  p.y+=.5;
  float d=capsule(p,vec3(0,16.5,ZW-.1),vec3(0,16.5,-1.05),.55);
  vec3 q=p-vec3(0,15.45,-1.05);
  if(q.y>0.&&q.z>0.) d=min(d,length(vec2(q.x,length(q.yz)-1.05))-.55);
  d=min(d,capsule(p,vec3(0,15.5,0),vec3(0,15.2,0),.55));
  d=min(d,cyl(vec2(length(p.xz)-.66, abs(p.y-15.2)-.18))-.04);
  d=min(d,cyl(vec2(length(p.xy-vec2(0,16.5))-1.45, abs(p.z-ZW-.2)-.22))-.08);
  d=min(d,cyl(vec2(length(p.xy-vec2(0,16.5))-.72, abs(p.z+5.2)-.85))-.1);
  d=min(d,capsule(p,vec3(0,16.5,-5.2),vec3(0,17.95,-5.2),.27));
  vec3 h=p-vec3(0,18.15,-5.2); float cs=cos(handle), sn=sin(handle); h.xz=mat2(cs,-sn,sn,cs)*h.xz;
  h.x=abs(h.x); h.z=abs(h.z);
  d=min(d,capsule(h,vec3(0),vec3(1.5,0,0),.19)); d=min(d,capsule(h,vec3(0),vec3(0,0,1.5),.19));
  d=min(d,length(h-vec3(1.6,0,0))-.38); d=min(d,length(h-vec3(0,0,1.6))-.38); d=min(d,length(h)-.46);
  return d;
}
float tapHit(vec3 ro, vec3 rd){
  vec3 lo=vec3(-2.2,14.1,ZW-.1), hi=vec3(2.2,18.4,.9);
  vec3 i=1./(rd+1e-6), a=(lo-ro)*i, b=(hi-ro)*i, n=min(a,b), f=max(a,b);
  float t0=max(max(n.x,max(n.y,n.z)),0.), t1=min(f.x,min(f.y,f.z));
  if(t1<t0) return 1e9;
  float t=t0;
  for(int k=0;k<int(nstep);k++){ float d=tap(ro+rd*t); if(d<.004) return t; t+=d*.95; if(t>t1) break; }
  return 1e9;
}

float glassShadow(vec3 p, inout vec3 caus){
  float a=dot(L.xz,L.xz), s=-dot(p.xz,L.xz)/a; if(s<=0.) return 1.;
  float q=length(p.xz+L.xz*s)/RO, y=p.y+L.y*s;
  float iny=smoothstep(-.6,.4,y)*(1.-smoothstep(GH-.2,GH+.4,y));
  float wet=1.-smoothstep(lvl-.3,lvl+.3,y);
  float body=mix(.86,.62,wet);
  float tr=mix(body,.34,smoothstep(.72,.97,q));
  float m=(1.-smoothstep(.96,1.04,q))*iny;
  caus+=vec3(1.,.82,.52)*iny*wet*(2.4*exp(-pow(q/.17,2.))+.5*exp(-pow((q-.55)/.07,2.)))*(.75+.5*fb(vec2(q*9.+T*1.7,y*2.-T*3.))*turb+.25*(1.-turb));
  return mix(1.,tr,m);
}
float ballShadow(vec3 p, vec3 c, float r){
  vec3 d=c-p; float b=dot(d,L); if(b<=0.) return 1.; float h=length(d-L*b);
  return mix(.3,1.,smoothstep(r*.75,r*1.35,h));
}

vec3 wallShade(vec3 p, vec3 rd, bool full){
  vec2 uv=vec2((p.x+24.)/48., (26.-p.y)/28.);
  vec3 al=pow(textureLod(WALL,uv,0.).rgb, vec3(2.2));
  vec2 g=vec2(p.x/TS+.5, (p.y-FY)/TS+.5), id=floor(g), f=(fract(g)-.5)*TS;
  float e=TS*.5-max(abs(f.x),abs(f.y));
  float grout=1.-smoothstep(.07,.11,e);
  vec3 n=vec3(0,0,1);
  float bev=1.-smoothstep(.08,.55,e);
  n.xy+=clamp(f*40.,-1.,1.)*smoothstep(vec2(-.08),vec2(.08),abs(f)-abs(f.yx))*bev*.75;
  n.xy+=(vec2(h21(id),h21(id+17.))-.5)*.09+(vec2(fb(p.xy*.9),fb(p.yx*.9+7.))-.5)*.07;
  n=normalize(n);
  vec3 gc=vec3(.30,.265,.22)*(.8+.35*fb(p.xy*9.));
  al=mix(al,gc,grout);
  vec3 caus=vec3(0);
  float sh=glassShadow(p,caus);
  float sun=patchLight(p.xy);
  if(full){ if(tapHit(p+vec3(0,0,.03),L)<1e8) sh*=.3;
    sh*=ballShadow(p,vec3(-9.7,2.1,5.0),2.5)*ballShadow(p,vec3(9.7,1.6,4.0),2.5); }
  float ao=1.-.55*exp(-max(p.y,0.)/1.6);
  vec3 c=al*(vec3(.23,.22,.27)*ao + SUN*max(dot(n,L),0.)*(.10+.90*sun)*sh);
  c+=al*caus*sun*.9;
  if(grout<.5){ vec3 r=reflect(rd,n); float fr=.045+.95*pow(1.-max(dot(-rd,n),0.),5.);
    c+=env(r)*fr + SUN*pow(max(dot(r,L),0.),220.)*1.6*sun*sh; }
  return c;
}

vec3 woodShade(vec3 p, vec3 rd){
  float plank=floor((p.z-ZW)/6.4), fz=fract((p.z-ZW)/6.4);
  float x=p.x+h21(vec2(plank,3.))*40.;
  float warp=fb(vec2(x*.11,p.z*.35))*3.2;
  float ring=fb(vec2(x*.07+plank*9., (p.z+warp)*1.55));
  float fine=vn(vec2(x*1.3, p.z*9.+warp*9.));
  vec3 al=mix(vec3(.060,.022,.008), vec3(.27,.128,.048), smoothstep(.3,.72,ring));
  al*=.82+.34*fine;
  al*=smoothstep(.0,.015,fz)*smoothstep(1.,.985,fz)*.7+.3;
  vec3 caus=vec3(0);
  float sh=glassShadow(p,caus);
  sh*=ballShadow(p,vec3(-9.7,2.1,5.0),2.5)*ballShadow(p,vec3(9.7,1.6,4.0),2.5);
  float ao=1.-.5*exp(-max(p.z-ZW,0.)/1.4);
  float r=length(p.xz);
  if(r>RO) ao*=1.-.6*exp(-(r-RO)/.45);
  ao*=1.-.55*exp(-pow(length(p.xz-vec2(-9.7,5.0))/2.6,4.));
  ao*=1.-.55*exp(-pow(length(p.xz-vec2(9.7,4.0))/2.4,4.));
  float sun=patchLight(vec2(p.x, (p.z-ZW)*.45));
  vec3 c=al*(vec3(.30,.27,.30)*ao + SUN*L.y*(.22+.78*sun)*sh*ao);
  c+=al*caus*1.3;
  vec3 n=normalize(vec3((fine-.5)*.05,1,(ring-.5)*.05));
  vec3 rr=reflect(rd,n); float fr=.04+.96*pow(1.-max(dot(-rd,n),0.),5.);
  c+=(rr.z<0.?vec3(.014,.04,.13)*(.5+1.6*patchLight(vec2(p.x+rr.x*5.,3.))):env(rr))*fr*.75;
  return c;
}

vec3 brass(vec3 p, vec3 rd){
  vec2 e=vec2(.004,-.004);
  vec3 n=normalize(e.xyy*tap(p+e.xyy)+e.yyx*tap(p+e.yyx)+e.yxy*tap(p+e.yxy)+e.xxx*tap(p+e.xxx));
  vec3 r=reflect(rd,n);
  vec3 ev=env(r)+vec3(.30,.19,.09)*smoothstep(.3,-.7,r.y)+vec3(.10,.13,.24)*max(-r.z,0.)+vec3(.5,.38,.22)*pow(max(r.y,0.),2.);
  vec3 tint=vec3(.95,.66,.30)*(.82+.3*fb(p.xz*3.+p.y));
  return tint*(ev*.95+SUN*(.07*max(dot(n,L),0.)+1.7*pow(max(dot(r,L),0.),40.)));
}

float ellip(vec3 ro, vec3 rd, vec3 c, vec3 r){
  vec3 o2=(ro-c)/r, d=rd/r; float a=dot(d,d), b=dot(o2,d), k=dot(o2,o2)-1., h=b*b-a*k;
  if(h<0.) return 1e9; float t=(-b-sqrt(h))/a; return t>.002?t:1e9;
}
const vec3 LC=vec3(-9.7,2.05,5.0), LR=vec3(3.1,2.1,2.15), HC=vec3(9.7,1.55,4.0); const float HR=2.55;
vec3 HN=normalize(vec3(-.28,.62,.73));
vec3 lemonSkin(vec3 p, vec3 n, vec3 rd){
  n=normalize(n+(vec3(vn(p.xy*4.3),vn(p.yz*4.3+5.),vn(p.zx*4.3+9.))-.5)*.22);
  float d=max(dot(n,L),0.), w=max(dot(n,L)*.5+.5,0.);
  vec3 al=mix(vec3(.82,.52,.016),vec3(.92,.66,.035),fb(p.xz*1.1+p.y));
  vec3 c=al*(vec3(.16,.14,.16)*(.6+.4*n.y)+SUN*(.34*d+.07*w));
  c+=al*vec3(.24,.13,.04)*max(-n.y,0.);
  c+=env(reflect(rd,n))*.012+SUN*pow(max(dot(reflect(rd,n),L),0.),30.)*.09;
  return c;
}
vec3 lemonCut(vec3 p){
  vec3 q=p-HC, u=normalize(cross(vec3(0,1,0),HN)), v=cross(HN,u);
  vec2 s=vec2(dot(q,u),dot(q,v)); float r=length(s)/HR, a=atan(s.y,s.x);
  float seg_=abs(fract(a/6.2832*9.+.13)-.5)*2.;
  vec3 pulp=vec3(.90,.62,.09)*(.62+.6*fb(vec2(a*16.,r*5.)));
  float spoke=smoothstep(.90,.99,seg_)+(1.-smoothstep(.10,.16,r));
  vec3 al=mix(pulp,vec3(.93,.84,.55),clamp(spoke,0.,1.));
  al=mix(al,vec3(.93,.86,.60),smoothstep(.78,.83,r));
  al=mix(al,vec3(.86,.55,.02),smoothstep(.91,.94,r));
  float d=max(dot(HN,L),0.);
  return al*(vec3(.18,.16,.18)+SUN*.34*d)+vec3(.9,.9,1.)*pow(vn(s*9.),9.)*.55*(1.-smoothstep(.7,.8,r));
}

bool inStream(vec3 p){ return p.y<sTop && p.y>sBot && dot(p.xz,p.xz)<SR*SR; }
float ior(vec3 p){
  float r2=dot(p.xz,p.xz);
  if(p.y>0.&&p.y<GH&&r2<RO*RO){
    if(r2<RI*RI&&p.y>BASE){ if(p.y<lvl) return 1.333; return inStream(p)?1.333:1.0; }
    return 1.5;
  }
  return inStream(p)?1.333:1.0;
}
float surfH(vec2 q){
  float r=length(q);
  float h=rip*(.11*sin(r*5.2-T*31.)*exp(-r*.35)+.07*sin(q.x*2.9+T*13.)*sin(q.y*3.3-T*11.));
  if(dt1>0.) h+=.13*exp(-dt1*3.2)*sin((r-dt1*9.)*5.5)*exp(-pow(r-dt1*9.,2.)*.8);
  if(dt2>0.) h+=.11*exp(-dt2*3.2)*sin((r-dt2*9.)*5.5)*exp(-pow(r-dt2*9.,2.)*.8);
  return h;
}

vec3 outside(vec3 p, vec3 r){
  if(r.z<-.3) return vec3(.014,.04,.13)*(.4+2.2*patchLight(vec2(p.x+r.x*11.,p.y+r.y*11.)));
  if(r.y<-.3) return vec3(.11,.05,.022);
  return env(r);
}

vec3 trace(vec3 ro, vec3 rd){
  vec3 col=vec3(0), thr=vec3(1), hp=vec3(0), hd=vec3(0); int hid=0;
  for(int bounce=0;bounce<int(nmax);bounce++){
    float t=1e9; int id=0; vec3 n=vec3(0); int bi=-1;
    float a=dot(rd.xz,rd.xz), b=dot(ro.xz,rd.xz), c0=dot(ro.xz,ro.xz);
    if(a>1e-8){
      for(int k=0;k<2;k++){
        float rr=k==0?RO:RI, h=b*b-a*(c0-rr*rr);
        if(h>0.){ h=sqrt(h); for(int j=0;j<2;j++){ float tt=(-b+(j==0?-h:h))/a; if(tt>.0015&&tt<t){ float y=ro.y+rd.y*tt; if(y>(k==0?0.:BASE)&&y<GH){ t=tt; id=1+k; } } } }
      }
      if(sTop>sBot){ float h=b*b-a*(c0-SR*SR); if(h>0.){ h=sqrt(h); for(int j=0;j<2;j++){ float tt=(-b+(j==0?-h:h))/a; if(tt>.0015&&tt<t){ float y=ro.y+rd.y*tt; if(y>sBot&&y<sTop){ t=tt; id=6; } } } } }
    }
    if(abs(rd.y)>1e-6){
      float tt=(BASE-ro.y)/rd.y; if(tt>.0015&&tt<t){ vec2 q=ro.xz+rd.xz*tt; if(dot(q,q)<RI*RI){ t=tt; id=3; } }
      tt=(GH-ro.y)/rd.y; if(tt>.0015&&tt<t){ vec2 q=ro.xz+rd.xz*tt; float r2=dot(q,q); if(r2<RO*RO&&r2>RI*RI){ t=tt; id=4; } }
      if(lvl>BASE+.03){ tt=(lvl-ro.y)/rd.y; if(tt>-.3){ vec2 q=ro.xz+rd.xz*tt; tt=(lvl+surfH(q)-ro.y)/rd.y; q=ro.xz+rd.xz*tt; if(tt>.0015&&tt<t&&dot(q,q)<RI*RI){ t=tt; id=5; } } }
    }
    for(int i=0;i<int(nb);i++){
      vec3 oc=ro-B[i].xyz; float r=abs(B[i].w), bb=dot(oc,rd), h=bb*bb-dot(oc,oc)+r*r;
      if(h>0.){ float tt=-bb-sqrt(h); if(tt>.0015&&tt<t){ t=tt; id=7; bi=i; } }
    }
    if(rd.z<-1e-5){ float tt=(ZW-ro.z)/rd.z; if(tt>0.&&tt<t){ t=tt; id=10; } }
    if(rd.y<-1e-5){ float tt=-ro.y/rd.y; if(tt>0.&&tt<t){ t=tt; id=11; } }
    { float tt=ellip(ro,rd,LC,LR); if(tt<t){ t=tt; id=12; } }
    { float tt=ellip(ro,rd,LC+vec3(2.95,.05,0),vec3(.62,.52,.52)); if(tt<t){ t=tt; id=16; } }
    {
      vec3 oc=ro-HC; float bb=dot(oc,rd), h=bb*bb-dot(oc,oc)+HR*HR;
      if(h>0.){ h=sqrt(h); float t0=-bb-h, t1=-bb+h; vec3 p0=ro+rd*t0;
        if(t0>.002&&dot(p0-HC,HN)<0.){ if(t0<t){ t=t0; id=13; } }
        else { float dn=dot(rd,HN); if(abs(dn)>1e-5){ float tc=dot(HC-ro,HN)/dn; if(tc>.002&&tc>t0&&tc<t1&&tc<t){ t=tc; id=14; } } } }
    }
    { float tt=tapHit(ro,rd); if(tt<t){ t=tt; id=15; } }

    if(id==0){ col+=thr*env(rd); break; }
    vec3 p=ro+rd*t;
    if(id>=10){ hid=id; hp=p; hd=rd; break; }
    if(id==7){
      vec3 C=B[bi].xyz; float r=abs(B[bi].w); bool air=B[bi].w>0.;
      vec3 nn=(p-C)/r;
      float cs=max(dot(-rd,nn),0.);
      float rim=pow(1.-cs,air?1.7:2.4);
      col+=thr*(vec3(.50,.78,1.0)*rim*(air?.95:.7)+SUN*pow(max(dot(reflect(rd,nn),L),0.),50.)*.9);
      thr*=1.-rim*.35;
      ro=p+rd*(2.*cs*r+.003); continue;
    }
    if(id==1||id==2){
      n=vec3(p.x,0,p.z)/(id==1?RO:RI);
      float lip=smoothstep(GH-.16,GH,p.y); n=normalize(n+vec3(0,lip*1.1,0));
      if(id==2&&p.y<lvl){
        vec3 tg=normalize(vec3(-n.z,0,n.x));
        float k=wob*(1.+1.2*smoothstep(.8,-2.6,p.x))*sin(p.y*1.55-T*6.4+p.z*.9)+turb*.020*(fb(vec2(atan(p.x,p.z)*5.,p.y*1.3-T*6.))-.5);
        n=normalize(n+tg*k);
      }
      vec3 base=n; n=base;
    }
    else if(id==3||id==4) n=vec3(0,1,0);
    if(id==4){ float r=length(p.xz), u=(r-(RO+RI)*.5)/((RO-RI)*.5); n=normalize(vec3(p.x/r*u*.95,1.-.5*u*u,p.z/r*u*.95)); }
    if(id==5){ float e=.04; float h0=surfH(p.xz); n=normalize(vec3(-(surfH(p.xz+vec2(e,0))-h0)/e, 1., -(surfH(p.xz+vec2(0,e))-h0)/e)); }
    if(id==6){
      float w=vn(vec2(p.y*1.7+T*55.,atan(p.x,p.z)*2.))-.5, w2=vn(vec2(p.y*3.1+T*80.,atan(p.x,p.z)*3.+9.))-.5;
      n=normalize(vec3(p.x,0,p.z)); col+=thr*vec3(.16,.23,.30)*pow(1.-abs(dot(rd,n)),1.5)*(.6+1.2*max(w2+.2,0.)); n=normalize(n+vec3(w*.6,w2*.9,w*.4));
    }
    if(dot(n,rd)>0.) n=-n;
    float n1=ior(p-rd*.004), n2=ior(p+rd*.004);
    if(id==5){ n1=rd.y<0.?1.:1.333; n2=rd.y<0.?1.333:1.; }
    if(abs(n1-n2)<.01){ ro=p+rd*.005; continue; }
    float eta=n1/n2, ci=clamp(dot(-rd,n),0.,1.), k=1.-eta*eta*(1.-ci*ci);
    if(k<0.){ rd=reflect(rd,n); ro=p+rd*.003; thr*=.92; continue; }
    float r0=pow((n1-n2)/(n1+n2),2.), cc=n1>n2?sqrt(k):ci, fr=r0+(1.-r0)*pow(1.-cc,5.);
    if(min(n1,n2)<1.1){
      vec3 rr=reflect(rd,n);
      col+=thr*fr*outside(p,rr)*.95;
      col+=thr*SUN*pow(max(dot(rr,L),0.),500.)*3.;
    }
    thr*=(1.-fr);
    if(n2>1.4&&n2<1.6) thr*=vec3(.985,.995,.995);
    if(n1>1.32&&n1<1.34) thr*=exp(-vec3(.020,.007,.004)*t);
    if(n1>1.4) thr*=exp(-vec3(.045,.012,.018)*t);
    if(id==2&&abs(p.y-lvl)<.16&&lvl>BASE+.1){ float m=1.-abs(p.y-lvl)/.16; col+=thr*vec3(.55,.68,.78)*m*.55; thr*=1.-.35*m; }
    if(id==4) col+=thr*vec3(.05,.07,.08);
    rd=normalize(eta*rd+(eta*ci-sqrt(k))*n);
    ro=p+rd*.003;
  }
  if(hid>0){
    vec3 p=hp, c=vec3(0);
    if(hid==10) c=p.y<26.?wallShade(p,hd,true):env(hd);
    else if(hid==11) c=p.z<30.?woodShade(p,hd):env(hd);
    else if(hid==12) c=lemonSkin(p,normalize((p-LC)/(LR*LR)),hd);
    else if(hid==13) c=lemonSkin(p,normalize(p-HC),hd);
    else if(hid==14) c=lemonCut(p);
    else if(hid==16) c=lemonSkin(p,normalize((p-LC-vec3(2.95,.05,0))/vec3(.38,.27,.27)),hd);
    else c=brass(p,hd);
    col+=thr*c;
  }
  return col;
}

void main(){
  vec2 u=((gl_FragCoord.xy+jit)*2.-R)/R.y;
  vec3 rd=normalize(cX*u.x+cY*u.y+cZ*foc);
  vec3 F=cP+rd*(focus/dot(rd,cZ));
  vec3 ro=cP+cX*ap.x+cY*ap.y; rd=normalize(F-ro);
  o=vec4(min(trace(ro,rd),vec3(14.))*wgt,1.);
}`;

let G, P, buf, wallTex, locB;

// 墙上的画：钴蓝瓷砖，一群往左游的金鱼。中间那条正对着杯子
function paintWall() {
  const K = 80, c = document.createElement('canvas'); c.width = 48 * K; c.height = 28 * K;
  const x = c.getContext('2d');
  const X = (v) => (v + 24) * K, Y = (v) => (26 - v) * K;
  x.fillStyle = '#143c86'; x.fillRect(0, 0, c.width, c.height);
  for (let i = -5; i <= 5; i++) for (let j = -2; j <= 4; j++) {          // 每块砖釉色深浅不同，带流釉的斑
    const cx = i * TS, cy = FY + j * TS, v = hash(i, j, 1);
    x.save(); x.beginPath(); x.rect(X(cx - TS / 2), Y(cy + TS / 2), TS * K, TS * K); x.clip();
    x.fillStyle = `hsl(${214 + 10 * hash(i, j, 2)},${70 + 12 * v}%,${25 + 9 * v}%)`; x.fillRect(X(cx - TS / 2), Y(cy + TS / 2), TS * K, TS * K);
    for (let k = 0; k < 14; k++) {
      const gx = X(cx + (hash(i, j, k, 3) - 0.5) * TS), gy = Y(cy + (hash(i, j, k, 4) - 0.5) * TS), r = (0.5 + 1.8 * hash(i, j, k, 5)) * K, g = x.createRadialGradient(gx, gy, 0, gx, gy, r);
      const light = hash(i, j, k, 6) > 0.5;
      g.addColorStop(0, light ? 'rgba(70,150,215,0.20)' : 'rgba(5,15,55,0.24)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(gx - r, gy - r, 2 * r, 2 * r);
    }
    x.restore();
  }
  x.lineCap = 'round'; x.lineJoin = 'round';
  // 水纹：几道手绘的波浪，横穿整面墙
  const wave = (y0, amp, len, ph, col, w) => {
    x.strokeStyle = col; x.lineWidth = w * K; x.beginPath();
    for (let v = -24; v <= 24; v += 0.1) { const yy = y0 + amp * Math.sin((v / len) * 6.283 + ph); v === -24 ? x.moveTo(X(v), Y(yy)) : x.lineTo(X(v), Y(yy)); }
    x.stroke();
  };
  wave(2.35, 0.22, 2.8, 0.4, 'rgba(120,205,235,0.95)', 0.17);
  wave(1.6, 0.2, 2.8, 2.2, 'rgba(225,242,250,0.85)', 0.11);
  wave(13.6, 0.24, 3.6, 1.0, 'rgba(120,205,235,0.55)', 0.13);

  // 一条金鱼：原点在身体中间，朝左；w 是总长（厘米），sq 把身子压短（杯子会把它横着拉长）
  const fish = (cx, cy, w, sq, rot, seed, tall = 1) => {
    x.save(); x.translate(X(cx), Y(cy)); x.rotate(rot); x.scale((w / 4) * K * sq, (w / 4) * K * tall);
    const P2 = (d) => new Path2D(d), line = (col, lw) => { x.strokeStyle = col; x.lineWidth = lw; };
    const fill = (p, col, edge = '#fff1cf', lw = 0.075) => { x.fillStyle = col; x.fill(p); line(edge, lw); x.stroke(p); };
    const tail = P2('M0.55,-0.08 C1.0,-0.45 1.35,-1.5 2.15,-1.62 C1.92,-1.12 2.05,-0.82 1.55,-0.42 C1.82,-0.2 1.86,-0.08 1.42,0.04 C1.9,0.22 2.12,0.62 1.98,1.0 C2.02,1.3 2.14,1.45 2.22,1.68 C1.35,1.6 1.02,0.72 0.55,0.22 Z');
    const tg = x.createLinearGradient(0.5, 0, 2.2, 0); tg.addColorStop(0, '#ff5a14'); tg.addColorStop(0.55, '#ff8a1f'); tg.addColorStop(1, '#ffd36a');
    fill(tail, tg);
    line('rgba(190,40,0,0.75)', 0.045);
    for (let i = 0; i < 9; i++) { const a = -1.3 + i * 0.34; x.beginPath(); x.moveTo(0.7, 0.05); x.quadraticCurveTo(1.25, a * 0.45, 1.88 - Math.abs(a) * 0.05, a * 1.05); x.stroke(); }
    const dorsal = P2('M-0.55,-0.86 C-0.2,-1.55 0.5,-1.72 0.92,-1.42 C0.62,-1.15 0.66,-0.82 0.72,-0.5 Z');
    fill(dorsal, '#ff7a18');
    line('rgba(190,40,0,0.75)', 0.045);
    for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(-0.3 + i * 0.22, -0.85 + i * 0.05); x.quadraticCurveTo(-0.02 + i * 0.22, -1.3, 0.16 + i * 0.18, -1.52 + Math.abs(i - 2) * 0.06); x.stroke(); }
    const belly = P2('M-0.45,0.78 C-0.5,1.25 -0.1,1.55 0.28,1.52 C0.12,1.2 0.18,1.0 0.34,0.72 Z'); fill(belly, '#ffa52e');
    const body = P2('M-1.82,0.02 C-1.8,-0.55 -1.15,-1.02 -0.35,-1.02 C0.35,-1.02 0.85,-0.55 1.02,-0.04 C0.85,0.5 0.35,0.96 -0.42,0.96 C-1.2,0.96 -1.8,0.56 -1.82,0.02 Z');
    const bg = x.createLinearGradient(0, -1, 0, 1); bg.addColorStop(0, '#f22f08'); bg.addColorStop(0.45, '#ff6a10'); bg.addColorStop(0.82, '#ffab27'); bg.addColorStop(1, '#ffe39a');
    x.fillStyle = bg; x.fill(body);
    x.save(); x.clip(body);
    line('rgba(255,232,150,0.9)', 0.05);                                  // 鳞
    for (let r = 0; r < 7; r++) for (let k = 0; k < 8; k++) {
      const sx = -0.78 + k * 0.27 + (r % 2) * 0.135, sy = -0.8 + r * 0.27;
      x.beginPath(); x.arc(sx, sy, 0.15, -1.15, 1.15); x.stroke();
    }
    x.fillStyle = 'rgba(255,255,255,0.18)'; x.beginPath(); x.ellipse(-0.35, -0.5, 0.95, 0.22, 0.05, 0, 7); x.fill();
    x.restore();
    line('#fff1cf', 0.085); x.stroke(body);
    line('#c02a05', 0.07); x.beginPath(); x.arc(-1.38, 0.0, 0.78, -0.92, 0.92); x.stroke();   // 鳃盖
    const fin = P2('M-0.82,0.24 C-0.3,0.2 0.12,0.55 0.1,0.98 C-0.3,0.95 -0.72,0.7 -0.82,0.24 Z'); fill(fin, '#ffc23a', '#fff1cf', 0.06);
    line('rgba(190,60,0,0.7)', 0.035); for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-0.72, 0.3); x.lineTo(-0.35 + i * 0.13, 0.88 - i * 0.05 + (i === 0 ? -0.08 : 0)); x.stroke(); }
    x.fillStyle = '#fff6df'; x.beginPath(); x.arc(-1.22, -0.24, 0.34, 0, 7); x.fill(); line('#b92a06', 0.06); x.stroke();
    x.fillStyle = '#0a0d1c'; x.beginPath(); x.arc(-1.29, -0.23, 0.2, 0, 7); x.fill();
    x.fillStyle = '#ffffff'; x.beginPath(); x.arc(-1.36, -0.31, 0.07, 0, 7); x.fill();
    line('#9e1f04', 0.08); x.beginPath(); x.moveTo(-1.8, 0.17); x.quadraticCurveTo(-1.64, 0.24, -1.52, 0.17); x.stroke();
    x.restore();
    // 嘴前面吐的泡
    for (let i = 0; i < 3; i++) {
      const bx = cx - (w / 4) * sq * (2.2 + i * 0.18 + 0.12 * Math.sin(seed + i * 2)), by = cy + (w / 4) * (0.05 + i * 0.55), r = (w / 4) * (0.13 + i * 0.06);
      x.save(); x.translate(X(bx), Y(by)); x.scale(sq, 1);
      x.strokeStyle = 'rgba(215,244,255,0.95)'; x.lineWidth = 0.075 * (w / 4) * K; x.beginPath(); x.arc(0, 0, r * K, 0, 7); x.stroke();
      x.fillStyle = 'rgba(255,255,255,0.95)'; x.beginPath(); x.arc(-r * K * 0.35, -r * K * 0.35, r * K * 0.2, 0, 7); x.fill(); x.restore();
    }
  };
  // 水草
  const weed = (bx, by, h, ph, col) => {
    x.strokeStyle = col; for (let k = 0; k < 3; k++) {
      let px = bx + (k - 1) * 0.45, py = by;
      for (let i = 1; i <= 14; i++) { const u = i / 14, nx = bx + (k - 1) * (0.45 + u * 0.5) + 0.35 * Math.sin(u * 5 + ph + k * 2) * u, ny = by + h * u * (k === 1 ? 1 : 0.68); x.lineWidth = (0.3 * (1 - u) + 0.05) * K; x.beginPath(); x.moveTo(X(px), Y(py)); x.lineTo(X(nx), Y(ny)); x.stroke(); px = nx; py = ny; }
    }
  };
  weed(-7.6, 0.4, 6.4, 0, '#2fb39a'); weed(8.2, 0.3, 5.2, 2, '#2fb39a'); weed(-16.2, 0.4, 8.6, 4, '#249a8c'); weed(15.6, 0.3, 7.4, 1, '#249a8c');
  fish(0.1, FY + 0.05, 4.4, 0.82, 0, 1, 1.1);                                // 主角
  fish(-10.2, FY + 5.3, 3.5, 1.0, 0.05, 2); fish(-8.6, FY - 0.3, 2.9, 1.0, -0.04, 3); fish(-15.4, FY + 2.9, 3.0, 1.0, 0.02, 4);
  fish(9.4, FY + 4.4, 3.6, 1.0, -0.05, 5); fish(8.0, FY - 0.55, 2.7, 1.0, 0.04, 6); fish(15.3, FY + 1.4, 3.1, 1.0, 0.03, 7); fish(14.4, FY + 8.6, 2.6, 1.0, -0.03, 8); fish(-13.6, FY + 10.2, 2.6, 1.0, 0.03, 9);
  return c;
}

function camAt(t) {
  const u = keys(t, [[0, 0], [0.7, 0.04, ease.glide], [2.4, 0.55, ease.glide], [4.5, 0.68, ease.glide], [6.4, 1, ease.glide]]);
  const m = (a, b) => a + (b - a) * u;
  const at = [0, m(8.9, 7.2), 0], eye = [m(-3.8, 2.4), m(10.9, 9.9), 62];
  const d = Math.hypot(eye[0] - at[0], eye[1] - at[1], eye[2] - at[2]);
  return { eye, at, fov: (2 * Math.atan(m(10.2, 8.05) / d) * 180) / Math.PI, d };
}

export default {
  w: W, h: H, fps: FPS, dur: DUR,
  shots: [{ id: '一镜', from: 0, to: DUR, what: '龙头注水，杯后的鱼从下往上掉头', hero: '玻璃杯，占画面高六成五以上', cam: '慢推带横移', why: '高光和倒像随机位滑动' }],
  events: [{ t: 0.5, what: '拧开龙头' }, { t: 0.82, what: '水砸到杯底' }, { t: 2.55, what: '水面切过鱼身' }, { t: 3.9, what: '整条鱼掉头' }, { t: 4.45, what: '关水' }, { t: 4.95, what: '滴水起涟漪' }, { t: 5.9, what: '第二滴' }],
  async load() {
    G = gl(W, H); P = G.program(SCENE); buf = G.target(); wallTex = G.image(paintWall()); locB = G.g.getUniformLocation(P.p, 'B');
  },
  draw(ctx, t) {
    const g = G.g;
    g.bindFramebuffer(g.FRAMEBUFFER, buf.fb); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT);
    for (let s = 0; s < SAMPLES; s++) {
      const ts = t + (((s * 0.6180339 + 0.5 / SAMPLES) % 1) - 0.5) * (0.5 / FPS);
      const cam = camAt(ts), L_ = lens(cam.eye, cam.at, cam.fov);
      const an = s * 2.39996, rr = 0.3 * Math.sqrt((s + 0.5) / SAMPLES);
      const lv = level(ts), tIn = hitAt(ON);
      const front = ts < ON ? SPOUT : Math.max(lv > BASE + 0.05 ? lv : BASE, SPOUT - 0.5 * G_ * (ts - ON) ** 2);
      const top = ts < OFF ? SPOUT : SPOUT - 0.5 * G_ * (ts - OFF) ** 2;
      const pour = seg(ts, tIn, tIn + 0.15) * (1 - seg(ts, OFF, OFF + 0.2)), after = ts > OFF ? Math.exp(-(ts - OFF) * 1.5) : 0;
      const handle = keys(ts, [[0, 0], [0.38, 0], [0.45, -0.22, ease.glide], [0.7, 1.75, ease.arrive], [4.2, 1.75], [4.46, -0.12, ease.glide], [4.62, 0, ease.glide]]);
      const hits = DRIPS.map((d) => ts - (d + Math.sqrt((2 * (SPOUT - 0.25 - level(d))) / G_)));
      const bl = balls(ts), arr = new Float32Array(72 * 4); bl.forEach((b, i) => arr.set(b, i * 4));
      const vars = {
        cP: L_.cP, cX: L_.cX, cY: L_.cY, cZ: L_.cZ, foc: L_.foc, focus: cam.d, T: ts, lvl: lv, wgt: 1 / SAMPLES, nb: bl.length,
        jit: [((s * 0.7548776 + 0.5) % 1) - 0.5, ((s * 0.5698402 + 0.5) % 1) - 0.5], ap: [Math.cos(an) * rr, Math.sin(an) * rr],
        rip: pour + 0.45 * after * seg(ts, OFF, OFF + 0.05), turb: Math.max(pour, after * 0.7),
        wob: 0.012 + 0.04 * pour + 0.03 * after + (ts > tIn ? 0.012 * seg(ts, 3.8, 4.6) : -0.012),
        handle, nstep: 56, nmax: 11, sTop: ts < ON ? 0 : top, sBot: ts < ON ? 1 : front, WALL: wallTex, dt1: hits[0], dt2: hits[1],
      };
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
      G.pass(P, buf, vars, (gg) => { gg.uniform4fv(locB, arr); gg.drawArrays(gg.TRIANGLES, 0, 3); });
      g.disable(g.BLEND);
      if (s % 8 === 7) g.finish();
    }
    G.finish(buf, { t, exposure: 1.12, bloom: 0.11, cut: 1.3, vignette: 0.55, grain: 0.012 });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
