// 107 鸟群与鱼群：俯看浅海。一群银蓝小鱼游过白沙，一支船桨插进水里，靠得近的先转身、一层层传开，
// 鱼群被劈成两股；桨抬走后两股绕回来，合成一个转圈的鱼环。分离、对齐、聚拢预先模拟好。
import { gl } from '/kit/gl.js';
import { seg, ease, keys, clamp, hash } from '/kit/lib.js';
const W = 1920, H = 1080, DUR = 6, N = 300, HIT = 1.75, LIFT = 3.15, PRE = 2.5, SPS = 48;

const FRAG = `uniform vec2 R,hitp; uniform float t; out vec4 o;
float h(vec2 p){uvec2 q=uvec2(ivec2(p)+9000);uint x=q.x*1597334677u^q.y*3812015801u;x*=2654435761u;x^=x>>16;return float(x&16777215u)/16777215.;}
vec2 h2(vec2 p){return vec2(h(p),h(p+57.));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=0.,s=.5;for(int i=0;i<5;i++){a+=s*vn(p);p=mat2(1.7,1.2,-1.2,1.7)*p;s*=.5;}return a;}
float caus(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 r=h2(i+g);r=.5+.42*sin(t*1.5+6.28*r);float d=length(g+r-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
// 沙底高度：沙纹加起伏
float sand(vec2 p){vec2 w=p+vec2(fbm(p/170.),fbm(p/170.+9.))*90.;return sin((w.y*.95+w.x*.38)/17.)*.5*smoothstep(.25,.6,fbm(p/300.+3.))+fbm(p/60.)*1.1+fbm(p/9.)*.16;}
void main(){
 vec2 P=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*(1920./R.x);
 // 水面波纹：桨入水后的圆环
 float a=t-${HIT}; vec2 d=P-hitp; float r=length(d); float ring=0.;
 if(a>0.){ for(int k=0;k<3;k++){float rr=(a-float(k)*.16)*430.; if(rr>0.) ring+=exp(-pow((r-rr)/13.,2.))*exp(-a*1.5)*(1.-float(k)*.22);} }
 vec2 Q=P+normalize(d+.001)*ring*16.+vec2(sin(P.y/55.+t*1.7),cos(P.x/70.+t*1.3))*2.6;
 float s0=sand(Q), sx=sand(Q+vec2(3,0))-s0, sy=sand(Q+vec2(0,3))-s0;
 float lit=clamp(.62-(sx+sy)*1.1,0.,1.);
 vec3 col=mix(vec3(.78,.70,.52),vec3(1.0,.95,.80),lit)*(.93+.12*vn(Q/3.));
 // 海草丛
 float g=smoothstep(.56,.70,fbm(Q/230.+vec2(4.,1.))*.8+fbm(Q/40.)*.28)*max(smoothstep(520.,0.,length((Q-vec2(150,980))*vec2(.8,1.))),smoothstep(480.,0.,length(Q-vec2(1500,40))));
 float blade=vn(vec2((Q.x+Q.y*.5+sin(Q.y/40.+t*2.)*8.)/7.,Q.y/34.));
 col=mix(col,mix(vec3(.14,.34,.20),vec3(.42,.60,.28),blade),smoothstep(.05,.5,g));
 // 几块礁石
 vec4 rk[7]=vec4[7](vec4(250,170,120,.2),vec4(400,235,62,.5),vec4(170,300,44,.9),vec4(1680,330,88,.4),vec4(1760,430,50,.7),vec4(520,960,66,.1),vec4(1090,90,40,.6));
 for(int i=0;i<7;i++){vec2 q=Q-rk[i].xy; float rr=rk[i].z*(1.+.34*(fbm(Q/34.+rk[i].w*9.)-.5)*2.);
   col*=1.-.34*smoothstep(rr*1.25,rr*.6,length(q-vec2(26,30)));
   float m=smoothstep(rr+2.,rr-2.,length(q)); if(m>0.){vec3 n=normalize(vec3(q/rr,sqrt(max(1.-dot(q,q)/(rr*rr),0.05))));
     float df=max(dot(n,normalize(vec3(-.55,-.62,.55))),0.);vec3 rc=mix(vec3(.42,.36,.34),vec3(.72,.46,.42),smoothstep(.45,.7,fbm(Q/14.)))*(.45+.8*df)*(.85+.3*vn(Q/5.));col=mix(col,rc,m);}}
 // 水色：左上角更深
 float depth=clamp(.52+.30*(1.-(P.x/1920.+P.y/1080.)*.5)+.22*(fbm(P/600.+2.)-.5),0.,1.);
 col=mix(col,col*vec3(.30,.93,.92)+vec3(.0,.10,.13),depth);
 // 水纹光斑
 vec2 cq=Q/118.+vec2(fbm(Q/210.+t*.12),fbm(Q/210.+5.-t*.10))*1.3;
 col+=vec3(.55,.72,.62)*pow(1.-smoothstep(0.,.22,caus(cq)),2.)*.25+vec3(.3,.5,.45)*pow(1.-smoothstep(0.,.3,caus(cq*1.9+7.)),3.)*.12;
 col+=vec3(.55,.62,.62)*ring*.8;
 vec2 uv=P/vec2(1920,1080)-.5;col*=1.-.16*dot(uv,uv)*2.;col+=(h(gl_FragCoord.xy+fract(t)*83.)-.5)*.012;
 o=vec4(col,1.);}`;

