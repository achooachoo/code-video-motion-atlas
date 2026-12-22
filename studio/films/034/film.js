// 034 纹理溶蚀：太阳雨。雨点打在棉花糖上，一个个小洞沿固定噪声扩开，连成片，最后只剩纸棍。
// 每个像素：洞的“剩余量” f = min(到各雨点的噪声距离 - 洞半径, 全局噪声 - 进度)。f<0 已化掉，0<f<窄带 是湿糖亮边。
import { gl } from '/kit/gl.js';
import { seg, ease, keys, hash } from '/kit/lib.js';
const W = 1920, H = 1080, DUR = 6.25, N = 20;
// 雨点打中的位置和时刻，前面稀，后面密
const HITS = [[820, 300, 1.05], [1190, 420, 1.55], [930, 560, 2.0], [700, 460, 2.3], [1080, 210, 2.45], [1270, 570, 2.62], [850, 190, 2.8], [1010, 410, 2.92], [640, 330, 3.05], [1140, 640, 3.15], [760, 620, 3.28], [1330, 330, 3.38], [960, 130, 3.5], [900, 420, 3.62], [1180, 250, 3.72], [800, 540, 3.85], [1060, 560, 3.95], [700, 250, 4.05], [1250, 480, 4.15], [1000, 300, 4.3]];

