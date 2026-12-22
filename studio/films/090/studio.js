// 显卡棚拍：场景用距离场写（map），材质和背景各一个函数；软影、角落变暗、反射、景深、运动模糊靠每帧多次采样
import { gl, lens, NOISE } from '/kit/gl.js';

const LIB = `
uniform vec2 R; uniform vec3 eye,cX,cY,cZ; uniform float foc,aper,focus,T,farT,stepK; uniform int Z;
uniform vec4 J; uniform vec2 K; uniform vec3 sunDir,sunCol,sunSize,ambUp,ambDn,fillDir,fillCol,rimDir,rimCol;
uniform vec4 P[128]; uniform sampler3D N3; out vec4 o;
struct Mat{vec3 alb; float rough; float metal; float spec; vec3 emit;};
Mat mk(vec3 a,float rough){return Mat(a,rough,0.,1.,vec3(0));}
vec3 lin(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
vec3 lin(int r,int g,int b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){return texture(N3,p/8.).r;}
float fbm(vec3 p){return vn(p)*.55+vn(p*2.13+3.1)*.3+vn(p*4.7+7.7)*.15;}
float sdS(vec3 p,float r){return length(p)-r;}
float sdB(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float sdE(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float sdCap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float sdCone(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}
float sdCyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r+e,abs(p.y)-h+e);return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float sdTor(vec3 p,float R0,float r){return length(vec2(length(p.xz)-R0,p.y))-r;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
`;

const MAIN = `
vec3 nrm(vec3 p,float e){vec3 n=vec3(0);for(int i=Z;i<4;i++){vec3 k=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);n+=k*map(p+k*e).x;}return normalize(n);}
vec2 march(vec3 ro,vec3 rd,float tmin,float tmax,int steps){float t=tmin;for(int i=Z;i<steps;i++){vec2 h=map(ro+rd*t);if(h.x<.00035*t+.00015)return vec2(t,h.y);t+=h.x*stepK;if(t>tmax)break;}return vec2(-1.,-1.);}
float shadow(vec3 ro,vec3 rd){float res=1.,t=.006;for(int i=Z;i<90;i++){float h=map(ro+rd*t).x;if(h<.0004)return 0.;res=min(res,28.*h/t);t+=clamp(h*stepK,.006,1.2);if(t>farT*.6)break;}return clamp(res,0.,1.);}
float ao(vec3 p,vec3 n){float s=0.,w=1.;for(int i=Z;i<5;i++){float h=.015+.075*float(i);s+=(h-map(p+n*h*aoK).x/aoK)*w;w*=.75;}return clamp(1.-2.4*s,0.,1.);}
vec3 jit(vec3 d,vec2 u,float r){vec3 a=normalize(cross(d,abs(d.y)<.9?vec3(0,1,0):vec3(1,0,0))),b=cross(d,a);float q=sqrt(u.x)*r,f=u.y*6.2832;return normalize(d+(a*cos(f)+b*sin(f))*q);}
vec3 direct(Mat m,vec3 p,vec3 n,vec3 v,vec3 L,float sh,float occ){
 float nl=max(dot(n,L),0.); vec3 F0=mix(vec3(.04)*m.spec,m.alb,m.metal), dif=m.alb*(1.-m.metal);
 vec3 H=normalize(L+v); float a=max(m.rough*m.rough,.02), nh=max(dot(n,H),0.), D=a*a/(3.14159*pow(nh*nh*(a*a-1.)+1.,2.));
 vec3 F=F0+(1.-F0)*pow(1.-max(dot(H,v),0.),5.);
 vec3 c=(dif+F*min(D*.25,40.))*sunCol*nl*sh;
 vec3 amb=mix(ambDn,ambUp,n.y*.5+.5); c+=dif*amb*occ;
 c+=dif*fillCol*max(dot(n,fillDir)*.7+.3,0.)*(.4+.6*occ);
 float fr=pow(1.-max(dot(n,v),0.),3.); c+=rimCol*fr*max(dot(n,rimDir),0.)*occ*(.3+dif);
 c+=m.alb*m.metal*amb*.15*occ;
 return c+m.emit; }
void main(){
 vec2 h=vec2(h21(gl_FragCoord.xy),h21(gl_FragCoord.yx+17.3));
 vec2 uv=(gl_FragCoord.xy+fract(J.xy+h)-.5-.5*R)/(R.y*.5);
 vec3 rd=normalize(cZ*foc+cX*uv.x+cY*uv.y); vec3 fp=eye+rd*(focus/dot(rd,cZ));
 vec2 lz=fract(J.zw+h.yx); float q=sqrt(lz.x)*aper, f=lz.y*6.2832; vec3 ro=eye+(cX*cos(f)+cY*sin(f))*q; rd=normalize(fp-ro);
 vec3 col; vec2 hit=march(ro,rd,.02,farT,STEPS);
 if(hit.x<0.) col=background(rd);
 else{
  vec3 p=ro+rd*hit.x, n=nrm(p,max(.0006,.0003*hit.x)), v=-rd;
  Mat m=material(hit.y,p,n);
  vec3 L=jit(sunDir,fract(K+h),sunSize.x);
  float sh=dot(n,L)>0.?shadow(p+n*.003,L):0., occ=ao(p,n);
  col=direct(m,p,n,v,L,sh,occ);
  if(m.metal>0.01||m.rough<.55){
   vec3 r=reflect(rd,n); r=jit(r,fract(K.yx+h.yx*1.7),m.rough*m.rough*1.4); if(dot(r,n)<.03) r=normalize(r+n*(.06-dot(r,n)));
   vec3 env; vec2 h2=march(p+n*.004,r,.01,farT*.5,90);
   if(h2.x<0.) env=background(r);
   else{vec3 p2=p+n*.004+r*h2.x, n2=nrm(p2,.002); Mat m2=material(h2.y,p2,n2); env=direct(m2,p2,n2,-r,sunDir,max(dot(n2,sunDir),0.)>0.?.8:0.,.8);}
   vec3 F0=mix(vec3(.04)*m.spec,m.alb,m.metal); vec3 F=F0+(max(vec3(1.-m.rough),F0)-F0)*pow(1.-max(dot(n,v),0.),5.);
   col+=env*F*mix(1.,occ,.7)*(1.-m.rough*.6);
  }
  col=atmos(col,hit.x,rd);
 }
 o=vec4(min(col,vec3(30.)),1); }`;