// 桨叶中心的位置和离水高度
const blade = (t) => keys(t, [[0, [1600, 930]], [1.1, [1500, 850]], [HIT, [1080, 540], ease.leave], [2.45, [1150, 640], ease.glide], [LIFT, [1330, 760], ease.move], [3.9, [1620, 950], ease.move], [DUR, [1640, 965]]]);
const lift = (t) => keys(t, [[0, 0.7], [1.15, 1], [HIT, 0, ease.leave], [LIFT - 0.25, 0], [LIFT + 0.35, 1, ease.move], [DUR, 0.8]]);

// ---------- 预模拟 ----------
let FR;
function simulate() {
  const P = Array.from({ length: N }, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / N) * 250; return { x: 330 + Math.cos(a) * r * 1.35, y: 640 + Math.sin(a) * r * 0.8, a: -0.3 + (hash(i, 1) - 0.5) * 0.8, v: 120, w: 0 }; });
  const steps = Math.ceil((DUR + PRE) * SPS) + 2; FR = new Float32Array(steps * N * 4);
  const dt = 1 / SPS;
  for (let s = 0; s < steps; s++) {
    const t = s * dt - PRE, [bx, by] = blade(t), wet = 1 - clamp(lift(t) * 3);
    const goal = keys(t, [[-PRE, [520, 660]], [0, [760, 610]], [1.6, [1080, 540]], [DUR, [1100, 530]]]);
    const next = P.map((f, i) => {
      let sx = 0, sy = 0, ax = 0, ay = 0, cx = 0, cy = 0, na = 0, nc = 0;
      for (let j = 0; j < N; j++) { if (j === i) continue; const g = P[j], dx = g.x - f.x, dy = g.y - f.y, d2 = dx * dx + dy * dy; if (d2 > 24000) continue; const d = Math.sqrt(d2) + 0.01;
        if (d < 56) { const k = (56 - d) / 56; sx -= (dx / d) * k; sy -= (dy / d) * k; } if (d2 < 9000) { ax += Math.cos(g.a); ay += Math.sin(g.a); na++; } cx += dx; cy += dy; nc++; }
      // 成环阶段放松聚拢、加强分离，鱼才能摊满一整圈
      const mill = seg(t, LIFT - 0.2, LIFT + 0.7);
      let X = sx * (2.6 + 1.6 * mill), Y = sy * (2.6 + 1.6 * mill);
      if (na) { X += (ax / na) * 1.15 * (1 - 0.6 * mill); Y += (ay / na) * 1.15 * (1 - 0.6 * mill); }
      if (nc) { X += (cx / nc) / 150 * (1 - 1.5 * mill); Y += (cy / nc) / 150 * (1 - 1.5 * mill); }
      let speed = 135 + 40 * hash(i, 2) + 110 * mill * hash(i, 8);
      if (mill < 1) { const gx = goal[0] - f.x, gy = goal[1] - f.y, gd = Math.hypot(gx, gy) + 0.01, k = clamp((gd - 90) / 260) * 1.1 * (1 - mill); X += (gx / gd) * k; Y += (gy / gd) * k; }
      if (mill > 0) { const mx = f.x - 900, my = f.y - 540, md = Math.hypot(mx, my) + 0.01, ring = 265 + 120 * (hash(i, 3) - 0.5), k = clamp((md - ring) / 90, -1, 1);
        X += mill * (-(my / md) * 2.1 - (mx / md) * k * 2.0); Y += mill * ((mx / md) * 2.1 - (my / md) * k * 2.0); speed += 90 * mill; }
      // 桨是一条线段：叶片到桨杆，离得越近躲得越急
      let flee = 0;
      if (wet > 0) { const ux = 1900 - bx, uy = 1160 - by, L = ux * ux + uy * uy, u = clamp(((f.x - bx) * ux + (f.y - by) * uy) / L, 0, 0.5), px = f.x - (bx + ux * u), py = f.y - (by + uy * u), d = Math.hypot(px, py) + 0.01;
        if (d < 300) { flee = wet * (1 - d / 300) ** 0.7; X += (px / d) * flee * 11; Y += (py / d) * flee * 11; } }
      // 边上往回拐
      X += clamp((180 - f.x) / 120) * 2 - clamp((f.x - 1740) / 120) * 2; Y += clamp((150 - f.y) / 120) * 2 - clamp((f.y - 930) / 120) * 2;
      let da = Math.atan2(Y, X) - f.a; da = Math.atan2(Math.sin(da), Math.cos(da));
      const rate = 2.6 + 9 * flee + 1.2 * mill, w = clamp(da * 6, -rate, rate);
      const v = f.v + (speed + 420 * flee - f.v) * Math.min(1, dt * (flee > 0 ? 9 : 2.2));
      const a = f.a + w * dt;
      return { x: f.x + Math.cos(a) * v * dt, y: f.y + Math.sin(a) * v * dt, a, v, w: f.w + (w - f.w) * 0.25 };
    });
    for (let i = 0; i < N; i++) { P[i] = next[i]; const k = (s * N + i) * 4; FR[k] = P[i].x; FR[k + 1] = P[i].y; FR[k + 2] = P[i].a; FR[k + 3] = P[i].w; }
  }
}
function fishAt(i, t) {
  const u = (t + PRE) * SPS, s = Math.floor(u), f = u - s, k = (s * N + i) * 4, m = k + N * 4;
  return [FR[k] + (FR[m] - FR[k]) * f, FR[k + 1] + (FR[m + 1] - FR[k + 1]) * f, FR[k + 2] + (FR[m + 2] - FR[k + 2]) * f, FR[k + 3] + (FR[m + 3] - FR[k + 3]) * f];
}