const FRAG = `uniform vec2 R; uniform float t,prog,dim,sun; out vec4 o;
const vec3 hit[${N}]=vec3[${N}](${HITS.map((v) => `vec3(${v.map((n) => n.toFixed(2)).join(',')})`).join(',')});
float h(vec2 p){uvec2 q=uvec2(ivec2(p)+9000);uint x=q.x*1597334677u^q.y*3812015801u;x*=2654435761u;x^=x>>16;return float(x&16777215u)/16777215.;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=0.,s=.5;for(int i=0;i<5;i++){a+=s*vn(p);p=p*2.07+17.3;s*=.52;}return a;}
const vec2 C=vec2(970,395);
// 棉花糖：一团圆叠成的云，返回高度（<0 在外面）
float puff(vec2 p){ vec2 w=vec2(fbm(p/85.+3.),fbm(p/85.+31.))-.5; p+=w*62.; float z=-60.;
 vec3 B[11]=vec3[11](vec3(970,400,262),vec3(790,430,180),vec3(1150,420,192),vec3(860,260,170),vec3(1070,250,178),vec3(970,190,150),vec3(720,330,122),vec3(1240,320,128),vec3(830,570,142),vec3(1090,585,150),vec3(975,620,128));
 for(int i=0;i<11;i++){float d=length(p-B[i].xy);float r=B[i].z;float k=d<r?sqrt(r*r-d*d):r-d; z=k>z?k+max(0.,18.-(k-z))*.25:z+max(0.,18.-(z-k))*.25;} return z;}
// 糖丝：绕着纸棍一圈圈缠上去的细丝
float threads(vec2 p){vec2 d=p-C;float a=atan(d.y,d.x),r=length(d);vec2 q=vec2(a*3.2+fbm(p/120.)*5.,r/11.+fbm(p/60.)*5.);
 float t1=abs(vn(q*vec2(1.6,1.0))-.5),t2=abs(vn(q*vec2(3.1,2.3)+40.)-.5);vec2 q2=vec2(p.x/19.+fbm(p/44.)*6.,p.y/7.+fbm(p/38.+9.)*6.);
 return smoothstep(.10,.0,t1)*.6+smoothstep(.09,.0,t2)*.5+smoothstep(.08,.0,abs(vn(q2)-.5))*.55;}
// 化掉的场：>0 还在，<0 没了
float left_(vec2 p){ float n=fbm(p/88.)*.75+fbm(p/24.)*.25; float f=(n-prog)*300.;
 float jag=(fbm(p/38.+7.)-.5)*56.+(vn(p/8.)-.5)*13.;
 for(int i=0;i<${N};i++){float a=t-hit[i].z;if(a<=0.)continue;float r=8.+92.*(1.-exp(-a*1.7))+a*14.;float d=length((p-hit[i].xy)*vec2(1.,.82))+jag-r;f=min(f,d);} return f;}
vec3 sky(vec2 p){float y=p.y/1080.;vec3 c=mix(vec3(.50,.66,.80),vec3(.86,.91,.93),smoothstep(.0,.85,y));
 float cl=fbm(vec2(p.x/420.+t*.03,p.y/250.));c=mix(c,vec3(.96,.97,.98),smoothstep(.46,.72,cl)*.8);c=mix(c,vec3(.55,.62,.72),smoothstep(.45,.75,fbm(vec2(p.x/300.-t*.05+9.,p.y/180.+4.)))*dim*.75);
 // 雨过的彩虹
 float rr=length(p-vec2(1060,1420));float u=(rr-1080.)/130.;if(u>0.&&u<1.){vec3 rb=clamp(abs(mod(vec3((1.-u)*4.6)+vec3(0,4,2),6.)-3.)-1.,0.,1.);c=mix(c,rb*.55+.45,sin(u*3.14159)*.62*sun*smoothstep(900.,520.,p.y));}
 return c;}
vec3 scene(vec2 p){
 vec3 col=sky(p);
 // 远处虚掉的游园帐篷和树
 {float hz=900.+28.*sin(p.x/210.)+18.*sin(p.x/77.);col=mix(col,vec3(.50,.68,.55),smoothstep(-14.,14.,p.y-hz+70.+40.*fbm(vec2(p.x/90.,1.))));
  for(int i=0;i<3;i++){vec2 c=vec2(i==0?210.:i==1?1640.:1420.,i==0?820.:i==1?800.:860.);float s=i==2?.62:1.;vec2 d=(p-c)/s;
   float roof=max(abs(d.x)*.55+(-d.y)-80.,d.y-10.);float wall=max(abs(d.x)-130.,max(d.y-150.,8.-d.y));float stripe=step(.5,fract(d.x/62.));
   vec3 tc=mix(vec3(.98,.95,.90),i==1?vec3(.22,.55,.72):vec3(.90,.36,.30),stripe);
   col=mix(col,tc*.92,smoothstep(12.,-12.,roof));col=mix(col,tc*.74,smoothstep(12.,-12.,wall));}
  float g=smoothstep(-8.,8.,p.y-hz-70.);col=mix(col,mix(vec3(.66,.74,.60),vec3(.52,.62,.50),fbm(p/40.)),g);col=mix(col,vec3(.80,.85,.88),.22*smoothstep(500.,900.,p.y));}
 // 彩旗
 for(int k=0;k<2;k++){float y0=k==0?96.:170.;float sag=y0+150.*(1.-pow((p.x-(k==0?300.:1620.))/620.,2.))*.55;if(p.x>(k==0?-50.:1300.)&&p.x<(k==0?640.:1980.)){
   col=mix(col,vec3(.35,.33,.36),smoothstep(3.,1.,abs(p.y-sag)));float u=fract(p.x/92.);float fy=p.y-sag;float tri=max(abs(u-.5)*92.*1.9+fy-66.,-fy);
   float id=floor(p.x/92.);vec3 fc=mod(id,3.)==0.?vec3(.93,.45,.30):mod(id,3.)==1.?vec3(.98,.80,.30):vec3(.30,.66,.70);col=mix(col,fc*(.88+.2*u),smoothstep(3.,-1.,tri));}}
 // 纸棍（插在木架上）
 {float x=p.x-C.x+(p.y-C.y)*.012;float w=mix(17.,27.,smoothstep(300.,930.,p.y));float m=smoothstep(w+1.5,w-1.5,abs(x))*step(300.,p.y)*step(p.y,948.);
  if(m>0.){float s=x/w;float stripe=smoothstep(.40,.50,abs(fract((p.y+x*1.25)/74.)-.5));vec3 pc=mix(vec3(.99,.97,.92),vec3(.93,.34,.36),stripe);pc*=.55+.50*sqrt(max(1.-s*s,0.))-.14*s;pc+=.25*smoothstep(.2,.0,abs(s+.45));
    pc*=.93+.12*vn(p/3.); col=mix(col,pc,m);}
  // 化下来的糖浆
  float got=smoothstep(.15,1.,clamp((t-2.2)/3.,0.,1.));for(int i=0;i<3;i++){float xx=C.x+(i==0?-11.:i==1?6.:15.);float len=got*(i==0?330.:i==1?455.:220.);float y0=470.+float(i)*30.;
    float d=max(abs(p.x-xx-sin(p.y/60.+float(i))*3.)-4.5,max(y0-p.y,p.y-y0-len));d=min(d,length(p-vec2(xx+sin((y0+len)/60.+float(i))*3.,y0+len))-10.*got);
    float mm=smoothstep(1.5,-1.5,d)*step(.02,got);vec3 sc=vec3(.95,.34,.55)+vec3(.35)*smoothstep(3.,0.,length(vec2(p.x-xx+3.,0.)));col=mix(col,sc,mm*.92);}}
 // 木架
 {float d=max(abs(p.x-C.x)-190.,abs(p.y-985.)-48.)-12.;if(d<8.){float grain=fbm(vec2(p.x/90.,p.y/7.));vec3 w=mix(vec3(.46,.27,.13),vec3(.72,.48,.24),grain);w*=p.y<958.?1.22:.92-.25*smoothstep(960.,1040.,p.y);
    w*=1.-.55*smoothstep(46.,24.,length((p-vec2(C.x,949))*vec2(1,3.2)));col=mix(col,w,smoothstep(2.,-2.,d));}
  col*=1.-.28*smoothstep(1.3,.6,length((p-vec2(C.x+40.,1048.))/vec2(300.,30.)))*step(1036.,p.y);}
 return col;}
void main(){
 vec2 P=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*(1920./R.x);
 vec3 col=scene(P);
 float z=puff(P);
 // 一圈飞出来的细丝
 float th=threads(P);
 float cover=smoothstep(-34.,10.,z+(th-.5)*46.+(fbm(P/26.)-.5)*30.);
 if(cover>0.){
  float f=left_(P);
  float e=5.;float zx=puff(P+vec2(e,0))-z,zy=puff(P+vec2(0,e))-z;
  float bz=fbm(P/34.),bx_=fbm((P+vec2(e,0))/34.),by_=fbm((P+vec2(0,e))/34.);
  vec2 g=vec2(zx,zy)/e*.75+vec2(bx_-bz,by_-bz)*46./e; vec3 n=normalize(vec3(-g.x,-g.y,1.));
  vec3 L=normalize(vec3(-.55,-.62,.56));float df=clamp(dot(n,L)*.62+.42,0.,1.);
  vec3 pink=mix(vec3(.83,.30,.52),vec3(1.0,.62,.76),smoothstep(.05,.70,df));pink=mix(pink,vec3(1.0,.88,.91),smoothstep(.68,1.,df));
  pink=mix(pink,vec3(.98,.55,.72),.35*(1.-smoothstep(0.,120.,z)));
  pink*=.90+.22*th; pink+=vec3(.14,.10,.11)*th*df; pink*=.82+.18*smoothstep(-20.,150.,z+fbm(P/60.)*120.);
  pink*=mix(vec3(1),vec3(.86,.84,.93),dim);
  float a=cover*smoothstep(-2.,7.,f);
  // 变薄：洞边外面一圈开始透
  a*=mix(.70,1.,smoothstep(0.,48.,f));
  col=mix(col,pink,a*.985);
  // 湿糖亮边：只在阈值附近的窄带
  float rim=smoothstep(-1.,4.,f)*smoothstep(19.,6.,f)*cover;
  vec3 syrup=vec3(.90,.13,.42)+vec3(.55,.45,.40)*smoothstep(.66,.86,vn(P/6.+t*.4));
  col=mix(col,syrup,rim*.92);
  float spark=step(.985,h(floor(P/7.)))*smoothstep(30.,8.,f)*smoothstep(-2.,3.,f)*cover;col+=vec3(.9,.8,.85)*spark;
 }
 vec2 uv=P/vec2(1920,1080)-.5;col*=1.-.12*dot(uv,uv)*2.;col+=(h(gl_FragCoord.xy+fract(t)*83.)-.5)*.014;
 o=vec4(col,1.);}`;

