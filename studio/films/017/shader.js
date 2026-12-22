// 017：雨刚停的水洼，四块汀步石上刷着字，一双红雨靴照着念到的词一块块跳过去。
export const FS = `
uniform vec2 R; uniform float T; uniform vec3 Eye, Fw, Rt, Up; uniform float Foc; uniform int Z0;
uniform vec4 Hi, BA, BB; uniform vec2 Sq; uniform vec4 Sp0, Sp1, Sp2, Sp3, Sp4;
uniform sampler2D Atlas;
out vec4 o;
const vec3 L=normalize(vec3(.52,.68,.44));
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+1.),f.x), f.y); }
float fbm(vec2 p){ float a=0., s=.5; for(int i=Z0;i<5;i++){ a+=s*noise(p); p=p*2.03+17.; s*=.5; } return a; }
float rbox(vec3 p, vec3 b, float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float sg3(vec3 p, vec3 a, vec3 b){ vec3 pa=p-a, ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.)); }
float smin(float a, float b, float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
// 四块石头：中心 x、z 和半宽
vec3 ST(int i){ return i==0?vec3(-4.02,.20,1.66):i==1?vec3(-1.00,-.14,1.10):i==2?vec3(1.56,.16,1.10):vec3(4.22,-.08,1.24); }
float stone(vec3 p, int i){
  vec3 s=ST(i); vec3 q=p-vec3(s.x,.02,s.y);
  float wob=.05*sin(q.x*3.1+float(i)*2.)+.045*sin(q.z*4.3+float(i))+.02*sin(q.x*9.+q.z*7.);
  return rbox(q, vec3(s.z+wob, .20, 1.02+wob), .17);
}
// 一只雨靴：原点在靴底中间，脚尖朝 +x
float boot(vec3 p, vec4 b, float sq){
  vec3 q=(p-b.xyz)/1.36; if(dot(q,q)>4.) return (length(q)-1.7)*1.36;
  q.y-=.55; float c=cos(b.w), s=sin(b.w); q.xy=mat2(c,s,-s,c)*q.xy; q.y+=.55;
  q.y/=sq; q.xz*=sqrt(sq);
  float shaft=sg3(q, vec3(-.10,.34,0), vec3(-.19,1.12,0)) - (.245+.030*smoothstep(.55,1.15,q.y));
  shaft=max(shaft, q.y-1.20);
  float rim=length(vec2(length(q.xz-vec2(-.19,0))-.262, q.y-1.19))-.040;
  float foot=sg3(q*vec3(1.,1.18,1.), vec3(-.08,.27,0), vec3(.34,.245,0))/1.18-.215;
  float d=smin(shaft,foot,.14);
  d=max(d, -max(length(q.xz-vec2(-.19,0))-.228, .62-q.y));
  d=min(d,rim);
  float sole=rbox(q-vec3(.09,.055,0), vec3(.45,.062,.255), .045);
  return min(d,sole)*.9*1.36;
}
vec2 scene(vec3 p){
  vec2 r=vec2(1e9,0.); float d;
  float bd=max(p.y-.30, -p.y-.3);
  if(bd>.25) r.x=bd;
  else for(int i=Z0;i<4;i++){ d=stone(p,i); if(d<r.x) r=vec2(d,float(i)+1.); }
  d=boot(p,BA,Sq.x); if(d<r.x) r=vec2(d,10.);
  d=boot(p,BB,Sq.y); if(d<r.x) r=vec2(d,11.);
  return r;
}
vec3 sky(vec3 d){
  float h=max(d.y,0.);
  vec3 c=mix(vec3(.66,.84,1.0), vec3(.10,.38,.90), smoothstep(.05,.75,h));
  vec2 q=d.xz/(d.y+.25);
  float cl=smoothstep(.42,.74,fbm(q*1.5+vec2(T*.03,7.)));
  c=mix(c, vec3(1.25,1.22,1.18)-.30*fbm(q*3.6), cl);
  // 彩虹
  float a=acos(clamp(dot(d, normalize(vec3(-.30,.30,-.905))),-1.,1.));
  float k=(a-.52)/.10;
  if(k>0.&&k<1.){ vec3 bow=clamp(vec3(1.5)-abs(vec3(k*4.)-vec3(3.,2.,1.)),0.,1.); c=mix(c, mix(vec3(1.),bow,.65)*1.05, .30*sin(k*3.14159)); }
  c+=vec3(2.6,2.3,1.8)*pow(max(dot(d,L),0.),180.);
  return c;
}
// 水面的波纹：屋檐还在滴水，加上靴子落下震出来的圈
float ring(vec2 p, vec2 c, float t0, float amp){
  float s=T-t0; if(s<0.||s>2.2) return 0.;
  float r=length(p-c), x=r-s*2.1;
  return amp*sin(x*17.)*exp(-x*x*9.)*exp(-s*1.7)/(1.+r*.35);
}
float wave(vec2 p){
  float h=(noise(p*1.7+vec2(T*.35,T*.2))+noise(p*3.9-vec2(T*.3,0.)))*.006;
  h+=ring(p,Sp0.xy,Sp0.z,Sp0.w)+ring(p,Sp1.xy,Sp1.z,Sp1.w)+ring(p,Sp2.xy,Sp2.z,Sp2.w)+ring(p,Sp3.xy,Sp3.z,Sp3.w)+ring(p,Sp4.xy,Sp4.z,Sp4.w);
  for(int i=Z0;i<9;i++){ float fi=float(i); float per=1.1+hash(vec2(fi,2.))*.9; float ph=T+hash(vec2(fi,7.))*per; float n=floor(ph/per);
    vec2 c=vec2(hash(vec2(n,fi))*14.-7., hash(vec2(fi,n+3.))*7.-3.); float s=ph-n*per; float r=length(p-c), x=r-s*.9;
    h+=.011*sin(x*30.)*exp(-x*x*30.)*exp(-s*2.6); }
  return h;
}
float shadow(vec3 p){
  float res=1., t=.03;
  for(int i=Z0;i<40;i++){ float h=scene(p+L*t).x; res=min(res, 9.*h/t); t+=clamp(h,.03,.25); if(res<.002||t>4.) break; }
  return clamp(res,0.,1.);
}
// 漂在水上的叶子
vec4 leaf(vec2 p){
  vec4 r=vec4(0);
  for(int i=Z0;i<11;i++){
    float fi=float(i);
    vec2 c= i<6 ? vec2(-6.6+fi*2.7+hash(vec2(fi,1.))*.8, 2.05+hash(vec2(fi,3.))*1.0) : vec2(-6.+(fi-6.)*2.9, -1.75-hash(vec2(fi,5.))*1.1);
    c+=vec2(sin(T*.6+fi),cos(T*.5+fi*2.))*.05;
    float a=fi*2.3+sin(T*.4+fi)*.2; vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*(p-c);
    float sz=.27+.10*hash(vec2(fi,9.));
    q.y+=.12*q.x*q.x/sz;
    float d=max(length(q-vec2(0,sz*.85))-sz*1.35, length(q+vec2(0,sz*.85))-sz*1.35);
    float stem=max(abs(q.y)-.012, abs(q.x+sz*1.2)-sz*.22);
    d=min(d,stem);
    if(d<0.){ vec3 col= i%3==0?vec3(.95,.55,.02):i%3==1?vec3(.30,.55,.04):vec3(.85,.20,.02);
      col*=.75+.45*smoothstep(-.12,.12,q.y);
      col*=1.-.30*smoothstep(.013,.0,abs(q.y)); r=vec4(col,1.); }
  }
  return r;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-R*.5)/(R.x*.5);
  vec3 rd=normalize(Fw*Foc + Rt*uv.x + Up*uv.y), ro=Eye;
  vec3 col=vec3(0), thru=vec3(1.);
  for(int bounce=Z0;bounce<2;bounce++){
    float tw=rd.y<-.001 ? -ro.y/rd.y : 40.;
    float t= bounce==0 ? max(0.,(4.2-ro.y)/min(rd.y,-.001)) : .02; bool hit=false; float m=0.;
    for(int i=Z0;i<110;i++){
      vec2 h=scene(ro+rd*t);
      if(h.x<.0016){ hit=true; m=h.y; break; }
      t+=h.x*.85; if(t>min(tw+.02,40.)) break;
    }
    if(hit){
      vec3 p=ro+rd*t, n=vec3(0);
      for(int k=Z0;k<4;k++){ vec3 e=.5773*(2.*vec3((((k+3)>>1)&1),((k>>1)&1),(k&1))-1.); n+=e*scene(p+e*.0018).x; }
      n=normalize(n);
      float sh=shadow(p+n*.01);
      float ao=1.; for(int k=Z0+1;k<4;k++){ float h=.07*float(k); ao-=max(0.,h-scene(p+n*h).x)*(1.1/float(k)); }
      ao=clamp(ao,.35,1.);
      vec3 rf=reflect(rd,n); float cs=clamp(-dot(rd,n),0.,1.); float dif=max(dot(n,L),0.)*sh;
      vec3 c;
      if(m>9.){
        float sole=step(p.y-(m<10.5?BA.y:BB.y), .15);
        vec3 alb=mix(vec3(.75,.010,.012), vec3(.07,.055,.05), sole);
        float wrap=clamp(dot(n,L)*.5+.5,0.,1.);
        // 靴筒里面是暗的
        vec3 bq=(p-(m<10.5?BA.xyz:BB.xyz))/1.36;
        float inside=step(length(bq.xz-vec2(-.19,0)),.232)*step(.6,bq.y)*step(bq.y,1.19);
        alb*=1.-.80*inside;
        c=alb*(.20+.45*wrap+.75*dif)*ao + alb*vec3(.2,.35,.7)*max(n.y,0.)*.25 + sky(rf)*(.04+.9*pow(1.-cs,4.))*(1.-.6*sole) + vec3(1.)*pow(max(dot(rf,L),0.),60.)*sh*1.6;
      } else {
        int si=int(m-1.); vec3 s=ST(si);
        float sp=fbm(p.xz*5.+float(si)*9.);
        float bump=fbm(p.xz*2.2+float(si));
        vec3 alb=mix(vec3(.050,.072,.105), vec3(.13,.16,.20), sp)*(.8+.4*noise(p.xz*27.));
        float puddle=smoothstep(.56,.50,bump)*smoothstep(.6,.95,n.y);
        // 石面上刷的字
        vec2 q=vec2(p.x-s.x, p.z-(s.y+.36));
        vec2 at=vec2(q.x/2.90+.5, (q.y/.966+.5 + float(si))/4.);
        float ink=0.; if(abs(q.x)<1.45&&abs(q.y)<.483&&n.y>.6) ink=textureLod(Atlas,at,0.).r;
        ink*=smoothstep(.20,.34,noise(p.xz*23.)*.6+noise(p.xz*61.)*.4);
        float hi=si==0?Hi.x:si==1?Hi.y:si==2?Hi.z:Hi.w;
        vec3 paint=mix(vec3(.80,.82,.82), vec3(1.0,.62,.004), hi);
        vec3 light=vec3(.36,.46,.66)*ao + vec3(1.25,1.12,.90)*dif;
        c=mix(alb, paint, ink)*light;
        c+=paint*ink*hi*.28;
        float fr=.05+.95*pow(1.-cs,5.);
        c+=sky(rf)*(fr*.6+puddle*.11*(1.-ink))*(1.-ink*hi) + vec3(1.,.95,.85)*pow(max(dot(rf,L),0.),140.)*sh*(puddle*2.+.3);
        // 浸在水里的那一圈更深
        c*=mix(.55,1.,smoothstep(.0,.07,p.y));
        // 念到的那块石头边缘泛一点暖光
        c+=vec3(1.0,.55,.02)*hi*.30*smoothstep(.09,.0,abs(max(abs(p.x-s.x)-s.z+.13, abs(p.z-s.y)-.89)))*step(.6,n.y);
      }
      col+=thru*c; break;
    }
    if(rd.y>-.001){ col+=thru*sky(rd); break; }
    // 水面
    vec3 p=ro+rd*tw;
    float e=.012; float h0=wave(p.xz);
    vec3 n=normalize(vec3(-(wave(p.xz+vec2(e,0))-h0)/e, 1., -(wave(p.xz+vec2(0,e))-h0)/e));
    vec3 rf=reflect(rd,n); rf.y=max(rf.y,.02);
    float cs=clamp(-dot(rd,n),0.,1.); float fr=.52+.48*pow(1.-cs,4.);
    // 水底的鹅卵石
    vec2 b=p.xz+n.xz*.3; vec2 g=b*2.6; vec2 id=floor(g); float md=9.; vec2 mc=vec2(0);
    for(int y=Z0-1;y<=1;y++) for(int x=Z0-1;x<=1;x++){ vec2 c=id+vec2(x,y); vec2 j=c+vec2(hash(c),hash(c+7.))*.8+.1; float d=length(g-j); if(d<md){ md=d; mc=c; } }
    vec3 peb=mix(vec3(.05,.058,.055), vec3(.13,.10,.07), hash(mc+3.))*(1.45-md*1.3)*(.85+.3*noise(b*9.));
    float cont=1.; for(int i=Z0;i<4;i++){ vec3 s=ST(i); vec2 q=vec2(abs(p.x-s.x)-s.z, abs(p.z-s.y)-1.02); float d=length(max(q,0.)); cont*=1.-.55*exp(-d*7.); }
    vec3 under=peb*cont;
    vec4 lf=leaf(p.xz);
    if(lf.a>0.){ col+=thru*lf.rgb*(.55+.75*max(L.y,0.)); break; }
    col+=thru*under*(1.-fr);
    thru*=fr*mix(1.,cont,.5)*vec3(.92,.96,1.);
    ro=p+vec3(0,.004,0); rd=rf;
    if(bounce==1) col+=thru*sky(rd);
  }
  col=mix(col, .86+.14*(1.-exp(-(col-.86)/.14)), step(.86,col));
  col=pow(max(col,0.),vec3(1./2.2));
  col+=(hash(gl_FragCoord.xy+fract(T)*91.)-.5)*.010;
  o=vec4(col,1.);
}`;
