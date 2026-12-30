// محرك تجربة «المَيلة» (WebGL2): منقول كما هو من مشروع الدار على Rork (بناء 2026-12-30).
import { stories as e, moments as t } from "./stories.js";
import {
  fullTrack as n,
  leanAt as r,
  nowAt as i,
  person as a,
  fullPause as o,
  hintAt as s,
  spline as c,
  scenes as l,
  smooth as u,
  fullVerses as d,
  pressure as f,
} from "./core.js";
import { i as p, n as m, r as h, t as g } from "./logo.js";
var _ = `uniform sampler2D uNoise;`,
  v = `uniform float uTall; uniform vec4 uView;
vec4 place(vec2 p){ vec2 q=(p-uView.xy)*uView.z; return vec4(q.x*uView.w,-q.y*uTall,0.,1.); }`,
  y = `#version 300 es
layout(location=0) in vec4 aPos; layout(location=1) in vec4 aPen; layout(location=2) in vec3 aInk; ${v}
out vec2 vWorld; out vec4 vPen; out vec3 vInk;
void main(){
  float reach = aPen.y*1.35+2.5/uView.z;
  vec2 p = aPos.xy + vec2(-aPos.w,aPos.z)*aPen.x*reach;
  vWorld = p; vPen = vec4(aPen.x*reach, aPen.yzw); vInk = aInk; gl_Position = place(p);
}`,
  b = `#version 300 es
precision highp float; ${_}
in vec2 vWorld; in vec4 vPen; in vec3 vInk; out vec4 o;
void main(){
  float side = abs(vPen.x), w = max(vPen.y,.01), dry = clamp(vInk.x,0.,1.);
  float q = min(vPen.z,vPen.w); float nose = q<w ? w-q : 0.;
  float d = length(vec2(side,nose))/w;
  vec3 soak = texture(uNoise, vWorld*.0035).rgb; float grain = texture(uNoise, vWorld*.017).g;
  float rough = min(1., 13./w);
  d += (grain-.5)*.30*rough + (soak.r-.5)*.26*rough;
  float aa = max(fwidth(vPen.x)/w,.02)*1.1;
  float body = 1.-smoothstep(1.-aa,1.+aa,d);
  float hair = texture(uNoise, vec2(vPen.z*.0011, vPen.x/w*.21+.37)).b*.7 + grain*.3;
  float gap = smoothstep(dry*1.05-.32, dry*1.05+.02, hair+(1.-min(side/w,1.))*.16);
  float wet = exp(-vPen.w*.0065);
  gap = mix(gap,1.,wet*.8);
  float pool = .74+.52*(soak.r-.42)+.2*smoothstep(.45,.95,d)+.2*wet;
  pool += vInk.z*smoothstep(-.1,.85,-vPen.x/w)*.5;
  o = vec4(body*gap*clamp(pool,0.,1.25)*vInk.y*.8, body*wet*vInk.y, 0., 1.);
}`,
  x = `#version 300 es
layout(location=0) in vec4 aPos; layout(location=1) in vec4 aInk; ${v}
out vec2 vWorld; out vec2 vUv; out vec4 vInk;
void main(){ vWorld=aPos.xy; vUv=aPos.zw; vInk=aInk; gl_Position=place(aPos.xy); }`,
  S = `#version 300 es
precision highp float; ${_}
in vec2 vWorld; in vec2 vUv; in vec4 vInk; out vec4 o;
void main(){
  vec4 n = texture(uNoise, vWorld*.0035); float grain = texture(uNoise, vWorld*.017).g; float ink;
  if(vInk.y<.5){
    // the reed pen's dot, softened until it can be a head
    vec2 p = abs(vUv); float d = mix(length(vUv), (p.x+p.y)*.80, .3) + (n.r-.5)*.10+(grain-.5)*.08;
    float aa = fwidth(vUv.x)+.012; ink = (1.-smoothstep(.80-aa,.80+aa,d))*(.76+.5*(n.r-.42)+.18*smoothstep(.42,.78,d));
    ink += vInk.w*smoothstep(-.1,.7,-vUv.x)*.3*step(.3,ink);
    o = vec4(ink*vInk.x*.8, ink*vInk.z*vInk.x, 0., 1.);
  } else {
    float r = length(vUv), d = r+(n.r-.5)*.5+(grain-.5)*.1;
    ink = (1.-smoothstep(.1,.96,d))*(.6+.5*n.r)*(1.-smoothstep(.8,.99,r));
    o = vec4(ink*vInk.x, 0., 0., 1.);
  }
}`,
  C = `#version 300 es
layout(location=0) in vec2 aPos; uniform vec4 uBox; ${v} out vec2 vUv; out vec2 vWorld;
void main(){ vUv=aPos; vWorld=uBox.xy+aPos*uBox.zw; gl_Position=place(vWorld); }`,
  w = `#version 300 es
precision highp float; ${_}
uniform sampler2D uMask, uWhen; uniform float uClock; in vec2 vUv; in vec2 vWorld; out vec4 o;
void main(){
  float n = texture(uNoise, vWorld*.0035).r, grain = texture(uNoise, vWorld*.017).g;
  vec2 bleed = (vec2(grain, texture(uNoise, vWorld*.017+.5).g)-.5)*.0016;
  float mask = texture(uMask, vUv+bleed).a, back = uClock-texture(uWhen, vUv).r-(n-.5)*.05;
  float here = smoothstep(0.,.05,back), wet = exp(-max(back,0.)*1.5);
  o = vec4(mask*here*clamp(.80+.55*(n-.45)+.16*(grain-.5)+.16*wet,0.,1.)*.8, mask*here*wet, 0., 1.);
}`,
  T = `#version 300 es
layout(location=0) in vec2 aPos; out vec2 vUv; void main(){ vUv=aPos; gl_Position=vec4(aPos*2.-1.,0.,1.); }`,
  E = `#version 300 es
precision highp float; ${_}
uniform sampler2D uInk; uniform vec4 uView, uSun, uShade; uniform vec2 uGround, uSize, uHull[10]; uniform float uDpr, uSky; in vec2 vUv; out vec4 o;
const vec3 PAPER=vec3(.953,.937,.918), INK=vec3(.314,.173,.380), LAV=vec3(.769,.686,.808);
float relief(vec2 p){ vec4 a=texture(uNoise,p*.0011); vec4 b=texture(uNoise,p*.0043+.31); return a.a*.55+b.a*.45+b.g*.25; }
float hull(vec2 p){
  float d = dot(p-uHull[0],p-uHull[0]), s = 1.;
  for(int i=0,j=10-1;i<10;j=i,i++){
    vec2 e=uHull[j]-uHull[i], w=p-uHull[i]; vec2 b=w-e*clamp(dot(w,e)/max(dot(e,e),.001),0.,1.); d=min(d,dot(b,b));
    bvec3 c=bvec3(p.y>=uHull[i].y,p.y<uHull[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s=-s;
  }
  return s*sqrt(d);
}
void main(){
  // the ground stands at 760 in every drawing, wherever and however large it is on the page
  vec2 px = vec2(vUv.x-.5,.5-vUv.y)*uSize; vec2 p = uView.xy+px/(uView.z*uDpr); float gy = (p.y-uGround.x)/uGround.y+760.;
  float e = 1.6; float h = relief(p); float hx = relief(p+vec2(e,0.)), hy = relief(p+vec2(0.,e));
  float shade = clamp(((h-hx)+(h-hy))*1.05,-.12,.12); float cloud = texture(uNoise,p*.00037).r-.5;
  vec2 c = vUv-.5; float vig = 1.-dot(c,c)*.10;
  vec3 ground = PAPER*(1.+shade*.36+cloud*.035)*vig;
  float w1 = textureLod(uNoise,p*.0009,2.4).r-.5, w2 = textureLod(uNoise,p*.0031,2.6).r-.5, w3 = texture(uNoise,p*.017).g-.5;
  // a thin wash everywhere the sun is not: the light is the paper itself
  float far = distance(p,uSun.xy), disc = far+w1*16.+w2*9.;
  float sky = (.30+.66*w1+.2*w2)*smoothstep(90.,900.,far)*(1.-.72*smoothstep(720.,900.,gy));
  float ring = exp(-max(disc-uSun.w,0.)/92.)*(.62+.5*w1+.3*w2)*smoothstep(-5.,9.,disc-uSun.w);
  float bare = (1.-smoothstep(-5.,9.,disc-uSun.w))*uSun.z;
  float wash = max(sky*uSky,0.)+ring*.72*uSun.z;
  ground *= exp(log(LAV/PAPER)*clamp(wash,0.,1.3));
  ground = mix(ground, vec3(1.,.988,.962)*(1.+shade*.25), max(bare*.9, uSun.z*.34*exp(-far/330.)));
  // the shade: poured from the body down to the ground, soft where it falls far
  if(uShade.x>.004){
    float sd = hull(p)+w1*46.+w2*20.+w3*5.;
    float away = clamp(abs(p.x-uHull[0].x)/520.,0.,1.), soft = mix(9.,44.,away);
    float in_ = 1.-smoothstep(-soft,soft*.35,sd);
    float low = smoothstep(250.,760.,gy);
    float air = in_*(.36+.60*low+.9*w1*.5+.30*w2) + in_*.22*(1.-smoothstep(0.,26.,abs(sd+soft*.6)));
    vec2 m = vec2((uHull[0].x+uShade.y)*.5, uGround.x+8.*uGround.y); float rx = abs(uShade.y-uHull[0].x)*.5+34.;
    float pd = length((p-m)/vec2(rx,30.))+w1*.5+w2*.3+w3*.1;
    float pool = (1.-smoothstep(.55,1.12,pd))*smoothstep(20.,120.,rx);
    air *= 1.-smoothstep(756.,772.,gy+w2*10.);
    float dens = clamp(max(air,pool*1.05)*(1.+uShade.z*.42),0.,1.7)*uShade.x;
    ground *= exp(log(LAV/PAPER)*dens*1.12);
  }
  vec2 t = 1.35*uDpr/uSize; vec4 k = texture(uInk,vUv);
  float l=texture(uInk,vUv-vec2(t.x,0.)).r, r=texture(uInk,vUv+vec2(t.x,0.)).r, d=texture(uInk,vUv-vec2(0.,t.y)).r, u=texture(uInk,vUv+vec2(0.,t.y)).r;
  float ink = k.r*1.25, edge = clamp(k.r-(l+r+d+u)*.25,0.,1.);
  ink = clamp(ink+edge*.26+shade*k.r*.6,0.,1.3);
  vec3 col = ground*exp(log(INK/PAPER)*ink*1.04);
  vec2 g = vec2(r-l,u-d); vec3 nor = normalize(vec3(-g*1.6,1.)); float shine = pow(max(dot(nor,normalize(vec3(-.42,.55,.72))),0.),26.);
  col += shine*k.g*k.r*.46;
  col += (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  o = vec4(col,1.);
}`;
function D(e, t, n) {
  let r = e.createProgram();
  for (let [i, a] of [
    [e.VERTEX_SHADER, t],
    [e.FRAGMENT_SHADER, n],
  ]) {
    let t = e.createShader(i);
    if (!t) throw Error(`shader`);
    if (
      (e.shaderSource(t, a),
      e.compileShader(t),
      !e.getShaderParameter(t, e.COMPILE_STATUS) && !e.isContextLost())
    )
      throw Error(e.getShaderInfoLog(t) ?? `shader`);
    e.attachShader(r, t);
  }
  if ((e.linkProgram(r), !e.getProgramParameter(r, e.LINK_STATUS) && !e.isContextLost()))
    throw Error(e.getProgramInfoLog(r) ?? `program`);
  let i = new Map();
  return {
    use: () => e.useProgram(r),
    at: (t) => (i.has(t) || i.set(t, e.getUniformLocation(r, t)), i.get(t) ?? null),
  };
}
function O() {
  let e = 7,
    t = () => ((e = (e * 16807) % 2147483647), e / 2147483647),
    n = (e, n) => {
      let r = new Float32Array(262144),
        i = 0.5,
        a = 0;
      for (let o = 0, s = e; o < n; o++, s *= 2, i *= 0.52) {
        let e = Float32Array.from({ length: s * s }, t);
        a += i;
        for (let t = 0; t < 512; t++) {
          let n = (t / 512) * s,
            a = Math.floor(n),
            o = (n - a) ** 2 * (3 - 2 * (n - a));
          for (let n = 0; n < 512; n++) {
            let c = (n / 512) * s,
              l = Math.floor(c),
              u = (c - l) ** 2 * (3 - 2 * (c - l)),
              [d, f] = [a * s, ((a + 1) % s) * s],
              p = (l + 1) % s,
              m = e[d + l] + (e[d + p] - e[d + l]) * u;
            r[t * 512 + n] += i * (m + (e[f + l] + (e[f + p] - e[f + l]) * u - m) * o);
          }
        }
      }
      return r.map((e) => Math.min(1, Math.max(0, (e / a - 0.5) * 1.55 + 0.5)));
    },
    [r, i, a] = [n(5, 5), n(64, 3), n(24, 3)],
    o = document.createElement(`canvas`);
  o.width = o.height = 512;
  let s = o.getContext(`2d`);
  if (!s) return null;
  ((s.fillStyle = `#808080`), s.fillRect(0, 0, 512, 512));
  for (let e = 0; e < 520; e++) {
    let [e, n, r, i] = [t() * 512, t() * 512, t() * Math.PI, 12 + t() * 46],
      a = (t() - 0.5) * 16;
    ((s.strokeStyle = t() > 0.5 ? `rgba(255,255,255,.17)` : `rgba(0,0,0,.13)`),
      (s.lineWidth = 0.7 + t() * 1.3));
    for (let t of [-512, 0, 512])
      for (let o of [-512, 0, 512])
        (s.beginPath(),
          s.moveTo(e + t, n + o),
          s.quadraticCurveTo(
            e + t + (Math.cos(r) * i) / 2 - Math.sin(r) * a,
            n + o + (Math.sin(r) * i) / 2 + Math.cos(r) * a,
            e + t + Math.cos(r) * i,
            n + o + Math.sin(r) * i,
          ),
          s.stroke());
  }
  let c = s.getImageData(0, 0, 512, 512).data,
    l = new ImageData(512, 512);
  for (let e = 0; e < 262144; e++) l.data.set([r[e] * 255, i[e] * 255, a[e] * 255, c[e * 4]], e * 4);
  return l;
}
var k = class {
    canvas;
    gl;
    pen;
    dot;
    word;
    page;
    noise;
    whenMap;
    logo;
    target = null;
    box;
    pens;
    dots;
    size = { w: 0, h: 0, dpr: 1 };
    constructor(e) {
      this.canvas = e;
      let t = e.getContext(`webgl2`, {
        alpha: !1,
        antialias: !1,
        depth: !1,
        powerPreference: `high-performance`,
      });
      if (!t) throw Error(`webgl2`);
      ((this.gl = t),
        (this.pen = D(t, y, b)),
        (this.dot = D(t, x, S)),
        (this.word = D(t, C, w)),
        (this.page = D(t, T, E)),
        t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1),
        (this.noise = this.texture(t.REPEAT, !0)));
      let n = O();
      (n && t.texImage2D(t.TEXTURE_2D, 0, t.RGBA8, t.RGBA, t.UNSIGNED_BYTE, n),
        t.generateMipmap(t.TEXTURE_2D),
        (this.logo = this.texture(t.CLAMP_TO_EDGE, !0)),
        t.texImage2D(t.TEXTURE_2D, 0, t.RGBA8, t.RGBA, t.UNSIGNED_BYTE, p()),
        t.generateMipmap(t.TEXTURE_2D));
      let r = h();
      ((this.whenMap = this.texture(t.CLAMP_TO_EDGE, !1)),
        t.texImage2D(t.TEXTURE_2D, 0, t.R16F, r.w, r.h, 0, t.RED, t.FLOAT, r.data),
        (this.box = this.mesh([2])),
        t.bufferData(t.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), t.STATIC_DRAW),
        (this.pens = this.mesh([4, 4, 3])),
        (this.dots = this.mesh([4, 4])));
    }
    texture(e, t) {
      let n = this.gl,
        r = n.createTexture();
      return (
        n.bindTexture(n.TEXTURE_2D, r),
        n.texParameteri(n.TEXTURE_2D, n.TEXTURE_WRAP_S, e),
        n.texParameteri(n.TEXTURE_2D, n.TEXTURE_WRAP_T, e),
        n.texParameteri(n.TEXTURE_2D, n.TEXTURE_MIN_FILTER, t ? n.LINEAR_MIPMAP_LINEAR : n.LINEAR),
        n.texParameteri(n.TEXTURE_2D, n.TEXTURE_MAG_FILTER, n.LINEAR),
        r
      );
    }
    mesh(e) {
      let t = this.gl,
        n = { vao: t.createVertexArray(), buffer: t.createBuffer() };
      (t.bindVertexArray(n.vao), t.bindBuffer(t.ARRAY_BUFFER, n.buffer));
      let r = e.reduce((e, t) => e + t, 0),
        i = 0;
      return (
        e.forEach((e, n) => {
          (t.enableVertexAttribArray(n), t.vertexAttribPointer(n, e, t.FLOAT, !1, r * 4, i * 4), (i += e));
        }),
        n
      );
    }
    resize(e, t, n) {
      let r = this.gl,
        [i, a] = [Math.max(1, Math.round(e * n)), Math.max(1, Math.round(t * n))];
      if (
        ((this.size = { w: e, h: t, dpr: n }),
        this.target && this.canvas.width === i && this.canvas.height === a)
      )
        return;
      ((this.canvas.width = i),
        (this.canvas.height = a),
        this.target && (r.deleteTexture(this.target.texture), r.deleteFramebuffer(this.target.frame)));
      let o = this.texture(r.CLAMP_TO_EDGE, !1);
      r.texImage2D(r.TEXTURE_2D, 0, r.RGBA8, i, a, 0, r.RGBA, r.UNSIGNED_BYTE, null);
      let s = r.createFramebuffer();
      (r.bindFramebuffer(r.FRAMEBUFFER, s),
        r.framebufferTexture2D(r.FRAMEBUFFER, r.COLOR_ATTACHMENT0, r.TEXTURE_2D, o, 0),
        (this.target = { texture: o, frame: s }));
    }
    draw(e) {
      let { gl: t, size: n } = this;
      if (t.isContextLost() || !this.target) return;
      let [r, i] = [e.view.x, e.view.y + ((0.5 - e.view.middle) * n.h) / e.view.scale],
        a = (e, n) => {
          (t.activeTexture(t.TEXTURE0 + e), t.bindTexture(t.TEXTURE_2D, n));
        },
        o = (a) => {
          (a.use(),
            t.uniform4f(a.at(`uView`), r, i, e.view.scale, 2 / n.w),
            t.uniform1f(a.at(`uTall`), 2 / n.h),
            t.uniform1i(a.at(`uNoise`), 0));
        };
      (a(0, this.noise),
        t.bindFramebuffer(t.FRAMEBUFFER, this.target.frame),
        t.viewport(0, 0, this.canvas.width, this.canvas.height),
        t.clearColor(0, 0, 0, 1),
        t.clear(t.COLOR_BUFFER_BIT),
        t.enable(t.BLEND),
        t.blendEquation(t.MAX));
      let s = (e, n, r, i, a) => {
        i &&
          (o(e),
          t.bindVertexArray(n.vao),
          t.bindBuffer(t.ARRAY_BUFFER, n.buffer),
          t.bufferData(t.ARRAY_BUFFER, r.subarray(0, i * a), t.DYNAMIC_DRAW),
          t.drawArrays(t.TRIANGLES, 0, i));
      };
      if (
        (s(this.pen, this.pens, e.pen, e.pens, 11),
        s(this.dot, this.dots, e.dots, e.dotted, 8),
        e.written > 0)
      ) {
        o(this.word);
        let { x: n, y: r, scale: i } = e.logo;
        (t.uniform1i(this.word.at(`uMask`), 2),
          t.uniform1i(this.word.at(`uWhen`), 3),
          a(2, this.logo),
          a(3, this.whenMap),
          t.uniform4f(this.word.at(`uBox`), n + g.x * i, r + g.y * i, g.w * i, g.h * i),
          t.uniform1f(this.word.at(`uClock`), e.written >= m ? e.written + 0.1 : e.written),
          t.bindVertexArray(this.box.vao),
          t.drawArrays(t.TRIANGLE_STRIP, 0, 4));
      }
      (t.disable(t.BLEND),
        t.bindFramebuffer(t.FRAMEBUFFER, null),
        o(this.page),
        a(2, this.target.texture),
        t.uniform1i(this.page.at(`uInk`), 2),
        t.uniform2f(this.page.at(`uSize`), this.canvas.width, this.canvas.height),
        t.uniform1f(this.page.at(`uDpr`), n.dpr),
        t.uniform4f(this.page.at(`uSun`), e.sun.x, e.sun.y, e.sun.alpha, e.sun.r),
        t.uniform1f(this.page.at(`uSky`), e.sky),
        t.uniform2f(this.page.at(`uGround`), e.ground.y, e.ground.k),
        t.uniform4f(this.page.at(`uShade`), e.shade.alpha, e.shade.foot, e.shade.bloom, 0),
        t.uniform2fv(this.page.at(`uHull`), e.hull),
        t.bindVertexArray(this.box.vao),
        t.drawArrays(t.TRIANGLE_STRIP, 0, 4));
    }
  },
  A = (e, t, n) => Math.min(n, Math.max(t, e));
