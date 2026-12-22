// 184 像素分段排序拖纹：跑车急刹停住，颜色却刹不住，一行行往车头方向甩出去，再缩回车身。
import { keys, ease, hash } from '/kit/lib.js';
import { tracer, norm, orbit } from './rt.js';

const W = 1920, H = 1080, FPS = 24, DUR = 4.0, Q = { passes: 24, spp: 5 };

const decl = `
uniform float uCar, uPitch, uRot, uMask; uniform sampler2D D;
float sdPoly(vec2 p, vec2 v[14]){
  float d=dot(p-v[0],p-v[0]), s=1.;
  for(int i=0,j=13;i<N(14);j=i,i++){
    vec2 e=v[j]-v[i], w=p-v[i], b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);
    d=min(d,dot(b,b));
    bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x);
    if(all(c)||all(not(c))) s=-s;
  }
  return s*sqrt(d);
}
vec3 carLocal(vec3 p){ p.x-=uCar; vec2 q=p.xy-vec2(0.,.55); float c=cos(uPitch),s=sin(uPitch); q=vec2(c*q.x-s*q.y, s*q.x+c*q.y); return vec3(q+vec2(0.,.55), p.z); }
float carBody(vec3 p){
  vec2 v[14]=vec2[14](vec2(-2.12,.32),vec2(-2.22,.55),vec2(-2.2,.88),vec2(-2.02,1.02),vec2(-1.5,.98),vec2(-.95,1.02),vec2(-.34,1.34),vec2(.38,1.36),vec2(1.12,.98),vec2(1.75,.86),vec2(2.14,.74),vec2(2.28,.55),vec2(2.2,.36),vec2(1.95,.28));
  float hw=.9-max(0.,p.y-.9)*.62-smoothstep(1.6,2.3,abs(p.x))*.14;
  float r=.11;
  vec2 w=vec2(sdPoly(p.xy,v)+r, abs(p.z)-hw+r);
  float d=min(max(w.x,w.y),0.)+length(max(w,0.))-r;
  float arch=min(length(p.xy-vec2(-1.42,.4)),length(p.xy-vec2(1.42,.4)))-.49;
  return max(d,-max(arch,.52-abs(p.z)));
}
float wheel(vec3 p, out vec2 rel){
  float sx=p.x<0.?-1.42:1.42; rel=p.xy-vec2(sx,.4);
  vec2 w=vec2(length(rel)-.34, abs(abs(p.z)-.8)-.08);
  return min(max(w.x,w.y),0.)+length(max(w,0.))-.06;
}
float carMap(vec3 wp, out int id){
  vec3 p=carLocal(wp); vec2 rel; float b=carBody(p);
  float w=wheel(vec3(wp.x-uCar,wp.y,wp.z),rel);
  id= b<w?2:3; return min(b,w);
}`;

