// 起步：一锤下去，铁砧上溅出火花。特效片最少要有的四样：来由、蓄力、每一粒由编号和时间算出、密的地方压暗。
import { gl, lens, NOISE } from '/kit/gl.js';
import { seg, ease, keys } from '/kit/lib.js';
const W = 1920, H = 1080, DUR = 3, HIT = 1.0, N = 24000, AT = [0, 0.9, 0]; // 单位米；N 是粒数

// 顶点着色器：每一粒画成一小段线，从“现在的位置”拉到“一瞬间之前的位置”，比圆点真得多
const SPARK = `#version 300 es
precision highp float; uniform vec3 cP,cX,cY,cZ,at; uniform float foc,asp,age,dt,mirror; out vec3 v; out vec2 q;
float h(float i,float k){ uint x=uint(i)*31u+uint(k)*7919u+17u; x^=x>>16; x*=0x7feb352du; x^=x>>15; x*=0x846ca68bu; x^=x>>16; return float(x)/4294967295.; }
vec3 pos(float i,float t){ float g=floor(i/90.), a=(h(g,1.)+.10*(h(i,1.)-.5))*6.2832, up=clamp(.06+.94*pow(h(g,2.),1.5)+.22*(h(i,2.)-.5),.02,.93), s=sqrt(1.-up*up); // 90 粒一股，成股地飞，多数贴着低处
  float sp=(.8+5.6*pow(h(i,3.),1.7))*(.5+.9*h(g,3.));                                                                     // 速度有快有慢，慢的多
  vec3 u=vec3(cos(a)*s,up,sin(a)*s)*sp; float e=(1.-exp(-.9*t))/.9; vec3 p=at+u*e-vec3(0.,4.9*t*t,0.);                       // 空气阻力＋重力
  return vec3(p.x,p.y<0.?abs(sin(p.y*3.))*.12*exp(p.y*.6):p.y,p.z); }                                                   // 落地后小跳几下
void main(){ float i=float(gl_InstanceID), life=.35+1.3*h(i,4.), k=age/life; vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1); if(age<=0.||k>=1.){ gl_Position=vec4(9); return; }
  vec3 A=pos(i,age), B=pos(i,max(age-dt,0.)); if(mirror>.5){ A.y=-A.y; B.y=-B.y; }
  vec3 x=A-cP, y=B-cP; if(min(dot(x,cZ),dot(y,cZ))<.3){ gl_Position=vec4(9); return; }                                       // 跑到镜头后面的不画，不然会拉出乱线
  vec2 a=vec2(dot(x,cX),dot(x,cY))*foc/dot(x,cZ), b=vec2(dot(y,cX),dot(y,cY))*foc/dot(y,cZ), d=a-b; float L=length(d); d=L>1e-5?d/L:vec2(1,0);
  float w=.0016; vec2 s=mix(b-d*w,a+d*w,c.x)+vec2(-d.y,d.x)*w*(c.y*2.-1.); gl_Position=vec4(s.x/asp,s.y,0.,1.); q=vec2(c.x,c.y*2.-1.);
  vec3 hot=mix(vec3(1.,.13,.02),vec3(1.,.72,.34),smoothstep(.0,.8,1.-k));                                                // 热的发白黄，凉了发暗红
  float open=clamp(pow(length(A-at)/1.2,1.9),.006,1.);                                                                    // 关键：离炸点越近越密，每一粒就越暗，不然叠成一团死白
  v=hot*6.*open*mix(.25,1.6,pow(h(i,6.),3.))*smoothstep(1.,.7,k); }`;
