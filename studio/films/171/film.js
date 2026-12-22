// 171 扫描线分时定格：长颈鹿追着鼻尖前的蝴蝶甩脖子，扫描线从下往上写，把脖子写成一道大 S。
// 做法：画面第 r 行显示的是“扫描线走到这一行那一刻”的场景。每帧为 1080 行各算一份姿态，写进贴图，着色器按像素所在行取用。
import { gl } from '/kit/gl.js';
import { seg, ease, keys, clamp } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 7;
const GX = 0.45;                         // 长颈鹿站的横坐标（1 单位 = 100 像素）
const HEADY = 8.2;                       // 头心高度

// ── 扫描线时间表：屏幕纵坐标（自上而下）随时间走 ──
const LINE = [[0.55, 1100], [1.15, 880], [4.30, 392], [5.45, 62], [5.72, -40]];
const lineY = (t) => keys(t, LINE.map(([a, b]) => [a, b, ease.linear]));
const crossAt = (y) => {                 // 扫描线走到第 y 行的时刻（反查时间表）
  if (y >= LINE[0][1]) return LINE[0][0];
  for (let i = 1; i < LINE.length; i++) if (y >= LINE[i][1]) { const [a, p] = LINE[i - 1], [b, q] = LINE[i]; return a + (b - a) * (p - y) / (p - q); }
  return LINE.at(-1)[0];
};

// ── 表演：所有动作都只由时间决定 ──
const S = ease.glide;
const headX = (t) => keys(t, [[0, 0], [0.25, 0], [0.75, 0.42, S], [1.45, -1.22, S], [2.42, 1.3, S], [3.38, -1.22, S], [4.2, 0.62, S]]);
const vel = (t) => (headX(t + 0.02) - headX(t - 0.02)) / 0.04;
const blinkAt = (t, c, d = 0.09) => Math.max(0, 1 - Math.abs(t - c) / d);
const land = (t) => seg(t, 3.85, 4.25, ease.glide);           // 蝴蝶落到鼻尖

// 鼻尖在屏幕上的位置（三维点按相机投影）
const proj = (x, y, z) => { const k = 30 / (30 - z); return [960 + 100 * x * k, 1080 - 100 * (3.2 + (y - 3.2) * k)]; };

function butterfly(t) {
  // 蝴蝶比头先到一步：左、右、左、右地引着走；横穿时从角尖上方飞过去，不挡脸
  const path = (u) => keys(u, [[0.05, 1720], [0.75, 1330, ease.arrive], [1.35, 660, S], [1.55, 650], [2.3, 1390, S], [2.55, 1380], [3.25, 660, S], [3.45, 670], [3.95, 1270, S]]);
  const bx = path(t) + 16 * Math.sin(t * 7.3) + 9 * Math.sin(t * 12.1);
  const over = Math.exp(-(((bx - 960 - 100 * (GX + headX(t))) / 215) ** 2)) * seg(t, 0.4, 0.8);
  const fly = [bx, (215 + 34 * Math.sin(t * 3.9 + 1.2) + 14 * Math.sin(t * 9.4)) * (1 - over) + 62 * over];
  fly[1] = 120 + (fly[1] - 120) * seg(t, 0.05, 0.75, ease.arrive);
  const n = proj(GX + headX(t), HEADY - 0.66, 1.55), l = land(t);        // 停在鼻头上，不挡眼睛
  const x = fly[0] + (n[0] - fly[0]) * l, y = fly[1] + (n[1] - fly[1]) * l - 70 * Math.sin(Math.PI * l);
  const flap = Math.abs(Math.cos(t * Math.PI * 7.5));
  const open = (0.16 + 0.84 * flap) * (1 - l) + (0.93 + 0.07 * Math.sin(t * 6)) * l;
  const ang = clamp((path(t + 0.05) - path(t - 0.05)) / 260, -0.45, 0.45) * (1 - l) + 0.05 * l;
  return [x, y, open, ang, 1 - 0.34 * l];
}

