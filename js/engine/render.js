// ---------- WebGL ----------
const gl = glc.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
let prog = {}, tex = {}, tgt = [], vbo;
function program(vs, fs) {
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
  gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); const U = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); U[n] = gl.getUniformLocation(p, n); } return { p, U };
}
let half = false;
function texture() { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
function target(w, h) { const t = texture(), f = gl.createFramebuffer(); gl.texImage2D(gl.TEXTURE_2D, 0, half ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, half ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }
function initGl() {
  half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  prog = { fx: program(VS_FX, FS_FX), copy: program(VS_FULL, FS_COPY), blur: program(VS_FULL, FS_BLUR), out: program(VS_FULL, FS_OUT) };
  vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  tex = { base: texture(), fx: texture(), mask: texture() }; tgt = [];
}
const bindT = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }, tri = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
const to = t => { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, t ? t.w : glc.width, t ? t.h : glc.height); };
function drawGl() {
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); for (const [t, s] of [[tex.base, baseC], [tex.mask, maskC], [tex.fx, fxC]]) { bindT(0, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s); }
  gl.disable(gl.BLEND); to(tgt[0]); gl.useProgram(prog.copy.p); tri();                 // 1. 粒子
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); const f = prog.fx.U; gl.useProgram(prog.fx.p);
  gl.uniform4f(f.cam, cam.x - sx / cam.z, cam.y - sy / cam.z, cam.z, 0); gl.uniform2f(f.view, vw, vh); gl.uniform1f(f.T, clock); bindT(1, tex.mask); gl.uniform1i(f.M, 1); gl.uniform2f(f.res, glc.width, glc.height);
  for (const q of quads) {                                                             // 2. 公式算出來的特效
    const o = q.col || el, t = clamp(q.age / q.life, 0, 1); let h = q.h, a = q.a, x = q.ax;
    if (q.line) { a *= 1 - t; x = [1 - t * .8, 0, 0, 0]; h = q.h * (1 + (1 - t)); }
    gl.uniform1i(f.k, q.k); gl.uniform1f(f.bm, q.beh ? 1 : 0); gl.uniform1f(f.t, t); gl.uniform1f(f.sd, q.sd); gl.uniform1f(f.al, a); gl.uniform4f(f.box, q.x, q.y, q.w, h); gl.uniform2f(f.rot, Math.cos(q.rot), Math.sin(q.rot)); gl.uniform4f(f.ax, ...x); gl.uniform3f(f.A, ...o.main); gl.uniform3f(f.C, ...o.core); gl.uniform3f(f.D, ...o.deep); tri();
  }
  gl.disable(gl.BLEND); gl.useProgram(prog.blur.p); const b = prog.blur.U;             // 3. 光暈：縮小再放大
  gl.uniform1f(b.g, 1); for (let i = 1; i < tgt.length; i++) { to(tgt[i]); bindT(0, tgt[i - 1].t); gl.uniform2f(b.d, .75 / tgt[i - 1].w, .75 / tgt[i - 1].h); tri(); }
  gl.enable(gl.BLEND); gl.uniform1f(b.g, .85); for (let i = tgt.length - 1; i > 1; i--) { to(tgt[i - 1]); bindT(0, tgt[i].t); gl.uniform2f(b.d, .9 / tgt[i].w, .9 / tgt[i].h); tri(); }
  gl.disable(gl.BLEND); to(null); gl.useProgram(prog.out.p); const o = prog.out.U;     // 4. 合成
  bindT(0, tex.base); bindT(1, tgt[0].t); bindT(2, tgt[1].t); gl.uniform1i(o.B, 0); gl.uniform1i(o.F, 1); gl.uniform1i(o.G, 2);
  const w = new Float32Array(16); waves.forEach((a, i) => { if (i > 3) return; const g = a.age / .8; w.set([((a.x - cam.x) * cam.z + vw / 2) / vw, 1 - ((a.y - cam.y) * cam.z + vh / 2) / vh, a.age * a.sp * 1.1, a.s * (1 - g) * (1 - g)], i * 4); });
  gl.uniform4fv(o.sh, w); gl.uniform1f(o.asp, vw / vh); gl.uniform1f(o.gv, 1 - ((gy - cam.y) * cam.z + vh / 2 + sy) / vh); gl.uniform1f(o.mono, mono); gl.uniform1f(o.dim, dim); gl.uniform1f(o.flash, flash); gl.uniform1f(o.ca, ca); gl.uniform1f(o.T, clock % 60); riftUniforms(o); bindT(3, tex.mask); gl.uniform1i(o.M, 3); gl.uniform1f(o.cel, .45); amb += ((move ? 1 : G.st === 'art' ? 0 : .42) - amb) * .16; gl.uniform4f(o.li, ((lp[0] - cam.x) * cam.z + vw / 2) / vw, 1 - ((lp[1] - cam.y) * cam.z + vh / 2) / vh, light, amb); gl.uniform1f(o.bloom, .17 * BLOOM); gl.uniform3f(o.A, ...(lightEl || el).main); gl.uniform3f(o.C, ...(lightEl || el).core); tri(); bindT(0, null);
}
function resize() {
  const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return;
  px = Math.min(devicePixelRatio || 1, quality, 1700 / W); for (const k of [glc, uic, baseC, fxC]) { k.width = Math.round(W * px); k.height = Math.round(H * px); }
  S = Math.min(W / 350, H / 330); vw = W / S; vh = H / S; gy = vh * .5 + 104; hx = vw / 2 - 98; ex = vw / 2 + 62; cam.x = vw / 2; cam.y = vh / 2;
  for (const a of ACTORS) a.at = {};
  for (const t of tgt) { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); } tgt = [target(glc.width, glc.height)]; let w = glc.width, h = glc.height; for (let i = 0; i < 6; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); tgt.push(target(w, h)); }
  drawBg();
}
