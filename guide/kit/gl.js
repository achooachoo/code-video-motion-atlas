// 用显卡画三维和特效：自己写片元着色器，画完贴回主画布。不依赖任何三维库。
// const g = gl(1920, 1080); const p = g.program(片元代码); g.pass(p, 目标或 null, { 变量 }); ctx.drawImage(g.canvas, 0, 0)
const VERT = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}';
const HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler3D;precision highp sampler2D;\n';

// 三维噪声贴图的配方：const N = g.noise3(NOISE, 128)。取出来 r 是云雾状，g 是一团一团，b 是更细的团
export const NOISE = `
uniform float n, z; out vec4 o;
// pcg：Jarzynski 和 Olano 的 pcg3d，MIT，见 第三方来源.md
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h3(ivec3 c,int m){c=(c%m+m)%m;return vec3(pcg(uvec3(c)+uvec3(m*7)))/4294967295.;}
float per(vec3 p,int m){p*=float(m);ivec3 i=ivec3(floor(p));vec3 f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);float r=0.;
 for(int k=0;k<8;k++){ivec3 c=ivec3(k&1,(k>>1)&1,k>>2);vec3 g=h3(i+c,m)*2.-1.;vec3 w=mix(1.-u,u,vec3(c));r+=w.x*w.y*w.z*dot(normalize(g),f-vec3(c));}return r;}
float wor(vec3 p,int m){p*=float(m);ivec3 i=ivec3(floor(p));vec3 f=fract(p);float d=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){ivec3 k=ivec3(a,b,c);vec3 r=vec3(k)+h3(i+k,m)-f;d=min(d,dot(r,r));}return 1.-sqrt(d);}
void main(){vec3 p=vec3(gl_FragCoord.xy/n,z);
 float a=0.,s=.5;int m=4;for(int k=0;k<5;k++){a+=s*per(p,m);s*=.55;m*=2;}
 float w=wor(p,4)*.6+wor(p,8)*.27+wor(p,16)*.13, w2=wor(p,12)*.6+wor(p,24)*.4;
 o=vec4(clamp(a*.9+.5,0.,1.),clamp(w,0.,1.),clamp(w2,0.,1.),1.);}`;
// 机位：站在 eye，看向 at，fov 是竖直视角（度）。cP 位置，cX 右，cY 上，cZ 前，foc 焦距
export const lens = (eye, at, fov = 35) => {
  const n = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const cZ = n(at.map((v, i) => v - eye[i])), cX = n(x(cZ, [0, 1, 1e-5])); return { cP: eye, cX, cY: x(cX, cZ), cZ, foc: 1 / Math.tan((fov * Math.PI) / 360) };
};
const BRIGHT = `uniform sampler2D A; uniform vec2 R; uniform float cut; out vec4 o; void main(){vec2 u=gl_FragCoord.xy/R,e=1./R;vec3 c=vec3(0);for(int i=-1;i<2;i+=2)for(int j=-1;j<2;j+=2)c+=min(textureLod(A,u+e*vec2(i,j)*.5,0.).rgb,vec3(16.));c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(cut,cut*2.4,l),1.);}`;
const BLUR = `uniform sampler2D A; uniform vec2 R,D; out vec4 o; void main(){vec2 u=gl_FragCoord.xy/R;vec3 c=vec3(0);float s=0.;for(int i=-12;i<=12;i++){float w=exp(-float(i*i)/50.);c+=textureLod(A,u+D*float(i)/R,0.).rgb*w;s+=w;}o=vec4(c/s,1.);}`;
const POST = `uniform sampler2D A,B,C; uniform vec2 R; uniform float T,ex,fade,bl,vg,gr; out vec4 o; float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
// aces：Stephen Hill 的拟合，MIT，见 第三方来源.md
vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);vec3 v=a*x;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(b*v,0.,1.);}
void main(){vec2 u=gl_FragCoord.xy/R,q=u-.5;vec3 c=textureLod(A,u,0.).rgb+(textureLod(B,u,0.).rgb+textureLod(C,u,0.).rgb)*bl;c*=ex*(1.-vg*dot(q,q));c=pow(aces(c),vec3(1./2.2));o=vec4((c+(h(gl_FragCoord.xy+fract(T)*917.)-.5)*gr)*fade,1.);}`;

