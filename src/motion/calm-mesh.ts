/**
 * Calm mesh gradient, rebuilt from the Figma shader fill (4x4 colour points, tessellated mesh).
 * Composited like the Figma layers: mesh in "color" blend over the feather photo, then the mesh
 * again at 86% on top. The points drift slowly and lean toward the pointer.
 * Falls back to a CSS gradient when WebGL is unavailable.
 */
// [x%, y%, r, g, b], row by row: p00 p10 p20 p30 / p01 ... (values from the Figma shader)
const P: number[][] = [
  [0, 0, 0.941, 0.918, 0.871], [33, 0, 1, 0.64, 0.42], [58.08, 0, 1, 0.82, 0.42], [104.19, -10.3, 1, 1, 1],
  [0, 33, 0.949, 0.941, 0.922], [26.91, 40.79, 0.894, 0.576, 0.451], [75.11, 37.02, 0.9, 0.7, 0.45], [100, 47.32, 0.898, 0.702, 0.443],
  [0, 67, 0.941, 0.918, 0.871], [33, 67, 0.941, 0.918, 0.871], [59.02, 70.52, 0.686, 0.682, 0.565], [100, 73.28, 0.686, 0.682, 0.565],
  [0, 100, 0.686, 0.682, 0.565], [33, 100, 0.949, 0.941, 0.922], [67, 100, 0.941, 0.918, 0.871], [100, 100, 0.686, 0.682, 0.565],
];
export const CALM_FALLBACK = "linear-gradient(160deg,#f0eade 0%,#e39373 30%,#ffd16b 50%,#e6b371 62%,#afae90 100%)";

const VS = `attribute vec2 p;attribute vec3 c;varying vec3 vc;void main(){vc=c;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}`;
const FS = `precision mediump float;varying vec3 vc;uniform sampler2D img;uniform vec2 res;uniform vec2 ia;uniform float zoom;
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 clipc(vec3 c){float l=lum(c),n=min(min(c.r,c.g),c.b),x=max(max(c.r,c.g),c.b);if(n<0.)c=l+(c-l)*l/(l-n);if(x>1.)c=l+(c-l)*(1.-l)/(x-l);return c;}
void main(){vec2 uv=gl_FragCoord.xy/res;uv.y=1.-uv.y;float sa=res.x/res.y,ra=ia.x/ia.y;vec2 sc=sa>ra?vec2(1.,ra/sa):vec2(sa/ra,1.);
vec3 ph=texture2D(img,(uv-.5)*sc/zoom+.5).rgb;vec3 cb=clipc(vc+(lum(ph)-lum(vc)));gl_FragColor=vec4(mix(cb,vc,.86),1.);}`;

const N = 48;
const cr = (t: number) => {
  const t2 = t * t, t3 = t2 * t;
  return [(-t3 + 2 * t2 - t) / 2, (3 * t3 - 5 * t2 + 2) / 2, (-3 * t3 + 4 * t2 + t) / 2, (t3 - t2) / 2];
};
const BASIS = Array.from({ length: N + 1 }, (_, i) => {
  const u = i / N, s = Math.min(Math.floor(u * 3), 2);
  return { w: cr(u * 3 - s), ix: [s - 1, s, s + 1, s + 2].map((k) => Math.max(0, Math.min(3, k))) };
});

export class CalmMesh {
  private gl: WebGLRenderingContext | null;
  private ok = false;
  private raf = 0;
  private t0 = performance.now();
  private data = new Float32Array((N + 1) * (N + 1) * 5);
  private pts = P.map((p) => [p[0] / 100, p[1] / 100]);
  private ptr = { x: 0, y: 0 };
  private u: Record<string, WebGLUniformLocation | null> = {};
  private buf: WebGLBuffer | null = null;

