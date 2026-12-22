// 119 半调网点：帆布袋上丝网印一颗橙子。黄、红、蓝三版依次刮过，网点叠出体积；
// 网框抬走后放大镜滑过高光到暗部，看网点由小变大。旁边放着一颗真橙子作对照。
import { seg, ease, lerp } from '/kit/lib.js';
import { gl } from '/kit/gl.js';

const W = 1920, H = 1080, DUR = 6.3;
const PASS = [[0.3, 1.0], [1.3, 2.0], [2.3, 3.0]];
const X0 = 385, X1 = 1185;                                    // 刮板行程

const FRAG = `
uniform vec2 R; uniform vec3 done, sq; uniform float sqLift, sqInk, sqOn, lift, lensOn; uniform vec2 L; out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float a=0.,s=.5;for(int i=0;i<4;i++){a+=s*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;s*=.5;}return a;}
float box(vec2 p,vec2 c,vec2 b,float r){vec2 q=abs(p-c)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float aaz=1.;
float cov(float d){return clamp(.5-d/aaz,0.,1.);}
const vec2 OC=vec2(775.,640.); const float OR=292.;
const vec3 SUN=normalize(vec3(-.55,-.62,.56));
// 版上的图：橙子、叶子、柄、投影。返回 (黄, 红, 蓝) 墨量
float leafD(vec2 p,vec2 c,float a,float len,float wid){vec2 q=p-c;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;float u=clamp(q.x/len,-1.,1.);return max(abs(q.y)-wid*(1.-u*u),abs(q.x)-len);}
float dBody(vec2 p){return length((p-OC)*vec2(1.,1.03))-OR;}
float dLeaf(vec2 p){return leafD(p,vec2(895.,312.),.42,150.,66.);}
float dStem(vec2 p){return box(p,vec2(775.,340.),vec2(17.,48.),12.);}
float dShade(vec2 p){return (length((p-vec2(825.,952.))/vec2(350.,50.))-1.)*50.;}
float stencil(vec2 p){return min(min(dBody(p),dLeaf(p)),min(dStem(p),dShade(p)));}
int region(vec2 p){return dStem(p)<0.5?3:dLeaf(p)<0.5?2:dBody(p)<0.5?1:0;}
vec3 art(vec2 p,int reg){
 if(reg==3)return vec3(.9,.55,.55);
 if(reg==2){vec2 q=mat2(cos(.42),-sin(.42),sin(.42),cos(.42))*(p-vec2(895.,312.));float vein=smoothstep(9.,2.,abs(q.y));
  return vec3(.90,.0,clamp(.40+q.y*.004,.16,.62)*(1.-vein*.6));}
 if(reg==1){vec2 q=(p-OC)/OR;float z=sqrt(max(0.,1.-dot(q,q)));vec3 N=normalize(vec3(q,z+.02));
  float lam=max(dot(N,SUN),0.);float sp=pow(max(dot(N,normalize(SUN+vec3(0,0,1))),0.),14.);
  float y=.96*(1.-.92*sp), r=(.28+.42*(1.-lam))*(1.-.95*sp), b=smoothstep(.62,.0,lam)*.44;
  b*=1.-.35*smoothstep(.75,1.,length(q))*step(0.,q.y);   // 底缘反光
  return vec3(y,r,b);}
 return vec3(0.,.12,.46)*smoothstep(8.,-30.,dShade(p));
}
// 一版网点：格心固定，半径按格心处原图的墨量
float screenInk(vec2 p,float ang,int ch,float pitch){
 int reg=region(p);
 mat2 M=mat2(cos(ang),sin(ang),-sin(ang),cos(ang)); vec2 q=M*p/pitch; vec2 id=floor(q); float a=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 c=id+vec2(i,j)+.5; vec2 pc=transpose(M)*(c*pitch); float k=art(pc,reg)[ch];
  if(k<.02)continue; float r=sqrt(k)*.70*pitch; a=max(a,cov(length(p-pc)-r*(.97+.06*h(c))));}
 return a*cov(stencil(p));
}
// 帆布袋上的一点：布纹加三版墨
vec3 bagColor(vec2 p){
 float weave=(sin(p.x*1.25+n(p*.11)*2.)*sin(p.y*1.25+n(p*.09)*2.));
 vec3 c=vec3(.955,.922,.842)*(1.+weave*.028+(fbm(p*.35)-.5)*.09+(fbm(p*.006)-.5)*.07);
 c*=1.-.07*smoothstep(60.,0.,abs(p.x-250.-14.*sin(p.y*.008)))-.05*smoothstep(90.,0.,abs(p.y-1000.+p.x*.04));
 float grain=.90+.20*n(p*.28);
 float aY=p.x<done.x?screenInk(p,.0,0,22.):0.;
 float aR=p.x<done.y?screenInk(p,1.31,1,22.):0.;
 float aB=p.x<done.z?screenInk(p,.26,2,22.):0.;
 c*=mix(vec3(1),vec3(1.0,.80,.02),clamp(aY*grain,0.,1.));
 c*=mix(vec3(1),vec3(.95,.24,.20),clamp(aR*grain,0.,1.));
 c*=mix(vec3(1),vec3(.20,.48,.82),clamp(aB*grain,0.,1.));
 return c;
}
vec3 wood(vec2 p){
 float plank=floor((p.y+40.)/268.); float g=fbm(vec2(p.x*.004+plank*7.,p.y*.075)+fbm(p*.004)*3.);
 vec3 c=mix(vec3(.90,.73,.50),vec3(.98,.85,.64),g); c*=1.+(h(vec2(plank,3.))-.5)*.10;
 c*=1.-.28*smoothstep(3.,0.,abs(mod(p.y+40.,268.)-2.)); c*=.97+.06*n(p*vec2(.02,.7));
 return c;
}
float bagD(vec2 p){return box(p,vec2(760.,650.),vec2(575.,492.),34.);}
float handleD(vec2 p){float a=abs(length((p-vec2(590.,160.))/vec2(1.,.85))-150.)-28.; float b=abs(length((p-vec2(930.,160.))/vec2(1.,.85))-150.)-28.; return max(min(a,b),p.y-200.);}
vec3 orangeFruit(vec2 p,vec3 base){
 vec2 c=vec2(1640.,840.); float Rr=168.;
 float sd=length((p-c-vec2(62.,66.))/vec2(1.08,.96))-Rr; base*=1.-.34*smoothstep(46.,-40.,sd);
 base*=1.-.3*smoothstep(40.,0.,length(p-c-vec2(16.,20.))-Rr+14.);
 float d=length(p-c)-Rr;
 if(d<1.){vec2 q=(p-c)/Rr;float z=sqrt(max(0.,1.-dot(q,q)));vec3 N=vec3(q,z);
  float e=2.; vec2 g=vec2(fbm((p+vec2(e,0))*.11)-fbm((p-vec2(e,0))*.11),fbm((p+vec2(0,e))*.11)-fbm((p-vec2(0,e))*.11));
  N=normalize(N+vec3(g*1.0,0.));
  float lam=max(dot(N,SUN),0.); vec3 col=mix(vec3(1.,.50,.02),vec3(1.,.62,.05),fbm(p*.02))*(.50+.66*lam)+vec3(.10,.05,.0)*max(q.y,0.);
  col+=vec3(1.,.95,.8)*pow(max(dot(N,normalize(SUN+vec3(0,0,1))),0.),34.)*.55;
  base=mix(base,col,cov(d));
 }
 float st=length(p-c-vec2(-12.,-112.))-17.; base=mix(base,vec3(.32,.38,.10),cov(st));
 float lf=leafD(p,c+vec2(56.,-138.),.38,82.,34.); base*=1.-.22*cov(leafD(p,c+vec2(70.,-116.),.38,82.,34.)-4.)*step(d,0.);
 vec2 lq=mat2(cos(.38),-sin(.38),sin(.38),cos(.38))*(p-c-vec2(56.,-138.));
 base=mix(base,mix(vec3(.20,.47,.12),vec3(.45,.68,.18),step(0.,-lq.y))*(1.+.3*smoothstep(5.,0.,abs(lq.y))),cov(lf));
 return base;
}
vec3 jar(vec2 p,vec3 base,vec2 c,vec3 ink){
 base*=1.-.3*smoothstep(34.,-10.,length(p-c-vec2(22.,26.))-86.);
 float d=length(p-c)-86.; if(d>1.)return base;
 vec3 m=vec3(.80,.83,.86)*(1.+.25*dot(normalize(p-c+.001),SUN.xy));
 float r=length(p-c); m=mix(m,ink*(.95+.18*n(p*.03)),cov(r-68.));
 m*=1.-.2*smoothstep(10.,0.,abs(r-66.)); m+=vec3(.55)*smoothstep(14.,0.,length(p-c-vec2(-26.,-28.)));
 return mix(base,m,cov(d));
}
vec3 scene(vec2 p){
 vec3 c=wood(p);
 // 袋子和提手
 float sh=min(bagD(p-vec2(18.,22.)),handleD(p-vec2(18.,22.))); c*=1.-.26*smoothstep(26.,-20.,sh);
 float hd=handleD(p); c=mix(c,vec3(.90,.86,.76)*(1.+(n(p*.6)-.5)*.1),cov(hd));
 float bd=bagD(p); if(bd<1.){vec3 b=bagColor(p); b*=1.-.10*smoothstep(-30.,0.,bd);
  b=mix(b,b*.86,cov(abs(bd+18.)-1.6)*step(.45,fract((p.x+p.y)/18.))); c=mix(c,b,cov(bd));}
 c=jar(p,c,vec2(1520.,225.),vec3(1.,.80,.04)); c=jar(p,c,vec2(1730.,330.),vec3(.93,.24,.22)); c=jar(p,c,vec2(1530.,460.),vec3(.11,.34,.70));
 c=orangeFruit(p,c);
 return c;
}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
 vec3 col=scene(p);
 // 网框：抬走时向上离开，影子越离越远
 vec2 fp=p+vec2(0.,lift*1250.); vec2 fc=vec2(785.,625.), fb=vec2(455.,452.);
 float outer=box(fp,fc,fb,22.), inner=box(fp,fc,fb-46.,10.);
 vec2 shv=vec2(14.,18.)+lift*vec2(120.,150.);
 col*=1.-.24*(1.-lift*.5)*smoothstep(20.+lift*60.,-16.,max(box(fp-shv,fc,fb,22.),-box(fp-shv,fc,fb-46.,10.)));
 if(inner<0.){float st=cov(stencil(fp)); col=mix(col,vec3(.55,.80,.78),(1.-st)*.20*(1.-step(.001,lift)*.3)); col=mix(col,vec3(1.),.05);}
 float ring=max(outer,-inner);
 vec3 alu=vec3(.78,.81,.85)*(1.+.22*sin((fp.x+fp.y)*.011)+(n(fp*vec2(.02,.5))-.5)*.08);
 alu+=vec3(.25)*smoothstep(6.,0.,abs(outer+7.)); alu*=1.-.25*smoothstep(5.,0.,abs(inner-3.));
 col=mix(col,alu,cov(ring));
 // 刮板和墨条
 if(sqOn>0.){
  vec2 sp=p+vec2(0.,sqLift*170.); float x=sq.x;
  col*=1.-.3*smoothstep(26.,-14.,box(sp-vec2(24.+sqLift*70.,30.+sqLift*80.),vec2(x,628.),vec2(34.,392.),20.))*sqOn;
  vec3 ink=sqInk<.5?vec3(1.,.80,.03):sqInk<1.5?vec3(.90,.19,.18):vec3(.08,.28,.66);
  float wob=16.*fbm(vec2(p.y*.025,sq.y*3.))+6.*sin(p.y*.04);
  float bead=max(box(sp,vec2(x+38.+wob*.5,628.),vec2(20.+wob,362.),22.),x+8.-sp.x);
  vec3 bc=ink*(1.+.0)+vec3(.55)*smoothstep(9.,0.,abs(sp.x-x-40.-wob*.8));
  col=mix(col,bc,cov(bead)*sqOn*(1.-sqLift));
  float blade=box(sp,vec2(x+10.,628.),vec2(10.,376.),5.); col=mix(col,vec3(.20,.55,.46),cov(blade)*sqOn);
  float hand=box(sp,vec2(x-18.,628.),vec2(28.,392.),24.);
  vec3 wd=vec3(.66,.38,.18)*(1.+.3*fbm(vec2(sp.x*.12,sp.y*.008))-.15)+vec3(.35,.22,.12)*smoothstep(20.,0.,abs(sp.x-x+28.));
  col=mix(col,wd,cov(hand)*sqOn);
 }
 // 放大镜
 if(lensOn>0.){
  float Rl=205.; vec2 hp=p-L; vec2 dir=normalize(vec2(.72,.70));
  float along=dot(hp,dir), across=dot(hp,vec2(-dir.y,dir.x));
  col*=1.-.24*smoothstep(30.,-20.,min(length(hp-vec2(34.,42.))-Rl-18.,max(abs(dot(hp-vec2(44.,54.),vec2(-dir.y,dir.x)))-30.,abs(dot(hp-vec2(44.,54.),dir)-Rl-150.)-140.)));
  float han=box(vec2(along,across),vec2(Rl+152.,0.),vec2(138.,30.),28.);
  vec3 hc=mix(vec3(.20,.14,.12),vec3(.50,.34,.26),smoothstep(22.,-18.,across)); col=mix(col,hc,cov(han));
  float d=length(hp)-Rl;
  if(d<0.){ float z=2.5*(1.-.06*pow(length(hp)/Rl,4.)); vec2 q=L+hp/z; aaz=1./z; vec3 m=bagColor(q); aaz=1.;
   m*=1.04-.16*smoothstep(Rl-50.,Rl,length(hp));
   m+=vec3(.20)*smoothstep(24.,0.,abs(length(hp-vec2(10.,12.))-Rl+34.))*smoothstep(.2,.9,dot(normalize(hp+.001),vec2(-.66,-.75)));
   col=mix(col,m,cov(d));}
  float rim=abs(d-11.)-14.; vec3 mt=vec3(.55,.58,.62)*(1.+.7*pow(abs(dot(normalize(hp+.001),SUN.xy)),3.))+.1*smoothstep(8.,0.,abs(d-6.));
  col=mix(col,mt,cov(rim));
  col=mix(col,vec3(.22,.24,.28),cov(abs(d-26.)-2.)); col=mix(col,vec3(.22,.24,.28),cov(abs(d+2.)-2.));
 }
 // 左上窗光
 float band=smoothstep(.0,260.,p.x*.55+p.y*.83-180.)*smoothstep(900.,520.,p.x*.55+p.y*.83-180.);
 col*=1.+.055*band; col*=1.-.06*smoothstep(900.,2100.,p.x*.6+p.y);
 o=vec4(col+(h(p)-.5)/255.,1.);
}`;