const scene = `
void car(vec3 ro, vec3 rd){
  float a,b; if(!slab(ro,rd,vec3(uCar-2.5,0.,-1.05),vec3(uCar+2.5,1.6,1.05),a,b)) return;
  float t=max(a,.002); int id;
  for(int i=0;i<N(96);i++){
    float d=carMap(ro+rd*t,id);
    if(d<.0015){
      vec3 q=ro+rd*t; int j; vec2 e=vec2(.002,-.002);
      vec3 n=normalize(e.xyy*carMap(q+e.xyy,j)+e.yyx*carMap(q+e.yyx,j)+e.yxy*carMap(q+e.yxy,j)+e.xxx*carMap(q+e.xxx,j));
      if(t<HT) hit(t,n,id,vec4(q,0.));
      return;
    }
    t+=d*.85; if(t>b||t>HT) return;
  }
}
void scene(vec3 ro, vec3 rd){
  if(rd.y<0.){ float t=-ro.y/rd.y; if(t<HT) hit(t,vec3(0,1,0),1,vec4(0)); }
  car(ro,rd);
  box(ro,rd,vec3(0,.05,-1.85),vec3(14,.07,.1),9,vec4(0));
  // 一排糖果色的海边小屋
  for(int i=0;i<N(8);i++){
    float f=float(i), x=-8.4+f*2.15, z=-6.4-.15*h11(f), wh=1.75+.18*h11(f+3.);
    float a0,b0; if(!slab(ro,rd,vec3(x-1.15,0.,z-.9),vec3(x+1.15,wh+1.05,z+.95),a0,b0)) continue;
    box(ro,rd,vec3(x,wh*.5,z),vec3(.86,wh*.5,.75),5,vec4(f,x,z+.75,wh));
    tri(ro,rd,vec3(x-.86,wh,z+.75),vec3(x+.86,wh,z+.75),vec3(x,wh+.72,z+.75),11,f);
    obox(ro,rd,vec3(x-.47,wh+.38,z),rotZ(.697),vec3(.66,.055,.86),6,f);
    obox(ro,rd,vec3(x+.47,wh+.38,z),rotZ(-.697),vec3(.66,.055,.86),6,f);
    sphere(ro,rd,vec3(x,wh+.78,z+.75),.07,9,0.);
  }
  // 路牌
  capsule(ro,rd,vec3(1.75,0,-2.62),vec3(1.75,2.,-2.62),.045,8,0.);
  capsule(ro,rd,vec3(2.85,0,-2.62),vec3(2.85,2.,-2.62),.045,8,0.);
  box(ro,rd,vec3(2.3,2.12,-2.6),vec3(.8,.27,.04),7,vec4(0));
  // 靠着屋子的两块冲浪板
  ellipsoid(ro,rd,vec3(-3.25,.82,-5.45),vec3(.24,.86,.06),10,0.);
  ellipsoid(ro,rd,vec3(3.3,.9,-5.5),vec3(.25,.95,.06),10,1.);
}`;