function pose(t) {
  const hx = headX(t), v = vel(t), l = land(t);
  const tilt = clamp(-v * 0.05, -0.2, 0.2) + 0.07 * seg(t, 4.15, 4.45);
  const bf = butterfly(t);
  const eyeX = 960 + 100 * (GX + hx), eyeY = 1080 - 100 * (HEADY + 0.2);
  let lx = clamp((bf[0] - eyeX) / 260, -0.55, 0.55), ly = clamp((eyeY - bf[1]) / 200, -0.5, 0.55);
  lx *= 1 - l; ly = ly * (1 - l) - 0.33 * l;
  const cross = seg(t, 4.0, 4.3, ease.arrive);
  const blink = Math.max(blinkAt(t, 0.42), blinkAt(t, 1.95), blinkAt(t, 3.05));
  const flick = (c) => 0.45 * Math.exp(-Math.max(0, t - c) * 7) * Math.sin(Math.max(0, t - c) * 26);
  const perk = 0.22 * seg(t, 4.1, 4.4, ease.arrive);
  const earL = -0.1 + flick(0.3) + flick(2.7) + perk + clamp(v * 0.07, -0.3, 0.3);
  const earR = -0.1 + flick(0.55) + flick(4.22) + perk - clamp(v * 0.07, -0.3, 0.3);
  const tongue = seg(t, 4.12, 4.4, ease.arrive);
  return [hx, tilt, earL, earR, lx, ly, cross, blink, bf[0], bf[1], bf[2], bf[3], t, tongue, bf[4], 0];
}

