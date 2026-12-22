// 028 等距重复与阵列：转台上的蛋糕。裱花袋停在一处，蛋糕每转过一格挤一朵；外圈 18 朵奶油花、中圈 12 颗覆盆子、内圈 6 朵小花，最后草莓落在正中。
import { gl } from '/kit/gl.js';
import { clamp, lerp, ease, seg, keys } from '/kit/lib.js';
const W = 1920, H = 1080, FPS = 24, DUR = 5.6, PI = Math.PI, TAU = PI * 2;

// ───────── 三圈：几颗、半径、第一颗几时、间隔 ─────────
const OUT = { n: 18, rho: 4.02, t0: 0.42, dt: 0.108 }, MID = { n: 12, rho: 2.62, t0: 2.55, dt: 0.095 }, IN = { n: 6, rho: 1.36, t0: 4.02, dt: 0.115 };
const BETA = 2.2;                         // 裱花袋停在左前方这个方位
const BERRY_AT = 1.02;                    // 覆盆子从右前方落下
const STRAW = 4.94, FALL = 0.24;

// 转台角度：外圈、中圈匀速转，正好一颗转过一格；挤内圈时转台停住，换成手绕着走
let PSI;
function turntable() {
  const rate = (t) => keys(t, [[0, 0], [0.12, 0], [0.4, TAU / OUT.n / OUT.dt, ease.move], [2.27, TAU / OUT.n / OUT.dt], [2.53, TAU / MID.n / MID.dt, ease.move], [3.6, TAU / MID.n / MID.dt], [3.98, 0, ease.arrive], [DUR, 0]]);
  PSI = [0];
  for (let i = 1; i <= Math.ceil((DUR + 0.2) * 480); i++) PSI.push(PSI[i - 1] - rate(i / 480) / 480);
}
const psi = (t) => { const f = clamp(t * 480, 0, PSI.length - 1.001), i = Math.floor(f); return lerp(PSI[i], PSI[i + 1], f - i); };
// 每一颗在蛋糕上的固定角度（跟着蛋糕转）
const angleOf = (ring, i, at) => (ring === IN ? at - psi(IN.t0) + i * TAU / IN.n : at - psi(ring.t0 + i * ring.dt));

function scene(t) {
  const tq = Math.round(t * FPS) / FPS, a = psi(tq + (t - tq) * 0.55), roses = new Float32Array(24 * 4), berries = new Float32Array(12 * 4);
  let k = 0;
  for (const [ring, size] of [[OUT, 0.76], [IN, 0.66]]) for (let i = 0; i < ring.n; i++, k++) {
    const born = ring.t0 + i * ring.dt, g = seg(t, born - 0.05, born + 0.13, ease.arrive), w = angleOf(ring, i, BETA) + a;
    roses.set([Math.cos(w) * ring.rho, Math.sin(w) * ring.rho, size * (g + 0.12 * Math.sin(clamp((t - born - 0.08) / 0.16) * PI)), angleOf(ring, i, BETA) + a], k * 4);
  }
  for (let i = 0; i < MID.n; i++) {
    const land = MID.t0 + i * MID.dt, q = clamp((t - land + 0.17) / 0.17), w = angleOf(MID, i, BERRY_AT) + a, up = 5.5 * (1 - q * q), after = t - land;
    const bounce = after > 0 && after < 0.14 ? 0.16 * Math.sin(after / 0.14 * PI) : 0;
    berries.set([Math.cos(w) * MID.rho, q <= 0 ? -50 : 2.2 + 0.42 + up + bounce, Math.sin(w) * MID.rho, w], i * 4);
  }
  // 裱花袋：外圈时一下一下往下压；外圈挤完抬走，内圈回来，最后撤出画面
  const pump = (ring) => { const q = (t - ring.t0) / ring.dt; return q > -0.5 && q < ring.n - 0.5 ? 0.5 - 0.5 * Math.cos((q + 0.5) * TAU) : 0; };
  const rho = keys(t, [[0, 5.6], [0.34, OUT.rho, ease.arrive], [2.32, OUT.rho], [3.75, IN.rho, ease.move], [4.68, IN.rho], [5.0, 3.2, ease.move]]);
  const lift = keys(t, [[0, 2.6], [0.34, 0.12, ease.arrive], [2.27, 0.12], [2.58, 4.6, ease.move], [3.68, 4.6], [3.98, 0.1, ease.arrive], [4.66, 0.1], [4.9, 8, ease.leave], [5.25, 18, ease.move]]);
  const squeeze = Math.max(pump(OUT), pump(IN));
  // 内圈：手绕着走，一朵挤完挪到下一朵
  const u = clamp((t - IN.t0) / IN.dt, 0, IN.n - 1), f = u - Math.floor(u), hop = Math.floor(u) + seg(f, 0.45, 1, ease.move), at = BETA + hop * TAU / IN.n;
  const tip = [Math.cos(at) * rho, 2.2 + 0.95 + lift + 0.2 * (1 - squeeze) * (lift < 0.5 ? 1 : 0), Math.sin(at) * rho];
  // 草莓
  const q = clamp((t - STRAW + FALL) / FALL), after = t - STRAW;
  const sy = q <= 0 ? -50 : 2.2 + 0.72 + 6 * (1 - q * q) + (after > 0 && after < 0.22 ? 0.3 * Math.sin(after / 0.22 * PI) : 0);
  const squash = after > 0 ? Math.exp(-after * 9) * Math.sin(after * 30) : 0;
  return { a, roses, berries, tip, squeeze, straw: [0, sy, 0, squash] };
}