function j(e, t) {
  let n = e >= 640 && e > t * 1.15;
  if (n) {
    let r = Math.min(e * 0.92, 1260) / 6,
      i = Math.min(r * 0.8, t * 0.24),
      a = Array.from({ length: 6 }, (n, a) => {
        let [o, s] = [e / 2 + (2.5 - a) * r, t * (a % 2 ? 0.63 : 0.49)];
        return {
          x: o,
          y: s,
          label: { left: o - r / 2 + 2, top: s - i, width: r - 4, height: i + 92, align: `center` },
        };
      }),
      o = [
        [e * 0.62, -40, 7],
        [e * 0.8, t * 0.07, 9],
        [Math.min(e * 0.97, a[0].x + r * 0.75), t * 0.28, 11],
      ];
    return (
      a.forEach(({ x: e, y: t }) =>
        o.push(
          [e + r * 0.4, t - 1, 7],
          [e + r * 0.2, t - 1, 10],
          [e, t + 1, 11],
          [e - r * 0.2, t, 10],
          [e - r * 0.4, t - 1, 7],
        ),
      ),
      o.push([a[5].x - r * 0.7, t * 0.74, 6], [e / 2 - e * 0.6, t * 0.82, 4]),
      { wide: n, spots: a, line: o, tall: i }
    );
  }
  let r = Math.min(e, 540),
    [i, a] = [(e - r) / 2, (e + r) / 2],
    [o, s] = [A(t * 0.135, 70, 128), A(t * 0.135, 76, 120)],
    c = (t - o - s) / 6,
    l = c * 1.02,
    u = l * 0.66,
    d = [
      [a - 48, -40, 6],
      [a - 26, o * 0.4, 8],
    ];
  return {
    wide: n,
    spots: Array.from({ length: 6 }, (e, t) => {
      let n = o + c * (t + 1) - c * 0.06,
        s = t % 2 ? -1 : 1,
        l = s > 0 ? a - 30 - u : i + 30 + u,
        [f, p] = s > 0 ? [a, i] : [i, a],
        m = [0, 7, -3, 9, 2, 6][t];
      return (
        d.push(
          [f - s * (15 + m), n - c * 0.46, 6],
          [l + s * u * 0.7, n - 1, 12],
          [l - s * u * 0.8, n + 1.5, 9],
          [(f + p) / 2 - s * 50, n + 5 - (t % 3), 5.5],
        ),
        t < 5
          ? d.push([p + s * 58, n + 3 + (t % 2) * 3, 8])
          : d.push([p + s * 90, n + 3, 7], [p + s * 44, n + 8, 5]),
        {
          x: l,
          y: n,
          label: {
            left: i + 10,
            top: n - c + 4,
            width: r - 20,
            height: c - 2,
            align: s > 0 ? `end` : `start`,
          },
        }
      );
    }),
    line: d,
    tall: l,
  };
}
var M = (e, t = 0, n = 1) => Math.min(n, Math.max(t, e)),
  N = (e, t, n) => e + (t - e) * n,
  P = { x: 450 - 383 * 0.7, y: -1516.7, scale: 0.7 },
  F = (e, t) => ({ x: P.x + e * P.scale, y: P.y + t * P.scale }),
  I = 1500,
  L = 96,
  R = { x: 450, y: 1262 },
  z = [1.02, 0.74, 1.16, 0.98, 0.96, 1.12],
  B = c(
    [
      { ...F(48, 704), w: 6, ground: 0 },
      { ...F(5, 688), w: 9, ground: 0 },
      ...[
        [156, -1012, 12],
        [134, -950, 14],
        [140, -850, 15],
        [196, -768, 15],
        [330, -730, 15],
        [560, -742, 15],
        [760, -700, 15],
        [838, -574, 16],
        [756, -452, 17],
        [566, -430, 16],
        [430, -520, 14],
        [492, -640, 13],
        [640, -600, 14],
        [664, -440, 16],
        [520, -290, 18],
        [280, -200, 18],
        [92, -60, 17],
        [66, 110, 16],
        [210, 226, 16],
        [450, 232, 16],
        [690, 220, 16],
        [828, 306, 16],
        [872, 460, 15],
        [872, 620, 13],
        [858, 722, 11],
      ].map(([e, t, n]) => ({ x: e, y: t, w: n, ground: 0 })),
      { x: 800, y: 760, w: 9.5, ground: 1 },
    ],
    11,
  ),
  V = (() => {
    let e = [0];
    for (let t = 1; t < B.length; t++)
      e.push(e[t - 1] + Math.hypot(B[t].x - B[t - 1].x, B[t].y - B[t - 1].y));
    return e;
  })(),
  H =
    B[
      Math.max(
        0,
        V.findIndex((e) => e > 126),
      )
    ],
  U = class {
    canvas;
    root;
    clock;
    still;
    changed;
    house;
    ink;
    frame = 0;
    last = 0;
    time = 0;
    written = 0;
    size = { w: 1, h: 1 };
    quality = Math.min(window.devicePixelRatio || 1, 2);
    slow = 0;
    now = i(0);
    camera = 0;
    asking = 0;
    view = { x: 430, y: 0, scale: 0.4, middle: 0.5 };
    touch = null;
    lean = 0;
    nudge = { x: 0, y: 0 };
    held = !1;
    bend = B.map(() => ({ x: 0, y: 0, w: 1 }));
    pull = { x: 0, y: 0 };
    draw = { x: 0, y: 0 };
    drops = [];
    pens = new Float32Array(343200);
    penCount = 0;
    dots = new Float32Array(12480);
    dotCount = 0;
    hull = new Float32Array(20);
    scene = { verse: -1, hint: !1, done: !1 };
    song = 0;
    going = !1;
    tug = 0;
    tugged = 0;
    chapter = `song`;
    dive = 0;
    zoom = 0;
    moment = 0;
    heard = new Map();
    ghost = null;
    thread = [];
    lengths = [];
    hangsAt = 0;
    reached = [];
    paid = 0;
    path = j(390, 700);
    hull2 = { foot: 0, alpha: 0 };
    sun2 = { x: 0, y: 0, r: 60, alpha: 0 };
    stop = new AbortController();
    watcher;
    constructor(e, t, n, r, i, a = !1) {
      ((this.canvas = e),
        (this.root = t),
        (this.clock = n),
        (this.still = r),
        (this.changed = i),
        (this.house = a),
        (this.ink = new k(e)),
        r && (this.written = m),
        (this.watcher = new ResizeObserver(() => this.measure())),
        this.watcher.observe(t),
        this.measure());
      let o = { signal: this.stop.signal };
      (e.addEventListener(`pointerdown`, this.press, o),
        e.addEventListener(`pointermove`, this.move, o),
        e.addEventListener(`pointerup`, this.up, o),
        e.addEventListener(`pointercancel`, this.up, o),
        (this.frame = requestAnimationFrame(this.tick)));
    }
    destroy() {
      (cancelAnimationFrame(this.frame), this.stop.abort(), this.watcher.disconnect());
    }
    sleep() {
      (cancelAnimationFrame(this.frame), (this.frame = 0));
    }
    wake() {
      this.frame ||= ((this.last = 0), requestAnimationFrame(this.tick));
    }
    land(e, t, n = !1) {
      (this.chapter === `story` && this.keep(),
        (this.scene = { verse: -1, hint: !1, done: !1 }),
        this.changed(this.scene));
      let r = e !== void 0 && t !== void 0;
      (Object.assign(this, {
        chapter: `map`,
        dive: 1,
        zoom: 0,
        going: !1,
        song: 0,
        tug: 0,
        drops: [],
        ghost: null,
        paid: r ? this.lengths[this.lengths.length - 1] : this.hangsAt,
      }),
        r && (this.open(e, t), (this.zoom = n ? 1 : 0.45), n && (this.ghost = null)));
    }
    restart(e = !1) {
      ((this.now = i(0)),
        (this.kept = { pen: 0, friendDrawn: 0, sleeperDrawn: 0 }),
        e || this.heard.clear(),
        (this.scene = { verse: -1, hint: !1, done: !1 }),
        this.changed(this.scene),
        this.bend.forEach((e) => Object.assign(e, { x: 0, y: 0, w: 1 })),
        Object.assign(this, {
          camera: 0,
          asking: 0,
          written: this.still ? m : 0,
          lean: 0,
          held: !1,
          drops: [],
          song: 0,
          going: !1,
          chapter: `song`,
          dive: 0,
          zoom: 0,
          paid: 0,
          ghost: null,
          tug: 0,
        }));
    }
    drawDown(e) {
      this.tug = M((Math.abs(e) / this.view.scale) * 0.42, 0, 150);
    }
    toMoments() {
      (this.chapter === `story` && this.keep(), (this.chapter = `map`), (this.tug = 0), (this.drops = []));
    }
    open(e, t) {
      let n = (this.chapter === `story` && this.keep(), this.heard.get(e));
      (n && (this.ghost = { ...n, alpha: 1 }),
        this.heard.set(e, { face: t, t: -1 }),
        (this.moment = e),
        (this.chapter = `story`),
        (this.drops = []));
    }
    keep() {
      let e = this.heard.get(this.moment);
      e && e.t < 0 && this.heard.delete(this.moment);
    }
    measure() {
      let e = this.root.getBoundingClientRect();
      ((this.size = { w: Math.max(1, e.width), h: Math.max(1, e.height) }),
        (this.quality = Math.min(this.quality, Math.sqrt(4e6 / (this.size.w * this.size.h)))),
        this.ink.resize(this.size.w, this.size.h, this.quality),
        this.lay());
    }
    lay() {
      let { w: e, h: t } = this.size;
      this.path = j(e, t);
      let n = (e, t) => this.onSheet(e, t),
        r = [
          [96, 759, 7],
          [30, 778, 9],
          [-6, 850, 11],
          [-14, 960, 12],
          [4, 1064, 11],
          [90, 1138, 9],
          [230, 1166, 8],
          [370, 1176, 9],
          [436, 1206, 11],
          [R.x, R.y, 12],
        ],
        [i] = this.path.line,
        a = n(i[0], i[1]),
        o = [
          [446, 1380, 11],
          [N(450, a.x, 0.55), N(1380, a.y, 0.55), 8],
        ],
        s = [
          ...r,
          ...o,
          ...this.path.line.map(([e, t, r]) => {
            let i = n(e, t);
            return [i.x, i.y, r];
          }),
        ];
      ((this.thread = c(
        s.map(([e, t, n]) => ({ x: e, y: t, w: n, ground: 0 })),
        15,
      )),
        (this.lengths = [0]));
      for (let e = 1; e < this.thread.length; e++)
        this.lengths.push(
          this.lengths[e - 1] +
            Math.hypot(this.thread[e].x - this.thread[e - 1].x, this.thread[e].y - this.thread[e - 1].y),
        );
      let l = (e) => {
        let [t, n] = [0, 1 / 0];
        return (
          this.thread.forEach((r, i) => {
            let a = Math.hypot(r.x - e.x, r.y - e.y);
            a < n && ([t, n] = [this.lengths[i], a]);
          }),
          t
        );
      };
      ((this.hangsAt = l(R)),
        (this.reached = this.path.spots.map((e) => l(n(e.x, e.y)))),
        this.dive > 0.5 && (this.paid = this.lengths[this.lengths.length - 1]));
    }
    get scale() {
      return Math.min(this.size.w / 900, (this.size.h * 0.6) / 1e3);
    }
    get down() {
      return 300 + (this.size.h * 1.3199999999999998) / this.scale;
    }
    onSheet(e, t) {
      return {
        x: 450 + (e - this.size.w / 2) / this.scale,
        y: this.down + (t - this.size.h / 2) / this.scale,
      };
    }
    small(e) {
      return ((this.path.tall / this.scale) * z[e]) / 600;
    }
    placeOf(e) {
      let { w: t, h: n } = this.size,
        r = this.small(e),
        i = Math.min((t * 0.93) / 830, Math.min(n * 0.46, n * 0.595 - 104) / 640) / this.scale,
        a = (e) => {
          let t = this.path.spots[e];
          return this.onSheet(t.x, t.y);
        },
        o = a(e);
      if (this.zoom <= 0) return { ...o, k: r };
      let s = a(this.moment),
        c = this.onSheet(t / 2, n * 0.595),
        l = this.small(this.moment),
        u = l * (i / l) ** this.zoom,
        d = u / l,
        f = (u - l) / (i - l);
      return { x: N(s.x, c.x, f) + (o.x - s.x) * d, y: N(s.y, c.y, f) + (o.y - s.y) * d, k: r * d };
    }
    aim() {
      let e = this.camera,
        t = this.dive * this.dive * (3 - 2 * this.dive);
      return {
        x: 450,
        y: N(N(-1250, 300, e), this.down, t),
        scale: this.scale,
        middle: N(N(0.27, N(0.42, 0.3, this.asking), e), 0.5, t),
      };
    }
    world(e) {
      let t = this.canvas.getBoundingClientRect(),
        n = this.view;
      return {
        x: n.x + (e.clientX - t.left - this.size.w / 2) / n.scale,
        y: n.y + (e.clientY - t.top - this.size.h * n.middle) / n.scale,
      };
    }
    get wets() {
      return this.chapter !== `song` || (this.going && !this.scene.done && s(this.song) < 0.5);
    }
    press = (e) => {
      if (this.touch || e.button > 0) return;
      this.canvas.setPointerCapture(e.pointerId);
      let t = this.world(e);
      ((this.touch = { id: e.pointerId, ...t, startX: t.x, lean: this.lean }),
        this.wets && this.drops.push({ ...t, t: this.time, w: 7, first: !0 }));
    };
    move = (e) => {
      let t = this.touch;
      if (!t || t.id !== e.pointerId) return;
      let n = this.world(e),
        r = Math.hypot(n.x - t.x, n.y - t.y);
      if (r > 5 && this.drops.length && this.wets) {
        let e = this.drops[this.drops.length - 1],
          t = r / Math.max(0.008, this.time - (e?.t ?? 0));
        (this.drops.push({
          ...n,
          t: this.time,
          w: N(e?.w ?? 7, N(12, 2.6, u(200, 2600, t)), 0.35),
          first: !1,
        }),
          this.drops.length > 150 && this.drops.splice(0, this.drops.length - 150));
      }
      Object.assign(t, n);
    };
    up = (e) => {
      this.touch?.id === e.pointerId && (this.touch = null);
    };
    tick = (e) => {
      this.frame = requestAnimationFrame(this.tick);
      let t = this.last ? (e - this.last) / 1e3 : 0.016;
      this.last = e;
      let r = Math.min(t, 0.1);
      ((this.time += r),
        this.adapt(t),
        this.clock.tick(Math.min(t, 0.5)),
        this.clock.track === n && ([this.song, this.going] = [this.clock.t, !0]));
      let i = this.song;
      (this.written < m && (this.written += r * (this.going || this.chapter !== `song` ? 4 : 1.7)),
        this.follow(i, r),
        this.descend(r),
        (this.penCount = this.dotCount = 0),
        (this.sun2.alpha = this.hull2.alpha = 0),
        this.dive < 0.999 && this.compose(i),
        this.wetMarks(),
        (this.scene.done || this.chapter !== `song`) && this.moments());
      let a = this.now,
        o = 1 - u(0.25, 0.8, this.dive),
        s = this.placeOf(this.moment),
        c = N(1, this.zoom > 0 ? s.k : 1, this.dive);
      (this.ink.draw({
        view: this.view,
        written: this.camera > 0.97 ? 0 : this.written,
        logo: P,
        pen: this.pens,
        pens: this.penCount,
        dots: this.dots,
        dotted: this.dotCount,
        ...(o > 0
          ? {
              sun: {
                x: a.sunX,
                y: a.sunY,
                alpha: a.sun * o,
                r: 62 + (this.still ? 0 : Math.sin(this.time * 0.9) * 1.6),
              },
              shade: {
                alpha:
                  Math.max(
                    a.friendShade * u(0.8, 1, this.kept.friendDrawn),
                    a.meShade * u(0.8, 1, this.kept.pen),
                  ) * o,
                foot: this.foot,
                bloom: a.bloom,
              },
            }
          : { sun: this.sun2, shade: { ...this.hull2, bloom: 0 } }),
        sky: N(a.sky * o, N(0.42, 0.8, this.zoom), u(0.25, 0.9, this.dive)),
        ground: this.zoom > 0.02 && o <= 0 ? { y: s.y, k: c } : { y: 760 + this.dive * 1e5, k: 1 },
        hull: this.hull,
      }),
        this.tell(i));
    };
    follow(e, t) {
      let n = i(this.going ? e + (this.clock.state.paused ? 0 : 0.1) : 0, this.house),
        a = this.now,
        o = 1 - Math.exp(-t * 10);
      for (let e of Object.keys(n)) a[e] = N(a[e], n[e], o);
      let c = (e) => (a[e] = n[e]),
        l = this.kept;
      for (let e of [`pen`, `friendDrawn`, `sleeperDrawn`])
        c(e) > l[e] && (l[e] = Math.min(n[e], l[e] + t * 1.1));
      ((this.tugged = N(this.tugged, this.tug, 1 - Math.exp(-t * 10))),
        this.going ||
          (l.pen =
            (u(4.3, 5.6, this.written + (this.still ? 9 : 0)) * (L + this.sink * 30 + this.tugged)) /
            this.whole));
      let d = 1 - Math.exp(-t * 4);
      ((this.camera = N(this.camera, n.camera, this.still ? 1 : d)),
        n.camera > 0.999 && this.camera > 0.995 && (this.camera = 1),
        (this.asking = N(this.asking, +!!this.scene.done, this.still ? 1 : 1 - Math.exp(-t * 2.4))),
        (this.view = this.aim()));
      let p = s(e);
      p < 0.02 && (this.held = !1);
      let m = a.meLean;
      if (this.touch) {
        let t = M(this.touch.lean + (this.touch.x - this.touch.startX) / 205, -0.35, 1.1),
          n = Math.abs(t - 1) < 0.16 ? 1 : t;
        (p > 0.5 && n > 0.84 && (this.held = !0), (m = N(N(m, t, 0.16 * a.meStand), N(n, 1, r(e)), p)));
      } else this.held && p > 0 && (m = N(m, 1, p));
      let h = this.touch && p > 0.5 ? 14 : 9;
      this.lean = N(this.lean, m, 1 - Math.exp(-t * h));
      let g = this.touch && p < 0.5 ? 1 : 0,
        _ = 1 - Math.exp(-t * 6);
      this.nudge.x = N(
        this.nudge.x,
        g * M(((this.touch?.x ?? 0) - (this.touch?.startX ?? 0)) / 320, -0.16, 0.16),
        _,
      );
      let v = this.kept.pen * this.whole,
        y = 1 - u(V[V.length - 1] * 0.76, V[V.length - 1] * 0.93, v),
        b = this.bent;
      for (v < V[b] && (b = 0); b < V.length - 1 && V[b] <= v;) {
        let t = this.touch
          ? {
              x: M(this.touch.x - B[b].x, -170, 170) * 0.8 * y,
              y: M(this.touch.y - B[b].y, -130, 130) * 0.6 * y,
            }
          : { x: 0, y: 0 };
        ((this.draw.x = N(this.draw.x, t.x, 0.075)),
          (this.draw.y = N(this.draw.y, t.y, 0.075)),
          (this.pull.x = N(this.pull.x, this.draw.x, 0.11)),
          (this.pull.y = N(this.pull.y, this.draw.y, 0.11)));
        let n = this.bend[Math.max(0, b - 1)].w;
        (Object.assign(this.bend[b], {
          x: this.pull.x * u(4, 26, b),
          y: this.pull.y * u(4, 26, b),
          w: N(n, 0.42 + 1.15 * Math.max(this.going ? f(e) : 0, 0.6 * (1 - u(0, 1.2, e))) ** 1.7, 0.16),
        }),
          b++);
      }
      ((this.bent = b), (this.drops = this.drops.filter((e) => this.time - e.t < 2.6)));
    }
    kept = { pen: 0, friendDrawn: 0, sleeperDrawn: 0 };
    get sink() {
      return this.still ? 0.5 : 0.5 - 0.5 * Math.cos(this.time * 1.05);
    }
    bent = 0;
    whole = V[V.length - 1] + 900;
    foot = 430;
    adapt(e) {
      ((this.slow = e > 0.027 && e < 0.4 ? this.slow + 1 : Math.max(0, this.slow - 0.5)),
        this.slow < 45 ||
          this.quality <= 1.15 ||
          ((this.slow = 0),
          (this.quality = Math.max(1.15, this.quality * 0.82)),
          this.ink.resize(this.size.w, this.size.h, this.quality)));
    }
    compose(e) {
      let t = this.now,
        n = (e, t, n = 0) => (this.still ? 0 : Math.sin(this.time * e + n) * t),
        r = (e) => ({
          x: 430,
          sit: 0,
          sleep: 0,
          lean: 0,
          look: 0,
          breath: n(1.5, 2.2),
          mirror: !1,
          from: I,
          ...e,
        }),
        i = a(
          r({
            x: t.friendX,
            sit: t.friendSit,
            lean: t.friendLean + this.nudge.x * (1 - t.meStand),
            look: t.friendLook,
            breath: n(1.3, 1.8, 2) * t.friendInk,
            mirror: !0,
            from: -620,
          }),
        );
      this.kept.friendDrawn > 0 &&
        this.figure(i, this.kept.friendDrawn, t.friendInk, t.friendDry, t.friendSun, 0.95);
      let o = t.childInk > 0.01 ? a(r({ x: 600, sit: 1, from: 790, breath: n(1.5, 2.2) })) : null;
      if ((o && this.figure(o, 1, t.childInk * 0.62, 0.3, 0, 0), this.kept.sleeperDrawn > 0)) {
        let e = a(r({ x: 706, sleep: 1, breath: n(1.05, 5.5) }));
        this.figure(e, this.kept.sleeperDrawn, t.sleeperInk, 0.12, 0, 0);
      }
      let s = a(
          r({
            x: t.meX,
            sit: 1 - t.meStand,
            lean: this.lean + this.nudge.x * (1 - t.meStand),
            look: t.meLook,
            from: N(800, I, u(19.2, 22.6, e)),
          }),
        ),
        c = V[V.length - 1],
        l = 0;
      for (let e = 1; e < s.line.length; e++)
        l += Math.hypot(s.line[e].x - s.line[e - 1].x, s.line[e].y - s.line[e - 1].y);
      e < 25 && (this.whole = c + l);
      let d = this.kept.pen * (c + l),
        f = 1 - u(17.2, 21.5, e);
      if (this.kept.pen > 0 && f > 0.01) {
        let e = B.slice(0, Math.max(2, this.bent)).map((e, t) => ({
            x: e.x + this.bend[t].x,
            y: e.y + this.bend[t].y,
            w: e.w * this.bend[t].w,
            ground: 0,
          })),
          t = B[this.bent];
        if (t && this.bent >= 2) {
          let n = M((d - V[this.bent - 1]) / (V[this.bent] - V[this.bent - 1])),
            r = e[e.length - 1];
          e.push({ x: N(r.x, t.x + this.pull.x, n), y: N(r.y, t.y + this.pull.y, n), w: r.w, ground: 0 });
        }
        (this.stroke(e, 1 / 0, { ink: f, dry: 0.16, sun: 0, fades: 1500, tip: d < c }),
          d < c && this.drip(e[e.length - 1], this.going ? 13 : 14, 1, !this.going));
      }
      d > c && this.figure(s, (d - c) / l, 1, 0.1, t.meSun, e < 25 ? 0.9 : 1, t.bloom * u(0.5, 1, t.meStand));
      let p = u(56.6, 57.3, e) * (1 - u(59.8, 60.5, e)) * !this.held;
      (p > 0.01 && this.dot(s.head, 74 + n(3.6, 13), 0, 0.42 * p, 1, 0, 0),
        this.house && e > 48.2 && e < 53 && this.growing(e, r),
        this.pour(t.meShade >= t.friendShade ? s : i));
    }
    growing(e, t) {
      for (let [n, r, i] of [
        [592, 0.46, 48.3],
        [520, 0.7, 49.3],
      ]) {
        let o = 0.46 * u(i, i + 0.6, e) * (1 - u(51.3, 52.8, e));
        if (o < 0.01) continue;
        let s = a(t({ x: n, from: n + 60 })),
          c = s.spine[0].y,
          l = (e) => ({ ...e, x: n + (e.x - n) * r, y: c + (e.y - c) * r });
        this.figure(
          {
            line: s.line.map((e) => ({ ...l(e), w: e.w * r ** 0.8 })),
            spine: s.spine.map(l),
            head: { ...l(s.head), r: s.head.r * r * 1.15, tilt: s.head.tilt },
          },
          1,
          o,
          0.4,
          0,
          0,
        );
      }
    }
    figure(e, t, n, r, i, a, o = 0) {
      let s = 0;
      for (let t = 1; t < e.line.length; t++)
        s += Math.hypot(e.line[t].x - e.line[t - 1].x, e.line[t].y - e.line[t - 1].y);
      let c = o > 0.01 ? e.line.map((e) => ({ ...e, w: e.w * (1 + 0.1 * o * (1 - e.ground)) })) : e.line,
        l = M(t / 0.93),
        d = this.stroke(c, s * l, { ink: n, dry: r, sun: i, fades: 0, tip: l < 1, groundInk: a });
      l < 1 && d && this.drip(d, d.w);
      let f = M((t - 0.945) / 0.055);
      f > 0 &&
        this.dot(
          e.head,
          e.head.r * (0.35 + 0.65 * u(0, 0.75, f)) * 1.24,
          e.head.tilt,
          n * (r > 0.35 ? 0.9 : 1),
          0,
          1 - f + 0.25,
          i,
        );
    }
    drip(e, t, n = 1, r = !1) {
      (this.dot(e, (34 + (this.still || r ? 0 : Math.sin(this.time * 2.1) * 3)) * n, 0, 0.3, 1, 0, 0),
        this.dot(e, Math.max(9 * n, t * 1.25), 0.6, 1, 0, r ? 0.5 : 1, 0));
    }
    wetMarks() {
      for (let e = 0, t = 0; e <= this.drops.length; e++)
        (e < this.drops.length && !this.drops[e].first) ||
          (e - t > 2 && this.water(this.drops.slice(t, e)), (t = e));
    }
    descend(t) {
      let [n, r] = [this.chapter === `song` ? 0 : 1, +(this.chapter === `story`)];
      this.dive = this.still ? n : M(this.dive + (n ? t / 1.9 : -t));
      let i = this.still ? 1 : 1 - Math.exp(-t * 4.6);
      ((this.zoom = N(this.zoom, r, i)), Math.abs(this.zoom - r) < 0.002 && (this.zoom = r));
      let a = this.lengths[this.lengths.length - 1];
      if (this.chapter !== `song`)
        this.paid = Math.min(
          a,
          Math.max(this.paid, this.hangsAt) + t * ((a - this.hangsAt) / 2.7) * (this.still ? 99 : 1),
        );
      else if (this.scene.done) {
        let e = this.hangsAt - 34 + this.sink * 30 + this.tugged;
        this.paid =
          this.paid < this.hangsAt - 60 ? this.paid + t * 620 : N(this.paid, e, 1 - Math.exp(-t * 5));
      }
      this.ghost && (this.ghost.alpha -= t / 0.55) <= 0 && (this.ghost = null);
      let o = this.heard.get(this.moment);
      this.chapter === `story` && o && this.clock.track === e[o.face] && (o.t = Math.max(o.t, this.clock.t));
    }
    moments() {
      let e = 1 - u(0.02, 0.6, this.zoom);
      if (e > 0.01) {
        let t = this.placeOf(0),
          n = this.onSheet(this.path.spots[0].x, this.path.spots[0].y),
          r = this.zoom > 0 ? t.k / this.small(0) : 1,
          i =
            this.zoom > 0
              ? this.thread.map((e) => ({ ...e, x: t.x + (e.x - n.x) * r, y: t.y + (e.y - n.y) * r }))
              : this.thread,
          a = this.stroke(i, this.paid * r, { ink: e, dry: 0.12, sun: 0, fades: 0, tip: !0 }),
          o = this.chapter === `song` && this.paid > this.hangsAt - 90;
        a && this.zoom <= 0 && this.drip(a, 14, 1, o || this.paid >= this.lengths[this.lengths.length - 1]);
      }
      this.dive <= 0 ||
        t.forEach(({ faces: t }, n) => {
          let r = n === this.moment && this.zoom > 0,
            i = u(0, 260, this.paid - this.reached[n]) * (r ? 1 : e);
          if (i <= 0.01) return;
          let a = this.placeOf(n),
            o = this.heard.get(n);
          (r && this.ghost && this.sketch(this.ghost.face, this.ghost.t, a, i * this.ghost.alpha, !0),
            this.sketch(o?.face ?? t[0], o?.t ?? -1, a, i, r));
        });
    }
    sketch(e, t, n, r, i) {
      let { k: o } = n,
        s = o ** 0.84,
        d = 9 * M(0.9 / o, 1, 3.2),
        f = (e) => ({ ...e, x: n.x + (e.x - 450) * o, y: n.y + (e.y - 760) * o }),
        p = (e) => e.map((e) => ({ ...f(e), w: e.w * s })),
        m = (e, t, n, r) => {
          let i = 0;
          for (let t = 1; t < e.length; t++) i += Math.hypot(e[t].x - e[t - 1].x, e[t].y - e[t - 1].y);
          let a = this.stroke(e, t >= 1 ? 1 / 0 : i * t, { ink: n, dry: r, sun: 0, fades: 0, tip: t < 1 });
          a && t < 1 && this.drip(a, a.w, s);
        },
        h = {
          time: this.still ? 0 : this.time,
          open: i ? u(0.02, 0.5, this.zoom) : 0,
          line: (e, t = 1, n = {}) => {
            t > 0.004 &&
              (n.ink ?? 1) > 0.01 &&
              m(
                p(
                  c(
                    e.map(([e, t, n]) => ({ x: e, y: t, w: n, ground: 0 })),
                    d,
                  ),
                ),
                t,
                r * (n.ink ?? 1),
                n.dry ?? 0.12,
              );
          },
          dot: (e, t, n, i = 1, a = 0) => this.dot(f({ x: e, y: t }), n * s * 1.24, a, r * i, 0, 0.2, 0),
          blot: (e, t, n, i) => this.dot(f({ x: e, y: t }), n * o, 0, r * i, 1, 0, 0),
          person: (e, t = 1, n = {}) => {
            let {
                x: i,
                y: o = 0,
                size: c = 1,
                sit: l = 0,
                sleep: h = 0,
                lean: g = 0,
                look: _ = 0,
                mirror: v = !1,
              } = e,
              y = v ? -1 : 1,
              b = (92 * (1 - l - h) - 122 * l + 236 * h) * y * (o < -1 ? 0.5 : 1),
              x = a({
                x: i,
                sit: l,
                sleep: h,
                lean: g,
                look: _,
                breath: this.still ? 0 : Math.sin(this.time * 1.4 + i) * 2,
                mirror: v,
                from: i + b,
              }),
              S = x.spine[0].y,
              C = (e) => ({ ...e, x: i + (e.x - i) * c, y: S + (e.y - S) * c + o }),
              w = c ** 0.8,
              T = {
                line: x.line.map((e) => ({ ...C(e), w: e.w * w })),
                spine: x.spine.map(C),
                head: { ...C(x.head), r: x.head.r * (c < 0.7 ? c * 1.28 : c), tilt: x.head.tilt },
              };
            if (t > 0.004) {
              let e = Math.max(1, Math.round(d / 9)),
                i = p(T.line.filter((t, n) => n % e === 0 || n === T.line.length - 1)),
                a = r * (n.ink ?? 1);
              m(i, M(t / 0.93), a, n.dry ?? 0.1);
              let o = M((t - 0.945) / 0.055);
              o > 0 &&
                (n.head ?? 1) > 0.01 &&
                this.dot(
                  f(T.head),
                  T.head.r * s * (0.35 + 0.65 * u(0, 0.75, o)) * 1.24,
                  T.head.tilt,
                  a * (n.head ?? 1),
                  0,
                  1.25 - o,
                  0,
                );
            }
            return T;
          },
          shade: (e, t, n) => {
            if (!(!i || n * r <= this.hull2.alpha)) {
              Object.assign(this.hull2, {
                alpha: n * r * u(0.4, 0.95, this.zoom),
                foot: f({ x: t, y: 0 }).x,
              });
              for (let t = 0; t < 10; t++) {
                let n = f(e[Math.min(t, e.length - 1)]);
                this.hull.set([n.x, n.y], t * 2);
              }
            }
          },
          sun: (e, t, n, a) => {
            i &&
              a * r > this.sun2.alpha &&
              (this.sun2 = { ...f({ x: e, y: t }), r: n * o, alpha: a * r * u(0.4, 0.95, this.zoom) });
          },
        };
      l[e](h, t);
    }
    water(e) {
      let t = c(
          e.map((e) => ({ x: e.x, y: e.y, w: e.w, ground: 0 })),
          10,
        ),
        [n, r] = [e[e.length - 1].t, e[0].t];
      this.stroke(t, 1 / 0, {
        ink: 0.34,
        dry: 0.3,
        sun: 0,
        fades: 0,
        tip: !1,
        age: (e) => 1 - u(0.7, 2.6, this.time - N(r, n, e)),
      });
    }
    stroke(e, t, n) {
      let r = e.length,
        i = [0];
      for (let t = 1; t < r; t++) i.push(i[t - 1] + Math.hypot(e[t].x - e[t - 1].x, e[t].y - e[t - 1].y));
      let a = Math.min(t, i[r - 1]);
      if (a <= 1) return null;
      let [o, s] = [Math.cos(0.72), Math.sin(0.72)],
        c = (t) => {
          let [c, l] = [e[Math.max(0, t - 2)], e[Math.min(r - 1, t + 2)]],
            d = Math.hypot(l.x - c.x, l.y - c.y) || 1,
            [f, p] = [(l.x - c.x) / d, (l.y - c.y) / d],
            m = e[t],
            h = N(0.62 + 0.5 * Math.abs(f * s + p * o), 1, 0.25),
            g = Math.max(0, a - i[t]),
            _ = N(n.ink, Math.max(n.ink, n.groundInk ?? n.ink), m.ground),
            v = n.fades ? 1 - 0.86 * u(n.fades * 0.45, n.fades, g) : 1;
          return [
            m.x,
            m.y,
            f,
            p,
            m.w * h * 0.62,
            i[t],
            g,
            n.dry * (1 - m.ground * 0.3) + (1 - v) * 0.35,
            _ * v * (n.age?.(t / (r - 1)) ?? 1),
            n.sun * (1 - m.ground),
          ];
        },
        l = c(0),
        d = e[0];
      for (let t = 1; t < r && (this.penCount + 6) * 11 <= this.pens.length; t++) {
        let n = c(t),
          r = !1;
        if (i[t] >= a) {
          let o = M((a - i[t - 1]) / Math.max(0.001, i[t] - i[t - 1])),
            s = (n) => N(e[t - 1][n], e[t][n], o);
          ((d = { x: s(`x`), y: s(`y`), w: s(`w`), ground: s(`ground`) }),
            (n = [d.x, d.y, n[2], n[3], N(l[4], n[4], o), a, 0, n[7], n[8], n[9]]),
            (r = !0));
        }
        for (let [e, t] of [
          [l, -1],
          [l, 1],
          [n, 1],
          [l, -1],
          [n, 1],
          [n, -1],
        ])
          this.pens.set(
            [e[0], e[1], e[2], e[3], t, e[4], e[5], e[6], e[7], e[8], e[9]],
            this.penCount++ * 11,
          );
        if (((l = n), r)) break;
      }
      return d;
    }
    dot(e, t, n, r, i, a, o) {
      if ((this.dotCount + 6) * 8 > this.dots.length || r <= 0) return;
      let [s, c] = [Math.cos(n + (i ? 0 : 0.16)), Math.sin(n + (i ? 0 : 0.16))];
      for (let [n, l] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, -1],
        [1, 1],
        [-1, 1],
      ])
        this.dots.set(
          [e.x + (n * s - l * c) * t, e.y + (n * c + l * s) * t, n, l, r, i, a, o],
          this.dotCount++ * 8,
        );
    }
    pour(e) {
      let t = this.now,
        n = { x: e.head.x, y: e.head.y - e.head.r * 0.9 },
        r = e.spine[2],
        i = (e) => {
          let n = Math.max(30, e.y - t.sunY);
          return M(e.x + ((e.x - t.sunX) * (764 - e.y)) / n, r.x - 640, r.x + 640);
        };
      ((this.foot = i(n)),
        [
          { x: r.x, y: 764 },
          ...[2, 3, 4, 5, 6, 7].map((t) => e.spine[t]),
          { x: e.head.x, y: e.head.y },
          n,
          { x: this.foot, y: 764 },
        ]
          .slice(0, 10)
          .forEach((e, t) => this.hull.set([e.x, e.y], t * 2)));
    }
    tell(t) {
      let n = this.chapter === `story` ? this.heard.get(this.moment)?.face : void 0,
        r = this.clock.track !== null,
        i = n ? e[n].verses : d,
        a = n ? e[n].end + 1 : 85.6,
        s = this.clock.t,
        c =
          !r || this.clock.state.ended || this.chapter === `map`
            ? -1
            : i.findIndex((e, t) => s >= e.from - 0.05 && s < (i[t + 1]?.from ?? a) - 0.05 && s < e.to + 0.5),
        l = i[c],
        f = l ? u(l.from - 0.05, l.from + Math.min(2.1, (l.to - l.from) * 0.5), s) : 0,
        p = l ? u(l.to + (n ? -0.3 : 0.05), l.to + (n ? 0 : 0.48), s) : 0,
        m = (e, t, n = ``) => this.root.style.setProperty(e, t.toFixed(n ? 1 : 3) + n);
      (m(`--inked`, f),
        m(`--shown`, 1 - p),
        m(`--ground`, this.size.h * N(0.42, 0.3, this.asking) + 500 * this.scale, `px`));
      let h = this.scene.done,
        g = h ? { x: R.x, y: R.y + 26 } : { x: H.x, y: H.y + 34 },
        _ = h ? 0.3 : 0.27;
      (m(`--drop-x`, this.size.w / 2 + (g.x - 430 - 20) * this.scale, `px`),
        m(`--drop-y`, this.size.h * _ + (g.y - (h ? 300 : -1250)) * this.scale, `px`));
      let v = this.chapter === `song` && t >= o.from && t < o.to + 0.1 && !this.held,
        y = this.scene.done || (this.chapter === `song` && this.going && this.clock.state.ended);
      (c !== this.scene.verse || v !== this.scene.hint || y !== this.scene.done) &&
        (y && !this.scene.done && (this.tug = 0),
        (this.scene = { verse: c, hint: v, done: y }),
        this.changed(this.scene));
    }
  };
export { j as layoutMoments, U as Mayla };