const FRAG = `
uniform sampler2D P; uniform vec2 R; uniform float now, ly, live; out vec4 o;
#define GX ${GX.toFixed(3)}
#define HEADY ${HEADY.toFixed(3)}
#define HS 1.18
float hX, tilt, earL, earR, cross_, blink, tongue, T, bfS; vec2 look; vec4 bfly;

float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p*=2.03;a*=.5;}return s;}
// 长颈鹿花斑：三维细胞纹，返回离两块斑交界的距离
float patchEdge(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int z=-1;z<2;z++)for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 g=vec3(x,y,z),r=g+.15+.7*h3(i+g)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}

float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){
  vec3 ba=b-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il2=1./l2;vec3 pa=p-a;float y=dot(pa,ba),z=y-l2;vec3 q=pa*l2-ba*y;float x2=dot(q,q),y2=y*y*l2,z2=z*z*l2;float k=sign(rr)*rr*rr*x2;
  if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il2-r2; if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il2-r1; return (sqrt(x2*a2*il2)+y*rr)*il2-r1;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}

// 材质号：1 花斑皮 2 嘴套 3 眼 4 深色（角尖、鬃毛） 5 耳 6 舌
void pick(inout float d,inout int m,inout vec3 ob,float nd,int nm,vec3 nob){if(nd<d){d=nd;m=nm;ob=nob;}}

vec3 headLocal(vec3 p){vec3 h=p-vec3(GX+hX,HEADY,.05);h.xy=rot(-tilt)*h.xy;return h/HS;}

float map(vec3 p,out int m,out vec3 ob){
  vec3 q=p-vec3(GX,0,0);
  float w=smoothstep(1.9,4.7,q.y);
  vec3 n=q-vec3(hX*w,0,0);
  // 脖子
  float neck=cone(n,vec3(0,1.5,-1.35),vec3(0,7.65,-.12),1.14,.57);
  // 身子和前腿：往右后方伸过去
  vec3 b=q-vec3(.55,.5,-2.35); b.xz=rot(.55)*b.xz;
  float body=ell(b,vec3(2.3,1.72,2.7));
  float leg=min(cone(q,vec3(-1.25,.6,-1.3),vec3(-1.45,-3.2,-1.),.66,.34),cone(q,vec3(1.3,.5,-1.6),vec3(1.55,-3.2,-1.45),.66,.34));
  body=smin(body,leg,.45);
  float skin=smin(neck,body,.75);
  vec3 h=headLocal(p);
  // 头
  float skull=ell(h-vec3(0,.12,0),vec3(.74,.78,.66));
  float brow=min(ell(h-vec3(-.46,.46,.34),vec3(.4,.24,.36)),ell(h-vec3(.46,.46,.34),vec3(.4,.24,.36)));
  skull=smin(skull,brow,.18);
  float muz=ell(h-vec3(0,-.64,.5),vec3(.6,.5,.7));
  muz=smin(muz,ell(h-vec3(0,-.6,.82),vec3(.57,.4,.46)),.2);
  float head=smin(skull,muz,.34);
  float headS=head*HS;
  float d=smin(skin,headS,.3); m=1; ob=n;
  if(headS<skin+.06){ob=h; m= (muz<skull-.02)?2:1; if(m==1) ob=h+vec3(9.,0,0);}
  // 鬃毛：脖子右后侧一道毛边
  {float u=clamp((n.y-1.6)/6.0,0.,1.);vec3 a=vec3(mix(1.0,.5,u),n.y,mix(-1.5,-.42,u));
   float tf=fract(n.y*4.2); float tooth=.12*(1.-tf)*smoothstep(0.,.12,tf)+.015*sin(n.y*31.);
   float mane=max(length((n-a)*vec3(1.,1.,.8))-(.13+tooth),max(2.2-n.y,n.y-7.9));
   pick(d,m,ob,mane*.55,7,n);}
  // 角
  for(int s=-1;s<2;s+=2){float f=float(s);
    float horn=cone(h,vec3(f*.26,.7,-.05),vec3(f*.42,1.3,-.08),.14,.095)*HS;
    pick(d,m,ob,horn,1,h+vec3(9.,0,0));
    pick(d,m,ob,(length(h-vec3(f*.43,1.35,-.08))-.19)*HS,4,h);
    // 耳
    vec3 e=h-vec3(f*.66,.4,-.14); float an=f>0.?earR:earL; e.xy=rot(-f*(.22+an))*e.xy; e.x*=f;
    vec3 ec=e-vec3(.52,0,0); float taper=1.-.45*smoothstep(0.,.55,ec.x);
    float ear=ell(ec,vec3(.6,.27*taper,.13));
    ear=max(ear,-ell(ec-vec3(.02,0,.14),vec3(.46,.17*taper,.09)));
    pick(d,m,ob,ear*HS*.85,5,ec);
    // 眼
    vec3 c=h-vec3(f*.43,.19,.55);
    pick(d,m,ob,(length(c)-.33)*HS,3,vec3(c.xy,c.z)+vec3(0,0,0)+vec3(f*10.,0,0));
  }
  if(tongue>.01){vec3 tq=h-vec3(.17,-.98-.14*tongue,1.0); tq.xy=rot(.28)*tq.xy;
    pick(d,m,ob,ell(tq,vec3(.17,.1+.2*tongue,.1))*HS,6,tq);}
  return d;
}
float mapD(vec3 p){int m;vec3 ob;return map(p,m,ob);}
vec3 nrm(vec3 p){vec2 e=vec2(1,-1)*.0035;return normalize(e.xyy*mapD(p+e.xyy)+e.yyx*mapD(p+e.yyx)+e.yxy*mapD(p+e.yxy)+e.xxx*mapD(p+e.xxx));}
float shadow(vec3 p,vec3 l){float r=1.,t=.06;for(int i=0;i<36;i++){float d=mapD(p+l*t);r=min(r,9.*d/t);if(r<.01||t>6.)break;t+=clamp(d,.04,.4);}return clamp(r,0.,1.);}
float ao(vec3 p,vec3 n){float o_=0.,s=1.;for(int i=1;i<6;i++){float h=.09*float(i);o_+=(h-mapD(p+n*h))*s;s*=.7;}return clamp(1.-1.1*o_,0.,1.);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}

vec3 giraffeColor(vec3 p,vec3 rd,int m,vec3 ob){
  vec3 n=nrm(p), al; float gloss=.12, gp=18.;
  vec3 cream=lin(vec3(.98,.77,.40)), brown=lin(vec3(.50,.23,.09)), dk=lin(vec3(.24,.11,.08));
  if(m==1){
    bool onHead=ob.x>4.; vec3 s=onHead?ob-vec3(9,0,0):ob;
    float fr=onHead?2.7:1.48; vec3 sp=s*fr; sp+=.22*vec3(vn(s.yz*3.),vn(s.xz*3.),vn(s.xy*3.));
    float e=patchEdge(sp);
    float k=smoothstep(.085,.135,e);
    if(onHead) k*=smoothstep(-.25,.25,s.y)*(1.-.8*smoothstep(.45,.62,s.z));
    float tone=vn(s.xy*5.+s.z*3.);
    al=mix(cream,mix(brown,brown*1.55,tone*.6),k)*(.9+.2*vn(s.xy*14.+s.zz*11.));
  } else if(m==2){
    al=mix(lin(vec3(.98,.79,.52)),lin(vec3(.93,.62,.45)),smoothstep(-.45,-.85,ob.y));
    float nose=min(length((ob.xy-vec2(-.22,-.45))*vec2(1,1.55)),length((ob.xy-vec2(.22,-.45))*vec2(1,1.55)));
    al=mix(dk,al,smoothstep(.085,.11,nose+step(ob.z,.8)));
    float mouth=abs(ob.y-(-.93+.62*ob.x*ob.x));
    al=mix(dk,al,max(smoothstep(.022,.045,mouth),max(step(.43,abs(ob.x)),step(ob.z,.7))));
    gloss=.25;
  } else if(m==3){
    float side=ob.x>0.?1.:-1.; vec3 c=ob-vec3(side*10.,0,0); vec3 cn=normalize(c);
    vec3 dir=normalize(vec3(look.x-side*cross_*.78,look.y-cross_*.12,1.));
    float a=acos(clamp(dot(cn,dir),-1.,1.));
    al=lin(vec3(.97,.95,.9));
    al=mix(lin(vec3(.36,.17,.06)),al,smoothstep(.50,.54,a));
    al=mix(lin(vec3(.03,.015,.015)),al,smoothstep(.34,.37,a));
    vec3 gl1=normalize(dir+vec3(-.3,.3,0)), gl2=normalize(dir+vec3(.22,-.2,0));
    al=mix(vec3(1.6),al,smoothstep(.09,.12,acos(clamp(dot(cn,gl1),-1.,1.))));
    al=mix(vec3(1.),al,smoothstep(.035,.055,acos(clamp(dot(cn,gl2),-1.,1.))));
    float lid=.70-blink*1.9-cross_*.06; float yy=cn.y-.12*cn.x*cn.x*side*0.;
    if(yy>lid) al=lin(vec3(.80,.52,.27));
    al=mix(al,dk,1.-smoothstep(.04,.09,abs(yy-lid)));
    gloss=yy>lid?.1:1.2; gp=120.;
  } else if(m==4){ al=dk*(1.+.6*vn(ob.xy*22.)); gloss=.15; }
  else if(m==7){ al=lin(vec3(.52,.22,.07))*(.7+.8*vn(vec2(ob.x*9.,ob.y*30.))); gloss=.1; }
  else if(m==5){
    float inner=(1.-smoothstep(.75,1.05,length(ob.xy/vec2(.46,.16))))*smoothstep(-.02,.06,ob.z);
    al=mix(cream*vec3(.85,.72,.6),lin(vec3(.85,.42,.36)),inner);
    al=mix(al,dk,smoothstep(.34,.52,ob.x));
  } else { al=lin(vec3(.86,.30,.36)); al*=1.-.35*(1.-smoothstep(.01,.035,abs(ob.x))); gloss=.5; gp=50.; }
  // 光：左上前方一束暖的落日光，天空补冷光，右后方一道逆光勾边
  vec3 K=normalize(vec3(-.72,.34,.55)), B=normalize(vec3(.75,.35,-.55));
  float nk=dot(n,K), sh=nk>-.1?shadow(p+n*.02,K):0., oc=ao(p,n);
  float dif=max(nk*.85+.15,0.)*sh;
  vec3 c=al*(vec3(1.0,.70,.42)*3.0*dif);
  c+=al*mix(vec3(.34,.16,.16),vec3(.30,.30,.62),n.y*.5+.5)*1.25*oc;
  float fr=pow(1.-clamp(dot(n,-rd),0.,1.),2.6);
  c+=vec3(1.0,.36,.30)*fr*(.25+1.6*max(dot(n,B),0.))*oc*.55;
  c+=vec3(1.0,.82,.6)*gloss*pow(max(dot(n,normalize(K-rd)),0.),gp)*sh;
  c=c/(1.+c*.18)*1.08;
  return pow(max(c,0.),vec3(1./2.2));
}

// ── 远景（屏幕坐标，自上而下，单位像素） ──
float seg2(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
// 伞形金合欢
float acacia(vec2 p,vec2 base,float s,float seed){
  vec2 q=(p-base)/s; q.x+=sin(T*1.1+seed)*2.5*smoothstep(-160.,-330.,q.y);
  if(abs(q.x)>330.||q.y<-420.||q.y>20.) return 9.;
  float d=seg2(q,vec2(0,6),vec2(-14,-70))-mix(19.,14.,clamp(-q.y/70.,0.,1.));
  d=min(d,seg2(q,vec2(-14,-70),vec2(-4,-135))-13.);
  d=min(d,seg2(q,vec2(-4,-135),vec2(-62,-200))-9.);
  d=min(d,seg2(q,vec2(-62,-200),vec2(-148,-262))-6.);
  d=min(d,seg2(q,vec2(-62,-200),vec2(-66,-292))-5.);
  d=min(d,seg2(q,vec2(-4,-135),vec2(52,-232))-9.);
  d=min(d,seg2(q,vec2(52,-232),vec2(142,-280))-5.);
  d=min(d,seg2(q,vec2(52,-232),vec2(16,-308))-5.);
  float nz=(vn(q*.09+seed)-.5)*6.+(vn(q*.24)-.5)*4.;
  vec4 pads[6]=vec4[6](vec4(-150,-272,96,20),vec4(-62,-304,108,24),vec4(36,-330,150,27),vec4(150,-288,104,21),vec4(-12,-352,82,17),vec4(96,-350,70,15));
  for(int i=0;i<6;i++){ vec2 c=q-pads[i].xy; vec2 rr=pads[i].zw; if(c.y>0.) rr.y*=.55; float k0=length(c/rr),k1=length(c/(rr*rr)); float e=k0*(k0-1.)/max(k1,1e-4); d=min(d,e+nz); }
  return d*s;
}
vec3 background(vec2 p){
  float y=p.y;
  vec3 c=mix(vec3(.11,.13,.33),vec3(.31,.22,.48),smoothstep(0.,300.,y));
  c=mix(c,vec3(.78,.37,.46),smoothstep(230.,540.,y));
  c=mix(c,vec3(1.,.56,.32),smoothstep(480.,690.,y));
  c=mix(c,vec3(1.,.78,.45),smoothstep(650.,780.,y));
  vec2 sun=vec2(365,652); float ds=length(p-sun);
  c+=vec3(1.,.55,.22)*exp(-ds/190.)*.55;
  c=mix(c,vec3(1.,.95,.74),smoothstep(88.,84.,ds));
  // 云：横向拉长的几缕，底面被落日照亮
  float wx=p.x-T*16.;
  float cl=fbm(vec2(wx*.0028,y*.017));
  float band=smoothstep(110.,230.,y)*smoothstep(620.,470.,y);
  float a=smoothstep(.50,.68,cl)*band;
  float under=clamp((fbm(vec2(wx*.0028,(y+16.)*.017))-.50)*-7.+.5,0.,1.);
  vec3 cc=mix(vec3(.43,.23,.43),vec3(1.,.58,.40),under*smoothstep(150.,480.,y)+.12);
  c=mix(c,cc,a*.92);
  // 远处的平顶雪山
  float mx=p.x-1545.;
  float prof=552.+max(abs(mx)-105.,0.)*.56+(fbm(vec2(p.x*.02,3.))-.5)*14.+(abs(mx)<105.?(vn(vec2(p.x*.06,1.))-.5)*9.:0.);
  if(y>prof&&y<800.){
    vec3 mc=mix(vec3(.52,.28,.47),vec3(.83,.45,.45),smoothstep(560.,770.,y));
    mc*=1.-.11*smoothstep(-3.,3.,mx-(y-552.)*.22+(fbm(vec2(y*.05,5.))-.5)*40.-12.);      // 背光的半面
    float snow=prof+30.+34.*abs(fract(p.x*.031+fbm(vec2(p.x*.03,7.)))-.5)+14.*vn(vec2(p.x*.09,2.));
    if(y<snow&&abs(mx)<190.) mc=mix(vec3(1.,.76,.68),vec3(.72,.53,.70),smoothstep(-60.,90.,mx));
    c=mix(c,mc,smoothstep(prof,prof+1.5,y));
  }
  float r1=736.+(fbm(vec2(p.x*.0045,1.))-.5)*66.; c=mix(c,vec3(.55,.28,.40),smoothstep(r1,r1+1.5,y));
  float r2=766.+(fbm(vec2(p.x*.008,9.))-.5)*40.+(vn(vec2(p.x*.09,2.))-.5)*7.; c=mix(c,vec3(.37,.17,.28),smoothstep(r2,r2+1.5,y));
  // 草原地面：越近纹理越粗
  if(y>772.){
    float z=420./(y-748.); vec2 g=vec2((p.x-960.)*z*.012,z*5.);
    float k=smoothstep(772.,1080.,y);
    vec3 gc=mix(vec3(.80,.43,.25),vec3(.43,.20,.11),k);
    gc*=.78+.42*fbm(g*vec2(1.3,1.))+.16*(vn(vec2(p.x*.24,y*.06))-.5);
    gc+=vec3(.20,.10,.02)*smoothstep(.56,.75,fbm(g*.45+4.));
    gc+=vec3(.25,.12,.02)*exp(-abs(p.x-365.)/230.)*(1.-k);
    c=mix(c,gc,smoothstep(772.,775.,y));
  }
  // 金合欢
  float t1=acacia(p,vec2(1800,781),.34,3.); c=mix(c,vec3(.44,.21,.32),smoothstep(1.,-1.,t1));
  float t2=acacia(p,vec2(620,778),.27,5.);  c=mix(c,vec3(.45,.21,.31),smoothstep(1.,-1.,t2));
  float t3=acacia(p,vec2(1625,806),.66,8.); c=mix(c,vec3(.30,.12,.23),smoothstep(1.,-1.,t3));
  float t4=acacia(p,vec2(262,862),1.34,1.);
  if(t4<2.) c=mix(c,vec3(.19,.065,.13)+vec3(.55,.2,.05)*smoothstep(-7.,0.,t4)*step(p.x,sun.x)*.6,smoothstep(1.,-1.,t4));
  c=mix(c,vec3(.33,.14,.14),smoothstep(30.,4.,abs(y-866.))*smoothstep(190.,30.,abs(p.x-330.))*.55);
  // 天上的鸟
  for(int i=0;i<5;i++){float f=float(i);
    vec2 bp=vec2(1190.+f*62.+h1(f)*50.+T*46.,205.+abs(f-2.)*30.+h1(f+9.)*26.+sin(T*2.+f)*6.);
    vec2 q=p-bp; if(abs(q.x)<30.&&abs(q.y)<30.){ float fl=sin(T*9.+f*1.7)*8.; float s=1.-h1(f+3.)*.3;
      q/=s; float ax=abs(q.x); float d=abs(q.y-(-fl*ax/22.+3.*sin(ax/22.*3.14)*-1.))-mix(3.4,1.,clamp(ax/22.,0.,1.));
      if(ax<22.) c=mix(c,vec3(.17,.07,.18),smoothstep(1.,-.5,d)); }}
  return c;
}
// 近处的草：两层草叶
vec4 grass(vec2 p){
  vec4 acc=vec4(0);
  for(int L=0;L<2;L++){
    float cw=L==0?15.:23.; float base=L==0?1096.:1122.;
    if(p.y<(L==0?820.:830.)) continue;
    int i0=int(floor(p.x/cw));
    float cov=0.; vec3 col=vec3(0);
    for(int k=-4;k<=4;k++){ float i=float(i0+k)+float(L)*371.;
      float bx=(float(i0+k)+.2+.6*h1(i))*cw;
      float clump=vn(vec2(bx*.011,float(L)*7.));
      float ht=(L==0?70.:56.)+pow(clump,2.)*(L==0?190.:170.)+h1(i+5.)*40.;
      ht*=mix(.72,1.,smoothstep(150.,520.,abs(bx-1000.)));
      float u=(base-p.y)/ht; if(u<0.||u>1.) continue;
      float lean=(h1(i+2.)-.5)*70.+sin(T*2.1+bx*.013)*9.;
      float x=bx+lean*u*u;
      float wd=(L==0?3.6:4.8)*(1.-u*u)+.4;
      float a=clamp(wd-abs(p.x-x)+.5,0.,1.);
      if(a>0.){ vec3 g=L==0?mix(vec3(.30,.13,.07),vec3(.93,.58,.25),pow(u,1.6)):mix(vec3(.14,.055,.075),vec3(.52,.24,.13),pow(u,2.));
        g*=.8+.4*h1(i+8.); col=mix(col,g,a); cov=max(cov,a); }
    }
    acc.rgb=mix(acc.rgb,col,cov); acc.a=max(acc.a,cov);
  }
  return acc;
}
// 蓝闪蝶
vec4 flutter(vec2 p){
  vec2 q=(p-bfly.xy)/bfS; if(dot(q,q)>110.*110.) return vec4(0);
  q=rot(-bfly.w)*q; vec2 w=vec2(abs(q.x)/max(bfly.z,.12),q.y);
  vec2 a=rot(.48)*(w-vec2(34,-15)); float fw=(length(a/vec2(39,24))-1.)*22.;
  vec2 b=rot(-.62)*(w-vec2(23,18)); float hw=(length(b/vec2(27,21))-1.)*19.;
  float d=min(fw,hw); vec3 c=vec3(0); float al=0.;
  if(d<1.5){ al=smoothstep(1.2,-.8,d);
    float rr=length(w);
    c=mix(vec3(.30,.93,1.),vec3(.04,.30,.92),smoothstep(10.,58.,rr));
    c+=vec3(.25,.3,.3)*pow(max(sin(atan(w.y,w.x)*9.),0.),6.)*.35;
    c=mix(c,vec3(.035,.02,.09),smoothstep(-8.,-5.5,d));
    float dot_=length(mod(w+vec2(4,2),vec2(12,12))-6.); if(d>-6.&&d<-2.) c=mix(c,vec3(1.,.97,.9),smoothstep(2.4,1.4,dot_));
    c=mix(c,vec3(.04,.02,.08),smoothstep(3.5,1.,abs(w.y-.0*w.x))*step(w.x,30.)*.6);
  }
  float body=seg2(q,vec2(0,-16),vec2(0,24))-mix(5.5,3.,clamp(q.y/24.,0.,1.));
  float ant=min(seg2(vec2(abs(q.x),q.y),vec2(1,-18),vec2(15,-42))-1.1,length(vec2(abs(q.x),q.y)-vec2(15,-42))-3.);
  float bd=min(body,ant); float ba=smoothstep(1.,-.5,bd); c=mix(c,vec3(.09,.04,.08),ba); al=max(al,ba);
  return vec4(c,al);
}

void main(){
  vec2 sp=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
  int row=int(clamp(floor(sp.y),0.,1079.));
  vec4 a=texelFetch(P,ivec2(0,row),0),b=texelFetch(P,ivec2(1,row),0),c_=texelFetch(P,ivec2(2,row),0),d_=texelFetch(P,ivec2(3,row),0);
  hX=a.x; tilt=a.y; earL=a.z; earR=a.w; look=b.xy; cross_=b.z; blink=b.w; bfly=c_; T=d_.x; tongue=d_.y; bfS=d_.z;
  vec3 col=vec3(0); float hit=0.;
  vec3 ro=vec3(0,3.2,30);
  for(int sx=0;sx<2;sx++)for(int sy=0;sy<2;sy++){
    vec2 p=sp+vec2(float(sx),float(sy))*.5-.25;
    vec3 c=background(p);
    vec3 tg=vec3((p.x-960.)/100.,(1080.-p.y)/100.,0); vec3 rd=normalize(tg-ro);
    if(abs(tg.x-GX)<4.4){
      float t=23.; int m; vec3 ob; float d=1.;
      for(int i=0;i<150;i++){ d=map(ro+rd*t,m,ob); if(d<.0025||t>37.) break; t+=d*.75; }
      if(d<.012&&t<37.){ c=giraffeColor(ro+rd*t,rd,m,ob); hit+=.25; }
    }
    vec4 g=grass(p); c=mix(c,g.rgb,g.a);
    vec4 f=flutter(p); c=mix(c,f.rgb,f.a); hit=max(hit,f.a);
    col+=c*.25;
  }
  // 暗角和颗粒（固定在屏幕上，接缝看不出来）
  vec2 q=sp/R-.5; col*=1.-.30*dot(q,q)*dot(q,q)*3.-.08*dot(q,q);
  col+=(h2(sp)-.5)*.022;
  // 扫描线：一根亮线，扫到长颈鹿身上时更亮
  if(live>0.){
    float dy=sp.y-ly;
    float core=exp(-dy*dy/5.), halo=exp(-abs(dy)/15.), wide=exp(-abs(dy)/70.);
    vec3 tint=vec3(.55,1.,.93);
    col+=tint*(halo*.34+wide*.055)*(1.+hit*.2)*live;
    col=mix(col,vec3(.93,1.,.98),core*live);
    float edge=min(sp.x,R.x-sp.x);
    if(edge<30.&&abs(dy)<16.*(1.-edge/30.)) col=mix(col,vec3(.93,1.,.98),live);
  }
  o=vec4(col,1);
}`;

