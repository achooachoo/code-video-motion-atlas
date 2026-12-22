// 090 手持与受击震镜：端着相机跟在保龄球后面走（低频晃），撞上瓶子那一帧猛震、几帧内衰减；最后一只瓶晃半天才倒，再小震一下
import { keys, ease, seg, lerp, clamp } from '/kit/lib.js';
import { studio } from './studio.js';

const W = 1920, H = 1080, DUR = 5.5;
const HIT = 2.45, LAST = 3.72, LAND = 4.08, SIGN = 4.25;   // 声.mjs 里用的是同一组时间

const SCENE = `
// P0 球(xyz,滚过的角) P1 灯摆角(本道,旁道,招牌亮度,0) P2..11 瓶心 P12..21 瓶轴
float pin2(vec2 q){ // q=(离轴距离, 沿轴高度)，瓶心在原点
 float d=(length((q-vec2(0,-.074))/vec2(.07,.122))-1.)*.07;
 d=smin(d,length(q-vec2(0,clamp(q.y,.02,.12)))-.028,.04);
 d=smin(d,length(q-vec2(0,.16))-.042,.03);
 return max(d,-q.y-.19); }
float pinD(vec3 p,vec3 c,vec3 u){ vec3 v=p-c; float y=dot(v,u); return pin2(vec2(length(v-u*y),y)); }
float laneX(vec3 p,out float k){ k=floor(p.x/1.75+.5); return p.x-1.75*k; }
vec3 spinQ(vec3 p){ vec3 q=p-P[0].xyz; q.yz=rot(P[0].w)*q.yz; return q; }
vec2 map(vec3 p){
 float k; float lx=laneX(p,k); float ax=abs(lx);
 // 球道、边沟、隔条、瓶台
 vec2 r=vec2(sdB(vec3(lx,p.y+.1,p.z+2.4),vec3(.56,.1,5.45),.004),1.);
 r=U(r,vec2(sdB(vec3(ax-.66,p.y+.19,p.z+2.4),vec3(.1,.1,5.45),.005),2.));
 r=U(r,vec2(sdB(vec3(ax-.815,p.y+.04,p.z+2.4),vec3(.055,.085,5.45),.025),3.));
 r=U(r,vec2(sdB(vec3(ax-.815,p.y-.07,p.z+7.35),vec3(.045,.14,.55),.02),13.));
 r=U(r,vec2(p.y+.62,4.));
 r=U(r,vec2(p.z+8.6,5.));
 // 瓶台上方的挡板和招牌
 r=U(r,vec2(sdB(p-vec3(0,1.0,-7.65),vec3(30.,.3,.07),.02),6.));
 r=U(r,vec2(sdB(p-vec3(0,.7,-7.57),vec3(30.,.022,.02),.01),10.));
 r=U(r,vec2(sdB(vec3(ax-.875,p.y-.4,p.z+7.65),vec3(.035,.5,.08),.015),13.));
 { vec3 q=vec3(lx,p.y-1.0,p.z+7.57); float c=.7071; float a=sdCap(q,vec3(-.16,-.16,0),vec3(.16,.16,0),.035), b=sdCap(q,vec3(-.16,.16,0),vec3(.16,-.16,0),.035);
   r=U(r,vec2(min(a,b), (k==0.&&P[1].z>.01)?8.:7.)); }
 // 吊灯：撞击以后一起摆
 { float ang=k==0.?P[1].x:P[1].y*(mod(k,2.)*2.-1.); vec3 q=vec3(abs(lx)-0.,p.y-1.9,p.z+6.75); q=vec3(lx,p.y-1.9,p.z+6.75); q.x-=.52; q.xy=rot(ang)*q.xy;
   float cord=sdCap(q,vec3(0),vec3(0,-.78,0),.008); float dome=max(sdCone(q,vec3(0,-.78,0),vec3(0,-.93,0),.035,.15),-sdCone(q,vec3(0,-.82,0),vec3(0,-1.0,0),.03,.135)); dome=max(dome,-q.y-.945);
   r=U(r,vec2(min(cord,dome*.8),9.)); r=U(r,vec2(sdS(q-vec3(0,-.915,0),.06),11.)); }
 // 旁边球道立着的瓶
 if(k!=0.){ float bs=sdB(vec3(lx,p.y-.2,p.z+6.97),vec3(.53,.22,.47),0.); if(bs>.04) r.x=min(r.x,bs+.02); else for(int rw=Z;rw<4;rw++) for(int j=0;j<=rw;j++){ float d=pinD(p,vec3((float(j)-float(rw)*.5)*.29+1.75*k,.19,-6.6-float(rw)*.25),vec3(0,1,0)); if(d<r.x) r=vec2(d,12.); } }
 // 这条道上的十只瓶
 float bb=sdB(p-vec3(0,.55,-7.2),vec3(1.5,1.2,1.6),0.);
 if(bb<.05){ for(int i=0;i<10;i++){ vec3 c=P[2+i].xyz; float dd=length(p-c); if(dd>.3){ r.x=min(r.x,dd-.24); continue; } float d=pinD(p,c,P[12+i].xyz); if(d<r.x) r=vec2(d,14.+float(i)*.01); } }
 else r=U(r,vec2(bb+.02,0.));
 // 球
 { float d=sdS(p-P[0].xyz,.135); if(d<.05){ vec3 q=spinQ(p); vec3 h1=normalize(vec3(.25,.9,.35)), h2=normalize(vec3(-.15,.95,.27)), h3=normalize(vec3(.05,.72,.69));
     d=max(d,-sdS(q-h1*.135,.022)); d=max(d,-sdS(q-h2*.135,.022)); d=max(d,-sdS(q-h3*.135,.027)); } r=U(r,vec2(d,20.)); }
 // 起点旁的回球架
 { vec3 q=p-vec3(.98,.0,-.55); r=U(r,vec2(sdB(q-vec3(0,.12,0),vec3(.14,.13,.5),.06),21.)); r=U(r,vec2(sdB(vec3(abs(q.x)-.09,q.y-.28,q.z),vec3(.022,.022,.5),.015),13.));
   r=U(r,vec2(sdS(q-vec3(0,.36,.28),.125),22.)); r=U(r,vec2(sdS(q-vec3(0,.36,-.02),.125),23.)); r=U(r,vec2(sdS(q-vec3(0,.36,-.32),.125),24.)); }
 return r;
}
Mat material(float id,vec3 p,inout vec3 n){
 Mat m=mk(vec3(.5),.6); float k; float lx=laneX(p,k);
 if(id<.5) m=mk(vec3(.02),.9);
 else if(id<1.5){ float b=floor((lx+.56)/.0622); float tone=h21(vec2(b,k)); float grain=fbm(vec3(lx*90.,p.y*9.,p.z*3.2+b*7.));
   vec3 col=mix(lin(206,128,50),lin(240,180,96),tone*.7+.15)*(.8+.36*grain); col*=1.-.25*smoothstep(.44,.5,abs(fract((lx+.56)/.0622)-.5));
   // 球道箭头
   float ax=abs(lx); float az=p.z+2.55-ax*.9; float col2=abs(mod(lx+.075,.15)-.075); if(ax<.4&&az>0.&&az<.3&&col2<.03*(1.-az/.3)) col=lin(150,36,40);
   if(abs(p.z+.55)<.012&&abs(mod(lx+.08,.16)-.08)<.014) col=lin(120,30,36);
   if(p.z<-6.3) col=mix(col,lin(228,196,146),.45);
   m=mk(col,.14); m.spec=1.2; }
 else if(id<2.5) m=mk(lin(40,62,92),.3);
 else if(id<3.5){ m=mk(lin(20,150,168),.28); }
 else if(id<4.5) m=mk(lin(12,22,38),.9);
 else if(id<5.5){ vec3 col=lin(20,126,150); float a=length(vec2(mod(p.x+.875,1.75)-.875,p.y-.1)); col=mix(col,lin(12,70,100),smoothstep(.02,0.,abs(a-.62)-.06)); col*=.55+.45*smoothstep(-.5,1.2,p.y); m=mk(col,.8); }
 else if(id<6.5){ float lx2=lx; vec3 col=lin(34,166,186); if(abs(p.y-1.0)>.235) col=lin(252,232,190); if(abs(abs(lx2)-.5)<.012&&abs(p.y-1.)<.2) col=lin(252,232,190); float s=length(vec2(abs(lx2)-.68,p.y-1.)); if(s<.07) col=lin(255,120,70); m=mk(col,.35); m.emit=col*.1; }
 else if(id<7.5){ m=mk(lin(16,84,104),.3); }
 else if(id<8.5){ m=mk(lin(255,226,90),.4); m.emit=lin(255,214,60)*3.4*P[1].z; }
 else if(id<9.5){ m=mk(lin(232,62,72),.25); if(n.y<-.2) m.emit=vec3(1.4,1.1,.7)*.5; }
 else if(id<10.5){ m=mk(lin(255,236,190),.4); m.emit=lin(255,200,120)*1.6; }
 else if(id<11.5){ m=mk(vec3(.9),.5); m.emit=vec3(5.,3.9,2.4); }
 else if(id<13.5){ if(id<12.5){ float y=p.y-.19; m=mk(lin(250,248,240),.22); if(abs(y-.075)<.011||abs(y-.104)<.008) m.alb=lin(220,30,50); } else { m=mk(lin(188,196,210),.22); m.metal=.8; } }
 else if(id<14.5){ int i=int((id-14.)*100.+.5); vec3 v=p-P[2+i].xyz; float y=dot(v,P[12+i].xyz); m=mk(lin(250,248,240),.2); if(abs(y-.075)<.011||abs(y-.104)<.008) m.alb=lin(220,30,50); m.emit=m.alb*.05; }
 else if(id<20.5){ vec3 q=normalize(spinQ(p)); float sw=fbm(q*2.6+vec3(fbm(q*3.+4.)*2.2)); vec3 col=mix(lin(226,24,128),lin(250,110,180),smoothstep(.5,.66,sw)); col=mix(col,lin(255,232,214),smoothstep(.66,.72,sw)); col=mix(col,lin(110,16,110),smoothstep(.42,.3,sw));
   if(length(spinQ(p))<.129) col=lin(30,8,30); m=mk(col,.08); m.spec=1.6; m.emit=col*.05; }
 else if(id<21.5) m=mk(lin(252,226,176),.35);
 else if(id<22.5) m=mk(lin(20,190,220),.08);
 else if(id<23.5) m=mk(lin(255,140,30),.08);
 else m=mk(lin(130,70,210),.08);
 return m;
}
vec3 background(vec3 rd){ vec3 c=mix(lin(18,84,108),lin(40,130,156),clamp(rd.y*2.,0.,1.));
 if(rd.y>.05){ vec2 v=rd.xz/rd.y; float s=smoothstep(.07,.03,abs(fract(v.x*.55)-.5))*smoothstep(.2,.3,abs(fract(v.y*.35)-.5)); c+=vec3(2.6,2.2,1.6)*s; }
 return c; }
vec3 atmos(vec3 c,float t,vec3 rd){ return c; }
`;