function fishPath(x, len, bend) {
  const h = len / 2, wd = len * 0.135;
  x.beginPath(); x.moveTo(h, 0);
  x.bezierCurveTo(h * 0.55, -wd, -h * 0.1, -wd, -h * 0.62, -wd * 0.25 + bend * 0.5);
  x.lineTo(-h, -wd * 0.95 + bend); x.lineTo(-h * 0.82, bend); x.lineTo(-h, wd * 0.95 + bend);
  x.lineTo(-h * 0.62, wd * 0.25 + bend * 0.5);
  x.bezierCurveTo(-h * 0.1, wd, h * 0.55, wd, h, 0); x.closePath();
}

function oar(x, t, shadow) {
  const [bx, by] = blade(t), l = lift(t);
  const off = shadow ? [30 + 70 * l, 40 + 90 * l] : [0, 0], s = shadow ? 1 : 1 + 0.16 * l;
  const ex = 2000, ey = 1190, a = Math.atan2(ey - by, ex - bx), L = Math.hypot(ex - bx, ey - by);
  x.save(); x.translate(bx + off[0], by + off[1]); x.rotate(a); x.scale(s, s);
  const wood = (c1, c2) => { if (shadow) return 'rgba(8,60,62,.42)'; const g = x.createLinearGradient(0, -70, 0, 70); g.addColorStop(0, c1); g.addColorStop(1, c2); return g; };
  x.fillStyle = wood('#e6b06a', '#8a5426'); x.beginPath(); x.roundRect(80, -17, L, 34, 17); x.fill();
  x.fillStyle = wood('#f0bd74', '#9a5e2a'); x.beginPath(); x.moveTo(-150, 0); x.bezierCurveTo(-150, -62, -96, -74, -10, -62); x.quadraticCurveTo(80, -46, 150, -17); x.lineTo(150, 17); x.quadraticCurveTo(80, 46, -10, 62); x.bezierCurveTo(-96, 74, -150, 62, -150, 0); x.fill();
  if (!shadow) {
    x.strokeStyle = 'rgba(90,48,18,.45)'; x.lineWidth = 3; for (const k of [-30, -12, 10, 30]) { x.beginPath(); x.moveTo(-132, k); x.quadraticCurveTo(0, k * 1.25, 140, k * 0.3); x.stroke(); }
    x.fillStyle = '#d8402c'; x.beginPath(); x.moveTo(-150, 0); x.bezierCurveTo(-150, -62, -100, -73, -62, -69); x.lineTo(-62, 69); x.bezierCurveTo(-100, 73, -150, 62, -150, 0); x.fill();
    // 在水下时蒙一层水色
    const wet = 1 - clamp(l * 2.5); if (wet > 0) { x.fillStyle = `rgba(30,170,170,${0.36 * wet})`; x.beginPath(); x.ellipse(-20, 0, 150, 70, 0, 0, 7); x.fill(); }
  }
  x.restore();
}