// ───────── 第一遍：蛋糕顶上奶油花的高度图 ─────────
const HMAP = `uniform vec4 rs[24]; uniform vec2 R; out vec4 o;
void main(){ vec2 p=(gl_FragCoord.xy/R-.5)*10.8; float h=0., tone=1.;
 for(int i=0;i<24;i++){ vec4 s=rs[i]; if(s.z<.02) continue; vec2 q=p-s.xy; float Rr=s.z; float r=length(q)/Rr; if(r>1.2) continue;
  float th=atan(q.y,q.x)-s.w; float twist=th*7.+r*8.5;
  float edge=1.+.085*cos(twist); r/=edge;
  if(r<1.){ float dome=pow(max(0.,1.-r*r),.5); float ridge=pow(abs(cos(twist*.5)),.55)-.55;
    float v=Rr*(dome*(.86+.36*ridge*smoothstep(.05,.45,r)) + .38*exp(-r*r*22.) - .1*smoothstep(.14,.3,r)*smoothstep(.46,.3,r));
    if(v>h){ h=v; tone=.9+.1*smoothstep(-.3,.35,ridge)+.05*r; } } }
 o=vec4(h,tone,0,1); }`;

const SHADER = `
uniform sampler2D HM; uniform highp sampler3D Nz; uniform vec2 R; uniform vec4 br[12]; uniform vec4 st; uniform vec3 tip; uniform float spin, squeeze, zoom; out vec4 o;
const vec3 KEY=vec3(-.72,.6,.34);
float hmap(vec2 p){ return texture(HM,p/10.8+.5).r; }
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float cake(vec3 p){ float r=length(p.xz); float top=2.2+(r<5.?hmap(p.xz):0.) - .16*smoothstep(4.75,5.02,r);
  float d=max((r-5.), (p.y-top)*.42); return max(d,.3-p.y); }
float stand(vec3 p){ float r=length(p.xz); float plate=max(r-5.75,abs(p.y-.17)-.14); float foot=max(r-2.2-.5*smoothstep(-.6,-1.4,p.y),abs(p.y+.75)-.75); return min(plate-.03,foot); }
// 覆盆子：球面上鼓出一粒粒小果
float berry(vec3 q,float r,float turn){ float l=length(q); if(l>r*1.5) return l-r*1.25;
  float c=cos(turn),s=sin(turn); q.xz=mat2(c,-s,s,c)*q.xz; q.y*=.95;
  vec3 g=fract(q*(2.35/r)*.9+.5)-.5; float bump=max(0.,.3-dot(g,g));
  return (l-r-bump*r*.62+.05)*.6; }
float berries(vec3 p){ float d=1e3; for(int i=0;i<12;i++){ if(br[i].y<-10.) continue; d=min(d,berry(p-br[i].xyz,.55,br[i].w*.0+float(i)*2.3+spin)); }
  return d; }
float tableB(vec3 p){ float d=berry(p-vec3(-8.2,-1.05,2.4),.5,1.); d=min(d,berry(p-vec3(-7.3,-1.05,3.7),.5,2.6)); d=min(d,berry(p-vec3(8.1,-1.05,-2.6),.5,4.)); return d; }
float straw(vec3 p){ vec3 q=p-st.xyz; if(length(q)>2.2) return length(q)-1.6;
  float c=cos(spin),s=sin(spin); q.xz=mat2(c,-s,s,c)*q.xz; q.y*=1.+st.w*.35; q.xz*=1.-st.w*.18;
  // 尖朝上的草莓：下面圆、上面收尖
  float h=clamp((q.y+.35)/1.45,0.,1.); float rr=mix(.86,.1,pow(h,1.35)); float d=length(q-vec3(0,clamp(q.y,-.35,1.1),0))-rr;
  return d*.8; }
float leaf(vec3 p){ vec3 q=p-st.xyz+vec3(0,.55,0); if(length(q)>2.2) return length(q)-1.7; float d=1e3;
  for(int i=0;i<6;i++){ float a=float(i)*1.0472+.3+spin; vec3 u=q; float c=cos(a),s=sin(a); u.xz=mat2(c,s,-s,c)*u.xz; u.x-=.98; u.y-=.22*u.x*u.x+.05; d=min(d,(length(u/vec3(.66,.08,.24))-1.)*.08); } return d*.8; }
// 裱花袋：布袋 + 钢花嘴，朝左上斜出去
const vec3 AX=vec3(-.6,.78,-.18);
float bag(vec3 p,out float metalness){ vec3 ax=normalize(AX); vec3 q=p-tip; float h=dot(q,ax); float r=length(q-ax*h); metalness=0.;
  float tipR=.11+.14*clamp(h/.7,0.,1.); float star=1.+.14*cos(atan(q.z,q.x)*8.)*smoothstep(.4,0.,h);
  float steel=max(r-tipR*star, max(-h,h-.7))*.8;
  float hb=clamp(h,.62,5.2); float wide=.24+(hb-.62)*.24+.22*smoothstep(1.,2.8,hb)-.1*squeeze*smoothstep(1.,2.2,hb)*smoothstep(3.6,2.6,hb);
  wide*=1.-.78*smoothstep(3.5,4.75,hb); wide+=.16*smoothstep(4.8,5.2,hb);                    // 顶上拧成一束
  float wr=.045*sin(atan(q.x,q.y)*9.+hb*5.)*smoothstep(3.3,4.6,hb)+.018*sin(hb*9.)*smoothstep(1.5,.8,hb);
  float cloth=length(vec2(max(r-wide-wr,0.),h-hb)) + min(0.,max(r-wide-wr,abs(h-2.91)-2.29)); cloth*=.75;
  if(steel<cloth){metalness=1.;return steel;} return cloth; }
float map(vec3 p){ float m; float d=min(cake(p),stand(p)); d=min(d,berries(p)); d=min(d,tableB(p)); d=min(d,straw(p)); d=min(d,leaf(p)); return min(d,bag(p,m)); }
vec3 nor(vec3 p){ const vec2 k=vec2(1,-1); const float e=.014; return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e)); }
float shadow(vec3 p){ vec3 L=normalize(KEY); float t=.08, s=1.; for(int i=0;i<64;i++){ float h=map(p+L*t); s=min(s,6.*h/t); t+=clamp(h,.05,.6); if(s<.002||t>18.) break; } return clamp(s,0.,1.); }
float ao(vec3 p,vec3 n){ float a=0., w=1.; for(int i=1;i<=5;i++){ float h=.13*float(i); a+=w*max(0.,h-map(p+n*h)); w*=.72; } return clamp(1.-.95*a,0.,1.); }
float fbm(vec3 p){ return texture(Nz,p).r*.62+texture(Nz,p*2.7+.3).r*.26+texture(Nz,p*7.1).r*.12; }
vec3 marble(vec2 p){ float w=fbm(vec3(p/44.,.2)); float v=abs(fbm(vec3(p/30.+w*1.3,.55))-.5); float v2=abs(fbm(vec3(p/13.+w*1.8,.85))-.5);
  vec3 c=vec3(.88,.84,.79); c=mix(c,vec3(.46,.45,.47),smoothstep(.028,0.,v)*.6); c=mix(c,vec3(.66,.62,.62),smoothstep(.014,0.,v2)*.35); c*=.95+.1*fbm(vec3(p/40.,.1)); return c; }
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;
  vec3 AT=vec3(0.,2.15,-.25), EYE=AT+vec3(0.,sin(.83),cos(.83))*24.;
  vec3 f=normalize(AT-EYE), rt=normalize(cross(f,vec3(0,1,0))), u=cross(rt,f);
  vec3 rd=normalize(f*3.73*zoom+rt*uv.x+u*uv.y);
  float t=9., d; bool hit=false;
  for(int i=0;i<220;i++){ vec3 p=EYE+rd*t; d=map(p); if(d<.004){hit=true;break;} t+=d; if(t>52.) break; }
  float tt=(-1.5-EYE.y)/rd.y;                                  // 台面在 y=-1.5
  vec3 col; vec3 L=normalize(KEY); vec3 sunC=vec3(1.85,1.60,1.30), skyC=vec3(.62,.54,.55);
  if(hit && t<tt){
    vec3 p=EYE+rd*t, n=nor(p); float s=shadow(p+n*.03), a=ao(p,n); float m; float db=bag(p,m);
    vec3 alb; float gloss=.12, sss=0.;
    float dc=cake(p), ds=stand(p), dbr=berries(p), dtb=tableB(p), dst=straw(p), dlf=leaf(p);
    float best=min(min(min(dc,ds),min(dbr,dtb)),min(min(dst,dlf),db));
    if(best==db){ if(m>.5){ alb=vec3(.32,.33,.36); gloss=1.; } else { vec3 q=p-tip; float h=dot(q,normalize(AX)); alb=mix(vec3(.90,.87,.83),vec3(.55,.03,.09),step(abs(h-2.3),.2)+step(abs(h-2.72),.07)+step(abs(h-4.55),.16)); gloss=.08; sss=.1; } }
    else if(best==dbr||best==dtb){ alb=vec3(.40,.006,.045); gloss=.55; sss=.35; }
    else if(best==dst){ vec3 q=p-st.xyz; float c=cos(spin),sn=sin(spin); q.xz=mat2(c,-sn,sn,c)*q.xz; vec2 sd=vec2(atan(q.z,q.x)*3.3,q.y*5.2); sd.x+=step(1.,mod(sd.y,2.))*.5; vec2 cell=fract(sd)-.5; float seed=smoothstep(.2,.12,length(cell*vec2(1.,1.3)));
      alb=mix(vec3(.62,.012,.012),vec3(.85,.55,.08),seed); alb*=1.-.25*smoothstep(.34,.2,length(cell))*(1.-seed); gloss=.75; sss=.25; }
    else if(best==dlf){ alb=vec3(.06,.24,.035); gloss=.2; sss=.2; }
    else if(best==ds){ alb=p.y>.29?vec3(.75,.73,.72):vec3(.70,.66,.64); gloss=.6; }
    else { float r=length(p.xz); float hh=hmap(p.xz);
      if(r<4.99 && p.y>2.02){ float tone=texture(HM,p.xz/10.8+.5).g; alb = hh>.02 ? vec3(1.,.87,.64)*tone : vec3(.92,.70,.60); sss=.3; gloss=.16; }
      else { float wave=sin(atan(p.z,p.x)*46.-spin*46.)*.5+.5; alb=vec3(.88,.62,.58); alb=mix(alb,vec3(.52,.02,.07),smoothstep(.07,.03,abs(p.y-1.05-.06*sin((atan(p.z,p.x)-spin)*24.)))); alb*=.97+.05*sin(p.y*14.+2.*sin((atan(p.z,p.x)-spin)*5.)); sss=.2; }
    }
    float dif=clamp((dot(n,L)+sss)/(1.+sss),0.,1.);
    col=alb*(sunC*dif*mix(s,1.,sss*.25) + skyC*(.55+.45*n.y)*a + vec3(.16,.1,.08)*clamp(.6-.4*n.y,0.,1.)*a);
    vec3 rr=reflect(rd,n); col+=sunC*s*pow(max(dot(rr,L),0.),mix(8.,90.,gloss))*gloss*.55;
    col+=vec3(.9,.85,.9)*gloss*gloss*pow(1.-max(dot(n,-rd),0.),3.)*.45*a;
    if(best==db&&m>.5) col=alb*(skyC*.5)+mix(vec3(.55,.3,.3),vec3(1.1,1.12,1.2),smoothstep(-.3,.6,rr.y))*.55+sunC*pow(max(dot(rr,L),0.),50.)*1.4;
  } else {
    vec3 p=EYE+rd*tt;
    if(p.z>-10.5){ float s=shadow(p+vec3(0,.02,0)), a=ao(p,vec3(0,1,0)); vec3 alb=marble(p.xz);
      col=alb*(sunC*max(L.y,0.)*s*1.05+skyC*a*1.0); col+=vec3(.05)*pow(max(dot(reflect(rd,vec3(0,1,0)),L),0.),6.);
    } else { float tw=(-10.5-EYE.z)/rd.z; vec3 w=EYE+rd*tw;              // 浅粉的瓷砖墙
      vec2 g=vec2(w.x/2.6+.5*step(1.,mod(floor((w.y+1.5)/1.3),2.)), (w.y+1.5)/1.3); vec2 c=abs(fract(g)-.5); float grout=max(smoothstep(.47,.5,c.x),smoothstep(.44,.5,c.y));
      col=mix(vec3(.84,.34,.34),vec3(.86,.76,.72),grout)*(1.05+.35*exp(-abs(w.x+9.)/7.)) + vec3(.08)*smoothstep(.3,.45,.5-fract(g).y)*(1.-grout);
      col*=.78+.22*smoothstep(-1.5,.2,w.y); }
  }
  // 左边窗户斜进来的一道亮
  float band=smoothstep(.34,.0,abs((uv.x+.55)*.8+(uv.y-.2)*.55)); col*=1.+.09*band;
  o=vec4(col,1.);
}`;

