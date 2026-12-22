// 光线步进小引擎。每条片子给一段场景着色器（map、material、env）和一个按时间给参数的函数。
// 引擎管：抗锯齿、运动模糊、虚化（多个子样本叠加）、法线、遮蔽、软影子、一次镜面反射、飞屑粒子、调色。
import { gl, lens, NOISE } from '/kit/gl.js';

const HEAD = `
uniform vec2 R; uniform vec3 cP,cX,cY,cZ; uniform float foc,T,depthOnly,weight,focus,ap,maxT,stepK,aoR,shK; uniform vec2 jitter,lensXY;
uniform vec4 U[96]; uniform sampler3D N; uniform sampler2D TX; out vec4 o;
uniform vec3 LD,KEY,SKYC,GNDC,FILLD,FILLC;
struct Mat{ vec3 alb; float rough; float f0; float metal; vec3 emit; float sss; float refl; };
Mat M(vec3 a,float r){ return Mat(a,r,.04,0.,vec3(0),0.,0.); }
float n3(vec3 p){ return texture(N,p).r; }
float h12(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.-2.*f); return mix(mix(h12(i),h12(i+vec2(1,0)),u.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),u.x),u.y); }
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
float sdS(vec3 p,float r){ return length(p)-r; }
float sdE(vec3 p,vec3 r){ float k0=length(p/r), k1=length(p/(r*r)); return k0*(k0-1.)/k1; }
float sdB(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float sdCap(vec3 p,vec3 a,vec3 b,float r){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
float sdCyl(vec3 p,float r,float h,float e){ vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e; return min(max(d.x,d.y),0.)+length(max(d,0.))-e; }
float sdTor(vec3 p,float R_,float r){ return length(vec2(length(p.xz)-R_,p.y))-r; }
float sdCone(vec3 p,vec3 a,vec3 b,float r1,float r2){ vec3 ba=b-a; float l2=dot(ba,ba), rr=r1-r2, a2=l2-rr*rr, il2=1./l2; vec3 pa=p-a; float y=dot(pa,ba), z=y-l2; vec3 q=pa*l2-ba*y; float x2=dot(q,q), y2=y*y*l2, z2=z*z*l2, k=sign(rr)*rr*rr*x2; if(sign(z)*a2*z2>k) return sqrt(x2+z2)*il2-r2; if(sign(y)*a2*y2<k) return sqrt(x2+y2)*il2-r1; return (sqrt(x2*a2*il2)+y*rr)*il2-r1; }
vec2 U2(vec2 a,vec2 b){ return a.x<b.x?a:b; }
`;