// 船舷一角
function boat(x, t, shadow) {
  const bob = Math.sin(t * 2.1) * 5, off = shadow ? [70, 90] : [0, bob];
  x.save(); x.translate(off[0], off[1]);
  const hull = () => { x.beginPath(); x.moveTo(1480, 1180); x.bezierCurveTo(1540, 1000, 1690, 880, 1990, 790); x.lineTo(1990, 1180); x.closePath(); };
  hull(); if (shadow) { x.fillStyle = 'rgba(8,60,62,.42)'; x.fill(); x.restore(); return; }
  let g = x.createLinearGradient(1500, 900, 1900, 1150); g.addColorStop(0, '#c98d4c'); g.addColorStop(1, '#6e421f'); x.fillStyle = g; x.fill();
  x.save(); hull(); x.clip(); x.strokeStyle = 'rgba(60,32,12,.55)'; x.lineWidth = 5; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(1480 + i * 62, 1180); x.bezierCurveTo(1540 + i * 55, 1010 + i * 34, 1690 + i * 42, 890 + i * 40, 1990, 790 + i * 62); x.stroke(); } x.restore();
  x.strokeStyle = '#f2e4c6'; x.lineWidth = 26; x.beginPath(); x.moveTo(1480, 1180); x.bezierCurveTo(1540, 1000, 1690, 880, 1990, 790); x.stroke();
  x.strokeStyle = '#2f7f9a'; x.lineWidth = 9; x.beginPath(); x.moveTo(1506, 1184); x.bezierCurveTo(1564, 1014, 1708, 900, 1990, 814); x.stroke();
  x.restore();
}

