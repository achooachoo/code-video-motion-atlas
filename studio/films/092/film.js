// 092 转台展示：娃娃屋在转台上转过正面、侧面、敞开的背面；阳光照到床上，小木偶坐起来招手
import { keys, ease, seg } from '/kit/lib.js';
import { studio } from './studio.js';

const W = 1920, H = 1080, DUR = 6;
const SCENE = `
vec3 house(vec3 p){ vec3 q=p; q.xz=rot(P[0].x)*q.xz; q.y-=.16; return q; }
vec2 map(vec3 p){
 vec2 r=vec2(p.y,1.);
 r=U(r,vec2(p.z+2.7,2.));
 // 墙上的架子和积木，地上的积木和皮球
 r=U(r,vec2(sdB(p-vec3(2.3,1.55,-2.5),vec3(.9,.045,.22),.01),3.));
 r=U(r,vec2(sdB(p-vec3(1.85,1.76,-2.5),vec3(.16,.16,.16),.03),26.));
 r=U(r,vec2(sdB(p-vec3(2.2,1.72,-2.5),vec3(.12,.12,.12),.025),26.));
 r=U(r,vec2(sdS(p-vec3(2.85,1.8,-2.5),.2),28.));
 r=U(r,vec2(sdS(p-vec3(-2.55,.34,-1.3),.34),28.));
 r=U(r,vec2(sdB(p-vec3(2.05,.2,.5),vec3(.2),.04),26.));
 r=U(r,vec2(sdB(p-vec3(2.42,.15,.95),vec3(.15),.03),26.));
 vec3 bk=p-vec3(2.12,.55,.52); bk.xz=rot(.5)*bk.xz; r=U(r,vec2(sdB(bk,vec3(.15),.03),26.));
 // 转台
 r=U(r,vec2(sdCyl(p-vec3(0,.08,0),1.28,.08,.025),4.));
 float bound=sdB(p-vec3(0,1.3,0),vec3(1.35,1.3,1.35),0.);
 if(bound>.02) return U(r,vec2(bound+.07,10.));
 vec3 q=house(p);
 // 墙：后面整个敞开
 float outer=sdB(q-vec3(0,.66,0),vec3(.86,.66,.54),.015);
 float inner=sdB(q-vec3(0,.66,-.1),vec3(.8,.60,.58),.01);
 r=U(r,vec2(max(outer,-inner),10.));
 r=U(r,vec2(sdB(q-vec3(0,.64,-.04),vec3(.81,.028,.50),.005),17.));
 // 前山墙和阁楼
 float tri=max(max(abs(q.x)*.587+(q.y-1.99)*.81,1.28-q.y),abs(q.z-.50)-.035);
 r=U(r,vec2(tri,10.));
 r=U(r,vec2(max(sdCyl((q-vec3(0,1.62,.53)).xzy,.15,.025,.008),-1.),12.));
 r=U(r,vec2(sdCyl((q-vec3(0,1.62,.545)).xzy,.11,.022,.006),13.));
 // 屋顶两坡
 vec3 s=q; s.x=abs(s.x); vec2 rp=s.xy-vec2(.49,1.665); rp=rot(.627)*rp;
 float scal=.012*abs(sin(s.z*26.+step(.5,fract(rp.x*7.))*1.57));
 r=U(r,vec2(sdB(vec3(rp,q.z),vec3(.66,.05,.64),.015)-scal,11.));
 r=U(r,vec2(sdCap(q,vec3(0,2.03,-.63),vec3(0,2.03,.63),.045),11.));
 r=U(r,vec2(sdB(q-vec3(.48,1.86,-.15),vec3(.11,.24,.11),.015),25.));
 r=U(r,vec2(sdB(q-vec3(.48,2.11,-.15),vec3(.14,.035,.14),.01),12.));
 // 正面：门、窗、花箱
 r=U(r,vec2(sdB(q-vec3(0,.29,.545),vec3(.19,.29,.02),.01),12.));
 r=U(r,vec2(sdB(q-vec3(0,.28,.56),vec3(.15,.27,.022),.012),14.));
 r=U(r,vec2(sdS(q-vec3(.09,.29,.59),.028),29.));
 for(int i=0;i<4;i++){ vec2 w=vec2(i<2?-.52:.52, (i==0||i==2)?.37:.98);
   vec3 a=q-vec3(w,.545); r=U(r,vec2(max(sdB(a,vec3(.2,.19,.022),.008),-sdB(a,vec3(.155,.145,.1),0.)),12.));
   r=U(r,vec2(sdB(a+vec3(0,0,.012),vec3(.16,.15,.012),0.),13.));
   r=U(r,vec2(min(sdB(a,vec3(.012,.15,.02),0.),sdB(a,vec3(.16,.012,.02),0.)),12.));
   r=U(r,vec2(sdB(a-vec3(0,-.235,.055),vec3(.2,.045,.06),.012),17.));
   for(int k=-2;k<=2;k++){ vec3 f=a-vec3(float(k)*.075,-.17+.012*mod(float(k+i),2.),.06); r=U(r,vec2(sdS(f,.036),15.)); }
 }
 // 两个侧面：一扇窗，一根水管，一张小长椅
 vec3 sd=q; sd.x=abs(sd.x);
 vec3 a=sd-vec3(.87,.95,0); r=U(r,vec2(max(sdB(a,vec3(.022,.2,.2),.008),-sdB(a,vec3(.1,.155,.155),0.)),12.));
 r=U(r,vec2(sdB(a+vec3(.008,0,0),vec3(.012,.16,.16),0.),13.)); r=U(r,vec2(min(sdB(a,vec3(.02,.16,.012),0.),sdB(a,vec3(.02,.012,.16),0.)),12.));
 r=U(r,vec2(sdCap(sd,vec3(.89,.02,.45),vec3(.89,1.3,.45),.022),12.));
 // 楼下：桌椅、炉子、地毯
 r=U(r,vec2(sdCyl(q-vec3(.18,.27,-.1),.2,.022,.008),17.));
 r=U(r,vec2(sdCyl(q-vec3(.18,.14,-.1),.028,.13,.005),17.));
 r=U(r,vec2(sdCyl(q-vec3(.18,.32,-.12),.055,.035,.012),19.));
 for(float sx=-1.;sx<2.;sx+=2.){ vec3 c=q-vec3(.18+sx*.33,.16,-.1); r=U(r,vec2(sdB(c,vec3(.085,.018,.085),.006),14.)); r=U(r,vec2(sdB(c-vec3(sx*.075,.13,0),vec3(.013,.13,.085),.006),14.)); r=U(r,vec2(sdB(vec3(abs(c.x)-.065,c.y+.08,abs(c.z)-.065),vec3(.012,.08,.012),.003),17.)); }
 r=U(r,vec2(sdB(q-vec3(-.53,.21,.18),vec3(.2,.2,.18),.02),19.));
 r=U(r,vec2(sdCyl(q-vec3(-.53,.46,.12),.1,.055,.015),24.));
 r=U(r,vec2(sdS(q-vec3(-.53,.55,.12),.028),24.));
 r=U(r,vec2(sdB(q-vec3(-.53,.19,-.005),vec3(.13,.095,.012),.01),24.));
 r=U(r,vec2(sdCap(q,vec3(-.62,.33,-.012),vec3(-.44,.33,-.012),.012),29.));
 r=U(r,vec2(sdCyl(q-vec3(.18,.066,-.12),.46,.006,.002),27.));
 // 楼上：床、木偶、床头灯
 r=U(r,vec2(sdB(q-vec3(-.22,.712,.06),vec3(.45,.045,.25),.02),17.));
 r=U(r,vec2(sdB(q-vec3(-.70,.82,.06),vec3(.035,.17,.27),.02),14.));
 r=U(r,vec2(sdB(q-vec3(-.20,.775,.06),vec3(.41,.038,.23),.03),19.));
 r=U(r,vec2(sdE(q-vec3(-.55,.835,.06),vec3(.1,.05,.17)),19.));
 r=U(r,vec2(sdB(q-vec3(.02,.822,.06),vec3(.24,.048,.245),.04),18.));
 vec3 hip=vec3(-.2,.815,-.02); float sit=P[0].y; vec3 up=vec3(-cos(sit),sin(sit),0.);
 vec3 neck=hip+up*.17, head=hip+up*.255+vec3(0,0,-.012);
 r=U(r,vec2(sdCone(q,hip,neck,.095,.055),23.));
 r=U(r,vec2(sdS(q-head,.085),20.));
 r=U(r,vec2(max(sdS(q-head-up*.011-vec3(0,0,.011),.092),-dot(q-head-vec3(0,0,-.03),normalize(vec3(0,0,1.)+up*-.5))-.035),21.));
 r=U(r,vec2(sdS(q-head-vec3(-.03,.01,-.079),.01),24.)); r=U(r,vec2(sdS(q-head-vec3(.03,.01,-.079),.01),24.));
 float wv=P[0].z; vec3 sh=neck-up*.04+vec3(.085*sin(sit),.05,0.);
 vec3 el=sh+vec3(.11,-.05+.06*P[0].w,-.02), hand=el+vec3(sin(wv)*.08+.035,.085*P[0].w-.02,-.02);
 r=U(r,vec2(sdCap(q,sh,el,.028),23.)); r=U(r,vec2(sdCap(q,el,hand,.022),20.)); r=U(r,vec2(sdS(q-hand,.033),20.));
 r=U(r,vec2(sdB(q-vec3(.48,.78,.2),vec3(.1,.11,.1),.015),17.));
 r=U(r,vec2(sdCyl(q-vec3(.48,.99,.2),.012,.1,.003),24.));
 r=U(r,vec2(max(sdCone(q,vec3(.48,1.05,.2),vec3(.48,1.18,.2),.11,.06),-(q.y-1.06)),22.));
 return r;
}
float lamp(){ return P[1].x; }
Mat material(float id,vec3 p,inout vec3 n){
 vec3 q=house(p); Mat m=mk(vec3(.5),.6);
 if(id<1.5){ float pl=floor(p.x/.42); float g=fbm(vec3(p.x*9.,pl*3.1,p.z*.9)); m=mk(lin(214,160,100)*(.78+.5*g+.1*h21(vec2(pl,3.))),.42);
   m.alb*=1.-.45*smoothstep(.012,0.,abs(fract(p.x/.42)-.5)*.42-.20); m.spec=.6; }
 else if(id<2.5){ m=mk(lin(178,160,214),.9); m.alb*=.93+.12*smoothstep(.2,.3,abs(fract(p.x*2.2)-.5));
   vec2 w=vec2(p.x+2.0-p.y*.45,p.y-1.9); float pane=step(abs(w.x),.75)*step(abs(w.y),.95)*step(.045,abs(w.x))*step(.045,abs(w.y-.1)); m.emit=m.alb*pane*vec3(.85,.72,.5);
   if(p.y<.17) m=mk(lin(248,242,230),.5); }
 else if(id<3.5) m=mk(lin(230,190,140),.5);
 else if(id<4.5){ vec3 t=p; t.xz=rot(P[0].x)*t.xz; float an=atan(t.z,t.x), rr=length(t.xz); m=mk(lin(196,128,74)*(.8+.45*fbm(vec3(t.x*2.,t.z*14.,1.))),.3);
   if(rr>1.12&&n.y>.6){ float k=abs(fract(an/6.2832*16.)-.5)*6.2832/16.*rr; if(k<.028&&rr<1.22) m=mk(lin(250,238,210),.4); }
   if(n.y<.5) m.alb*=.8; }
 else if(id<10.5){ bool inside=abs(q.x)<.805&&q.z<.485&&q.y<1.27;
   if(inside){ m=mk(q.y<.64?lin(255,226,170):lin(160,205,245),.8); m.alb*=q.y<.64?.9+.14*step(.5,fract(q.x*9.)):1.; if(q.y>.64&&length(fract(vec2(q.x,q.y)*7.)-.5)<.13) m.alb=lin(255,250,235); }
   else { m=mk(lin(255,200,48),.55); m.alb*=.9+.1*smoothstep(.0,.1,abs(fract(q.y*11.)-.5)); } }
 else if(id<11.5){ vec2 rp=rot(.627)*(vec2(abs(q.x),q.y)-vec2(.49,1.665)); float row=floor(rp.x*7.); m=mk(lin(226,62,40)*(.8+.3*h21(vec2(row,floor(q.z*8.3+row*.5)))),.35); m.alb*=1.-.45*smoothstep(.16,0.,fract(rp.x*7.)); }
 else if(id<12.5) m=mk(lin(255,250,240),.4);
 else if(id<13.5){ m=mk(lin(90,150,215),.06); m.spec=2.; m.emit=lin(120,190,240)*.12*smoothstep(.0,.2,fract((q.x+q.y)*2.6)-.6); }
 else if(id<14.5) m=mk(lin(36,128,220),.35);
 else if(id<15.5){ float h=h31(floor(q*13.)); m=mk(h<.33?lin(240,50,70):h<.66?lin(255,120,170):lin(255,252,240),.6); }
 else if(id<17.5) m=mk(lin(176,112,66)*(.85+.3*vn(q*vec3(30,4,30))),.45);
 else if(id<18.5) { m=mk(lin(222,44,52),.8); if(fract((q.x+q.z)*11.)<.2||fract((q.x-q.z)*11.)<.2) m.alb*=1.35; }
 else if(id<19.5) m=mk(lin(250,246,238),.5);
 else if(id<20.5) m=mk(lin(240,190,145),.6);
 else if(id<21.5) m=mk(lin(92,46,26),.45);
 else if(id<22.5){ m=mk(lin(255,224,160),.6); m.emit=vec3(2.6,1.6,.6)*lamp(); }
 else if(id<23.5) m=mk(lin(70,110,225),.7);
 else if(id<24.5) m=mk(lin(36,36,44),.25);
 else if(id<25.5){ m=mk(lin(180,82,60),.7); if(fract(q.y*14.)<.14) m.alb=lin(230,220,205); }
 else if(id<26.5){ float h=h31(floor(p*2.6)+4.); m=mk(h<.25?lin(232,60,50):h<.5?lin(40,120,220):h<.75?lin(255,192,30):lin(150,80,200),.3); }
 else if(id<27.5){ float rr=length(q.xz-vec2(.18,-.12)); m=mk(fract(rr*9.)<.5?lin(214,70,80):lin(250,224,190),.9); }
 else if(id<28.5){ m=mk(fract(atan(p.z+1.3,p.x+2.55)*.955)<.5?lin(232,60,50):lin(250,240,225),.25); if(p.x>0.) m=mk(lin(40,130,220),.25); }
 else { m=mk(lin(255,200,80),.2); m.metal=1.; }
 if(id>9.5&&id<27.5&&q.z<.5&&abs(q.x)<.81&&q.y<1.3&&q.y>.66){ float d=length(q-vec3(.48,1.06,.2)); m.emit+=m.alb*vec3(2.2,1.3,.5)*lamp()/(1.+d*d*9.); }
 return m;
}
vec3 background(vec3 rd){return lin(170,154,206)*.9;}
vec3 atmos(vec3 c,float t,vec3 rd){return c;}
`;