const material = `
vec3 candy(float f){ int i=int(mod(f,4.)); return i==0?vec3(.78,.05,.06):i==1?vec3(.02,.36,.42):i==2?vec3(.05,.13,.45):vec3(.85,.16,.3); }
Mat material(vec3 p){
  int m=HM; vec3 mk=vec3(0); Mat r=mat0(vec3(.5));
  if(m==1){
    if(p.z>-1.85){
      r.alb=vec3(.12,.125,.135)*(.8+.4*vn(p.xz*38.))*(.92+.16*fbm(p.xz*1.3)); r.spec=.02; r.rough=.45;
      if(abs(p.z-1.55)<.06&&fract(p.x*.55)<.55) r.alb=vec3(.8,.79,.72);
      if(abs(p.z+1.6)<.04) r.alb=vec3(.75,.74,.68);
    } else if(p.z>-9.){
      float k=floor(p.z*4.5); r.alb=vec3(.55,.36,.2)*(.75+.35*h11(k))*(.85+.3*vn(vec2(p.x*3.,p.z*40.))); if(fract(p.z*4.5)<.07) r.alb*=.35;
    } else if(p.z>-22.){ r.alb=vec3(.72,.56,.34)*(.85+.3*vn(p.xz*3.)); }
    else { r.alb=mix(vec3(.01,.16,.24),vec3(.04,.3,.38),vn(vec2(p.x*.25,p.z*1.1))); if(vn(vec2(p.x*.8,p.z*2.6))>.78&&p.z>-40.) r.alb=vec3(.6,.7,.72); }
  } else if(m==2){
    vec3 q=carLocal(p); float side=step(.62,abs(HN.z));
    r.alb=vec3(.93,.6,.008); r.spec=.05; r.rough=.035; mk=vec3(1,0,0);
    float y=q.y;
    float xf=1.12-(y-.98)*1.9-side*.13, xr=-.95+(y-1.02)*1.9+side*.13;
    if(y>1.03&&y<1.29&&q.x<xf&&q.x>xr&&!(side>.5&&abs(q.x+.02)<.055)){ r.alb=vec3(.012,.018,.025); r.spec=.09; r.rough=.01; }
    if(y<.43){ r.alb=vec3(.018); r.spec=.02; r.rough=.2; mk=vec3(0); }
    if(side>.5&&y>.43&&y<.97&&(abs(q.x+.52)<.008||abs(q.x-.8)<.008)) r.alb*=.25;
    if(side>.5&&q.x>-1.02&&q.x<-.68&&y>.56&&y<.78&&fract(y*22.)<.6) r.alb=vec3(.015);
    if(side>.5&&y>.485&&y<.535&&abs(q.x)<.93) r.alb=vec3(.85);
    if(side>.5&&abs(q.x-.62)<.085&&abs(y-.9)<.022){ r.alb=vec3(.6); r.metal=1.; }
    if(q.x<-2.02&&y>.68&&y<.85){ r.alb=vec3(.75,.015,.008); r.emit=vec3(.25,.005,0.); mk=vec3(1,0,0); }
    if(q.x>1.98&&y>.56&&y<.68&&abs(q.z)>.34){ r.alb=vec3(.85,.88,.9); r.spec=.15; r.rough=.02; r.emit=vec3(.25); }
    if(q.x>2.16&&y<.52&&y>.36&&abs(q.z)<.5){ r.alb=vec3(.012); }
    vec2 e=q.xy-vec2(.16,.735); float d=length(e);
    if(q.z>.5&&side>.5&&d<.23){
      vec2 uv=vec2(.5+e.x/.46,.5-e.y/.46);
      float ink=texture(D,vec2(uv.x*.25,.6+uv.y*.4)).r;
      r=mat0(mix(vec3(.82,.82,.8),vec3(.62,.012,.01),ink)); r.spec=.03; r.rough=.05;
      if(d>.205) r.alb=vec3(.015);
      mk=vec3(0,1,0);
    }
  } else if(m==3){
    vec3 q=vec3(p.x-uCar,p.y,p.z); float sx=q.x<0.?-1.42:1.42; vec2 e=q.xy-vec2(sx,.4); float d=length(e);
    r.alb=vec3(.02); r.spec=.015; r.rough=.25;
    if(abs(HN.z)>.5&&d<.27){
      float an=atan(e.y,e.x)+uRot, sp=abs(fract(an*5./6.28318)-.5);
      if(d>.235||d<.07||sp<.2){ r.alb=vec3(.72,.74,.78); r.metal=1.; r.rough=.14; } else r.alb=vec3(.012);
      if(d<.03) r.alb=vec3(.7,.02,.02);
    }
  } else if(m==5){
    float f=HU.x, x=p.x-HU.y;
    r.alb=fract((x+.86)*3.49)<.5?candy(f):vec3(.86,.83,.76);
    r.alb*=.93+.1*vn(vec2(p.x*30.,p.y*2.));
    if(p.z>HU.z-.01){
      if(abs(x)<.33&&p.y<1.32){ r.alb=vec3(.9,.88,.82); if(abs(x)<.28&&p.y<1.27) r.alb=candy(f+1.)*.8*(fract(x*9.)<.08?.5:1.); if(length(vec2(x-.19,p.y-.66))<.035) r.alb=vec3(.08); }
    }
  } else if(m==11){ r.alb=vec3(.86,.83,.76); if(length(vec2(p.x-(-8.4+HU.w*2.15),p.y-(1.75+.18*h11(HU.w+3.)+.27)))<.14) r.alb=vec3(.03,.06,.1); }
  else if(m==6){ r.alb=candy(HU.w)*(fract(p.z*6.)<.12?.55:1.); r.spec=.03; r.rough=.15; }
  else if(m==7){
    r.alb=vec3(.015,.1,.36); r.spec=.03; r.rough=.08; mk=vec3(0,0,1);
    if(p.z>-2.565){
      vec2 uv=vec2((p.x-1.5)/1.6,(2.39-p.y)/.54);
      r.alb=mix(r.alb,vec3(.92),texture(D,vec2(uv.x,uv.y*.6)).r);
      if(min(uv.x,1.-uv.x)*1.6<.045||min(uv.y,1.-uv.y)*.54<.045) r.alb=vec3(.85);
    }
  } else if(m==8){ r.alb=vec3(.7); r.spec=.08; r.rough=.12; }
  else if(m==9){ r.alb=vec3(.72,.7,.64); if(p.y<.2&&fract(p.x*1.1)<.5) r.alb=vec3(.7,.06,.05); }
  else if(m==10){ r.alb= HU.w<.5?vec3(.02,.55,.55):vec3(.9,.25,.08); if(abs(p.x-(HU.w<.5?-3.25:3.3))<.04) r.alb=vec3(.88); r.spec=.05; r.rough=.05; }
  if(uMask>.5){ Mat k=mat0(vec3(0.)); k.emit=mk; return k; }
  return r;
}`;