let G, P, SH;
export default {
  w: W, h: H, fps: 24, dur: DUR, kind: '一个世界走到底',
  shots: [{ id: '桨下的鱼群', from: 0, to: DUR, what: '鱼群游过白沙，桨入水把它劈开，两股绕回来合成鱼环', hero: '三百条小鱼', cam: '定机俯拍', why: '一个扰动让群体行为一层层传开' }],
  events: [{ t: HIT, what: '桨入水，鱼群炸开' }, { t: LIFT, what: '抬桨' }, { t: 4.4, what: '合成鱼环' }],
  async load() {
    G = gl(W, H); P = G.program(FRAG); simulate();
    SH = document.createElement('canvas'); SH.width = W; SH.height = H;
  },
  shutter: () => 3,
  draw(x, t) {
    G.pass(P, null, { t, hitp: blade(HIT) }); x.drawImage(G.canvas, 0, 0, W, H);
    const fish = [];
    for (let i = 0; i < N; i++) { const f = fishAt(i, t); fish.push({ i, x: f[0], y: f[1], a: f[2], w: f[3], len: 40 + 24 * hash(i, 4) ** 2, depth: hash(i, 5) }); }
    fish.sort((p, q) => p.depth - q.depth);
    const bend = (f) => Math.sin(t * (15 + 3 * hash(f.i, 6)) + f.i * 2.1) * f.len * 0.085 - f.w * 1.2;
    // 影子投在沙上
    const s = SH.getContext('2d'); s.clearRect(0, 0, W, H); s.fillStyle = 'rgba(6,58,62,.50)';
    for (const f of fish) { s.save(); s.translate(f.x + 30 + 26 * (1 - f.depth), f.y + 40 + 34 * (1 - f.depth)); s.rotate(f.a); fishPath(s, f.len * 0.95, bend(f)); s.fill(); s.restore(); }
    oar(s, t, true); boat(s, t, true);
    x.save(); x.filter = 'blur(5px)'; x.drawImage(SH, 0, 0); x.restore();
    for (const f of fish) {
      const flash = clamp((Math.abs(f.w) - 1.6) / 4.5);
      x.save(); x.translate(f.x, f.y); x.rotate(f.a);
      fishPath(x, f.len, bend(f));
      // 急转时身子一侧翻出银肚皮
      const d = f.depth, mix = (a, b) => a.map((v, k) => Math.round(v + (b[k] - v) * flash));
      x.fillStyle = `rgb(${mix([26 + 30 * d, 72 + 40 * d, 118 + 34 * d], [236, 252, 255])})`; x.fill();
      x.strokeStyle = `rgba(215,245,255,${0.55 + 0.4 * flash})`; x.lineWidth = f.len * 0.055; x.lineCap = 'round'; x.beginPath(); x.moveTo(f.len * 0.34, f.len * 0.05 * (f.w > 0 ? -1 : 1)); x.quadraticCurveTo(0, f.len * 0.075 * (f.w > 0 ? -1 : 1), -f.len * 0.28, bend(f) * 0.3); x.stroke();
      x.fillStyle = 'rgba(8,30,52,.9)'; for (const k of [-1, 1]) { x.beginPath(); x.arc(f.len * 0.34, k * f.len * 0.055, f.len * 0.032, 0, 7); x.fill(); }
      x.restore();
    }
    oar(x, t, false); boat(x, t, false);
    // 入水和出水的水花
    for (const [t0, n] of [[HIT, 90], [LIFT + 0.02, 40]]) {
      const a = t - t0; if (a < 0 || a > 0.7) continue; const [bx, by] = blade(t0);
      for (let i = 0; i < n; i++) { const an = hash(i, t0 * 7) * 6.283, v = 140 + 520 * hash(i, 3, t0), d = v * (1 - Math.exp(-a * 4)) / 4;
        x.fillStyle = `rgba(240,253,255,${(1 - a / 0.7) * 0.95})`; x.beginPath(); x.arc(bx - 40 + Math.cos(an) * d, by - 20 + Math.sin(an) * d * 0.8 - 130 * a * (1 - a / 0.7) * hash(i, 9), (3 + 9 * hash(i, 8)) * (1 - a * 0.9), 0, 7); x.fill(); }
    }
    // 桨上滴下的水
    if (t > LIFT + 0.1 && t < LIFT + 1.1) for (let i = 0; i < 14; i++) { const k = ((t - LIFT) * 2.2 + hash(i, 12)) % 1, [bx, by] = blade(t - k * 0.3); x.fillStyle = `rgba(240,253,255,${0.9 * (1 - k)})`; x.beginPath(); x.arc(bx - 90 + 180 * hash(i, 13), by - 40 + 80 * hash(i, 14) + 90 * k * k, 6 * (1 - k * 0.6), 0, 7); x.fill(); }
  },
};