export function gl(w, h) {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  const g = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!g) throw Error('这台机器的 Chrome 没有 WebGL2');
  g.getExtension('EXT_color_buffer_float'); g.getExtension('OES_texture_float_linear');
  const empty = g.createVertexArray(); g.bindVertexArray(empty);
  const compile = (type, src) => {
    const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s);
    if (!g.getShaderParameter(s, g.COMPILE_STATUS)) { const log = g.getShaderInfoLog(s), at = +(/0:(\d+)/.exec(log)?.[1] || 1); throw Error('着色器写错了：' + log + '\n' + src.split('\n').map((l, i) => `${i + 1 === at ? '→' : ' '} ${l}`).slice(Math.max(0, at - 3), at + 1).join('\n')); }
    return s;
  };
  const program = (frag, vert = VERT) => {
    const p = g.createProgram(); g.attachShader(p, compile(g.VERTEX_SHADER, vert)); g.attachShader(p, compile(g.FRAGMENT_SHADER, HEAD + frag)); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i); u[a.name] = { at: g.getUniformLocation(p, a.name), type: a.type }; }
    return { p, u };
  };
  // 半精度浮点画布：亮度可以超过 1，辉光和调色才有东西可用
  const target = (tw = w, th = h) => {
    const tex = g.createTexture(), fb = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, tex); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA16F, tw, th);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tex, 0);
    return { tex, fb, w: tw, h: th, kind: g.TEXTURE_2D };
  };
  const use = (prog, vars) => {
    g.useProgram(prog.p); let unit = 0;
    for (const [k, v] of Object.entries(vars)) {
      const u = prog.u[k]; if (!u) continue;
      if (v.tex) { g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(v.kind, v.tex); g.uniform1i(u.at, unit++); }
      else if (typeof v === 'number') u.type === g.INT ? g.uniform1i(u.at, v) : g.uniform1f(u.at, v);
      else if (v.length === 16) g.uniformMatrix4fv(u.at, false, v);
      else g['uniform' + v.length + 'fv'](u.at, v);
    }
  };
  const pass = (prog, to, vars = {}, draw) => {
    g.bindFramebuffer(g.FRAMEBUFFER, to ? to.fb : null); g.viewport(0, 0, to ? to.w : w, to ? to.h : h);
    use(prog, { R: [to ? to.w : w, to ? to.h : h], ...vars });
    draw ? draw(g) : g.drawArrays(g.TRIANGLES, 0, 3);
  };
  // 三维噪声：无缝重复，一次算好反复取，比每步现算快得多
  const noise3 = (frag, n) => {
    const p = program(frag), tex = g.createTexture(), fb = g.createFramebuffer(); g.bindTexture(g.TEXTURE_3D, tex); g.texStorage3D(g.TEXTURE_3D, 1, g.RGBA8, n, n, n);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.REPEAT], [g.TEXTURE_WRAP_T, g.REPEAT], [g.TEXTURE_WRAP_R, g.REPEAT]]) g.texParameteri(g.TEXTURE_3D, k, v);
    g.bindFramebuffer(g.FRAMEBUFFER, fb); g.viewport(0, 0, n, n);
    for (let z = 0; z < n; z++) { g.framebufferTextureLayer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, tex, 0, z); use(p, { n, z: (z + 0.5) / n }); g.drawArrays(g.TRIANGLES, 0, 3); }
    return { tex, kind: g.TEXTURE_3D };
  };
  // 把一张画布或图片交给着色器用（例如匾额上的字）
  const image = (src) => {
    const tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    return { tex, kind: g.TEXTURE_2D };
  };
  // 收尾：亮处发光、电影调色、暗角、颗粒，画到 g.canvas。from 是画好的 target()，里面的亮度可以超过 1
  let F;
  const finish = (from, { t = 0, exposure = 1, bloom = 0.2, cut = 1, vignette = 0.6, grain = 0.02, fade = 1 } = {}) => {
    F ||= { bright: program(BRIGHT), blur: program(BLUR), post: program(POST), a: target(w >> 2, h >> 2), b: target(w >> 2, h >> 2), c: target(w >> 4, h >> 4), d: target(w >> 4, h >> 4) };
    g.bindVertexArray(empty); for (const k of [g.BLEND, g.DEPTH_TEST, g.CULL_FACE]) g.disable(k);
    pass(F.bright, F.a, { A: from, cut }); pass(F.blur, F.b, { A: F.a, D: [1, 0] }); pass(F.blur, F.a, { A: F.b, D: [0, 1] }); pass(F.blur, F.d, { A: F.a, D: [1, 0] }); pass(F.blur, F.c, { A: F.d, D: [0, 1] });
    pass(F.post, null, { A: from, B: F.a, C: F.c, T: t, ex: exposure, fade, bl: bloom, vg: vignette, gr: grain });
  };
  return { canvas, g, empty, image, program, target, pass, noise3, finish };
}
