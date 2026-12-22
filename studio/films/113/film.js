// 布料与旗帜：沙堡上的格子旗垂着，一阵风先吹转风车，再从杆边逐列传到旗梢，旗子啪地展开、持续翻卷。
// 旗面是随时间解析变形的曲面，画面用显卡逐像素追光。
import { rtFilm, path } from './rt.js';

const frag = `
const float TG=.85, X0=-.52, YT=1.5, HF=.76, LF=1.28;
float ramp(float s){ const float w=.66; return s<0.?0.: s<w? s*s/(2.*w) : s-w*.5; }
float front(){ return (T-TG-.33)/.62; }
float lag(float u){ float u1=front(); return ramp(u-u1)-ramp(-u1); }   // 还没被风吹到的那一段累计长度
float blown(float u){ return smoothstep(0.,.42,T-TG-u*.62); }          // 这一列被风吹起的程度
float xu(float u){ return X0+LF*(u-.72*lag(u)); }
float uAt(float x){ float u=clamp((x-X0)/LF,0.,1.2); for(int i=0;i<6;i++){ float d=1.-.72*(1.-clamp((.66+front()-u)/.66,0.,1.)); u=clamp(u+(x-xu(u))/(LF*d),0.,1.25); } return u; }
float yTop(float u){ float g=blown(u); return YT + (1.-g)*u*.045*sin(T*5.2-u*2.) - LF*.54*lag(u) + g*u*(.07*sin(2.*PI*(u*1.15-T*1.9))+.018*sin(2.*PI*(u*2.7-T*3.6))-.03*u); }
float wave(float u, float v){ float g=blown(u), a=T-TG-u*.62, snap=1.+.9*exp(-3.2*max(a,0.))*step(0.,a);
  float windy=g*pow(u,.9)*snap*(.145*sin(2.*PI*(u*1.35-T*1.9)+v*1.1)+.042*sin(2.*PI*(u*3.2-T*3.5)-v*2.6));
  float limp=(1.-g)*smoothstep(0.,.12,u)*(.06*sin(u*19.+v*3.5)+.028*sin(u*9.-T*2.6+v*6.));
  return windy+limp+(1.-g)*.28*smoothstep(.02,.22,u); }
float flag(vec3 p){
  if(p.x<X0-.05||p.x>X0+LF+.1||abs(p.z)>.46||p.y>YT+.22||p.y<.04) return max(max(X0-.04-p.x,p.x-(X0+LF+.08)), max(abs(p.z)-.44, max(p.y-YT-.2,.06-p.y)))+.01;
  float u=uAt(p.x), uc=min(u,1.), v=(yTop(uc)-p.y)/HF, vc=clamp(v,0.,1.);
  float dz=p.z-wave(uc,vc); float dx=max(X0-p.x, p.x-xu(1.)), dy=max(-v,v-1.)*HF;
  return (length(vec3(max(dx,0.),max(dy,0.),dz))-.0045)*.46; }
float castle(vec3 p){
  float d=sdCyl(p-vec3(X0,.21,0.),.2,.19,.02);
  d=min(d,sdCyl(p-vec3(X0-.43,.15,.1),.13,.17,.015)); d=min(d,sdCyl(p-vec3(X0+.46,.13,.12),.12,.15,.015));
  d=min(d,sdBox(p-vec3(X0,.11,.1),vec3(.45,.13,.1),.012));
  // 垛口
  vec3 q=p-vec3(X0,.42,0.); float a=atan(q.z,q.x), s=PI/6.; a=mod(a+s*.5,s)-s*.5; vec2 w=length(q.xz)*vec2(cos(a),sin(a));
  d=min(d,sdBox(vec3(w.x-.17,q.y,w.y),vec3(.028,.035,.028),.004));
  d=max(d,-sdBox(p-vec3(X0,.09,.22),vec3(.052,.11,.09),.045));
  return d+.0035*(vn(p.xy*70.+p.z*55.)-.5); }
// 风车：风一到就转起来
float pinAngle(){ float a=max(T-TG+.12,0.); return .35+11.*(a-.6*(1.-exp(-a/.6))); }
vec2 pinwheel(vec3 p){
  vec3 q=p-vec3(X0-.43,.68,.12); float stick=sdCap(p,vec3(X0-.43,.3,.1),vec3(X0-.43,.68,.1),.007);
  if(length(q)>.19) return vec2(min(stick,length(q)-.17),2.);
  vec2 r=rot2(pinAngle())*q.xy; float s=PI/2., a=atan(r.y,r.x), i=floor(a/s); a=a-i*s; vec2 w=length(r)*vec2(cos(a),sin(a));
  float tri=max(max(-w.y, w.x-.135), (w.y-w.x*1.05)*.69); float blade=max(tri*.8, abs(q.z-.018-.14*w.y)-.003);
  vec2 res=vec2(stick,2.); res=U(res,vec2(blade, mod(i,2.)<1.?3.:4.)); res=U(res,vec2(length(q-vec3(0,0,.03))-.017,5.)); return res; }
float bucket(vec3 p){ vec3 q=p-vec3(.62,.12,.25); q.xy=rot2(.08)*q.xy; float r=.1+.22*q.y; return max(sdCyl(q,r,.12,.008), -sdCyl(q-vec3(0,.04,0),r-.012,.12,.004))*.9; }
vec2 map(vec3 p){
  vec2 d=vec2(p.y-.012*vn(p.xz*5.)-.004*sin(p.x*38.+vn(p.xz*3.)*7.),1.);
  if(p.z<-2.6) d.x=max(d.x,p.y+.03);
  d=U(d,vec2(castle(p),6.));
  d=U(d,vec2(min(sdCap(p,vec3(X0-.012,.35,0),vec3(X0-.012,1.56,0),.013), length(p-vec3(X0-.012,1.58,0))-.03),7.));
  d=U(d,vec2(flag(p),8.));
  d=U(d,pinwheel(p)+vec2(0.,20.));
  d=U(d,vec2(bucket(p),9.));
  vec3 h=p-vec3(.62,.22,.25); d=U(d,vec2(max(length(vec2(length(h.xy)-.108,h.z))-.006, -h.y),10.));
  d=U(d,vec2(length((p-vec3(.33,.012,.5))*vec3(1.,1.8,1.3))*.6-.03,11.));
  return d; }
vec3 sky(vec3 rd){ float h=max(rd.y,0.); vec3 c=mix(vec3(1.02,1.12,1.22), vec3(.2,.48,1.05), smoothstep(0.,.42,h));
  vec2 q=rd.xz/(rd.y+.09); float cl=smoothstep(.52,.86,fbm(q*.75+vec2(T*.025,3.))*.75+fbm(q*2.6)*.25); c=mix(c,vec3(1.45,1.43,1.4),cl*smoothstep(.0,.07,rd.y)); return c; }
vec3 shade(vec3 ro, vec3 rd){
  vec3 L=normalize(vec3(.55,.66,.5));
  float id; float t=march(ro,rd,9.,id);
  if(t<0.){ if(rd.y<-.0001){ float tw=(-.02-ro.y)/rd.y; vec3 p=ro+rd*tw; if(p.z<-2.6){ // 海
        vec3 n=normalize(vec3((vn(p.xz*vec2(3.,7.)+T*.7)-.5)*.22,1.,(vn(p.xz*vec2(5.,9.)-T*.9)-.5)*.3)); vec3 r=reflect(rd,n); r.y=abs(r.y);
        vec3 c=mix(vec3(.01,.34,.42), vec3(.04,.62,.6), smoothstep(-9.,-2.8,p.z)); c=mix(c,sky(r),.04+.6*pow(1.-max(dot(n,-rd),0.),5.));
        c+=vec3(2.)*pow(max(dot(r,L),0.),300.); float foam=smoothstep(.35,.0,abs(p.z+2.75+.12*sin(p.x*2.3+T*1.4)+.1*vn(p.xz*6.)))*vn(p.xz*24.+T); c=mix(c,vec3(1.5),foam);
        return mix(c,sky(vec3(rd.x,.0,rd.z)),smoothstep(12.,45.,tw)); } } return sky(rd); }
  vec3 p=ro+rd*t, n=nrm(p), v=-rd, al=vec3(.5); float rough=.8, metal=0.; int m=int(id); float trans=0.;
  if(m==1||m==6){ float g=vn(p.xz*190.+p.y*170.); al=mix(vec3(.82,.58,.3),vec3(.95,.74,.45),fbm(p.xz*7.+p.y*9.))*(.86+.28*g); if(m==6){ al*=vec3(.93,.87,.8)*(.92+.16*vn(vec2(p.x*9.,p.y*46.))); }
    n=normalize(n+(vec3(g,vn(p.xy*210.),vn(p.zy*200.))-.5)*.45); if(p.z<-2.1) al*=mix(1.,.62,smoothstep(-2.1,-2.55,p.z)); }
  else if(m==7){ al=vec3(.85,.56,.2); metal=1.; rough=.3; }
  else if(m==8){ float u=uAt(p.x), v2=(yTop(min(u,1.))-p.y)/HF; vec2 cell=floor(vec2(u*7.,v2*4.)); al=mod(cell.x+cell.y,2.)<1.?vec3(.008,.07,.5):vec3(1.,.66,.008);
    float hem=max(step(v2,.03),max(step(.97,v2),step(.98,u))); al=mix(al,vec3(.9,.88,.8),hem); al*=.9+.2*vn(vec2(u*900.,v2*600.)); if(u<.022) al=vec3(.92,.9,.82); rough=.55; if(dot(n,v)<0.) n=-n; trans=.35; }
  else if(m==22){ al=vec3(.5,.3,.1); }
  else if(m==23){ al=vec3(.9,.03,.02); rough=.35; if(dot(n,v)<0.) n=-n; }
  else if(m==24){ al=vec3(.93,.92,.86); rough=.35; if(dot(n,v)<0.) n=-n; }
  else if(m==25){ al=vec3(1.,.66,.02); rough=.25; }
  else if(m==9){ al=vec3(.88,.025,.015); rough=.22; }
  else if(m==10){ al=vec3(.9,.9,.9); rough=.3; }
  else if(m==11){ al=vec3(.9,.7,.66); rough=.35; al*=.8+.4*step(.5,fract(atan(p.z-.5,p.x-.33)*4.)); }
  float nl=dot(n,L), lit=sun(p,n*sign(nl+.0001),L,.012), ao=occ(p,n,.2);
  vec3 F0=mix(vec3(.035),al,metal);
  vec3 c=al*(1.-metal*.7)*vec3(1.,.91,.76)*2.35*max(nl,0.)*lit + F0*spec(n,v,L,rough)*lit*step(0.,nl)*1.1;
  c+=al*vec3(1.,.9,.7)*trans*max(-nl,0.)*lit;
  c+=al*mix(vec3(.62,.46,.3),vec3(.42,.6,.95),n.y*.5+.5)*.72*(.4+.6*ao);
  if(metal>.5||m==9) c+=(F0+(1.-F0)*pow(1.-max(dot(n,v),0.),5.))*sky(reflect(rd,n)*vec3(1,sign(reflect(rd,n).y),1))*.4*ao;
  return c; }
`;
export default rtFilm({
  dur: 6, frag, samples: 32, finish: { exposure: 1.0, vignette: 0.16 }, kind: '一个世界走到底',
  camera: (() => { const c = path([[0, [-0.5, 0.66, 2.92], [-0.3, 0.77, 0], 31], [0.8, [-0.45, 0.66, 2.98], [-0.27, 0.77, 0], 31], [2.2, [0.3, 0.64, 3.28], [0.02, 0.77, 0], 31], [6, [0.44, 0.64, 3.14], [0.04, 0.77, 0], 31]]); return (t) => ({ ...c(t), aper: 0.008 }); })(),
  shots: [{ id: '一阵风', from: 0, to: 6, what: '风车先转，风波从杆边传到旗梢，旗子展开翻卷', view: '主角、全场', hero: '格子旗，占画面高六成', cam: '拉远', why: '跟着风从左往右' }],
  events: [{ t: .75, what: '风车转起来' }, { t: 1.0, what: '杆边先鼓起' }, { t: 1.7, what: '传到旗梢展开' }, { t: 3.5, what: '稳定翻卷' }, { t: 5.2, what: '翻卷' }],
});