const LINE = 'in vec3 v; in vec2 q; out vec4 o; void main(){ o=vec4(v*exp(-q.y*q.y*2.2)*smoothstep(0.,.6,q.x),0.); }';
// 场地：地面、铁砧（左边收成尖角，腰细底宽）、锤头。火光照亮它们，特效才像长在画面里；另有一道冷色侧光，砸下之前也看得见铁砧
const SCENE = `uniform vec2 R; uniform vec3 cP,cX,cY,cZ,at; uniform float foc,flash,ham; uniform sampler3D N; uniform sampler2D M; out vec4 o;
float box(vec3 p,vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.02; }
float map(vec3 p){ float k=smoothstep(.30,.95,-p.x), a=box(p-vec3(-.12,.80+.03*k,0),vec3(.62,.09*(1.-.8*k),.17*(1.-.85*k)))*.7, y=clamp((p.y-.1)/.6,0.,1.); a=min(a,box(p-vec3(0,.38,0),vec3(.17+.17*pow(abs(y-.45)*2.,2.),.34,.12+.08*pow(abs(y-.45)*2.,2.)))*.7); vec3 h=p-vec3(0.,1.02+ham,0.); return min(a,min(box(h,vec3(.13,.11,.11)),box(h-vec3(.6,.02,0),vec3(.5,.022,.022)))); }
void main(){ vec2 u=(gl_FragCoord.xy*2.-R)/R.y; vec3 rd=normalize(cX*u.x+cY*u.y+cZ*foc); float t=0.; for(int i=0;i<90;i++){ float d=map(cP+rd*t); if(d<.001||t>20.) break; t+=d; }
  vec3 c=vec3(.010,.012,.018), lp=at+vec3(0,.25,.25), n, p; float hit=0.; if(t<20.){ p=cP+rd*t; vec2 e=vec2(.001,0); n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx))); hit=1.; }
  else if(rd.y<0.){ t=-cP.y/rd.y; p=cP+rd*t; n=vec3(0,1,0); hit=2.; }
  if(hit>0.){ float g=texture(N,p*.35).g, f=texture(N,p*1.7).b; vec3 l=lp-p; float d2=dot(l,l); l/=sqrt(d2); vec3 al=hit<1.5?vec3(.16,.16,.17)*(.5+f):vec3(.13,.11,.10)*(.4+g);
    c=al*(vec3(1.,.52,.2)*flash*(.25+max(dot(n,l),0.))/(.12+d2)+vec3(.60,.84,1.40)*(.25*max(n.y,0.)+1.6*pow(max(dot(n,normalize(vec3(-.8,.45,-.35))),0.),1.5))); c+=vec3(1.,.6,.3)*flash*pow(max(dot(reflect(rd,n),l),0.),40.)*(hit<1.5?.5:.1);
    if(hit>1.5) c+=texture(M,gl_FragCoord.xy/R+(vec2(f,g)-.5)*.02).rgb*.35; c=mix(vec3(.010,.012,.018),c,exp(-t*.09)); }
  o=vec4(c,1.); }`;
let G, P, buf, N3;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '一锤', from: 0, to: DUR, what: '锤子提起、砸下，火花溅开又落地', hero: '火花，铺满画面八成宽', cam: '停，撞击时震', why: '铁砧小，火花才显得大' }],
  events: [{ t: 0.3, what: '提锤' }, { t: HIT, what: '砸下' }, { t: 1.8, what: '火花落地弹起' }],
  async load() { G = gl(W, H); P = { spark: G.program(LINE, SPARK), scene: G.program(SCENE) }; N3 = G.noise3(NOISE, 128); buf = { hdr: G.target(), m: G.target(W / 2, H / 2) }; },
  shutter: () => 4,
  draw(ctx, t) {
    const age = t - HIT, on = age > 0 ? 1 : 0, shake = on * 0.03 * Math.exp(-age * 9) * Math.sin(age * 70), cam = lens([0.35, 0.75 + shake, 3.6], [0.05, 1.12 + shake * 2, 0], 38);
    const ham = keys(t, [[0, 0.5], [0.25, 0.42, ease.glide], [HIT - 0.16, 1.15, ease.glide], [HIT, 0, (x) => x * x], [HIT + 0.12, 0.09, ease.arrive], [HIT + 0.9, 0.5, ease.glide]]); // 先慢慢提到最高，再 0.16 秒砸下
    const V = { ...cam, at: AT, asp: W / H, age, dt: 0.022 }, sparks = (g) => { g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, N); g.disable(g.BLEND); };
    G.pass(P.spark, buf.m, { ...V, mirror: 1 }, (g) => { g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); sparks(g); });                       // 先画倒影
    G.pass(P.scene, buf.hdr, { ...V, N: N3, M: buf.m, ham, flash: on * (1.1 * Math.exp(-age * 14) + 0.9 * Math.exp(-age * 2.2)) });                   // 闪一下，再慢慢暗
    G.pass(P.spark, buf.hdr, { ...V, mirror: 0 }, sparks);
    G.finish(buf.hdr, { t, exposure: 1.1 + on * 0.5 * Math.exp(-age * 30), bloom: 0.25, fade: seg(t, 0, 0.2) }); ctx.drawImage(G.canvas, 0, 0);
  },
};
