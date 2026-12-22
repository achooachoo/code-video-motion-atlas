// 起步：云海上立着一座塔，逆光。大场景片最少要有的五样：大小参照、逆光、越远越淡、云、慢。
// 做法叫“光线步进”：每个像素往前一步步走，碰到东西就上色；穿过云就边走边攒亮度。
import { gl, lens, NOISE } from '/kit/gl.js';
import { seg, ease } from '/kit/lib.js';
const W = 1920, H = 1080, DUR = 4;
const SCENE = `uniform vec2 R; uniform vec3 cP,cX,cY,cZ; uniform float foc,T,jit; uniform sampler3D N; out vec4 o; // 单位米
const vec3 S=normalize(vec3(.35,.20,-1.)), SUN=vec3(1.,.62,.34)*8.;                                                  // 太阳低，放在主角背后
float box(vec3 p,vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
float tower(vec3 p){ float d=1e5, s=1.; for(int i=0;i<7;i++){ float f=float(i), w=30.-f*3.2, y=f*34.; d=min(d,box(p-vec3(0,y+14.,0),vec3(w*.72,15.,w*.72))); // 七层塔：一个构件算一遍，循环七次
    vec3 q=p-vec3(0,y+31.,0); float r=max(abs(q.x),abs(q.z)); float up=5.*pow(min(abs(q.x),abs(q.z))/w,4.); d=min(d,max(max(q.y-up-(w*1.25-r)*.42,-(q.y-up)-2.),r-w*1.25)*.7); } return min(d,length(p.xz)-max(.6,2.4-(p.y-245.)*.05)+max(p.y-285.,0.)); }
float ridge(vec2 p){ float a=1.,s=0.; p*=.00011; for(int i=0;i<4;i++){ s+=a*(1.-abs(texture(N,vec3(p,.37)).r*2.-1.)*2.6); a*=.42; p=p*2.6+.17; } return s; }
float hill(vec2 p){ float far=smoothstep(500.,1500.,length(p)); return ridge(p)*430.*far-420.; }
vec3 sky(vec3 d){ float s=max(dot(d,S),0.); vec3 c=mix(vec3(.95,.55,.36),vec3(.16,.23,.42),smoothstep(0.,.55,d.y)); return c*.7+vec3(1.,.6,.3)*(.5*pow(s,6.)+1.2*pow(s,60.)+30.*smoothstep(.9994,.9998,s)); }
vec3 haze(vec3 c,vec3 d,float t){ return mix(c,sky(normalize(vec3(d.x,.03,d.z)))*vec3(.85,.85,.95),1.-exp(-pow(t*.00045,1.4))); }                // 越远越像天空的颜色
float cloud(vec3 p,bool fine){ if(p.y>70.) return 0.; vec3 q=p+vec3(T*5.,0.,T*2.); float top=(texture(N,vec3(q.xz*.0006,.2)).r-.5)*150.+(texture(N,q*.003).g-.4)*90.; float d=(top-p.y)/32.; if(d<=0.) return 0.;
  d-=(1.-texture(N,q*.011).g)*.7*clamp(1.4-d,0.,1.); if(fine) d-=(1.-texture(N,q*.04).b)*.35*clamp(1.3-d,0.,1.); return clamp(d*1.4,0.,1.); }
float shade(vec3 p){ float t=6., r=1.; for(int i=0;i<20;i++){ float d=tower(p+S*t); r=min(r,d*7./t); if(r<.02||t>600.) break; t+=clamp(d,6.,50.); } return clamp(r,0.,1.); }
void main(){ vec2 u=((gl_FragCoord.xy+vec2(fract(jit*7.13),fract(jit*13.7))-.5)*2.-R)/R.y; vec3 rd=normalize(cX*u.x+cY*u.y+cZ*foc), ro=cP; float J=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))+jit); // J：每个像素起步错开一点，不然云会一层一层
  float t=2.; int m=0; for(int i=0;i<160;i++){ float d=tower(ro+rd*t); if(d<.0008*t){ m=1; break; } t+=d*.9; if(t>2500.) break; }
  float g=60.; int gm=0; for(int i=0;i<220;i++){ vec3 p=ro+rd*g; float h=p.y-hill(p.xz); if(h<.002*g){ gm=1; break; } g+=max(h*.3,.004*g); if(g>6000.||p.y>420.&&rd.y>0.) break; }
  float z=6000.; vec3 c=sky(rd); if(gm==1&&(m==0||g<t)){ z=g; vec3 p=ro+rd*g; float e=.002*g+1.; vec3 n=normalize(vec3(hill(p.xz-vec2(e,0))-hill(p.xz+vec2(e,0)),2.*e,hill(p.xz-vec2(0,e))-hill(p.xz+vec2(0,e)))); c=vec3(.17,.14,.15)*(SUN*max(dot(n,S),0.)*.4+vec3(.32,.36,.55)); }
  else if(m==1){ z=t; vec3 p=ro+rd*t; vec2 e=vec2(.05+.0005*t,0); vec3 n=normalize(vec3(tower(p+e.xyy)-tower(p-e.xyy),tower(p+e.yxy)-tower(p-e.yxy),tower(p+e.yyx)-tower(p-e.yyx))); float k=texture(N,p*.03).g; vec3 al=mix(vec3(.24,.15,.12),vec3(.10,.10,.13),step(.35,n.y))*(.5+k);
    c=al*(SUN*max(dot(n,S),0.)*shade(p+n)*.5+vec3(.34,.38,.58)*(.6+.4*n.y))+SUN*.10*pow(1.-max(dot(n,-rd),0.),4.)*(.3+max(dot(rd,S),0.)); float win=step(.62,fract(p.x*.12+.31))*step(.62,fract(p.z*.12+.31)+step(.5,abs(n.x)))*step(.55,fract(p.y/34.))*step(fract(p.y/34.),.72)*step(abs(n.y),.3); c+=vec3(1.,.5,.16)*win*1.6; }
  if(z<6000.) c=haze(c,rd,z);
  float a=ro.y>70.?(rd.y<0.?(70.-ro.y)/rd.y:1e5):0., b=min(z,4500.); if(ro.y<=70.&&rd.y>0.) b=min(b,(70.-ro.y)/rd.y); vec3 L=vec3(0); float Tr=1., w=dot(rd,S), ph=.35+.9*pow(max(w,0.),5.); float x=a+J*4.; // ph：朝着太阳看，云更亮
  for(int i=0;i<260;i++){ if(x>b||Tr<.015) break; float st=max(2.,.012*x); vec3 p=ro+rd*x; float d=cloud(p,x<900.); if(d>.004){ float od=0.,s=5.; for(int k=0;k<5;k++){ od+=cloud(p+S*s,false)*s*.6; s*=1.9; } // 往太阳方向再量一次：能透过多少光
      vec3 li=SUN*(exp(-od*.05)*.8+exp(-od*.012)*.25)*ph*(x<1200.?mix(.15,1.,shade(p)):1.)*.42+mix(vec3(.16,.15,.26),vec3(.42,.42,.58),clamp((p.y+60.)/110.,0.,1.))*.6; li=haze(li,rd,x); float k=exp(-d*st*.06); L+=Tr*li*(1.-k); Tr*=k; } x+=d>0.?st:st*1.6; }
  o=vec4(min(c*Tr+L,vec3(40.)),1.); }`;