// 转角：正面停一下 → 慢转 45° → 加速掠过侧面 → 背面停住 → 转回正面
const yaw = (t) => keys(t, [[0, -0.16], [0.35, -0.16], [1.45, 0.8, ease.move], [2.65, Math.PI + 0.1, ease.move], [2.95, Math.PI, ease.arrive], [4.45, Math.PI], [5.7, Math.PI * 2 - 0.3, ease.move], [6, Math.PI * 2 - 0.34, ease.arrive]]);
const sit = (t) => keys(t, [[0, 0.02], [2.7, 0.02], [2.87, -0.07, ease.move], [3.35, 1.68, ease.move], [3.6, 1.52, ease.move], [4.4, 1.52], [4.85, 0.02, ease.move]]);
const raise = (t) => seg(t, 3.35, 3.6, ease.arrive) - seg(t, 4.3, 4.55, ease.move);

let S;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一镜到底', audio: null,
  shots: [{ id: '转', from: 0, to: DUR, what: '娃娃屋从正面转到敞开的背面，床上的小木偶坐起来招手，再转回去', cam: '停', why: '机位不动，只有转台转', view: '主角', hero: '娃娃屋，占画面高七成' }],
  events: [{ t: 0.35, what: '开始转' }, { t: 2.65, what: '背面到位' }, { t: 3.3, what: '木偶坐起' }, { t: 3.7, what: '招手' }, { t: 4.5, what: '转回正面' }],
  async load() { S = studio(W, H, { scene: SCENE, samples: 32, farT: 30, steps: 160 }); },
  draw(ctx, t) {
    S.shoot(ctx, t, (t) => ({
      eye: [0, 2.55, 6.3], at: [0, 1.12, 0], fov: 27, aper: 0.03, focus: 5.9,
      sunDir: [-0.62, 0.6, 0.52], sunCol: [2.5, 2.2, 1.8], sunSize: 0.09, ambUp: [0.42, 0.46, 0.66], ambDn: [0.34, 0.22, 0.16], fillDir: [0.8, 0.25, 0.55], fillCol: [0.28, 0.3, 0.42], rimDir: [0.7, 0.5, -0.5], rimCol: [1.2, 0.9, 0.7],
      P: [[yaw(t), sit(t), Math.sin((t - 3.6) * 17) * (seg(t, 3.55, 3.7) - seg(t, 4.2, 4.35)), raise(t)], [seg(t, 3.2, 3.35)]],
    }), { exposure: 0.92, sat: 1.08 });
  },
};
