// 光线步进的公用底座。各条把这个文件拷进自己的文件夹，只写场景：map、material、background、env、sunDir/sunCol/skyCol/gndCol。
// 抗锯齿和运动模糊靠 kit 的 shutter：每个分帧 T 不同，射线在像素里抖动的位置也不同，平均后边缘就干净了。
import { gl } from '/kit/gl.js';

const HEAD = `
uniform vec4 VP; uniform vec3 RO, TA; uniform float FOV, T, ROLL; uniform sampler2D TX; uniform int ZI; out vec4 o;
struct Mt { vec3 a; float r; float m; float s; vec3 e; };
Mt mt(vec3 a, float r){ return Mt(a, r, 0., 1., vec3(0)); }
float h11(float p){ p = fract(p*.1031); p *= p+33.33; p *= p+p; return fract(p); }
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float h31(vec3 p){ p = fract(p*.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vn(vec3 p){ vec3 i=floor(p), f=fract(p), u=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),u.x), mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),u.x), u.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),u.x), mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),u.x), u.y), u.z); }
float fbm3(vec3 p){ return vn(p)*.55 + vn(p*2.1+7.)*.3 + vn(p*4.3+13.)*.15; }
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
float sdSphere(vec3 p, float r){ return length(p)-r; }
float sdBox(vec3 p, vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
float sdRBox(vec3 p, vec3 b, float r){ return sdBox(p, b-r)-r; }
float sdCyl(vec3 p, float r, float h){ vec2 d=vec2(length(p.xz)-r, abs(p.y)-h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float sdRCyl(vec3 p, float r, float h, float e){ vec2 d=vec2(length(p.xz)-r+e, abs(p.y)-h+e); return min(max(d.x,d.y),0.)+length(max(d,0.))-e; }
float sdCap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
float sdTor(vec3 p, float R, float r){ return length(vec2(length(p.xz)-R, p.y))-r; }
float sdEll(vec3 p, vec3 r){ float k0=length(p/r), k1=length(p/(r*r)); return k0*(k0-1.)/k1; }
float smin(float a, float b, float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float smax(float a, float b, float k){ return -smin(-a,-b,k); }
void U(inout vec2 r, float d, float id){ if(d<r.x) r=vec2(d,id); }
vec2 map(vec3 p); vec2 march(vec3 ro, vec3 rd, out float t); vec3 shade(vec3 ro, vec3 rd, float t, float id); vec3 normalAt(vec3 p, float e);
`;