const MAIN = `
vec3 shade(vec3 p,vec3 rd,Mat m,vec3 n,float ao,float sh){
  vec3 V=-rd; float NL=max(dot(n,LD),0.), NV=max(dot(n,V),1e-4);
  vec3 F0=mix(vec3(m.f0),m.alb,m.metal), H=normalize(LD+V); float NH=max(dot(n,H),0.), VH=max(dot(V,H),0.);
  float a=max(m.rough*m.rough,.004), d=NH*NH*(a*a-1.)+1., D=a*a/(3.1416*d*d), k=a*.5;
  float vis=1./(4.*(NL*(1.-k)+k)*(NV*(1.-k)+k));
  vec3 F=F0+(1.-F0)*pow(1.-VH,5.);
  vec3 diff=m.alb*(1.-m.metal);
  float wrap=max((dot(n,LD)+.55)/1.55,0.);
  vec3 c=KEY*(diff*mix(NL,wrap,m.sss)*mix(1.,sh,1.-m.sss*.35) + min(D*vis*F,vec3(25.))*NL*sh);
  c+=diff*mix(GNDC,SKYC,n.y*.5+.5)*ao;
  c+=diff*FILLC*max(dot(n,FILLD),0.)*ao;
  vec3 Fa=F0+(max(vec3(1.-m.rough),F0)-F0)*pow(1.-NV,5.);
  vec3 r=reflect(rd,n);
  c+=env(normalize(mix(r,n,m.rough*m.rough)),m.rough)*Fa*mix(1.,ao,.8)*(1.-m.rough*.65)*(1.-m.refl);
  return c+m.emit; }
void main(){
  vec2 u=((gl_FragCoord.xy+jitter)*2.-R)/R.y;
  vec3 ro=cP, rd=normalize(cX*u.x+cY*u.y+cZ*foc);
  if(depthOnly<.5){ vec3 F=ro+rd*(focus/dot(rd,cZ)); ro+=cX*lensXY.x*ap+cY*lensXY.y*ap; rd=normalize(F-ro); }
  vec3 col=vec3(0); float tput=1.;
  for(int b=0;b<2;b++){
    float t=0.; float id=-1.;
    for(int i=0;i<200;i++){ vec2 h=map(ro+rd*t); if(h.x<.00035*(t+.3)){ id=h.y; break; } t+=h.x*stepK; if(t>maxT) break; }
    if(depthOnly>.5){ o=vec4(id<0.?1e4:t,0,0,1); return; }
    if(id<0.){ col+=tput*env(rd,0.); break; }
    vec3 p=ro+rd*t; vec3 n=vec3(0,1,0), ns=vec3(0); float occ=0., sc=1.; float e=.00045*(t+.4);
    for(int i=0;i<9;i++){ vec3 off; float d=0.;
      if(i<4){ off=vec3((i==0||i==3)?1.:-1., (i==2||i==3)?1.:-1., (i==1||i==3)?1.:-1.); off*=e; }
      else { float k=float(i-3); d=aoR*(.04+k*k*.04); off=n*d; }
      float m=map(p+off).x;
      if(i<4){ ns+=sign(off)*m; if(i==3) n=normalize(ns); }
      else { occ+=max(d-m,0.)/d*sc; sc*=.75; } }
    float ao=clamp(1.-occ*.32,0.,1.);
    float sh=1.; { float s=aoR*.12; for(int i=0;i<56;i++){ float h=map(p+n*e*3.+LD*s).x; sh=min(sh,shK*h/s); s+=clamp(h,aoR*.06,aoR*1.6); if(sh<.004||s>maxT*.6) break; } sh=smoothstep(0.,1.,clamp(sh,0.,1.)); }
    sh*=sunMask(p);   // 窗框投下的光斑（场景里定义）
    Mat m=material(id,p,n,rd);
    vec3 c=atmos(shade(p,rd,m,n,ao,sh),rd,t);
    if(m.refl>0.&&b==0){ col+=c*(1.-m.refl); tput=m.refl; ro=p+n*e*6.; rd=reflect(rd,n); continue; }
    col+=tput*c; break; }
  o=vec4(min(col,vec3(30.))*weight,weight); }`;

const PVERT = `#version 300 es
precision highp float; layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec4 c;
uniform vec3 cP,cX,cY,cZ; uniform float foc,focus,blurK; uniform vec2 R; out vec2 uv; out float al; out float len_; out float dist; out vec3 tint;
void main(){ vec3 q=a.xyz-cP, q0=b.xyz-cP; float z=dot(q,cZ), z0=dot(q0,cZ); if(z<.05||z0<.05){ gl_Position=vec4(2.,2.,2.,1.); return; }
  vec2 s=vec2(dot(q,cX),dot(q,cY))*foc/z*R.y*.5, s0=vec2(dot(q0,cX),dot(q0,cY))*foc/z0*R.y*.5; vec2 d=s-s0; float l=length(d); vec2 dir=l>.01?d/l:vec2(1,0), nor=vec2(-dir.y,dir.x);
  float blur=abs(z-focus)*blurK; float core=a.w*foc/z*R.y*.5; float r=core+1.+blur*.6;
  vec2 k=vec2((gl_VertexID&1)*2-1,(gl_VertexID&2)-1); vec2 pos=(s+s0)*.5+dir*k.x*(l*.5+r)+nor*k.y*r;
  uv=vec2(k.x*(l*.5+r),k.y*r)/r; len_=l*.5/r; al=b.w*min(1.,1.7*r/(r+l*.5))*clamp((core+1.)/(r*.8),.2,1.); dist=length(q); tint=c.rgb;
  gl_Position=vec4(pos/(R*.5),0.,1.); }`;
const PFRAG = `in vec2 uv; in float al; in float len_; in float dist; in vec3 tint; uniform sampler2D D; uniform vec2 R; out vec4 o;
void main(){ float x=max(abs(uv.x)-len_,0.); float r=length(vec2(x,uv.y)); if(r>1.) discard; if(dist>texture(D,gl_FragCoord.xy/R).r+.02) discard;
  float a=al*smoothstep(1.,.4,r); o=vec4(tint*a,a); }`;

