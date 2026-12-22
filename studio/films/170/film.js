// 170 子弹时间视点环移：儿童房里红球撞上一队木头小瓶，撞开的一瞬全场定住，镜头绕过半圈再放行
import { gl } from '/kit/gl.js';
import { seg, ease, keys, lerp, clamp, hash } from '/kit/lib.js';

const W = 1920, H = 1080, FPS = 24, DUR = 6.0;
const HIT = 0.95;                                    // 球碰到第一只瓶的时刻（片子时间）
const G0 = 8.2;
// 片子时间 → 场景时间：正常 → 刹到几乎不动 → 放行
const tauOf = (t) => keys(t, [[0, -HIT], [HIT, 0, ease.linear], [1.16, 0.21, ease.linear], [1.55, 0.3, (x) => 1 - (1 - x) * (1 - x)], [4.25, 0.318, ease.linear], [4.6, 0.46, (x) => x * x], [DUR, 1.86, ease.linear]]);

// ---------- 小瓶和球的运动：全部由场景时间直接算 ----------
const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qAxis = (ax, ang) => { const l = Math.hypot(...ax) || 1, s = Math.sin(ang / 2) / l; return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(ang / 2)]; };
const qRot = (q, v) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
const PINS = [];
for (let row = 0, i = 0; row < 4; row++) for (let j = 0; j <= row; j++, i++) {
  const x = row * 0.47, z = (j - row / 2) * 0.54;
  const r = (k) => hash(i * 11 + k);
  PINS.push({
    x, z, th: row * 0.028 + (row ? r(1) * 0.02 : 0), yaw: -0.92 + (r(2) - 0.5) * 0.35,
    v: [1.0 + r(3) * 1.8 + (row === 0 ? 0.9 : 0), [3.9, 2.3, 3.5, 1.7, 4.3, 2.1, 3.1, 1.5, 3.8, 2.6][i], (z === 0 ? (r(5) - 0.5) * 1.6 : z * 3.2) + (r(6) - 0.5) * 1.0],
    axis: [(z || r(7) - 0.5) * 1.4, (r(8) - 0.5) * 0.8, -1], w: 4.6 + r(9) * 4.2,
  });
}
function flight(p, tau) {
  const q0 = qAxis([0, 1, 0], -p.yaw * -1);
  const u = tau - p.th;
  if (u <= 0) return { pos: [p.x, 0.4, p.z], q: q0 };
  const [vx, vy, vz] = p.v;
  const land = (vy + Math.sqrt(vy * vy + 2 * G0 * (0.4 - 0.19))) / G0;
  const a = Math.min(u, land);
  let pos = [p.x + vx * a, 0.4 + vy * a - (G0 / 2) * a * a, p.z + vz * a];
  let q = qMul(qAxis(p.axis, p.w * a), q0);
  if (u > land) {                                     // 落地：滑一小段、弹一下、躺平
    const e = u - land, s = (1 - Math.exp(-e * 3.5)) / 3.5;
    pos = [pos[0] + vx * s, 0.19 + Math.abs(Math.sin(e * 11)) * 0.16 * Math.exp(-e * 6), pos[2] + vz * s];
    const up = qRot(q, [0, 1, 0]), flat = Math.hypot(up[0], up[2]) || 1;
    const goal = [up[0] / flat, 0, up[2] / flat];
    const ax = [up[1] * goal[2] - up[2] * goal[1], up[2] * goal[0] - up[0] * goal[2], up[0] * goal[1] - up[1] * goal[0]];
    const ang = Math.acos(clamp(up[0] * goal[0] + up[1] * goal[1] + up[2] * goal[2], -1, 1));
    q = qMul(qAxis(ax, ang * ease.move(clamp(e / 0.28, 0, 1))), q);
  }
  return { pos, q };
}
const BALL_R = 0.36;
// 把互相穿插的瓶子、和球与玩具叠在一起的瓶子推开：定格那一刻一组，落定之后一组
const PARTS = [[-0.11, 0.19], [0.15, 0.085], [0.32, 0.08], [0.46, 0.125]];
function spread(tau, lockY) {
  const st = PINS.map((p) => flight(p, tau));
  const off = st.map(() => [0, 0, 0]);
  const fixed = [[ballState(tau).pos, BALL_R], [[2.45, 0.2, -1.55], 0.38], [[2.45, 0.66, -1.55], 0.16], [[2.55, 0.17, 1.35], 0.22], [[-0.75, 0.17, 1.55], 0.22], [[0.35, 0.17, -2.1], 0.22]];
  const pts = (i) => PARTS.map(([y, r]) => [qRot(st[i].q, [0, y, 0]).map((v, k) => v + st[i].pos[k] + off[i][k]), r]);
  const push = (i, a, b, w) => {
    const d = a[0].map((v, k) => v - b[0][k]); if (lockY) d[1] = 0;
    const l = Math.hypot(a[0][0] - b[0][0], a[0][1] - b[0][1], a[0][2] - b[0][2]), o = a[1] + b[1] - l;
    if (o <= 0) return;
    const n = Math.hypot(...d) || 1;
    for (let k = 0; k < 3; k++) off[i][k] += (d[k] / n) * o * w;
  };
  for (let it = 0; it < 90; it++) for (let i = 0; i < 10; i++) {
    for (const a of pts(i)) {
      for (let j = 0; j < 10; j++) if (j !== i) for (const b of pts(j)) push(i, a, b, 0.12);
      for (const b of fixed) push(i, a, b, 0.3);
    }
    if (!lockY) for (const a of pts(i)) if (a[0][1] < a[1]) off[i][1] += a[1] - a[0][1];
  }
  return off;
}
let HELD, REST;
function pinState(i, tau) {
  HELD ||= spread(0.31, false); REST ||= spread(1.86, true);
  const p = PINS[i], s = flight(p, tau), a = ease.move(clamp((tau - p.th) / 0.22, 0, 1)), b = ease.move(clamp((tau - 0.34) / 0.5, 0, 1));
  return { q: s.q, pos: s.pos.map((v, k) => v + lerp(HELD[i][k] * a, REST[i][k], b)) };
}
function ballState(tau) {
  const x = tau < 0 ? -0.53 + 3.9 * tau : -0.53 + 2.5 * tau - 0.35 * tau * tau;
  return { pos: [x, BALL_R, tau < 0 ? 0 : 0.6 * tau * tau], roll: -x / BALL_R };
}

