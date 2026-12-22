// 060 疆域与边界演变：高山正午的山谷冰川（示意数据）。1994、2008、2022 三个年份各停一段，只在换档时淡换；
// 旧的冰川范围用虚线留在地上。三年的形状是给定的，中间不插值成“历史”。
import { seg, ease, lerp, clamp, spring, text } from '/kit/lib.js';
import { gl, lens } from '/kit/gl.js';

const W = 1920, H = 1080, DUR = 5.6, SS = 1.5;
const SW = [1.55, 3.15], FADE = 0.22;
const YEARS = [{ y: 1994, front: 26, hw: 11.5, thick: 4.6, col: '#ffcf1f' }, { y: 2008, front: 42, hw: 9.4, thick: 3.6, col: '#ff5a2a' }, { y: 2022, front: 60, hw: 7.2, thick: 2.6, col: '#fff' }];
const stateAt = (t) => ({ a: seg(t, SW[0], SW[0] + FADE, ease.glide), b: seg(t, SW[1], SW[1] + FADE, ease.glide) });

const FRAG = `
uniform vec2 R; uniform vec3 cP,cX,cY,cZ; uniform float foc, T, ka, kb, glowA, glowB; out vec4 o;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),u.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p,int N){float a=0.,s=.5;for(int i=0;i<N;i++){a+=s*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;s*=.5;}return a;}
float ridge(vec2 p,int N){float a=0.,s=.55,w=1.;for(int i=0;i<N;i++){float r=1.-abs(n2(p)*2.-1.);r*=r;a+=s*r*w;w=clamp(r*1.6,0.,1.);p=mat2(1.6,1.2,-1.2,1.6)*p;s*=.5;}return a;}
float xc(float z){return 6.5*sin(z*.052+.3);}
float bed(vec2 p,int N){
 float dx=p.x-xc(p.y);
 float fl=p.y*.11+fbm(p*.22,3)*.9;
 float side=smoothstep(10.,40.,abs(dx));
 float head=smoothstep(170.,250.,p.y);
 float m=max(side,head*.9);
 float r=ridge(p*.045+vec2(3.1,1.7),N);
 return fl+m*(6.+28.*r)+smoothstep(9.,16.,abs(dx))*(1.-side)*2.2*ridge(p*.16,3);
}
// 某一年冰川范围的内侧距离（正数在冰里）
float inside(vec2 p,float front,float hw){
 float dx=abs(p.x-xc(p.y)), w=hw*(1.+.12*sin(p.y*.23))+1.1*(n2(p*.21)-.5);
 float u=clamp(dx/w,0.,1.2); float fz=front+7.*u*u+1.6*(n2(p*.33+9.)-.5);
 return min(w-dx,p.y-fz);
}
float iceTop(vec2 p,float front,float hw,float thick){
 float d=inside(p,front,hw); if(d<=0.) return -50.;
 float cre=abs(n2(vec2(p.x*.16,p.y*.9+n2(p*.3)*2.2))-.5);
 float base=p.y*.11; if(p.y>140.) base=max(base,bed(p,4));
 return base+.45+thick*pow(clamp(d/5.,0.,1.),.45)-smoothstep(.07,0.,cre)*.35+fbm(p*.5,3)*.45;
}
float ice(vec2 p){
 float a=iceTop(p,26.,11.5,4.6); if(ka>0.){float b=iceTop(p,42.,9.4,3.6); a=mix(max(a,bed(p,3)-.6),max(b,bed(p,3)-.6),ka);}
 if(kb>0.){float c=iceTop(p,60.,7.2,2.6); a=mix(max(a,bed(p,3)-.6),max(c,bed(p,3)-.6),kb);}
 return a;
}
float lake(vec2 p){vec2 q=p-vec2(xc(50.)+.6,50.);return length(q*vec2(1.,.62))-4.4-1.8*(n2(p*.35)-.5);}
float surf(vec2 p,int N){float b=bed(p,N); if(kb>0.){float l=lake(p); b=mix(b,min(b,p.y*.11+.15),kb*smoothstep(1.,-1.5,l));} return max(b,ice(p));}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.62,.80,.97),vec3(.05,.24,.62),pow(y*3.2,.6));
 float cl=smoothstep(.52,.78,fbm(vec2(d.x*5.,d.y*16.)+vec2(T*.03,0.),5));return mix(c,vec3(1.),cl*.75*smoothstep(0.,.05,y));}
void main(){
 vec2 uv=(gl_FragCoord.xy*2.-R)/R.y; vec3 rd=normalize(cX*uv.x+cY*uv.y+cZ*foc), ro=cP;
 float t=6., last=t; bool hit=false;
 for(int i=0;i<320;i++){ vec3 p=ro+rd*t; float d=p.y-surf(p.xz,5); if(d<.002*t){hit=true;break;} last=t; t+=max(d*.34,.04+t*.0016); if(t>330.||(p.y>60.&&rd.y>0.))break; }
 vec3 sun=normalize(vec3(.62,.66,-.30)); vec3 col;
 if(!hit) col=sky(rd);
 else{
  float lo=last,hi=t; for(int i=0;i<7;i++){float m=(lo+hi)*.5;vec3 q=ro+rd*m;if(q.y-surf(q.xz,5)<0.)hi=m;else lo=m;} t=hi;
  vec3 p=ro+rd*t; float e=.035+t*.0012;
  vec3 nn=normalize(vec3(surf(p.xz-vec2(e,0),6)-surf(p.xz+vec2(e,0),6),2.*e,surf(p.xz-vec2(0,e),6)-surf(p.xz+vec2(0,e),6)));
  float b=bed(p.xz,5), ic=ice(p.xz); bool isIce=ic>b+.02&&ic>-40.;
  float dx=abs(p.x-xc(p.z));
  vec3 alb;
  if(isIce){
   float cre=abs(n2(vec2(p.x*.16,p.z*.9+n2(p.xz*.3)*2.2))-.5);
   alb=mix(vec3(.90,.96,1.0),vec3(.48,.78,.90),smoothstep(.38,.72,fbm(p.xz*.28,4)));
   alb=mix(alb,vec3(.06,.36,.62),smoothstep(.075,.008,cre));
   float mor=smoothstep(.5,.1,abs(dx-1.6-.6*n2(vec2(p.z*.1,2.))))*(.7+.3*fbm(p.xz*1.3,3)); alb=mix(alb,vec3(.28,.26,.25),mor*.85);
  } else {
   float st=fbm(vec2(p.y*.3+p.x*.04,p.y*.6)+fbm(p.xz*.12,3)*3.,4);
   alb=mix(vec3(.07,.062,.068),vec3(.21,.155,.12),st)*(.8+.45*n2(p.xz*1.9));
   vec3 ns=normalize(vec3(surf(p.xz-vec2(.8,0),4)-surf(p.xz+vec2(.8,0),4),1.6,surf(p.xz-vec2(0,.8),4)-surf(p.xz+vec2(0,.8),4)));
   float snow=smoothstep(.40,.56,ns.y+.3*(fbm(p.xz*.3,4)-.5))*smoothstep(7.,13.,p.y-p.z*.11+4.*(n2(p.xz*.12)-.5));
   nn=normalize(mix(nn,ns,snow*.75));
   alb=mix(alb,vec3(.93,.95,.99),snow);
   // 退出来的冰床：浅色的碎石，刚露出时颜色更深
   float was=inside(p.xz,26.,11.5), mid=inside(p.xz,42.,9.4);
   float bare=smoothstep(0.,.8,was)*ka*(1.-snow);
   vec3 gravel=mix(vec3(.36,.27,.19),vec3(.52,.42,.30),fbm(p.xz*.8,4))*(.75+.5*n2(p.xz*4.));
   alb=mix(alb,gravel,bare);
   float newA=smoothstep(0.,.8,was)*ka*(1.-smoothstep(0.,.5,mid)), newB=smoothstep(0.,.8,mid)*kb;
   alb=mix(alb,vec3(.55,.20,.07),max(newA*glowA,newB*glowB)*.75);
   float lk=smoothstep(.2,-.5,lake(p.xz))*kb; if(lk>0.){alb=mix(alb,mix(vec3(.12,.55,.55),vec3(.01,.24,.36),smoothstep(0.,-3.,lake(p.xz))),lk);nn=mix(nn,vec3(0,1,0),lk);}
  }
  // 影子
  float sh=1.,s=.25; for(int i=0;i<48;i++){vec3 q=p+sun*s; float d=q.y-surf(q.xz,3); sh=min(sh,clamp(9.*d/s,0.,1.)); if(sh<.01||q.y>55.)break; s+=clamp(d*.55,.25,4.);}
  float dif=max(dot(nn,sun),0.)*sh;
  vec3 amb=mix(vec3(.16,.17,.2),vec3(.34,.50,.80),nn.y*.5+.5);
  col=alb*(vec3(1.55,1.42,1.22)*dif+amb*.75);
  if(isIce) col+=vec3(.03,.12,.17)*(1.-dif);
  float lk2=smoothstep(.2,-.5,lake(p.xz))*kb; if(!isIce&&lk2>0.){vec3 rf=reflect(rd,vec3(0,1,0));col+=sky(rf)*.22*lk2+pow(max(dot(rf,sun),0.),60.)*lk2;}
  // 旧范围的虚线
  float dash=step(fract((p.z+dx*1.3)*.34),.62), wpx=.16+t*.0032;
  float far=smoothstep(150.,110.,p.z);
  float l94=(1.-smoothstep(wpx*.7,wpx,abs(inside(p.xz,26.,11.5))))*dash*ka*far;
  float l08=(1.-smoothstep(wpx*.7,wpx,abs(inside(p.xz,42.,9.4))))*dash*kb*far;
  col=mix(col,vec3(1.,.70,.0),l94); col=mix(col,vec3(1.,.16,.03),l08);
  col=mix(col,vec3(.55,.72,.93),1.-exp(-max(t-60.,0.)*.0024));
 }
 col=col/(1.+col*.12); col=pow(clamp(col*1.04,0.,1.),vec3(1./2.2));
 col=mix(vec3(dot(col,vec3(.299,.587,.114))),col,1.12);
 vec2 q=gl_FragCoord.xy/R-.5; col*=1.-.22*dot(q,q);
 o=vec4(col+(h2(gl_FragCoord.xy)-.5)/255.,1.);
}`;