const env = `
vec3 env(vec3 d){
  if(uMask>.5) return vec3(0.);
  float h=max(d.y,0.);
  vec3 c=mix(vec3(.62,.78,.92),vec3(.05,.26,.72),pow(h,.45));
  vec2 u=d.xz/(h+.09);
  float cl=smoothstep(.5,.82,fbm(u*.55+vec2(3.1,.7)))*smoothstep(.01,.1,h);
  c=mix(c,vec3(1.05,1.02,.98),cl*.85);
  if(d.y<0.) c=vec3(.2,.17,.13);
  return c;
}`;

const L = norm([0.62, 0.6, 0.5]);
const DMAX = 280;   // 拖纹最长（像素）
function state(t, mask = 0) {
  const car = keys(t, [[0, -2.9], [0.55, -1.25, ease.linear], [1.0, -0.22, ease.linear], [1.3, 0, ease.arrive]]);
  const pitch = keys(t, [[0, 0], [0.95, 0], [1.28, 0.062, ease.glide], [1.6, -0.028, ease.glide], [1.92, 0.012, ease.glide], [2.25, 0, ease.glide]]);
  const h = keys(t, [[0, 4.05], [DUR, 3.6, ease.glide]]);
  const c = orbit([0, 1.0, 0], 0.17, 0.075, h, 24);
  return { cP: c.cP, cX: c.cX, cY: c.cY, cZ: c.cZ, foc: c.foc, focD: c.D, apert: 0.02, L, SUN: [3.3, 2.9, 2.3], sunR: 0.012, uCar: car, uPitch: pitch, uRot: car / 0.34, uMask: mask };
}

// 拖纹的长短与方向：正数朝车头（右），负数拖在车尾
const surge = (t) => keys(t, [[0, -0.55], [0.45, -0.75], [1.0, -0.7], [1.2, 0, ease.linear], [1.45, 1.0, ease.arrive], [2.15, 0.9], [3.1, -0.07, ease.glide], [3.45, 0, ease.glide]]);