const FRAG = `
uniform vec2 R, jit; uniform float wt, surprised, roll; uniform vec3 cP, cX, cY, cZ; uniform float foc;
uniform mat3 rot[10]; uniform vec3 com[10]; uniform vec3 ball; uniform int nPin;
out vec4 o;
const vec3 L=normalize(vec3(-.60,.62,.50));
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float sdEll(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float pinD(vec3 l){ // 瓶身：l.y 从 0 到 0.99
 float belly=sdEll(l-vec3(0,.29,0),vec3(.195,.32,.195));
 float neck=length(l-vec3(0,clamp(l.y,.46,.76),0))-.072;
 float head=length(l-vec3(0,.86,0))-.128;
 return max(smin(smin(belly,neck,.10),head,.055),-l.y+.004);}
vec3 loc(vec3 p,int k){return transpose(rot[k])*(p-com[k])+vec3(0,.4,0);}
// 木块和套圈塔
const vec3 BL[5]=vec3[5](vec3(-.75,.17,1.55),vec3(-.35,.17,1.88),vec3(2.55,.17,1.35),vec3(-.62,.49,1.58),vec3(.35,.17,-2.1));
const float BY[5]=float[5](.35,-.55,.8,.1,.5);
float sdRB(vec3 p,float s,float r){vec3 q=abs(p)-s+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
vec3 blockLoc(vec3 p,int b){p-=BL[b];float c=cos(BY[b]),s=sin(BY[b]);p.xz=mat2(c,-s,s,c)*p.xz;return p;}
const vec3 TW=vec3(2.45,0,-1.55);
float towerD(vec3 p,out float ring){p-=TW;float d=1e3;ring=0.;
 for(int i=0;i<4;i++){float y=.11+float(i)*.17,ra=.30-float(i)*.048;float t=length(vec2(length(p.xz)-ra,p.y-y))-.092;if(t<d){d=t;ring=float(i);}}
 float top=length(p-vec3(0,.86,0))-.12;if(top<d){d=top;ring=4.;}
 float stem=max(length(p.xz)-.05,abs(p.y-.42)-.42);if(stem<d){d=stem;ring=5.;}return d;}
float objD(vec3 p,int k){
 if(k<10)return pinD(loc(p,k));
 if(k<15)return sdRB(blockLoc(p,k-10),.17,.035);
 float r;return towerD(p,r);}
void bound(int k,out vec3 c,out float r){
 if(k<10){c=com[k]+rot[k]*vec3(0,.1,0);r=.56;return;}
 if(k<15){c=BL[k-10];r=.31;return;}
 c=TW+vec3(0,.5,0);r=.62;}
// 球形近似的软影和环境遮挡
float sphSh(vec3 ro,vec3 c,float r){vec3 oc=c-ro;float b=dot(oc,L);if(b<0.)return 1.;float d=sqrt(max(dot(oc,oc)-b*b,0.));return smoothstep(-.7,1.,(d-r)/(.085*b+.012));}
float sphAO(vec3 p,vec3 n,vec3 c,float r){vec3 d=c-p;float l=length(d);return 1.-clamp(dot(n,d/l)*.5+.5,0.,1.)*clamp(r*r/(l*l),0.,1.)*.95;}
void lightAt(vec3 p,vec3 n,int self,out float sh,out float ao){
 sh=1.;ao=1.;
 for(int k=0;k<10;k++){if(k==self)continue;vec3 a=com[k]+rot[k]*vec3(0,-.11,0),b=com[k]+rot[k]*vec3(0,.2,0),c=com[k]+rot[k]*vec3(0,.46,0);
  if(dot(com[k]-p,com[k]-p)>12.)continue;
  sh*=sphSh(p,a,.17)*sphSh(p,b,.085)*sphSh(p,c,.115);ao*=sphAO(p,n,a,.19)*sphAO(p,n,c,.12);}
 if(self!=30){sh*=sphSh(p,ball,.34);ao*=sphAO(p,n,ball,.36);}
 for(int b=0;b<5;b++){if(b+10==self)continue;sh*=sphSh(p,BL[b],.17);ao*=sphAO(p,n,BL[b],.19);}
 if(self!=15){sh*=sphSh(p,TW+vec3(0,.2,0),.3)*sphSh(p,TW+vec3(0,.66,0),.16);ao*=sphAO(p,n,TW+vec3(0,.15,0),.34);}}
// 房间
vec3 room(vec3 ro,vec3 rd,out float tHit){
 float tf=rd.y<0.?-ro.y/rd.y:1e9;
 float tx=rd.x>0.?(5.6-ro.x)/rd.x:(-5.6-ro.x)/rd.x,tz=rd.z>0.?(5.6-ro.z)/rd.z:(-5.6-ro.z)/rd.z;
 float tw=min(tx,tz);
 if(tf<tw){vec3 p=ro+rd*tf;tHit=tf;
  vec2 g=vec2(p.x/1.7,p.z/.34);float row=floor(g.y);g.x+=h21(vec2(row,3.))*3.;vec2 id=vec2(floor(g.x),row),f=fract(g);
  float seam=smoothstep(.0,.035,min(f.y,1.-f.y))*smoothstep(.0,.006,min(f.x,1.-f.x));
  float grain=vn(vec2(p.x*2.2+h21(id)*9.,p.z*34.+vn(p.xz*3.)*5.));
  vec3 alb=mix(vec3(.50,.22,.065),vec3(.76,.40,.14),h21(id)*.7+grain*.35)*(.86+.22*grain)*(.55+.45*seam);
  float sh,ao;lightAt(p,vec3(0,1,0),-1,sh,ao);
  // 窗户投在地板上的光块，带窗棂
  vec2 w=vec2(p.x+p.z*.55,p.z);float patch_=smoothstep(.05,-.05,abs(w.x+.3)-2.1)*smoothstep(.05,-.05,abs(w.y+.6)-1.7);
  patch_*=1.-.55*max(smoothstep(.09,.05,abs(w.x+.3)),smoothstep(.09,.05,abs(w.y+.6)));
  vec3 c=alb*(vec3(.52,.55,.66)*ao+vec3(1.55,1.28,.92)*L.y*sh*(.82+.62*patch_));
  vec3 r=reflect(rd,vec3(0,1,0));c+=vec3(.9,.85,.7)*pow(max(dot(r,L),0.),30.)*.22*sh;
  c*=1.-.25*smoothstep(3.5,5.6,max(abs(p.x),abs(p.z)));
  return c;}
 vec3 p=ro+rd*tw;tHit=tw;bool zw=tz<tx;float side=zw?(rd.z<0.?0.:2.):(rd.x>0.?1.:3.);
 float u=zw?p.x*(rd.z<0.?1.:-1.):p.z*(rd.x>0.?1.:-1.);float v=p.y;
 vec3 c=vec3(1.0,.83,.46);
 c*=.96+.04*step(.5,fract(u*2.2));
 if(v<.22)c=vec3(.93,.91,.86)*(1.-.25*step(v,.03));
 float shade=side==0.?.92:side==1.?.80:side==2.?.74:.98;
 if(side==0.||side==2.){ // 窗
  vec2 q=vec2(u+(side==0.?1.2:-1.5),v-1.55);vec2 a=abs(q)-vec2(1.05,.85);float d=max(a.x,a.y);
  if(d<.1){c=vec3(.97,.96,.93);shade=1.;
   if(d<0.){vec3 sky=mix(vec3(1.2,1.35,1.55),vec3(.55,.82,1.35),clamp(q.y*.8+.4,0.,1.));
    sky=mix(sky,vec3(.45,.72,.34),smoothstep(.02,-.02,q.y+.35-.18*vn(vec2(q.x*4.,1.))));
    c=sky*1.25;if(abs(q.x)<.035||abs(q.y)<.035)c=vec3(.95,.94,.9);}}
  vec2 cu=vec2(abs(q.x)-1.35,q.y+.05);float cur=max(abs(cu.x)-.2,abs(cu.y)-1.0);
  if(cur<0.){c=vec3(.16,.55,.66)*(.8+.3*sin(cu.x*44.));shade=1.;}}
 if(side==1.){ // 搁板和玩具
  for(int i=0;i<2;i++){float y=1.05+float(i)*.95;
   if(abs(u)<2.0&&abs(v-y)<.05){c=vec3(.62,.38,.18);shade=1.;}
   float g=(u+2.)/.5;float id=floor(g),f=fract(g)-.5;float h=.22+.34*h21(vec2(id,float(i)+4.));
   if(g>0.&&g<8.&&v>y+.05&&v<y+.05+h&&abs(f)<.3*(.5+h21(vec2(id,float(i))))){
    int ci=int(h21(vec2(id*3.,float(i)+9.))*4.99);c=ci==0?vec3(.85,.12,.09):ci==1?vec3(.05,.34,.75):ci==2?vec3(.1,.55,.22):ci==3?vec3(.95,.94,.9):vec3(.55,.2,.6);
    c*=.85+.3*(.5-f);shade=.95;}}}
 if(side==3.){ // 彩虹画
  vec2 q=vec2(u,v-1.2);float r=length(q);
  if(abs(q.x)<1.5&&q.y>-.25&&q.y<1.35){c=vec3(.96,.95,.9);shade=1.;
   if(q.y>0.&&r>.45&&r<1.15){int bi=int((r-.45)/.14);c=bi==0?vec3(.35,.2,.7):bi==1?vec3(.05,.45,.8):bi==2?vec3(.15,.65,.25):bi==3?vec3(1.,.75,.05):vec3(.9,.18,.1);}}}
 float ao=smoothstep(0.,.55,v)*.22+.78;
 return c*shade*ao*1.05;}
vec3 lit(vec3 alb,vec3 p,vec3 n,vec3 rd,int self,float gloss){
 float sh,ao;lightAt(p+n*.004,n,self,sh,ao);
 float nl=max(dot(n,L),0.);
 vec3 amb=mix(vec3(.62,.42,.27),vec3(.60,.66,.82),n.y*.5+.5)*.66;
 vec3 c=alb*(amb*ao*(.55+.45*smoothstep(-.02,.25,p.y))+vec3(1.5,1.28,.95)*nl*sh);
 vec3 rf=reflect(rd,n);float fr=.04+.96*pow(1.-clamp(dot(n,-rd),0.,1.),5.);
 c+=vec3(1.4,1.3,1.1)*pow(max(dot(rf,L),0.),60.)*gloss*sh;
 c+=vec3(.9,1.0,1.2)*smoothstep(.80,.93,dot(rf,normalize(vec3(.1,.45,-.9))))*gloss*.5;
 c+=mix(vec3(.55,.32,.14),vec3(.85,.88,.95),smoothstep(-.3,.6,rf.y))*fr*.5*gloss*ao;
 return c;}
vec3 pinCol(int k){return k==0?vec3(.98,.66,.02):k==1?vec3(.03,.27,.80):k==2?vec3(.06,.52,.19):k==3?vec3(.95,.30,.02):k==4?vec3(.02,.50,.55):
 k==5?vec3(.42,.13,.66):k==6?vec3(.92,.18,.42):k==7?vec3(.30,.62,.04):k==8?vec3(.04,.48,.86):vec3(.90,.45,.03);}
vec3 shadeObj(vec3 p,vec3 n,vec3 rd,int k){
 if(k<10){vec3 l=loc(p,k);
  float stripe=smoothstep(.006,.0,abs(l.y-.565)-.022)+smoothstep(.006,.0,abs(l.y-.655)-.022);
  vec3 alb=pinCol(k)*(.92+.12*vn(vec2(atan(l.x,l.z)*3.,l.y*40.)));
  if(l.y>.745)alb=vec3(.92,.70,.43)*(.88+.16*vn(vec2(l.x*70.,l.y*16.+l.z*30.)));
  alb=mix(alb,vec3(.95,.93,.86),clamp(stripe,0.,1.));
  if(l.z>.06&&l.y>.78){vec2 f=vec2(abs(l.x),l.y);
   float eye=length((f-vec2(.043,.888))*vec2(1.15,.9));if(eye<.019)alb=vec3(.015);if(length(f-vec2(.049,.897))<.0065)alb=vec3(1.);
   if(length(f-vec2(.074,.843))<.017)alb=mix(alb,vec3(.95,.30,.22),.65);
   if(surprised>.5){float m=length((l.xy-vec2(0,.825))*vec2(1.2,.95));if(m<.028)alb=m<.017?vec3(.06,.005,.005):vec3(.55,.06,.04);}
   else{float m=abs(length(l.xy-vec2(0,.866))-.040);if(m<.0065&&l.y<.846)alb=vec3(.16,.04,.02);}}
  return lit(alb,p,n,rd,k,.55);}
 if(k<15){vec3 l=blockLoc(p,k-10);int b=k-10;
  vec3 base=b==0?vec3(.86,.12,.07):b==1?vec3(.04,.34,.72):b==2?vec3(.10,.55,.20):b==3?vec3(.98,.68,.03):vec3(.55,.18,.62);
  vec3 wood=vec3(.86,.62,.36)*(.88+.2*vn(vec2(l.x*9.+l.z*5.,l.y*60.)));
  vec3 a=abs(l);vec2 f=a.x>a.y&&a.x>a.z?l.zy:a.y>a.z?l.xz:l.xy;
  float e=max(abs(f.x),abs(f.y));vec3 alb=e>.125?base:wood;
  float shape=b%3==0?length(f)-.066:b%3==1?max(abs(f.x),abs(f.y))-.056:max(abs(f.x)*.9+f.y*.55-.04,-f.y-.05);
  if(shape<0.&&e<=.125)alb=base;
  return lit(alb,p,n,rd,k,.3);}
 float ring;towerD(p,ring);int i=int(ring);
 vec3 alb=i==0?vec3(.04,.30,.76):i==1?vec3(.08,.55,.22):i==2?vec3(.98,.70,.03):i==3?vec3(.95,.32,.03):i==4?vec3(.86,.10,.08):vec3(.82,.58,.32);
 return lit(alb,p,n,rd,15,.7);}
void main(){
 vec2 uv=(gl_FragCoord.xy+jit-.5*R)/(.5*R.y);
 vec3 ro=cP,rd=normalize(cX*uv.x+cY*uv.y+cZ*foc);
 // 先看这条光线碰得到哪些东西的包围球
 int mask=0;float t0=1e9,t1=0.;
 for(int k=0;k<16;k++){vec3 c;float r;bound(k,c,r);vec3 oc=ro-c;float b=dot(oc,rd),d=b*b-dot(oc,oc)+r*r;
  if(d>0.&&-b+sqrt(d)>0.){mask|=1<<k;t0=min(t0,-b-sqrt(d));t1=max(t1,-b+sqrt(d));}}
 float best=1e9;int hit=-1;
 if(mask!=0){float t=max(t0,0.);
  for(int i=0;i<110;i++){if(t>t1)break;vec3 p=ro+rd*t;float d=1e3;int id=-1;
   for(int k=0;k<16;k++){if((mask&(1<<k))==0)continue;vec3 c;float r;bound(k,c,r);float bd=length(p-c)-r;float s=bd>.05?bd:objD(p,k);if(s<d){d=s;id=k;}}
   if(d<.0008){best=t;hit=id;break;}t+=d*.88;}}
 // 球直接解方程
 {vec3 oc=ro-ball;float b=dot(oc,rd),d=b*b-dot(oc,oc)+.36*.36;if(d>0.){float t=-b-sqrt(d);if(t>0.&&t<best){best=t;hit=30;}}}
 float tRoom;vec3 col;
 if(hit<0)col=room(ro,rd,tRoom);
 else{vec3 p=ro+rd*best,n;
  if(hit==30){n=normalize(p-ball);vec3 l=n;float c=cos(roll),s=sin(roll);l.xy=mat2(c,-s,s,c)*l.xy;
   vec3 alb=vec3(.86,.035,.025);if(abs(l.y)<.17)alb=vec3(.95,.92,.84);
   if(abs(l.z)>.9)alb=vec3(.98,.70,.03);
   alb*=.92+.1*vn(l.xy*9.+l.z*4.);col=lit(alb,p,n,rd,30,1.0);}
  else{n=vec3(0);vec2 e=vec2(.0016,-.0016);
   for(int i=0;i<4;i++){vec3 k=i==0?e.xyy:i==1?e.yyx:i==2?e.yxy:e.xxx;n+=k*objD(p+k,hit);}
   n=normalize(n);col=shadeObj(p,n,rd,hit);}}
 o=vec4(col*wt,wt);}
`;