const POST = `uniform sampler2D A; uniform vec2 R; uniform float ex,vg,gr,sat,T,con; out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 u=gl_FragCoord.xy/R,q=u-.5;vec3 c=textureLod(A,u,0.).rgb*ex;
 vec3 bl=vec3(0);float jt=h(gl_FragCoord.xy)*6.2832;for(int i=0;i<40;i++){float a=float(i)*2.39996+jt,r=(2.+float(i))/R.y;vec3 s=textureLod(A,u+vec2(cos(a)*R.y/R.x,sin(a))*r,0.).rgb*ex;bl+=min(max(s-1.35,0.),vec3(4.))*(1.-float(i)/42.);} c+=bl/20.*.3;
 c=mix(c,c*c*(3.-2.*min(c,vec3(1.))),con);
 vec3 k=vec3(.72); c=mix(c,k+(1.-k)*(1.-exp(-(c-k)/(1.-k))),step(k,c));
 float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,sat),0.);
 c=pow(c,vec3(1./2.2)); c*=1.-vg*dot(q,q); c+=(h(gl_FragCoord.xy+fract(T)*917.)-.5)*gr; o=vec4(c,1);}`;

const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const fr = (x) => x - Math.floor(x);

export function studio(W, H, { scene, fps = 24, samples = 32, shutter = 0.5, steps = 200, stepK = 0.9, farT = 60, aoK = 1 }) {
  const G = gl(W, H), g = G.g, acc = G.target(), N3 = G.noise3(NOISE, 64);
  const src = LIB + `#define STEPS ${steps}\nconst float aoK=float(${aoK});\n` + scene + MAIN;
  const prog = G.program(src); const post = G.program(POST);
  // frame(t) 给出这一刻的机位、灯光和动画数据
  function shoot(ctx, t, frame, look = {}) {
    g.bindFramebuffer(g.FRAMEBUFFER, acc.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    const n = look.samples || samples;
    for (let i = 0; i < n; i++) {
      const ti = t + (fr((i + 0.5) * 0.6180339887) - 0.5) * (shutter / fps), F = frame(ti), L = lens(F.eye, F.at, F.fov);
      if (F.roll) { const c = Math.cos(F.roll), n2 = Math.sin(F.roll), a = L.cX, b = L.cY; L.cX = a.map((v, k) => v * c + b[k] * n2); L.cY = b.map((v, k) => v * c - a[k] * n2); }   // 手持的侧倾
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.blendColor(0, 0, 0, 0);
      G.pass(prog, acc, {
        eye: L.cP, cX: L.cX, cY: L.cY, cZ: L.cZ, foc: L.foc, aper: F.aper || 0, focus: F.focus || Math.hypot(...F.at.map((v, k) => v - F.eye[k])),
        T: ti, farT, stepK, Z: 0, J: [fr(i * 0.7548776662), fr(i * 0.5698402909), fr(i * 0.8191725134), fr(i * 0.6710436067)], K: [fr(i * 0.5497004779), fr(i * 0.4301597090)],
        sunDir: norm(F.sunDir), sunCol: F.sunCol, sunSize: [F.sunSize ?? 0.05, 0, 0], ambUp: F.ambUp, ambDn: F.ambDn,
        fillDir: norm(F.fillDir || [1, 0.3, 0.5]), fillCol: F.fillCol || [0, 0, 0], rimDir: norm(F.rimDir || [0, 0.5, -1]), rimCol: F.rimCol || [0, 0, 0], N3,
      }, () => {
        if (F.P && prog.u['P[0]']) { const a = new Float32Array(512); a.set(F.P.flat()); g.uniform4fv(prog.u['P[0]'].at, a); }
        g.drawArrays(g.TRIANGLES, 0, 3);
      });
      if (i % 6 === 5) g.finish();
    }
    g.disable(g.BLEND);
    // 累加完取平均
    G.pass(post, null, { A: acc, ex: (look.exposure ?? 1) / n, vg: look.vignette ?? 0.25, gr: look.grain ?? 0.01, sat: look.sat ?? 1.05, T: t, con: look.contrast ?? 0.12 });
    ctx.drawImage(G.canvas, 0, 0);
  }
  return { shoot, G };
}