let G, P1, P2, HM, F, NZ;
export default {
  w: W, h: H, fps: FPS, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '蛋糕', from: 0, to: DUR, what: '转台上一圈圈挤花、放果，最后放草莓', view: '全场、主角', hero: '蛋糕', cam: '固定，轻推', why: '俯看才看得出间距相等' }],
  events: [{ t: OUT.t0, what: '第一朵' }, { t: OUT.t0 + 17 * OUT.dt, what: '外圈合拢' }, { t: MID.t0, what: '落果' }, { t: IN.t0, what: '内圈' }, { t: STRAW, what: '草莓落下' }],
  async load() {
    turntable();
    G = gl(W, H); const { NOISE } = await import('/kit/gl.js'); NZ = G.noise3(NOISE, 96);
    P1 = G.program(HMAP); P2 = G.program(SHADER); HM = G.target(1024, 1024); F = G.target();
  },
  shutter: (t) => (t > 0.2 && t < 5.3 ? 8 : 1),
  draw(ctx, t) {
    const S = scene(t), g = G.g;
    g.disable(g.BLEND);
    g.useProgram(P1.p); g.uniform4fv(g.getUniformLocation(P1.p, 'rs[0]'), S.roses); G.pass(P1, HM, {});
    g.useProgram(P2.p); g.uniform4fv(g.getUniformLocation(P2.p, 'br[0]'), S.berries);
    G.pass(P2, F, { HM, Nz: NZ, st: S.straw, tip: S.tip, spin: -S.a, squeeze: S.squeeze, zoom: keys(t, [[0, 1.1], [4.6, 1.15, ease.glide], [5.6, 1.25, ease.glide]]) });
    G.finish(F, { t, exposure: 0.95, bloom: 0.06, cut: 1.4, vignette: 0.32, grain: 0.012 });
    ctx.drawImage(G.canvas, 0, 0);
  },
};
