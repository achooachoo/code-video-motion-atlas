// 033 前后对照滑杆：同一只铁皮机器人、同一个机位，算两遍材质。滑杆左边是锈旧版，右边是翻新版。
// 机器人走过滑杆时，身上的每一个点按自己在画面里的横坐标决定新旧，所以一边走一边换样。
import { gl } from '/kit/gl.js';
import { seg, ease, keys, clamp } from '/kit/lib.js';
const W = 1920, H = 1080, DUR = 7;

const FRAG = `uniform vec2 R; uniform float t,split,bx,phase,wind,bob,keyA; out vec4 o;
float h(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+1.),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.55+vn(p*2.2)*.3+vn(p*4.9)*.15;}
float rb(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
float cyl(vec3 p,float r,float hh){vec2 d=vec2(length(p.xy)-r,abs(p.z)-hh);return min(max(d.x,d.y),0.)+length(max(d,0.));}
mat2 rot(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
// 机器人：朝左走，正面略朝镜头。材质号：1 身子 2 铬件 3 眼睛 4 胸口表盘 5 黑胶 6 发条钥匙
void U(inout vec2 m,float d,float id){if(d<m.x)m=vec2(d,id);}
vec3 toBot(vec3 p){p.x-=bx;p.y-=bob;p.xz=rot(.95)*p.xz;return p;}
vec2 bot(vec3 p0){vec3 p=toBot(p0);vec2 m=vec2(9.,0.);
 // 腿和脚
 for(int i=0;i<2;i++){float s=i==0?1.:-1.;float ph=phase+(i==0?0.:3.14159);float sw=sin(ph)*.20,lf=max(0.,cos(ph))*.13;
  vec3 hip=vec3(0,.78,s*.24),foot=vec3(sw-.02,.14+lf,s*.27);
  U(m,cap(p,hip,mix(hip,foot,.5)+vec3(.02,0,0),.085),2.);U(m,cap(p,mix(hip,foot,.5)+vec3(.02,0,0),foot,.068),2.);
  U(m,rb(p-foot-vec3(-.07,-.05,0),vec3(.23,.10,.15),.07),1.);U(m,rb(p-foot-vec3(-.07,-.135,0),vec3(.245,.028,.16),.02),5.);
  U(m,length(p-mix(hip,foot,.5)-vec3(.02,0,0))-.105,5.);}
 // 身子
 U(m,rb(p-vec3(0,1.22,0),vec3(.36,.43,.40),.11),1.);
 U(m,rb(p-vec3(0,.80,0),vec3(.27,.09,.30),.05),2.);
 U(m,rb(p-vec3(-.36,1.28,0),vec3(.035,.24,.27),.025),2.);
 {vec3 q=p-vec3(-.40,1.32,0);U(m,cyl(vec3(q.z,q.y,q.x),.15,.02),4.);U(m,max(abs(cyl(vec3(q.z,q.y,q.x+.015),.165,.012))-.018,-1.),2.);}
 for(int i=0;i<3;i++){U(m,length(p-vec3(-.40,1.085,(float(i)-1.)*.12))-.038,i==1?3.:2.);}
 // 头
 U(m,cap(p,vec3(0,1.66,0),vec3(0,1.76,0),.12),5.);
 U(m,rb(p-vec3(-.02,2.00,0),vec3(.29,.25,.34),.13),1.);
 for(int i=0;i<2;i++){float s=i==0?1.:-1.;vec3 q=p-vec3(-.30,2.04,s*.15);U(m,cyl(vec3(q.z,q.y,q.x),.105,.035),2.);U(m,length(q-vec3(-.02,0,0))-.068,3.);
  vec3 e=p-vec3(-.02,2.00,s*.37);U(m,cyl(vec3(e.x,e.y,e.z),.11,.04),2.);}
 U(m,rb(p-vec3(-.31,1.86,0),vec3(.025,.045,.17),.02),5.);
 U(m,cap(p,vec3(0,2.24,0),vec3(0,2.46,0),.022),2.);U(m,length(p-vec3(0,2.52,0))-.075,3.);
 // 手
 for(int i=0;i<2;i++){float s=i==0?1.:-1.;float sw=sin(phase+(i==0?3.14159:0.))*.5;
  vec3 sh=vec3(0,1.48,s*.47),el=sh+vec3(-sin(sw)*.34,-cos(sw)*.34,s*.05),ha=el+vec3(-sin(sw+.7)*.30,-cos(sw+.7)*.30,0);
  U(m,length(p-sh)-.13,2.);U(m,cap(p,sh,el,.075),1.);U(m,length(p-el)-.088,5.);U(m,cap(p,el,ha,.064),2.);
  vec3 c=p-ha;U(m,max(max(length(c.xy)-.12,-(length(c.xy-vec2(-.07,-.06))-.085)),abs(c.z)-.055)-.01,1.);}
 // 背后的发条钥匙
 {vec3 q=p-vec3(.46,1.28,0);U(m,cap(p,vec3(.34,1.28,0),vec3(.56,1.28,0),.035),2.);vec3 k=p-vec3(.62,1.28,0);k.yz=rot(keyA)*k.yz;
  float wing=min(length(vec2(length(k.yz-vec2(.13,0))-.095,k.x))-.033,length(vec2(length(k.yz+vec2(.13,0))-.095,k.x))-.033);U(m,wing,6.);}
 return m;}
vec2 map(vec3 p){vec2 m=vec2(p.y,0.);
 float bound=length((p-vec3(bx,1.3,0))*vec3(1,.8,1))-1.35; if(bound<.3){vec2 b=bot(p);if(b.x<m.x)m=b;} else m.x=min(m.x,bound+.0);
 return m;}
vec3 nrm(vec3 p){vec2 k=vec2(1,-1)*.0015;return normalize(k.xyy*map(p+k.xyy).x+k.yyx*map(p+k.yyx).x+k.yxy*map(p+k.yxy).x+k.xxx*map(p+k.xxx).x);}
float soft(vec3 ro,vec3 rd){float r=1.,s=.02;for(int i=0;i<60;i++){float d=bot(ro+rd*s).x;r=min(r,9.*d/s);s+=clamp(d,.02,.18);if(r<.01||s>4.)break;}return clamp(r,0.,1.);}
float ao(vec3 p,vec3 n){float a=0.,w=1.;for(int i=1;i<=5;i++){float d=.045*float(i);a+=(d-map(p+n*d).x)*w;w*=.7;}return clamp(1.-a*2.6,0.,1.);}
const vec3 KEY=normalize(vec3(.55,.75,-.45));
vec3 backdrop(vec3 rd){float y=rd.y;vec3 c=mix(vec3(.36,.70,.55),vec3(.55,.83,.70),smoothstep(-.1,.45,y));return c;}
// 影棚里的反射：一个大柔光箱和一条灯带
vec3 env(vec3 r){vec3 c=backdrop(r)*.55+vec3(.06);c=mix(c,vec3(.10,.22,.17),smoothstep(-.1,-.5,r.y));
 float box=smoothstep(.80,.94,dot(r,KEY));c+=vec3(1.6,1.55,1.45)*box;c+=vec3(1.0)*smoothstep(.10,.0,abs(r.x+.62))*smoothstep(-.1,.25,r.y)*smoothstep(.9,.5,r.y);return c;}
vec3 shade(vec3 ro,vec3 rd,float s,float id,float old){
 vec3 p=ro+rd*s; vec3 n=id==0.?vec3(0,1,0):nrm(p); vec3 lp=toBot(p);
 vec3 alb=vec3(.5),f0=vec3(.04); float rough=.25, metal=0., emis=0.; vec3 em=vec3(0);
 if(id==0.){alb=backdrop(vec3(0,.1,1))*.98;rough=1.;}
 else if(id==1.){ // 红漆
   alb=vec3(.80,.045,.02);rough=.08;
   float stripe=step(abs(lp.y-1.55),.035)*step(-1.,lp.x);alb=mix(alb,vec3(.95,.80,.42),stripe);
   if(old>.5){float r=fbm(lp*4.3),r2=fbm(lp*13.+3.);
     alb=mix(vec3(.52,.17,.08),vec3(.66,.29,.14),r2);alb=mix(alb,vec3(.55,.42,.22),stripe*.7);rough=.6;
     float rust=smoothstep(.47,.58,r+.22*(r2-.5)+.10*smoothstep(1.2,.0,lp.y));alb=mix(alb,mix(vec3(.23,.085,.025),vec3(.55,.26,.06),r2),rust);rough=mix(rough,1.,rust);
     float bare=smoothstep(.70,.76,vn(lp*8.+11.));alb=mix(alb,vec3(.30,.27,.24),bare*(1.-rust));
     alb*=1.-.55*step(.993,fract(sin(dot(floor(lp.xy*vec2(9.,70.)),vec2(12.9,78.2)))*43758.5));
     n=normalize(n+(vec3(vn(lp*26.),vn(lp*26.+5.),vn(lp*26.+9.))-.5)*rust*.9);}}
 else if(id==2.||id==6.){metal=1.;f0=id==6.?vec3(1.0,.72,.28):vec3(.82,.84,.86);rough=.04;
   if(old>.5){float r=fbm(lp*9.);f0=mix(vec3(.32,.29,.25),vec3(.20,.10,.04),smoothstep(.42,.62,r));rough=.55;n=normalize(n+(vec3(vn(lp*30.),vn(lp*30.+2.),vn(lp*30.+4.))-.5)*.35);}}
 else if(id==3.){if(old>.5){alb=vec3(.20,.17,.10);rough=.45;alb*=.7+.6*vn(lp*30.);}else{alb=vec3(.9,.55,.04);rough=.02;em=vec3(1.0,.62,.08)*(.35+.65*wind);}}
 else if(id==4.){vec2 q=vec2(lp.z,lp.y-1.32);float a=atan(q.y,q.x),r=length(q);alb=old>.5?vec3(.42,.36,.24):vec3(.93,.91,.83);
   float tick=step(.11,r)*step(r,.138)*step(.6,fract(a*4.));alb=mix(alb,vec3(.06),tick);
   float na=old>.5?3.6:mix(2.6,.55,wind);vec2 nd=vec2(cos(na),sin(na));float nl=length(q-nd*clamp(dot(q,nd),0.,.11));alb=mix(alb,old>.5?vec3(.15,.08,.05):vec3(.75,.05,.03),smoothstep(.011,.006,nl));
   if(old>.5){alb*=.65+.6*vn(vec3(q*25.,1.));alb=mix(alb,vec3(.05),smoothstep(.006,.002,abs(q.x*.8-q.y+.03+.02*vn(vec3(q*40.,2.)))));}rough=.1;}
 else if(id==5.){alb=vec3(.022);rough=.35;if(old>.5){alb=vec3(.06,.05,.045);rough=.8;}}
 float sh=soft(p+n*.012,KEY), a=ao(p,n);
 float dif=max(dot(n,KEY),0.)*sh;
 float fill=max(dot(n,normalize(vec3(-.8,.35,-.35))),0.);
 vec3 c;
 if(id==0.){c=backdrop(vec3(rd.x,abs(rd.y)*.6,rd.z))*mix(vec3(.54,.60,.66),vec3(1.0),sh)*(.55+.45*a);}
 else{vec3 r=reflect(rd,n);float fres=pow(1.-max(dot(n,-rd),0.),5.);
   vec3 refl=env(r);if(r.y<0.)refl=mix(refl,backdrop(vec3(0,.1,1))*.8,.55*smoothstep(.0,-.3,r.y));
   refl=mix(refl,env(n)*.8,rough);
   float spec=pow(max(dot(r,KEY),0.),mix(400.,6.,rough))*(1.-rough*.85)*sh;
   if(metal>.5){c=f0*refl*(.55+.45*a)+f0*spec*3.;}
   else{c=alb*(vec3(.34,.40,.40)*a*(.7+.3*n.y)+vec3(1.25,1.15,1.0)*dif+vec3(.22,.30,.28)*fill*a);
     c+=refl*(f0+(1.-f0)*fres)*(1.-rough*.9)*.9;c+=vec3(1.)*spec*2.2*(1.-rough);}
   c+=em;}
 return c;}
void main(){
 vec2 P=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*(1920./R.x);
 vec2 u=vec2(P.x-960.,540.-P.y)/540.;
 vec3 ro=vec3(0,2.05,-7.4), at=vec3(0,1.28,0); vec3 f=normalize(at-ro), r=normalize(cross(vec3(0,1,0),f)), up=cross(f,r);
 vec3 rd=normalize(f*4.6+r*u.x+up*u.y);
 float s=0.,id=-1.;for(int i=0;i<180;i++){vec2 m=map(ro+rd*s);if(m.x<.0008*(1.+s*.1)){id=m.y;break;}s+=m.x*.9;if(s>30.)break;}
 float old=step(P.x,split);
 vec3 c;
 if(id<0.)c=backdrop(vec3(rd.x,abs(rd.y)*.6,rd.z));else c=shade(ro,rd,s,id,old);
 if(old>.5){ // 旧照的那半边：颜色褪一点，发黄
   float l=dot(c,vec3(.3,.55,.15));c=mix(c,vec3(l)*vec3(1.14,1.0,.74),id>0.?.18:.55);c*=id>0.?.95:.86;}
 c=c/(1.+pow(max(c-.75,0.),vec3(2.))*.9); c=pow(max(c,0.),vec3(1./1.6))*1.0;
 c=mix(c,c*c*(3.-2.*c),.22);
 vec2 uv=P/vec2(1920,1080)-.5;c*=1.-.20*dot(uv,uv)*2.; c+=(h(vec3(gl_FragCoord.xy,fract(t)*7.))-.5)*.016;
 o=vec4(c,1.);}`;