const lensAt = (t) => {
  const a = seg(t, 3.35, 3.95, ease.arrive), b = seg(t, 4.25, 5.15, ease.glide), c = seg(t, 5.3, 5.85, ease.glide);
  const p = [lerp(2150, 650, a), lerp(300, 505, a)], q = [lerp(p[0], 920, b), lerp(p[1], 790, b)];
  return [lerp(q[0], 1560, c), lerp(q[1], 1330, c)];                  // 看完移开，整张印品和真橙子并排
};

let G, P;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底', audio: null,
  shots: [
    { id: 'A', from: 0, to: 2.0, what: '黄版、红版依次刮过', view: '俯看工作台', hero: '帆布袋上的橙子', cam: '停', why: '看颜色一层层出来' },
    { id: 'B', from: 2.0, to: 3.6, what: '蓝版刮过，橙子立体起来，网框抬走', view: '俯看工作台', hero: '印好的橙子', cam: '停', why: '网点叠出明暗', carry: '同一只袋子' },
    { id: 'C', from: 3.6, to: DUR, what: '放大镜从高光滑到暗部，再移开', view: '局部放大', hero: '网点', cam: '停', why: '看清点的大小', carry: '同一颗橙子' },
  ],
  shutter: (t) => (t < 3.55 || (t > 3.35 && t < 5.9) ? 4 : 1),
  events: [{ t: PASS[0][0], what: '黄版' }, { t: PASS[1][0], what: '红版' }, { t: PASS[2][0], what: '蓝版' }, { t: 3.05, what: '抬网框' }, { t: 3.35, what: '放大镜' }],
  async load() { G = gl(W, H); P = G.program(FRAG); },
  draw(ctx, t) {
    const x = PASS.map(([a, b]) => lerp(X0, X1, seg(t, a, b, ease.glide)));
    const done = x.map((v, i) => (t >= PASS[i][1] ? 3000 : t > PASS[i][0] ? v : -1));
    let k = 0; while (k < 2 && t >= PASS[k][1] + 0.14) k++;                // 当前用哪一把刮板
    const [a, b] = PASS[k], up = seg(t, b, b + 0.14), down = k ? 1 - seg(t, PASS[k - 1][1] + 0.14, a) : 0;
    const L = lensAt(t);
    G.pass(P, null, { done, sq: [x[k], k, 0], sqLift: Math.max(up, down), sqInk: k, sqOn: 1 - seg(t, b + 0.08, b + 0.14), lift: seg(t, 3.05, 3.5, ease.leave), lensOn: t > 3.3 ? 1 : 0, L });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