let G, prog, A;
function camera(t) {
  // 方位角：定格时从侧面绕到球的身后
  const az = keys(t, [[0, 0.08], [1.2, -0.02], [4.2, 1.22, ease.move], [DUR, 0.62, ease.glide]]);
  const dist = keys(t, [[0, 4.9], [1.2, 4.45], [2.7, 4.0], [4.3, 4.4], [DUR, 5.8]]);
  const h = keys(t, [[0, 1.6], [1.2, 1.45], [2.7, 1.3], [4.3, 1.9], [DUR, 2.6]]);
  const cx = keys(t, [[0, -0.35], [1.3, 0.75], [4.3, 0.95], [DUR, 2.0]]);
  const look = [cx, keys(t, [[0, 0.5], [1.3, 0.78], [4.3, 0.75], [DUR, 0.35]]), 0];
  const eye = [look[0] + Math.sin(az) * dist, h, look[2] + Math.cos(az) * dist];
  const n = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
  const x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const cZ = n(look.map((v, i) => v - eye[i])), cX = n(x(cZ, [0, 1, 0])), cY = x(cX, cZ);
  return { cP: eye, cX, cY, cZ, foc: 1 / Math.tan((36 * Math.PI) / 360) };
}
function scene(t) {
  const tau = tauOf(t);
  const rot = new Float32Array(90), com = new Float32Array(30);
  PINS.forEach((p, i) => {
    const s = pinState(i, tau);
    rot.set([...qRot(s.q, [1, 0, 0]), ...qRot(s.q, [0, 1, 0]), ...qRot(s.q, [0, 0, 1])], i * 9);
    com.set(s.pos, i * 3);
  });
  const b = ballState(tau);
  return { vars: { ...camera(t), ball: b.pos, roll: b.roll, surprised: tau > 0.02 ? 1 : 0 }, rot, com };
}

export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '定格环绕',
  shots: [{ t: 0, name: '红球撞开小瓶，定格绕行，再放行' }],
  events: [{ t: HIT, name: '撞上' }, { t: 1.3, name: '全场定住，镜头开始绕' }, { t: 4.3, name: '放行，落地' }],
  async load() { G = gl(W, H); prog = G.program(FRAG); A = G.target(); },
  draw(ctx, t) {
    const g = G.g;
    g.bindFramebuffer(g.FRAMEBUFFER, A.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    const sub = [[-0.11, [-0.25, -0.25]], [-0.037, [0.25, -0.25]], [0.037, [-0.25, 0.25]], [0.11, [0.25, 0.25]]];
    for (const [dt, jit] of sub) {
      const s = scene(Math.max(0, t + dt / FPS));
      G.pass(prog, A, { ...s.vars, jit, wt: 0.25 }, (g) => { g.uniformMatrix3fv(prog.u['rot[0]'].at, false, s.rot); g.uniform3fv(prog.u['com[0]'].at, s.com); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.BLEND); });
    }
    G.finish(A, { t, exposure: 1.02, bloom: 0.12, cut: 1.6, vignette: 0.3, grain: 0.012 });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