let G, P;
const splitAt = (t) => keys(t, [[0, 290], [0.35, 290], [1.35, 1610, ease.move], [1.65, 1610], [2.55, 960, ease.move], [5.9, 960], [6.65, 320, ease.move]]);
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '翻新', from: 0, to: DUR, what: '滑杆扫过机器人看新旧，停在中间；机器人上弦起步走过滑杆，一路由新变旧', hero: '铁皮机器人', cam: '定机', why: '同一机位同一姿态，差别只在材质' }],
  events: [{ t: 0.35, what: '滑杆向右扫' }, { t: 1.65, what: '滑回中间' }, { t: 2.9, what: '发条转' }, { t: 3.5, what: '起步' }, { t: 5.4, what: '整身越过滑杆' }],
  async load() { G = gl(W * 1.5, H * 1.5); P = G.program(FRAG); },
  shutter: (t) => (t < 2.6 || (t > 5.9 && t < 6.7) ? 3 : 1),
  draw(ctx, t) {
    const split = splitAt(t);
    // 右边（新）站着上弦，然后往左走进旧的那半边
    const walk = seg(t, 3.35, 6.5, (x) => x * x * (3 - 2 * x) * 0.6 + x * 0.4);
    const bx = keys(t, [[0, 0.05], [2.5, 0.05], [3.15, 0.78, ease.move], [3.35, 0.78]]) - walk * 2.35;
    const moving = t > 2.5 && t < 3.15;
    const phase = walk * Math.PI * 7 + (moving ? seg(t, 2.5, 3.15) * Math.PI * 2 : 0);
    const wind = clamp(seg(t, 2.75, 3.3) - 0.8 * seg(t, 5.6, 6.6));
    const keyA = seg(t, 2.75, 3.3, ease.move) * 9 - walk * 22;
    const bob = Math.abs(Math.sin(phase)) * 0.035 * (t > 3.35 && t < 6.5 ? 1 : 0) + 0.008 * Math.sin(t * 40) * (t > 2.8 && t < 3.35 ? 1 : 0);
    G.pass(P, null, { t, split: split, bx, phase, wind, bob, keyA });
    ctx.imageSmoothingQuality = 'high'; ctx.drawImage(G.canvas, 0, 0, W, H);
    // 滑杆和把手
    ctx.save();
    ctx.shadowColor = 'rgba(0,30,20,.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetX = 6;
    ctx.fillStyle = '#fffdf6'; ctx.fillRect(split - 4, 0, 8, H);
    const hy = 640;
    ctx.beginPath(); ctx.arc(split, hy, 46, 0, 7); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#1d4a3a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(split + d * 12, hy - 15); ctx.lineTo(split + d * 27, hy); ctx.lineTo(split + d * 12, hy + 15); ctx.stroke(); }
    ctx.restore();
    // 两张小牌：翻新前 / 翻新后
    const tag = (x, s, bg, fg, a) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x, 940, 200, 76, 38); ctx.fill(); ctx.fillStyle = fg; ctx.font = '700 40px "Microsoft YaHei"'; ctx.textAlign = 'center'; ctx.fillText(s, x + 100, 992); ctx.restore(); };
    tag(split - 232, '翻新前', '#6b5a3c', '#fff4d8', seg(split, 250, 330, (v) => v));
    tag(split + 32, '翻新后', '#d81f14', '#ffffff', seg(1920 - split, 260, 330, (v) => v));
  },
};
