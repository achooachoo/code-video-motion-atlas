// 软体挤压：焦糖布丁从模子里滑出落盘，压扁、弹起、晃动；樱桃落顶和小勺轻碰各再晃一次。
// 形变用带衰减的余弦直接算（按体积近似守恒补侧宽），画面用显卡逐像素追光。
import { rtFilm, path } from './rt.js';

const frag = `
const float H=.42, TD=.55, TI=.9, TC=2.55, TS=3.85;
// 高度比例
float sq(float t){
  float a=t-TI; if(a<0.) return 1.+.09*smoothstep(TD,TI-.03,t);
  float b=a-.115; float s = b<0. ? mix(1.09,.72,sin(a/.115*PI*.5)) : 1.-.28*exp(-3.*b)*cos(2.*PI*b/.36);
  float c=t-TC; if(c>0.) s-=.11*exp(-3.6*c)*sin(2.*PI*c/.33);
  return s; }
// 顶部侧向晃动
float sway(float t){
  float w=0., b=t-TI-.1; if(b>0.) w+=.085*exp(-1.9*b)*sin(2.*PI*b/.47);
  float c=t-TC; if(c>0.) w+=.045*exp(-2.2*c)*sin(2.*PI*c/.43);
  float d=t-TS; if(d>-.14) w+= d<0. ? -.05*smoothstep(-.14,0.,d) : -.05*exp(-2.2*d)*cos(2.*PI*d/.4);
  return w; }
float base(float t){ if(t<TD) return .3+.012*sin(t*55.)*smoothstep(.2,.45,t); float u=(t-TD)/(TI-TD); return u<1.? .3*(1.-u*u) : 0.; }
float shake(float t){ return .05*sin(t*55.)*smoothstep(.18,.32,t)*(1.-smoothstep(.5,.62,t)); }
float sdCone(vec2 q, float h, float r1, float r2){ vec2 k1=vec2(r2,h), k2=vec2(r2-r1,2.*h); vec2 ca=vec2(q.x-min(q.x,q.y<0.?r1:r2), abs(q.y)-h); vec2 cb=q-k1+k2*clamp(dot(k1-q,k2)/dot(k2,k2),0.,1.); float s=(cb.x<0.&&ca.y<0.)?-1.:1.; return s*sqrt(min(dot(ca,ca),dot(cb,cb))); }
// 把空间里的点换回没变形的布丁坐标
vec3 rest(vec3 p, out float k){
  float y=p.y-base(T), sy=sq(T-.045), h=clamp(y/(H*sy),0.,1.);
  float sl=sq(T-.085*h); float bulge=.75+1.05*sin(PI*clamp(h*.85+.06,0.,1.));
  float rs=1.+(1./sqrt(sl)-1.)*bulge; if(T>TI) rs+=.035*exp(-7.*(T-TI))*(1.-h);
  float w=sway(T-.06*h)*h*h;
  k=min(sy,1./rs*1.+rs*0.); k=min(sy,min(rs,1.))*.8;
  return vec3((p.x-w)/rs, y/sy, (p.z-w*.35)/rs); }
float pudding(vec3 p){
  if(length(p.xz)>.66||p.y>base(T)+.66) return max(length(p.xz)-.62, p.y-base(T)-.62)+.02;
  float k; vec3 q=rest(p,k); float a=atan(q.z,q.x);
  float fl=.0075*cos(a*18.)*smoothstep(.0,.08,q.y)*smoothstep(H,.3,q.y);
  float d=sdCone(vec2(length(q.xz)-fl, q.y-H*.5), H*.5-.035, .325, .215)-.035;
  return d*k; }
float cherryY(float t){ float top=base(t)+H*sq(t-.05)+.052; float c=t-TC; if(c<0.) return top+7.5*c*c;
  return top + (c<.24? .075*sin(PI*c/.24) : c<.38? .018*sin(PI*(c-.24)/.14) : 0.); }
vec3 cherryP(){ float x=sway(T-.05)*.95; return vec3(x+.01*smoothstep(TC,TC+.4,T), cherryY(T), x*.35+.02); }
float cherry(vec3 p){ vec3 c=cherryP(); vec3 q=p-c; if(length(q)>.28) return length(q)-.24;
  float d=length(q*vec3(1.,1.06,1.))-.068; d=max(d, -(length(q-vec3(0.,.09,0.))-.035)); return d; }
float stem(vec3 p){ vec3 c=cherryP(); vec3 q=p-c; if(length(q)>.3) return length(q)-.25; float l=sway(T-.14)-sway(T-.05);
  return min(sdCap(p,c+vec3(0,.045,0),c+vec3(.025+l*.5,.12,0),.0055), sdCap(p,c+vec3(.025+l*.5,.12,0),c+vec3(.085+l*1.2,.17,0),.0055)); }
float moldY(float t){ return .36+1.35*smoothstep(TD+.04,1.5,t); }
vec2 mold(vec3 p){ vec3 q=p-vec3(0., moldY(T)+.22, 0.); q.x-=shake(T)*.4; q.xy=rot2(shake(T)+.5*smoothstep(TI,1.5,T))*q.xy;
  if(length(q)>1.3) return vec2(length(q)-1.2,7.);
  float a=atan(q.z,q.x); float outer=sdCone(vec2(length(q.xz)-.006*cos(a*18.),q.y), .22, .375, .28)-.004;
  float inner=sdCone(vec2(length(q.xz),q.y+.03), .235, .355, .255);
  float d=max(outer,-inner); d=min(d, length(vec2(length(q.xz)-.378, q.y+.22))-.012);
  d=min(d, sdCap(q,vec3(-.3,.12,0.),vec3(-1.1,.34,0.),.016));
  return vec2(d*.9,7.); }
float spoonX(float t){ float e= t<TS ? 1.-smoothstep(TS-.55,TS,t) : smoothstep(TS+.06,TS+.6,t); return e; }
vec2 spoon(vec3 p){ float e=spoonX(T); vec3 c=vec3(.385+sway(T)*.25+.75*e, .2+.3*e, .12);
  if(length(p-c)>1.2) return vec2(length(p-c)-1.1,8.);
  vec3 q=p-c; q.xy=rot2(-.5)*q.xy;
  float bowl=(length(q/vec3(.085,.028,.06))-1.)*.028; bowl=max(bowl, q.y-.006);
  float d=min(bowl, sdCap(q,vec3(.075,0.,0.),vec3(.22,.045,0.),.012)); d=min(d, sdCap(q,vec3(.22,.045,0.),vec3(.8,.09,0.),.019));
  return vec2(d,8.); }
float poolR(vec3 p){ float a=atan(p.z,p.x); return .352+.085*smoothstep(TI+.02,TI+1.3,T)+.028*sin(a*3.+1.)+.016*sin(a*7.+2.); }
float egg(vec3 p, vec3 c, float a){ vec3 q=p-c; q.xy=rot2(a)*q.xy; float s=1.-.1*clamp(q.x/.09,-1.,1.); return (length(q/vec3(.095,.072*s,.072*s))-1.)*.065; }
float jug(vec3 p){ vec3 q=p-vec3(.9,.2,-.5); if(length(q)>.55) return length(q)-.45;
  float r=.17+.035*sin(clamp((q.y+.25)*6.2,0.,PI)); float d=max(sdCyl(q,r,.25,.02), -sdCyl(q-vec3(0,.05,0),r-.016,.25,.01));
  d=min(d, max(length(vec2(length((q.xy-vec2(.2,.02))*vec2(1.25,1.))-.12, q.z))-.022, -(q.x-.17))); return d*.85; }
vec2 map(vec3 p){
  vec2 d=vec2(p.y+.055,1.);
  d=U(d,vec2(-(-.95-p.z) - .006*smoothstep(.0,.012,min(abs(fract(p.x/.24)-.5),abs(fract((p.y+.05)/.24)-.5))*.24*-1.+.114),2.));
  float pl=sdCyl(p-vec3(0,-.033,0),.66,.022,.018); pl=min(pl, length(vec2(length(p.xz)-.632, p.y+.004))-.022);
  d=U(d,vec2(pl,3.));
  float pr=length(p.xz)-poolR(p); if(T>TI-.02) d=U(d,vec2(max(pr, abs(p.y+.006)-.009)-.004,4.));
  d=U(d,vec2(pudding(p),5.));
  d=U(d,vec2(cherry(p),6.));
  d=U(d,vec2(stem(p),9.));
  d=U(d,mold(p));
  d=U(d,spoon(p));
  d=U(d,vec2(min(egg(p,vec3(-.86,.017,-.34),.25),egg(p,vec3(-.66,.017,-.55),-.4)),10.));
  d=U(d,vec2(jug(p),11.));
  return d; }
// 右侧的窗
vec3 env(vec3 rd){
  vec3 c=mix(vec3(.55,.66,.6), vec3(.95,.95,.93), smoothstep(-.25,.35,rd.y));
  c=mix(c,vec3(.62,.6,.57), smoothstep(.3,.9,-rd.x));
  if(rd.x>.1){ vec2 w=vec2(rd.z,rd.y)/rd.x; float in_=smoothstep(.0,.05,.62-abs(w.x-.35))*smoothstep(.0,.05,.5-abs(w.y-.62));
    float bar=smoothstep(.015,.03,abs(w.x-.35))*smoothstep(.015,.03,abs(w.y-.62)); c=mix(c,vec3(4.2,4.3,4.5)*(.25+.75*bar),in_); }
  return c; }
float winMask(vec3 p){ vec3 L=normalize(vec3(.75,.6,.5)); float t=(1.9-p.x)/L.x; vec3 h=p+L*t; float u=h.z-.0, v=h.y;
  float m=smoothstep(-.1,.1,u+1.25)*smoothstep(-.1,.1,1.5-u)*smoothstep(-.1,.1,v-.25)*smoothstep(-.1,.1,2.25-v);
  return m*(1.-.75*(1.-smoothstep(.02,.07,abs(u-.05)))) *(1.-.75*(1.-smoothstep(.02,.07,abs(v-1.2)))); }
vec3 shade(vec3 ro, vec3 rd){
  vec3 L=normalize(vec3(.75,.6,.5));
  float id; float t=march(ro,rd,7.,id); if(t<0.) return env(rd);
  vec3 p=ro+rd*t, n=nrm(p), v=-rd, al=vec3(.5); float rough=.6, refl=0., sss=0.; int m=int(id);
  if(m==1){ al=vec3(.2,.56,.42)*(.93+.14*vn(p.xz*130.))*(.96+.08*fbm(p.xz*3.)); rough=.55; refl=.25; }
  else if(m==2){ vec2 g=abs(fract(vec2(p.x/.24,(p.y+.05)/.24))-.5); float line=smoothstep(.468,.482,max(g.x,g.y)); al=mix(vec3(.95,.95,.92),vec3(.55,.66,.6),line); rough=.18; refl=1.-line;
    n=normalize(n+vec3(vn(p.xy*7.)-.5,vn(p.xy*7.+9.)-.5,0.)*.05); }
  else if(m==3){ float r=length(p.xz); al=vec3(.86,.85,.8); al=mix(al,vec3(.02,.1,.42), smoothstep(.006,.002,abs(r-.585))+smoothstep(.004,.001,abs(r-.555))); rough=.16; refl=1.; }
  else if(m==4){ float e=smoothstep(.0,.07,poolR(p)-length(p.xz)); al=mix(vec3(.62,.24,.015),vec3(.25,.055,.004),e); rough=.08; refl=1.3; sss=.35; }
  else if(m==5){ float k; vec3 q=rest(p,k); float a=atan(q.z,q.x); float drip=.028+.085*smoothstep(.45,.8,vn(vec2(a*4.2,1.7)))+.02*vn(vec2(a*11.,4.));
      float car=smoothstep(-.004,.004,q.y-(H-drip));
      vec3 cu=vec3(1.,.66,.13)*(.95+.1*vn(q.xy*90.+q.z*70.)); vec3 ca=mix(vec3(.55,.17,.008),vec3(.2,.04,.003),smoothstep(H-.07,H,q.y+.02*vn(q.xz*9.)));
      al=mix(cu,ca,car); rough=mix(.28,.07,car); refl=mix(.6,1.5,car); sss=mix(.5,.25,car); }
  else if(m==6){ al=vec3(.72,.008,.025); rough=.08; refl=1.4; sss=.25; }
  else if(m==9){ al=vec3(.18,.22,.02); rough=.4; }
  else if(m==7||m==8){ al=vec3(.78,.79,.8); rough=m==7?.32:.12;
      vec3 r=reflect(rd,n); vec3 e=env(r); e*=mix(.55,1.,smoothstep(-.5,.4,r.y)); if(m==7) e=mix(e,vec3(.7),.3);
      float lit=sun(p,n,L,.06); return al*e*.85 + spec(n,v,L,rough)*lit*step(0.,dot(n,L))*.5; }
  else if(m==10){ al=vec3(.72,.38,.19)*(.92+.16*vn(p.xy*120.+p.z*80.)); rough=.45; refl=.3; }
  else if(m==11){ float band=smoothstep(.006,.0,abs(p.y-.36)-.02)+smoothstep(.006,.0,abs(p.y-.02)-.012); al=mix(vec3(.85,.84,.8),vec3(.08,.4,.3),band); rough=.14; refl=1.; }
  float nl=dot(n,L), lit=sun(p,n*sign(nl+.0001),L,.09)*winMask(p), ao=occ(p,n,.22);
  float wrap=max((nl+sss)/(1.+sss),0.);
  vec3 c=al*vec3(1.,.93,.82)*1.9*wrap*mix(lit,max(lit,.25),sss);
  c+=al*mix(vec3(.55,.66,.58),vec3(.8,.83,.9),n.y*.5+.5)*(.35+.55*ao)*(m==2?1.15:.9);
  if(sss>0.) c+=al*al*sss*.45*(1.-max(dot(n,v),0.));
  c+=vec3(1.)*spec(n,v,L,rough)*lit*step(0.,nl)*.12;
  vec3 r=reflect(rd,n); float F=.035+.965*pow(1.-max(dot(n,v),0.),5.); c+=env(r)*F*refl*(.4+.6*ao)*(m==2?.7:1.);
  return c; }
`;
export default rtFilm({
  dur: 5, frag, samples: 32, finish: { exposure: 1.08, vignette: 0.14 }, kind: '一个世界走到底',
  camera: (() => { const c = path([[0, [0.22, 0.9, 2.5], [0, 0.35, 0], 28], [0.85, [0.16, 0.86, 2.36], [0, 0.24, 0], 28], [1.8, [0.02, 0.84, 2.18], [0, 0.185, 0], 27.5], [3.3, [-0.12, 0.83, 2.12], [0.02, 0.195, 0], 27.5], [5, [-0.2, 0.81, 2.05], [0.03, 0.19, 0], 27.5]]); return (t) => ({ ...c(t), aper: 0.012 }); })(),
  shots: [{ id: '落盘', from: 0, to: 5, what: '布丁从模子里落到盘上压扁回弹，樱桃落顶、小勺轻碰各再晃一次', view: '近景', hero: '焦糖布丁', cam: '缓推', why: '贴近看形变' }],
  events: [{ t: 0.55, what: '布丁滑出模子' }, { t: 0.9, what: '落盘' }, { t: 1.02, what: '压到最扁' }, { t: 2.55, what: '樱桃落顶' }, { t: 3.85, what: '勺子轻碰' }],
});