let G, P, tex;
const data = new Float32Array(4 * 4 * H);

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '定格', from: 0, to: DUR, what: '长颈鹿追蝴蝶甩脖子，扫描线把脖子写成大 S，蝴蝶落在鼻尖时定格', view: '主角', hero: '长颈鹿，占画面高 90%', cam: '停', why: '机位不动，背景才能证明动的是时间' }],
  events: [{ t: 0.3, what: '蝴蝶进场' }, { t: 0.55, what: '扫描线从地面升起' }, { t: 2.4, what: '甩脖子' }, { t: 4.2, what: '蝴蝶落鼻尖' }, { t: 5.72, what: '整张定住' }],
  async load() {
    G = gl(W, H); P = G.program(FRAG);
    const g = G.g; tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex);
    g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA32F, 4, H);
    for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.NEAREST);
  },
  shutter: (t) => (t < 4.3 ? 8 : 1),
  draw(ctx, t) {
    const ly = lineY(t);
    const nowPose = pose(t);
    for (let r = 0; r < H; r++) {
      const tc = crossAt(r + 0.5);
      data.set(tc < t ? pose(tc) : nowPose, r * 16);
    }
    const g = G.g; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tex);
    g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, 4, H, g.RGBA, g.FLOAT, data);
    const liveLine = t < LINE[0][0] ? 0 : 1 - seg(t, 5.66, 5.8);
    g.bindVertexArray(G.empty);
    G.pass(P, null, { P: { tex, kind: g.TEXTURE_2D }, now: t, ly, live: liveLine });
    ctx.drawImage(G.canvas, 0, 0);
    const flash = t > 5.72 ? 0.13 * Math.exp(-(t - 5.72) * 9) : 0;        // 扫完“咔”地亮一下
    if (flash > 0.003) { ctx.fillStyle = `rgba(255,246,232,${flash})`; ctx.fillRect(0, 0, W, H); }
  },
};