function sortRows(img, mk, t) {
  const src = img.data.slice(), out = img.data;
  let top = H, bot = 0;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 8) if (mk[(y * W + x) * 4] > 100) { top = Math.min(top, y); bot = Math.max(bot, y); }
  const lum = (i) => src[i] * 0.3 + src[i + 1] * 0.59 + src[i + 2] * 0.11;
  for (let y = 0; y < H; y++) {
    const band = Math.floor(y / 5), jit = 0.3 + 0.7 * hash(band, 7), sweep = Math.max(0, Math.min(1, (y - top) / Math.max(1, bot - top)));
    const carL = surge(t - sweep * 0.3 - 0.05 * hash(band, 3)) * DMAX * jit;
    const signL = surge(t - 0.22 - (y % 200) / 900) * DMAX * 0.55 * jit;
    for (const [ch, len0, take, bright] of [[0, carL, 430, (i) => Math.max(src[i], src[i + 1]) > 120], [2, t > 1.25 ? Math.max(0, signL) : 0, 90, (i) => Math.min(src[i], src[i + 1], src[i + 2]) > 140]]) {
      const len = Math.round(Math.abs(len0)); if (len < 2) continue;
      const dir = len0 > 0 ? 1 : -1, row = y * W * 4;
      const ok = (x) => mk[row + x * 4 + ch] > 100 && bright(row + x * 4);
      const runs = [];
      for (let x = 0; x < W; x++) {
        if (!ok(x)) continue;
        const a = x; let b = x, gap = 0;
        while (x + 1 < W && gap < 4) { x++; if (ok(x)) { b = x; gap = 0; } else gap++; }
        if (b - a >= (ch ? 2 : 10)) runs.push([a, b]);
      }
      if (dir < 0) runs.reverse();
      const k = Math.min(1, len / 90);
      for (const [a, b] of runs) {
        // 只排车头（或车尾）这一侧的一段，后面的车身原样留着
        const s = dir > 0 ? Math.max(a, b - take) : a, e = dir > 0 ? b : Math.min(b, a + take), n = e - s + 1;
        const list = []; for (let x = s; x <= e; x++) { const i = row + x * 4; if (ok(x)) list.push([lum(i), src[i], src[i + 1], src[i + 2]]); }
        if (!list.length) continue;
        list.sort((p, q) => (p[0] - q[0]) * dir);
        const from = dir > 0 ? s : s - len, to = dir > 0 ? e + len : e;
        for (let x = Math.max(0, from); x <= Math.min(W - 1, to); x++) {
          const i = row + x * 4; if (mk[i + 1] > 60) continue;   // 车门号牌不动
          const v = list[Math.floor(((x - from) / (to - from + 1)) * list.length)];
          const inside = x >= s && x <= e, tip = dir > 0 ? (x - e) / len : (s - x) / len;
          const al = inside ? k : Math.min(1, (1 - Math.max(0, tip)) * 4);
          for (let c = 0; c < 3; c++) out[i + c] = out[i + c] + (v[c + 1] - out[i + c]) * al;
        }
      }
    }
  }
}

function textAtlas() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
  const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'center';
  g.font = '900 210px "Microsoft YaHei"'; g.fillText('海滨浴场', 512, 162, 900);
  g.font = 'italic 900 188px "Arial Black", Arial'; g.fillText('7', 122, 418);
  return cv;
}

let R, tex, M;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '急刹', from: 0, to: DUR, what: '黄色跑车冲进画面急刹停住，车身颜色一行行往车头方向甩成彩带，再缩回车身，路牌上的字跟着被扯开又合上', view: '主角', hero: '黄色跑车，占画面宽六成五', cam: '慢推', why: '一次急刹看完因果' }],
  events: [{ t: 1.0, what: '急刹' }, { t: 1.45, what: '颜色甩出' }, { t: 2.85, what: '缩回车身' }],
  audio: null,
  async load() {
    await document.fonts.load('900 200px "Microsoft YaHei"');
    R = tracer(W, H, { decl, scene, material, env, far: '900.', shfar: '40.', fps: FPS, shutter: 0.3 });
    tex = R.G.image(textAtlas());
    M = document.createElement('canvas'); M.width = W; M.height = H;
  },
  draw(ctx, t) {
    const mctx = M.getContext('2d', { willReadFrequently: true });
    R.draw(mctx, t, (ts) => state(ts, 1), { passes: Q.passes, spp: 1 }, { ex: 1, vg: 0, gr: 0, con: 0 }, { D: tex });
    R.draw(ctx, t, (ts) => state(ts, 0), Q, { ex: 0.95, vg: 0.3, con: 0.18 }, { D: tex });
    const img = ctx.getImageData(0, 0, W, H);
    sortRows(img, mctx.getImageData(0, 0, W, H).data, t);
    ctx.putImageData(img, 0, 0);
  },
};