const R2 = (i) => [((0.5 + i * 0.7548776662) % 1) - 0.5, ((0.5 + i * 0.5698402909) % 1) - 0.5];
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };

// opts: { W, H, fps, scene, samples, light, finish, params(t), particles(t, cam), texture() }
export function engine(opts) {
  const { W = 1920, H = 1080, fps = 24 } = opts;
  let G, scene, flake, buf, depth, N3, TX, vao, vbo, locU, U;
  const light = { LD: [-0.5, 0.7, 0.4], KEY: [3, 2.8, 2.6], SKYC: [0.45, 0.55, 0.7], GNDC: [0.3, 0.26, 0.22], FILLD: [0, 0, 1], FILLC: [0, 0, 0], maxT: 40, stepK: 0.9, aoR: 0.2, shK: 10 };
  const vars = (t) => {
    const p = opts.params(t), L = { ...light, ...opts.light, ...p.light };
    U.fill(0); (p.U || []).forEach((v, i) => U.set(v, i * 4));
    return { p, v: { ...lens(p.eye, p.at, p.fov), ...L, LD: norm(L.LD), FILLD: norm(L.FILLD), T: t, focus: p.focus ?? Math.hypot(...p.at.map((q, i) => q - p.eye[i])), ap: p.ap || 0, N: N3, ...(TX ? { TX } : {}) } };
  };
  const setU = (g) => g.uniform4fv(locU, U);
  return {
    async load() {
      G = gl(W, H); const g = G.g;
      U = new Float32Array(96 * 4);
      scene = G.program(HEAD + opts.scene + MAIN); locU = g.getUniformLocation(scene.p, 'U[0]');
      flake = G.program(PFRAG, PVERT); N3 = G.noise3(NOISE, 128); buf = G.target(); depth = G.target();
      vao = g.createVertexArray(); vbo = g.createBuffer(); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, vbo);
      for (let i = 0; i < 3; i++) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, g.FLOAT, false, 48, i * 16); g.vertexAttribDivisor(i, 1); }
      g.bindVertexArray(G.empty);
      if (opts.texture) TX = G.image(await opts.texture());
    },
    draw(ctx, t) {
      const g = G.g, SAMPLES = opts.samples || 24;
      g.bindVertexArray(G.empty);
      g.bindFramebuffer(g.FRAMEBUFFER, buf.fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      for (let s = 0; s < SAMPLES; s++) {
        const ts = Math.max(0, t + ((s + 0.5) / SAMPLES - 0.5) * (0.5 / fps)), { v } = vars(ts);
        const a = s * 2.39996, r = Math.sqrt((((s * 7) % SAMPLES) + 0.5) / SAMPLES);
        G.pass(scene, buf, { ...v, depthOnly: 0, weight: 1 / SAMPLES, jitter: R2(s), lensXY: [r * Math.cos(a), r * Math.sin(a)] },
          (gg) => { setU(gg); gg.enable(gg.BLEND); gg.blendFunc(gg.ONE, gg.ONE); gg.drawArrays(gg.TRIANGLES, 0, 3); gg.disable(gg.BLEND); });
        if (s % 4 === 3) g.finish(); // 别让显卡一口气排太多活
      }
      const { v, p } = vars(t);
      if (opts.particles) {
        G.pass(scene, depth, { ...v, depthOnly: 1, weight: 1, ap: 0, jitter: [0, 0], lensXY: [0, 0] }, (gg) => { setU(gg); gg.drawArrays(gg.TRIANGLES, 0, 3); });
        const list = opts.particles(t, p);
        if (list.length) {
          const arr = new Float32Array(list.length * 12);
          list.forEach((q, i) => arr.set([q.p[0], q.p[1], q.p[2], q.size, q.q[0], q.q[1], q.q[2], q.a, q.c[0], q.c[1], q.c[2], 0], i * 12));
          g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, vbo); g.bufferData(g.ARRAY_BUFFER, arr, g.DYNAMIC_DRAW);
          G.pass(flake, buf, { ...v, D: depth, blurK: p.blurK ?? 0 }, () => { g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, list.length); g.disable(g.BLEND); });
          g.bindVertexArray(G.empty);
        }
      }
      G.finish(buf, { t, exposure: 1, bloom: 0.08, cut: 1.6, vignette: 0.25, grain: 0.008, ...opts.finish, ...p.finish });
      ctx.drawImage(G.canvas, 0, 0);
    },
  };
}