let G, P;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '太阳雨', from: 0, to: DUR, what: '雨点把棉花糖吃出一个个洞，连成片，只剩纸棍，彩虹出来', hero: '一大团棉花糖', cam: '定机', why: '糖遇水就是带亮边的颗粒溶蚀' }],
  events: [{ t: 1.05, what: '第一滴打中' }, { t: 2.3, what: '洞连起来' }, { t: 4.9, what: '最后一团化掉' }, { t: 5.3, what: '彩虹' }],
  async load() { G = gl(W * 1.5, H * 1.5); P = G.program(FRAG); },
  shutter: () => 1,
  draw(ctx, t) {
    G.pass(P, null, { t, prog: keys(t, [[0, 0.06], [1.2, 0.08], [3.0, 0.3], [4.2, 0.55], [5.1, 0.99, ease.glide]]), dim: seg(t, 0.2, 1.3) * (1 - seg(t, 4.7, 5.6)), sun: seg(t, 4.8, 5.9) });
    ctx.imageSmoothingQuality = 'high'; ctx.drawImage(G.canvas, 0, 0, W, H);
    const rain = seg(t, 0.6, 1.4) * (1 - seg(t, 4.5, 5.2));
    ctx.save(); ctx.lineCap = 'round';
    // 打中棉花糖的那几滴，按时落到位置上
    for (const [x, y, th] of HITS) {
      const a = t - th;
      if (a > -0.28 && a < 0) { const yy = y + a * 2600, xx = x - a * 260; const g = ctx.createLinearGradient(xx + 14, yy - 140, xx, yy); g.addColorStop(0, 'rgba(120,160,200,0)'); g.addColorStop(1, 'rgba(235,246,255,.98)'); ctx.strokeStyle = g; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(xx + 14, yy - 140); ctx.lineTo(xx, yy); ctx.stroke(); ctx.fillStyle = 'rgba(245,252,255,.95)'; ctx.beginPath(); ctx.arc(xx, yy, 7, 0, 7); ctx.fill(); }
      if (a >= 0 && a < 0.45) for (let k = 0; k < 7; k++) { const an = -Math.PI * (0.08 + 0.14 * k), sp = 180 + 140 * hash(k, th * 100); const px = x + Math.cos(an) * sp * a, py = y + Math.sin(an) * sp * a + 1500 * a * a; ctx.fillStyle = k % 2 ? `rgba(255,255,255,${1 - a / 0.45})` : `rgba(240,90,150,${1 - a / 0.45})`; ctx.beginPath(); ctx.arc(px, py, 6 - a * 8, 0, 7); ctx.fill(); }
    }
    // 漫天的雨丝
    for (let i = 0; i < 130; i++) {
      const v = 1500 + 700 * hash(i, 2), y = ((hash(i, 3) * 1400 + t * v) % 1400) - 160, x = ((hash(i, 4) * 2200 - y * 0.1) % 2200) - 100, near = hash(i, 5);
      ctx.strokeStyle = `rgba(${near > 0.8 ? '255,255,255' : '130,165,200'},${rain * (0.20 + 0.45 * near)})`; ctx.lineWidth = 1.2 + near * 2.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7 - near * 4, y + 45 + near * 55); ctx.stroke();
    }
    ctx.restore();
  },
};