const nrm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const HALF = 0.19;
// 十只瓶的起点
const P0 = []; for (let r = 0; r < 4; r++) for (let j = 0; j <= r; j++) P0.push([(j - r / 2) * 0.29, -6.6 - r * 0.25]);
// 倒下后的去处 [x, z, 飞多高, 飞多久, 翻几个半圈, 被撞的时刻偏移, 落在哪个高度]
const END = [
  [-0.5, -7.5, 0.35, 0.55, 1, 0.0, 0.07], [-0.66, -6.55, 0.55, 0.62, 2, 0.04, 0.02], [0.68, -6.72, 0.46, 0.6, 2, 0.04, 0.02],
  [-0.2, -6.34, 0.72, 0.72, 3, 0.07, 0.07], [0.12, -8.1, 0.62, 0.52, 2, 0.07, -0.52], [0.5, -7.55, 0.8, 0.66, 3, 0.09, 0.07],
  [-0.62, -7.55, 0, 0.36, 0, 0.1, 0.07], [-0.34, -8.15, 0.4, 0.5, 2, 0.11, -0.52], [0.27, -6.56, 1.0, 0.8, 3, 0.11, 0.07], [0.7, -7.6, 0.4, 0.55, 1, 0.12, 0.07]];
function pinState(i, t) {
  const [x0, z0] = P0[i], [xe, ze, hgt, dur, n, off, ye] = END[i];
  const T = i === 6 ? LAST : HIT + off;
  if (i === 6) {
    // 晃半天的那只：先左右晃，越晃越偏，最后绕瓶底倒下
    let th = 0, dir = [-0.8, -0.6];
    if (t > HIT + 0.1) { const a = t - HIT - 0.1; th = 0.2 * Math.sin(a * 11) * (0.45 + 0.55 * a / (LAST - HIT)); }
    if (t > LAST) { const u = seg(t, LAST, LAND); const th0 = 0.2 * Math.sin((LAST - HIT - 0.1) * 11); th = lerp(th0, Math.PI / 2, u * u); }
    if (t > LAND) th -= 0.12 * Math.abs(Math.sin((t - LAND) * 16)) * Math.exp(-(t - LAND) * 9);
    const axis = [Math.sin(th) * dir[0], Math.cos(th), Math.sin(th) * dir[1]];
    const lie = seg(t, LAST, LAND);
    return { c: [x0 + axis[0] * HALF, Math.max(axis[1] * HALF, 0.07 * lie), z0 + axis[2] * HALF], u: axis };
  }
  if (t <= T) return { c: [x0, HALF, z0], u: [0, 1, 0] };
  const u = clamp((t - T) / dur, 0, 1), s = 1 - Math.pow(1 - u, 1.5);
  const x = lerp(x0, xe, s), z = lerp(z0, ze, s);
  let y = lerp(HALF, ye, u * u) + 4 * hgt * u * (1 - u);
  if (t > T + dur) y = ye + 0.06 * Math.abs(Math.sin((t - T - dur) * 13)) * Math.exp(-(t - T - dur) * 7) * (ye > -0.3 ? 1 : 0);
  const th = u * (Math.PI / 2 + Math.PI * n);
  const d = nrm([xe - x0, 0, ze - z0]);
  return { c: [x, y, z], u: [Math.sin(th) * d[0], Math.cos(th), Math.sin(th) * d[2]] };
}
// 球：滚向瓶子，带一点弧线；撞完继续钻进后面的坑
function ball(t) {
  if (t <= HIT) {
    const u = seg(t, 0, HIT), s = 0.86 * u + 0.14 * (1 - (1 - u) * (1 - u));
    const x = lerp(-0.1, 0.05, u) + 0.24 * Math.sin(Math.PI * Math.pow(u, 0.8)), z = lerp(0.1, -6.42, s);
    return { p: [x, 0.135, z], roll: (0.1 - z) / 0.135 };
  }
  const a = t - HIT, z = -6.42 - 3.6 * a, y = z < -7.82 ? 0.135 - 5 * ((-7.82 - z) / 3.6) ** 2 : 0.135;
  return { p: [0.05 + 0.5 * a, Math.max(y, -0.5), Math.max(z, -8.35)], roll: (0.1 - z) / 0.135 };
}
// 手持：几条慢正弦（低于 1 赫兹）；撞击：当帧给满，每 3 帧衰减一半
const wobble = (t, s) => Math.sin(t * 2 * Math.PI * 0.47 + s) * 0.6 + Math.sin(t * 2 * Math.PI * 0.83 + s * 2.7) * 0.4;
const kick = (t, t0) => (t < t0 ? 0 : Math.pow(2, -(t - t0) * 24 / 3.2) * Math.cos(2 * Math.PI * 7 * (t - t0)));
const D2R = Math.PI / 180;
function camera(t) {
  const b = ball(t).p;
  const cz = keys(t, [[0, 1.3], [0.55, 0.75], [HIT, -4.55, ease.move], [3.1, -4.82, ease.move], [DUR, -5.0, ease.move]]);
  const cx = keys(t, [[0, 0.14], [HIT, 0.1], [3.6, -0.1, ease.move], [DUR, -0.14]]);
  const cy = keys(t, [[0, 0.8], [HIT, 0.86, ease.move], [DUR, 0.8, ease.move]]);
  const m = seg(t, 1.1, 2.3, ease.move), late = seg(t, 3.0, 3.8, ease.move);
  const atA = [b[0] * 0.6, 0.14, Math.min(b[2], -0.9) - 0.5], atB = [lerp(0, -0.1, late), lerp(0.4, 0.47, late), -6.95];
  const at = atA.map((v, i) => lerp(v, atB[i], m));
  const eye = [cx, cy, cz];
  const dist = Math.hypot(...at.map((v, i) => v - eye[i]));
  const walk = 1 - seg(t, HIT - 0.2, HIT + 0.3);   // 走着跟球时步子更明显
  const k1 = kick(t, HIT), k2 = kick(t, LAND);
  const yaw = (0.5 * wobble(t, 0.3) + 0.9 * k1 - 0.22 * k2) * D2R;
  const pit = (0.34 * wobble(t, 2.1) + 0.14 * walk * Math.abs(Math.sin(t * 2 * Math.PI * 1.7)) - 2.1 * k1 - 0.55 * k2) * D2R;
  const roll = (0.8 * wobble(t, 4.4) + 2.8 * k1 + 0.6 * k2) * D2R;
  at[0] += Math.tan(yaw) * dist; at[1] += Math.tan(pit) * dist;
  eye[1] += 0.035 * k1; eye[2] += 0.06 * k1;
  const fov = keys(t, [[0, 46], [HIT - 0.1, 37, ease.move], [3.3, 39], [DUR, 39, ease.move]]) - 2.2 * Math.max(0, k1);
  return { eye, at, fov, roll, b };
}