  constructor(private canvas: HTMLCanvasElement, photoUrl: string) {
    this.gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!this.gl) {
      canvas.style.background = CALM_FALLBACK;
      return;
    }
    this.setup(photoUrl);
  }

  private setup(photoUrl: string) {
    const gl = this.gl!;
    const sh = (t: number, s: string) => {
      const x = gl.createShader(t)!;
      gl.shaderSource(x, s);
      gl.compileShader(x);
      return x;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      this.canvas.style.background = CALM_FALLBACK;
      return;
    }
    gl.useProgram(prog);
    const idx = new Uint16Array(N * N * 6);
    let k = 0;
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1;
        idx.set([a, b, c, b, d, c], k);
        k += 6;
      }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    this.buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    const lp = gl.getAttribLocation(prog, "p"), lc = gl.getAttribLocation(prog, "c");
    gl.enableVertexAttribArray(lp);
    gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(lc);
    gl.vertexAttribPointer(lc, 3, gl.FLOAT, false, 20, 8);
    for (const n of ["res", "zoom", "ia"]) this.u[n] = gl.getUniformLocation(prog, n);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([122, 122, 88, 255]));
    gl.uniform2f(this.u.ia, 1440, 900);
    const im = new Image();
    im.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.uniform2f(this.u.ia, im.width, im.height);
      this.draw(performance.now());
    };
    im.src = photoUrl;
    this.ok = true;
  }

  pointer(x: number, y: number) {
    this.ptr = { x, y };
  }

  draw(now: number, still = false) {
    if (!this.ok) return;
    const gl = this.gl!, t = (now - this.t0) / 1000, mv = still ? 0 : 1;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.round(this.canvas.clientWidth * dpr), h = Math.round(this.canvas.clientHeight * dpr);
    if (!w || !h) return;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(this.u.res, w, h);
    for (let i = 0; i < 16; i++) {
      const p = P[i], a = i * 1.7, edge = i % 4 === 0 || i % 4 === 3 || i < 4 || i > 11;
      let dx = Math.sin(t * 0.13 + a) * 0.07 * mv, dy = Math.cos(t * 0.11 + a * 1.3) * 0.06 * mv;
      if (!edge) {
        const px = (this.ptr.x + 1) / 2 - p[0] / 100, py = (this.ptr.y + 1) / 2 - p[1] / 100;
        const f = Math.exp(-(px * px + py * py) * 6) * 0.24 * mv;
        dx += px * f;
        dy += py * f;
      }
      this.pts[i][0] = p[0] / 100 + dx;
      this.pts[i][1] = p[1] / 100 + dy;
    }
    let k = 0;
    const d = this.data;
    for (let j = 0; j <= N; j++) {
      const bv = BASIS[j];
      for (let i = 0; i <= N; i++) {
        const bu = BASIS[i];
        let x = 0, y = 0, r = 0, g = 0, b = 0;
        for (let m = 0; m < 4; m++) {
          const row = bv.ix[m] * 4;
          for (let n = 0; n < 4; n++) {
            const wt = bv.w[m] * bu.w[n], qi = row + bu.ix[n], pp = this.pts[qi], c = P[qi];
            x += wt * pp[0]; y += wt * pp[1]; r += wt * c[2]; g += wt * c[3]; b += wt * c[4];
          }
        }
        d[k++] = x * 1.16 - 0.08; d[k++] = y * 1.16 - 0.08; d[k++] = r; d[k++] = g; d[k++] = b;
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW);
    gl.uniform1f(this.u.zoom, 1 + 0.07 * Math.exp(-t / 9) + 0.015 * Math.sin(t * 0.09) * mv);
    gl.clearColor(0.94, 0.92, 0.87, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, N * N * 6, gl.UNSIGNED_SHORT, 0);
  }

  play() {
    cancelAnimationFrame(this.raf);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      requestAnimationFrame((n) => this.draw(n, true));
      return;
    }
    this.t0 = performance.now();
    const loop = (n: number) => {
      this.draw(n);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  pause() {
    cancelAnimationFrame(this.raf);
  }
}