const MAIN = `
vec3 normalAt(vec3 p, float e){ vec3 n=vec3(0); for(int i=ZI;i<4;i++){ vec3 k=2.*vec3(((i+3)>>1)&1, (i>>1)&1, i&1)-1.; n+=k*map(p+k*e).x; } return normalize(n); }
float shadow(vec3 ro, vec3 rd){ float res=1., t=.02; for(int i=ZI;i<SHSTEPS;i++){ float h=map(ro+rd*t).x; res=min(res, SHK*h/t); t+=clamp(h,.012,.35); if(res<.002||t>SHFAR) break; } res=clamp(res,0.,1.); return res*res*(3.-2.*res); }
float occl(vec3 p, vec3 n){ float o=0., s=1.; for(int i=ZI+1;i<=5;i++){ float h=AOR*float(i)/5.; o+=(h-map(p+n*h).x)*s; s*=.7; } return clamp(1.-o*1.6/AOR*.45,0.,1.); }
vec2 march(vec3 ro, vec3 rd, out float t){
  t=0.; float id=-1.;
  for(int i=ZI;i<STEPS;i++){ vec2 h=map(ro+rd*t); if(abs(h.x)<.0004*(1.+t)){ id=h.y; break; } t+=h.x*STEPK; if(t>FAR) break; if(i==STEPS-1 && h.x<.02) id=h.y; }
  return vec2(t,id);
}
vec3 shade(vec3 ro, vec3 rd, float t, float id){
  vec3 p=ro+rd*t, n=normalAt(p, .0006*(1.+t*.3));
  Mt m=material(id, p, n);
  vec3 L=sunDir(), sc=sunCol();
  float nl=dot(n,L), dif=max(nl,0.); float sh = dif>0. ? shadow(p+n*.004, L) : 0.; float ao=occl(p,n);
  vec3 amb = mix(gndCol(), skyCol(), .5+.5*n.y)*ao + gndCol()*max(dot(n, normalize(vec3(-L.x,0.,-L.z))),0.)*.25*ao;
  vec3 col = m.a*(1.-m.m)*(sc*dif*sh + amb);
  vec3 F0 = mix(vec3(.04*m.s), m.a, m.m);
  float fr = pow(1.-max(dot(n,-rd),0.),5.);
  float sp = exp2(10.*(1.-m.r)+1.);
  vec3 H=normalize(L-rd);
  col += (F0+(1.-F0)*pow(1.-max(dot(H,-rd),0.),5.)) * pow(max(dot(n,H),0.),sp)*(sp+8.)/25. * sc*dif*sh*min(m.s,1.);
  col += env(reflect(rd,n), p) * (F0 + (1.-F0)*fr*min(m.s,1.)) * (1.-m.r)*(1.-m.r) * mix(1.,ao,.7);
  col += m.a*m.m*amb*m.r;
  col += m.e;
  return col;
}
vec3 tone(vec3 c){ float k=max(c.r,max(c.g,c.b)); if(k>.72){ float n=.72+.28*(1.-exp(-(k-.72)/.28)); c*=n/k; c=mix(c, vec3(n), smoothstep(1.2,4.,k)*.7); } return pow(max(c,0.),vec3(1./2.2)); }
void main(){
  vec2 jit = vec2(fract(T*1373.13), fract(T*2741.77+.37)) - .5;
  vec2 q = (gl_FragCoord.xy + jit - VP.xy)/VP.zw;
  vec2 uv = (q*2.-1.)*vec2(VP.z/VP.w, 1.);
  uv = rot(ROLL)*uv;
  vec3 f=normalize(TA-RO), r=normalize(cross(f, vec3(0,1,1e-4))), u=cross(r,f);
  float fl = 1./tan(radians(FOV)*.5);
  vec3 rd=normalize(r*uv.x + u*uv.y + f*fl);
  vec3 ro=RO, d=rd, col, front, p0; float id0=-1., t0=1e5; vec3 d0=rd;
  for(int b=ZI;b<2;b++){                 // 第二圈只给半透明的东西用
    float t; vec2 h=march(ro, d, t);
    col = h.y<0. ? background(ro, d) : shade(ro, d, t, h.y);
    if(b==0){ front=col; if(h.y>=0.){ id0=h.y; t0=t; p0=RO+rd*t; } vec3 ro2, d2; if(h.y<0. || !through(h.y, p0, rd, ro2, d2)) break; ro=ro2; d=d2; }
    else front = blend(front, col, p0, rd);
  }
  col = finalColor(front, RO, rd, t0, id0, q);
  col = tone(col);
  col += (h21(gl_FragCoord.xy+fract(T)*91.7)-.5)/200.;
  o = vec4(col,1.);
}`;

export function ray(W, H, scene, { steps = 130, stepk = 0.9, far = 60, shsteps = 40, shk = 9, shfar = 12, aor = 0.35, finalColor = false, through = false } = {}) {
  const G = gl(W, H), g = G.g;
  const f = (x) => (Number.isInteger(x) ? x + '.' : String(x));
  const defs = `#define STEPS ${steps}\n#define STEPK ${f(stepk)}\n#define FAR ${f(far)}\n#define SHSTEPS ${shsteps}\n#define SHK ${f(shk)}\n#define SHFAR ${f(shfar)}\n#define AOR ${f(aor)}\n`;
  const fin = finalColor ? '' : '\nvec3 finalColor(vec3 c, vec3 ro, vec3 rd, float t, float id, vec2 q){ return c; }\n';
  const thr = through ? '' : '\nbool through(float id, vec3 p, vec3 rd, out vec3 ro2, out vec3 d2){ return false; }\nvec3 blend(vec3 a, vec3 b, vec3 p, vec3 rd){ return a; }\n';
  const prog = G.program(defs + HEAD + scene + fin + thr + MAIN);
  // 画布交给着色器当贴图（带 mipmap）
  const texture = (canvas) => {
    const tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, canvas); g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    return { tex, kind: g.TEXTURE_2D };
  };
  // rect 用画布坐标（左上角原点）。vars 是数和 2～4 维向量，arrays 是 vec4 数组（Float32Array）
  const view = (rect, vars, arrays = {}, clip = rect) => {   // clip：只画这一块，机位仍按 rect
    const [x, y, w, h] = rect, vp = [x, H - y - h, w, h];
    G.pass(prog, null, { VP: vp, ROLL: 0, ZI: 0, ...vars }, () => {
      for (const [k, v] of Object.entries(arrays)) g.uniform4fv(g.getUniformLocation(prog.p, k + '[0]'), v);
      g.enable(g.SCISSOR_TEST); g.scissor(Math.floor(clip[0]), Math.floor(H - clip[1] - clip[3]), Math.ceil(clip[2]), Math.ceil(clip[3]));
      g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.SCISSOR_TEST);
    });
  };
  return { G, canvas: G.canvas, view, texture };
}