let S;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一镜到底', audio: { voice: 'assets/声.wav' },
  shots: [{ id: '球', from: 0, to: DUR, what: '手持跟着保龄球走到瓶台，全中，最后一只晃半天才倒', cam: '跟', why: '撞击当帧镜头猛震，衰减后稳住', view: '旁观', hero: '玫红保龄球和十只白瓶' }],
  events: [{ t: HIT, what: '撞上瓶子' }, { t: LAND, what: '最后一只倒地' }, { t: SIGN, what: '招牌亮' }],
  async load() { S = studio(W, H, { scene: SCENE, samples: 28, farT: 30, steps: 220, stepK: 0.85 }); },
  draw(ctx, t) {
    S.shoot(ctx, t, (t) => {
      const c = camera(t), b = ball(t), pins = [], axes = [];
      for (let i = 0; i < 10; i++) { const s = pinState(i, t); pins.push([...s.c, 0]); axes.push([...s.u, 0]); }
      const a = Math.max(0, t - HIT), swing = 0.025 * Math.sin(t * 2.4) + (t > HIT ? 0.34 * Math.sin(a * 6.0) * Math.exp(-a / 1.6) : 0);
      const other = 0.02 * Math.sin(t * 2.1 + 1) + (t > HIT + 0.1 ? 0.16 * Math.sin((a - 0.1) * 6.0) * Math.exp(-(a - 0.1) / 1.4) : 0);
      const sign = t < SIGN ? 0 : (t < SIGN + 0.1 ? 1 : t < SIGN + 0.18 ? 0.15 : 1);
      return {
        eye: c.eye, at: c.at, fov: c.fov, roll: c.roll, aper: 0.008, focus: Math.hypot(...[b.p[0] - c.eye[0], 0.2 - c.eye[1], Math.max(b.p[2], -6.8) - c.eye[2]]),
        sunDir: [-0.34, 0.86, 0.4], sunCol: [2.5, 2.3, 2.0], sunSize: 0.12, ambUp: [0.5, 0.62, 0.74], ambDn: [0.34, 0.25, 0.18],
        fillDir: [0.7, 0.25, 0.65], fillCol: [0.3, 0.36, 0.46], rimDir: [-0.4, 0.5, -0.75], rimCol: [1.6, 1.25, 0.9],
        P: [[...b.p, b.roll], [swing, other, sign, 0], ...pins, ...axes],
      };
    }, { exposure: 0.76, sat: 1.12, contrast: 0.2 });
  },
};