const xc = (z) => 6.5 * Math.sin(z * 0.052 + 0.3);
const camAt = (t) => {
  const k = seg(t, 0, DUR, ease.glide);
  return { eye: [lerp(8, 2, k), lerp(34, 38, k), lerp(-31, -27, k)], at: [xc(52) * 0.5, lerp(15, 13, k), 60], fov: 42 };
};

let G, P;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底', audio: null,
  shots: [
    { id: 'A', from: 0, to: SW[0], what: '1994 年的冰川铺到谷口', view: '高处看山谷', hero: '冰川', cam: '推', why: '起点' },
    { id: 'B', from: SW[0], to: SW[1], what: '换到 2008 年，末端后退，黄虚线留下', view: '高处看山谷', hero: '冰川', cam: '推', why: '看差了多少', carry: '同一山谷' },
    { id: 'C', from: SW[1], to: DUR, what: '换到 2022 年，冰舌更短，前面积出湖', view: '高处看山谷', hero: '冰川与旧线', cam: '停', why: '三年并读', carry: '旧虚线' },
  ],
  events: [{ t: 0.1, what: '1994' }, { t: SW[0], what: '2008' }, { t: SW[1], what: '2022' }],
  shutter: () => 0,
  async load() { G = gl(W * SS, H * SS); P = G.program(FRAG); },
  draw(ctx, t) {
    const C = camAt(t), L = lens(C.eye, C.at, C.fov), k = stateAt(t);
    const fadeGlow = (at) => (t > at ? 1 - 0.55 * seg(t, at + 0.5, at + 1.3) : 0);
    G.pass(P, null, { ...L, T: t, ka: k.a, kb: k.b, glowA: fadeGlow(SW[0]), glowB: fadeGlow(SW[1]) });
    ctx.drawImage(G.canvas, 0, 0, W, H);
    const where = (p) => { const d = p.map((v, i) => v - C.eye[i]), dot = (a) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2], z = dot(L.cZ); return [W / 2 + ((dot(L.cX) * L.foc) / z) * H / 2, H / 2 - ((dot(L.cY) * L.foc) / z) * H / 2]; };
    // 年份标签：钉在每一年的冰舌末端，旧年份的留在原地
    const starts = [0.15, SW[0] + 0.05, SW[1] + 0.05], side = [1, -1, 1];
    YEARS.forEach((Y, i) => {
      const u = t - starts[i]; if (u <= 0) return;
      const s = clamp(spring(u, 2.6, 0.65), 0, 1.1), z = Y.front + 1, [px, py] = where([xc(z), z * 0.11 + (i === 0 && k.a < 0.5 ? 3 : 1), z]);
      const tx = px + side[i] * 330, ty = py + [0, 20, -40][i];
      ctx.save(); ctx.strokeStyle = Y.col; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(lerp(px, tx - side[i] * 100, s), lerp(py, ty, s)); ctx.stroke();
      ctx.fillStyle = Y.col; ctx.beginPath(); ctx.arc(px, py, 11, 0, 6.29); ctx.fill();
      ctx.translate(tx, ty); ctx.scale(s, s);
      ctx.shadowColor = 'rgba(0,10,30,.45)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
      ctx.fillStyle = Y.col; ctx.beginPath(); ctx.roundRect(-108, -52, 216, 104, 24); ctx.fill(); ctx.shadowColor = 'transparent';
      text(ctx, String(Y.y), 0, 24, { size: 68, weight: 900, fill: i === 1 ? '#fff' : '#14263f', align: 'center' });
      ctx.restore();
    });
    ctx.save(); ctx.shadowColor = 'rgba(0,10,40,.4)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; ctx.fillStyle = '#fffdf7'; ctx.beginPath(); ctx.roundRect(60, 56, 430, 112, 30); ctx.fill(); ctx.restore();
    text(ctx, '冰川退缩 · 示意', 275, 132, { size: 56, weight: 900, fill: '#14263f', align: 'center' });
  },
};
