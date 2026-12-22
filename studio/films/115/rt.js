// 小型追光框架：场景着色器给出 map() 和 shade()，这里负责相机、景深、抗锯齿、运动模糊和叠帧。
import { gl, lens } from '/kit/gl.js';
import { keys, clamp } from '/kit/lib.js';

const HEAD = `
uniform vec2 R; uniform vec3 cP,cX,cY,cZ; uniform float foc,focus,aper,k,N,T; out vec4 o;
const float PI=3.14159265;
float h11(float p){ p=fract(p*.1031); p*=p+33.33; return fract(p*(p+p)); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*.55+vn(p*2.13+7.1)*.3+vn(p*4.7+3.3)*.15; }
vec2 r2(float n, vec2 b){ return fract(b+n*vec2(.7548776662,.5698402909)); }
vec3 sphereDir(vec2 u){ float z=u.x*2.-1., a=u.y*2.*PI, s=sqrt(max(0.,1.-z*z)); return vec3(cos(a)*s,sin(a)*s,z); }
mat2 rot2(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
float sdBox(vec3 p, vec3 b, float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float sdCap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
float sdCyl(vec3 p, float r, float h, float rr){ vec2 d=vec2(length(p.xz)-r+rr, abs(p.y)-h+rr); return min(max(d.x,d.y),0.)+length(max(d,0.))-rr; }
vec2 U(vec2 a, vec2 b){ return a.x<b.x?a:b; }
vec2 J1,J2,J3;
vec2 map(vec3 p);
float march(vec3 ro, vec3 rd, float tmax, out float id){
  float t=.002; for(int i=0;i<520;i++){ vec2 h=map(ro+rd*t); if(h.x<.00025*t){ id=h.y; return t; } t+=h.x; if(t>tmax) break; } id=-1.; return -1.; }
vec3 nrm(vec3 p){ vec2 e=vec2(.0007,-.0007); return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x); }
float sun(vec3 p, vec3 n, vec3 L, float soft){ vec3 l=normalize(L+sphereDir(J2)*soft); float t=.004; for(int i=0;i<80;i++){ float h=map(p+n*.0015+l*t).x; if(h<.0002) return 0.; t+=max(h,.003); if(t>3.) break; } return 1.; }
float occ(vec3 p, vec3 n, float len){ vec3 d=normalize(n+sphereDir(J3)*.999); float t=.004; for(int i=0;i<20;i++){ float h=map(p+n*.001+d*t).x; if(h<.0002) return 0.; t+=max(h,.004); if(t>len) break; } return 1.; }
float spec(vec3 n, vec3 v, vec3 L, float rough){ float s=2./max(rough*rough*rough,.0008); return pow(max(dot(n,normalize(L+v)),0.),s)*min(s+2.,600.)/8.; }
`;
const MAIN = `
void main(){
  vec2 px=gl_FragCoord.xy, base=vec2(h21(px),h21(px+19.19));
  vec2 j=r2(k,base), l=r2(k,base.yx+.37); J1=r2(k,fract(base*3.71+.5)); J2=r2(k,fract(base*7.13)); J3=r2(k,fract(base*5.31+.21));
  vec2 u=((px+j-.5)*2.-R)/R.y; vec3 rd=normalize(cX*u.x+cY*u.y+cZ*foc);
  vec3 fp=cP+rd*(focus/dot(rd,cZ)); float a=l.y*2.*PI; vec3 ro=cP+(cX*cos(a)+cY*sin(a))*sqrt(l.x)*aper; rd=normalize(fp-ro);
  o=vec4(min(shade(ro,rd),vec3(12.))/N,1./N);
}`;

export function rtFilm({ dur, frag, camera, finish = {}, samples = 32, ...rest }) {
  const W = 1920, H = 1080, FPS = 24; let G, prog, buf;
  return {
    w: W, h: H, fps: FPS, dur, ...rest,
    async load() { G = gl(W, H); prog = G.program(HEAD + frag + MAIN); buf = G.target(); },
    draw(ctx, t) {
      for (let k = 0; k < samples; k++) {
        const tt = clamp(t + ((k + 0.5) / samples - 0.5) * 0.5 / FPS, 0, dur), c = camera(tt), L = lens(c.eye, c.at, c.fov);
        G.pass(prog, buf, { ...L, focus: c.focus || Math.hypot(...c.at.map((v, i) => v - c.eye[i])), aper: c.aper ?? 0.006, k, N: samples, T: tt }, (g) => {
          if (k === 0) { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); }
          g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.BLEND);
        });
      }
      G.finish(buf, { t, exposure: 1, bloom: 0.08, cut: 1.6, vignette: 0.22, grain: 0.012, ...finish });
      ctx.drawImage(G.canvas, 0, 0);
    },
  };
}
// 关键帧机位：[秒, eye, at, fov]
export const path = (K) => (t) => ({ eye: keys(t, K.map((k) => [k[0], k[1]])), at: keys(t, K.map((k) => [k[0], k[2]])), fov: keys(t, K.map((k) => [k[0], k[3]])) });