// 飞鸟：没有它，看不出塔有多大
const BIRD = `#version 300 es
precision highp float; uniform vec3 cP,cX,cY,cZ; uniform float foc,asp,T; out float f; void main(){ float i=float(gl_VertexID); vec3 q=vec3(-130.+T*14.-i*7.+9.*sin(i*4.7),150.+i*3.+8.*sin(i*2.3)+2.*sin(T+i),60.+20.*sin(i*3.1))-cP; float z=dot(q,cZ); gl_Position=vec4(dot(q,cX)/asp*foc/z,dot(q,cY)*foc/z,0.,1.); gl_PointSize=2600.*foc/z; f=sin(T*7.+i*2.); }`;
const WING = 'in float f; out vec4 o; void main(){ vec2 c=gl_PointCoord*2.-1.; float x=abs(c.x), y=-c.y-f*.4*sin(x*2.2)+.1, w=.15*(1.-x*.8); o=vec4(vec3(.05,.04,.06),smoothstep(w+.1,w,abs(y))*step(x,.98)); }';
let G, P, buf, N3;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '云塔', from: 0, to: DUR, what: '贴着云面往前，塔从逆光里显出来，鸟飞过', hero: '塔，占画面高六成', cam: '低机位慢推', why: '抬头看，才觉得高' }], events: [{ t: 0.5, what: '鸟飞过塔' }, { t: 2.6, what: '太阳从塔边露出来' }],
  async load() { G = gl(W, H); P = { scene: G.program(SCENE), bird: G.program(WING, BIRD) }; N3 = G.noise3(NOISE, 128); buf = G.target(); },
  shutter: () => 4,
  draw(ctx, t) {
    const k = seg(t, 0, DUR, ease.linear), cam = lens([-170 + 90 * k, 58, 480 - 80 * k], [12, 128, 0], 40);
    G.pass(P.scene, buf, { ...cam, T: t, jit: (Math.round(t * 240) * 0.6180339) % 1, N: N3 });
    G.pass(P.bird, buf, { ...cam, T: t, asp: W / H }, (g) => { g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.drawArrays(g.POINTS, 0, 13); g.disable(g.BLEND); });
    G.finish(buf, { t, exposure: 0.85, bloom: 0.18, fade: seg(t, 0, 0.3) }); ctx.drawImage(G.canvas, 0, 0);
  },
};
