import { getFilmById } from './film-profiles.js';

const VERTEX_SHADER = `#version 300 es
in vec2 aPos;
in vec2 aUv;
out vec2 vUv;
void main() {
  vUv = aUv;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTex;
uniform vec2 uTexSize;
uniform vec2 uOutSize;

uniform int uShowOriginal;
uniform float uExposure;
uniform float uHighlights;
uniform float uShadows;
uniform float uColor;
uniform float uClarity;
uniform float uColorChrome;

uniform float uWbTemp;
uniform float uWbShiftR;
uniform float uWbShiftB;

uniform float uFilmContrast;
uniform float uFilmSaturation;
uniform mat3 uFilmMatrix;
uniform vec3 uShadowTint;
uniform vec3 uHighlightTint;
uniform vec3 uHueSat0;
uniform vec3 uHueSat1;
uniform vec3 uHueShift0;
uniform vec3 uHueShift1;
uniform float uColorChromeBias;
uniform int uMonochrome;
uniform vec3 uMonoWeights;
uniform float uSepia;

uniform float uGrainAmount;
uniform float uGrainSize;
uniform float uHalation;
uniform float uVignette;

vec3 srgbToLinear(vec3 c) {
  return pow(max(c, vec3(0.0)), vec3(2.2));
}

vec3 linearToSrgb(vec3 c) {
  return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2));
}

float luma(vec3 c) {
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

vec3 rgbToHsl(vec3 c) {
  float maxc = max(max(c.r, c.g), c.b);
  float minc = min(min(c.r, c.g), c.b);
  float l = 0.5 * (maxc + minc);
  float s = 0.0;
  float h = 0.0;
  if (maxc != minc) {
    float d = maxc - minc;
    s = l > 0.5 ? d / (2.0 - maxc - minc) : d / (maxc + minc);
    if (maxc == c.r) {
      h = (c.g - c.b) / d + (c.g < c.b ? 6.0 : 0.0);
    } else if (maxc == c.g) {
      h = (c.b - c.r) / d + 2.0;
    } else {
      h = (c.r - c.g) / d + 4.0;
    }
    h /= 6.0;
  }
  return vec3(h, s, l);
}

float hue2rgb(float p, float q, float t) {
  if (t < 0.0) t += 1.0;
  if (t > 1.0) t -= 1.0;
  if (t < 1.0 / 6.0) return p + (q - p) * 6.0 * t;
  if (t < 0.5) return q;
  if (t < 2.0 / 3.0) return p + (q - p) * (2.0 / 3.0 - t) * 6.0;
  return p;
}

vec3 hslToRgb(vec3 hsl) {
  float h = hsl.x;
  float s = hsl.y;
  float l = hsl.z;
  if (s <= 0.0001) return vec3(l);
  float q = l < 0.5 ? l * (1.0 + s) : l + s - l * s;
  float p = 2.0 * l - q;
  return vec3(
    hue2rgb(p, q, h + 1.0 / 3.0),
    hue2rgb(p, q, h),
    hue2rgb(p, q, h - 1.0 / 3.0)
  );
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float getArr6(vec3 a, vec3 b, int idx) {
  if (idx == 0) return a.x;
  if (idx == 1) return a.y;
  if (idx == 2) return a.z;
  if (idx == 3) return b.x;
  if (idx == 4) return b.y;
  return b.z;
}

void sampleHueVector(float h, out float outSat, out float outShift) {
  float sector = fract(h) * 6.0;
  int idx0 = int(floor(sector));
  if (idx0 >= 6) idx0 = 0;
  int idx1 = idx0 + 1;
  if (idx1 >= 6) idx1 = 0;
  float frac = fract(sector);
  float w = smoothstep(0.0, 1.0, frac);
  outSat = mix(getArr6(uHueSat0, uHueSat1, idx0), getArr6(uHueSat0, uHueSat1, idx1), w);
  outShift = mix(getArr6(uHueShift0, uHueShift1, idx0), getArr6(uHueShift0, uHueShift1, idx1), w);
}

void main() {
  vec4 src = texture(uTex, vUv);
  if (uShowOriginal == 1) {
    fragColor = vec4(src.rgb, 1.0);
    return;
  }

  vec2 texel = 1.0 / max(uTexSize, vec2(1.0));
  vec3 col = srgbToLinear(src.rgb);

  // 1. Exposure in linear light
  col *= exp2(uExposure);

  // 2. White Balance Temp + Fujifilm 2D WB Shift (R/B)
  float tempN = uWbTemp / 50.0;
  float rShift = uWbShiftR / 9.0;
  float bShift = uWbShiftB / 9.0;
  vec3 wbGain = vec3(
    1.0 + tempN * 0.16 + rShift * 0.13 - bShift * 0.04,
    1.0 + tempN * 0.02 - rShift * 0.03 - bShift * 0.02,
    1.0 - tempN * 0.16 + bShift * 0.14 - rShift * 0.04
  );
  col *= max(wbGain, vec3(0.4));

  // 3. Clarity (local micro-contrast in linear space)
  if (abs(uClarity) > 0.01) {
    vec2 r1 = texel * 3.0;
    vec2 r2 = texel * 6.5;
    vec3 blur = (
      srgbToLinear(texture(uTex, vUv + vec2(r1.x, 0.0)).rgb) +
      srgbToLinear(texture(uTex, vUv - vec2(r1.x, 0.0)).rgb) +
      srgbToLinear(texture(uTex, vUv + vec2(0.0, r1.y)).rgb) +
      srgbToLinear(texture(uTex, vUv - vec2(0.0, r1.y)).rgb) +
      srgbToLinear(texture(uTex, vUv + vec2(r2.x, r2.y)).rgb) +
      srgbToLinear(texture(uTex, vUv - vec2(r2.x, r2.y)).rgb) +
      srgbToLinear(texture(uTex, vUv + vec2(-r2.x, r2.y)).rgb) +
      srgbToLinear(texture(uTex, vUv + vec2(r2.x, -r2.y)).rgb)
    ) * 0.125 * exp2(uExposure) * max(wbGain, vec3(0.4));
    vec3 detail = col - blur;
    float midMask = clamp(1.0 - abs(luma(col) - 0.35) * 1.4, 0.25, 1.0);
    col = max(col + detail * (uClarity * 0.14) * midMask, vec3(0.0));
  }

  // 4. Soft Filmic Highlight Compression before matrix
  col = col / (1.0 + col * 0.18);
  col *= 1.18;

  // Convert to gamma working space for film matrix + HSL + S-curve
  vec3 srgb = linearToSrgb(clamp(col, 0.0, 2.5));

  // 5. Film Color Matrix
  srgb = clamp(uFilmMatrix * srgb, 0.0, 1.4);

  // 6. Selective Hue / Saturation + Global Color + Color Chrome Effect
  if (uMonochrome == 0) {
    vec3 hsl = rgbToHsl(clamp(srgb, 0.0, 1.0));
    float hSat = 0.0;
    float hShift = 0.0;
    sampleHueVector(hsl.x, hSat, hShift);

    // Subtle hue shift proportional to saturation
    hsl.x = fract(hsl.x + hShift * smoothstep(0.08, 0.45, hsl.y));

    // Global Color slider (-4..+4) + Film saturation + Selective hue saturation
    float satMult = (1.0 + uFilmSaturation + uColor * 0.11 + hSat);
    hsl.y = clamp(hsl.y * max(satMult, 0.0), 0.0, 1.0);

    // Color Chrome Effect: deepens luminance on richly saturated colors
    float ccStrength = uFilmContrast > -1.0 ? (uColorChrome * 0.22 + uColorChromeBias * 0.35) : 0.0;
    float chromaWeight = smoothstep(0.32, 0.92, hsl.y) * smoothstep(0.12, 0.78, hsl.z);
    hsl.z = clamp(hsl.z * (1.0 - ccStrength * chromaWeight * 0.36), 0.0, 1.0);

    srgb = hslToRgb(hsl);
  } else {
    float mono = dot(srgb, uMonoWeights);
    srgb = vec3(mono);
    if (uSepia > 0.001) {
      vec3 sepiaTone = vec3(mono * 1.07, mono * 0.94, mono * 0.78);
      srgb = mix(srgb, sepiaTone, uSepia);
    }
  }

  // 7. Parametric Filmic Tone Curve (Film Contrast + Fuji Highlights & Shadows)
  float y = clamp(luma(srgb), 0.0, 1.0);
  float cStrength = uFilmContrast;
  // S-curve around midpoint
  float sCurve = y - cStrength * 0.24 * sin(6.2831853 * y);

  // Highlights (-2..+4): negative rolls off highlights smoothly, positive adds punch
  float hiWeight = smoothstep(0.45, 0.98, y);
  sCurve += (uHighlights * 0.045) * hiWeight * (1.0 - y * 0.25);
  if (uHighlights < 0.0) {
    // Film shoulder roll-off
    sCurve = mix(sCurve, 1.0 - exp(-sCurve * (1.35 - uHighlights * 0.12)), hiWeight * 0.45);
  }

  // Shadows (-2..+4): negative lifts dark tones, positive deepens blacks
  float shWeight = 1.0 - smoothstep(0.02, 0.55, y);
  sCurve -= (uShadows * 0.055) * shWeight;
  if (uShadows < 0.0) {
    sCurve = max(sCurve, (-uShadows) * 0.028 * shWeight);
  }

  sCurve = clamp(sCurve, 0.0, 1.0);
  float scale = (y > 0.0005) ? (sCurve / y) : 1.0;
  srgb = clamp(srgb * mix(1.0, scale, 0.92), 0.0, 1.0);

  // 8. Split Toning (Film shadow & highlight casts)
  float toneY = luma(srgb);
  srgb += uShadowTint * (1.0 - smoothstep(0.0, 0.55, toneY));
  srgb += uHighlightTint * smoothstep(0.45, 1.0, toneY);
  srgb = clamp(srgb, 0.0, 1.0);

  // 9. Optical Film Halation / Warm Highlight Bloom
  if (uHalation > 0.5) {
    float hAmt = uHalation / 100.0;
    vec2 hStep1 = texel * 5.0;
    vec2 hStep2 = texel * 12.0;
    vec3 glow = vec3(0.0);
    vec2 dirs[8] = vec2[8](
      vec2(1.0, 0.0), vec2(-1.0, 0.0), vec2(0.0, 1.0), vec2(0.0, -1.0),
      vec2(0.707, 0.707), vec2(-0.707, 0.707), vec2(0.707, -0.707), vec2(-0.707, -0.707)
    );
    for (int i = 0; i < 8; i++) {
      vec3 s1 = texture(uTex, vUv + dirs[i] * hStep1).rgb;
      vec3 s2 = texture(uTex, vUv + dirs[i] * hStep2).rgb;
      float b1 = max(luma(s1) - 0.72, 0.0) / 0.28;
      float b2 = max(luma(s2) - 0.72, 0.0) / 0.28;
      glow += s1 * b1 * 0.65 + s2 * b2 * 0.35;
    }
    glow /= 8.0;
    // Warm halation bleed (amber-red emulsion scatter)
    vec3 halationTint = uMonochrome == 1 ? vec3(1.0) : vec3(1.18, 0.78, 0.56);
    srgb = 1.0 - (1.0 - srgb) * (1.0 - clamp(glow * halationTint * hAmt * 0.55, 0.0, 0.65));
  }

  // 10. Silver-Halide Organic Film Grain
  if (uGrainAmount > 0.5) {
    float gAmt = (uGrainAmount / 100.0) * 0.14;
    float scalePx = mix(1.0, 2.6, uGrainSize);
    vec2 grainCoord = (vUv * uOutSize) / scalePx;
    float n1 = valueNoise(grainCoord) - 0.5;
    float n2 = hash12(floor(grainCoord * 1.37)) - 0.5;
    float grain = mix(n1, n2, 0.45);
    // Silver halide grain is strongest in midtones and softer in pure highlights/blacks
    float gy = luma(srgb);
    float grainMask = 0.35 + 1.45 * gy * (1.0 - gy);
    if (uMonochrome == 1) {
      srgb += grain * gAmt * grainMask * 1.15;
    } else {
      float nr = (hash12(floor(grainCoord) + vec2(17.1, 3.7)) - 0.5) * 0.25;
      float nb = (hash12(floor(grainCoord) + vec2(5.3, 29.9)) - 0.5) * 0.25;
      srgb += vec3(grain + nr, grain, grain + nb) * gAmt * grainMask;
    }
    srgb = clamp(srgb, 0.0, 1.0);
  }

  // 11. Optical Vignette
  if (uVignette > 0.5) {
    float vAmt = (uVignette / 100.0) * 0.65;
    vec2 centered = (vUv - 0.5) * vec2(uOutSize.x / max(uOutSize.y, 1.0), 1.0);
    float dist = length(centered);
    float vig = 1.0 - smoothstep(0.32, 0.95, dist) * vAmt;
    srgb *= vig;
  }

  fragColor = vec4(clamp(srgb, 0.0, 1.0), 1.0);
}
`;

export class FujiWebGLEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext('webgl2', {
      preserveDrawingBuffer: true,
      premultipliedAlpha: false,
      antialias: false
    });
    if (!this.gl) {
      throw new Error('此裝置瀏覽器不支援 WebGL2');
    }
    this.maxTexSize = Math.min(this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE) || 4096, 4096);
    this.program = null;
    this.vao = null;
    this.texture = null;
    this.imgWidth = 0;
    this.imgHeight = 0;
    this.uniforms = {};
    this._initPipeline();
  }

  _compileShader(type, src) {
    const gl = this.gl;
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const msg = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`Shader compile error: ${msg}`);
    }
    return shader;
  }

  _initPipeline() {
    const gl = this.gl;
    const vs = this._compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = this._compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog));
    }
    this.program = prog;
    gl.useProgram(prog);

    // Fullscreen quad
    const verts = new Float32Array([
      -1, -1, 0, 0,
       1, -1, 1, 0,
      -1,  1, 0, 1,
       1,  1, 1, 1
    ]);
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, 'aPos');
    const aUv = gl.getAttribLocation(prog, 'aUv');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 16, 8);

    const names = [
      'uTex', 'uTexSize', 'uOutSize', 'uShowOriginal',
      'uExposure', 'uHighlights', 'uShadows', 'uColor', 'uClarity', 'uColorChrome',
      'uWbTemp', 'uWbShiftR', 'uWbShiftB',
      'uFilmContrast', 'uFilmSaturation', 'uFilmMatrix',
      'uShadowTint', 'uHighlightTint', 'uHueSat0', 'uHueSat1', 'uHueShift0', 'uHueShift1',
      'uColorChromeBias', 'uMonochrome', 'uMonoWeights', 'uSepia',
      'uGrainAmount', 'uGrainSize', 'uHalation', 'uVignette'
    ];
    for (const name of names) {
      this.uniforms[name] = gl.getUniformLocation(prog, name);
    }
  }

  setImage(imageSource) {
    const gl = this.gl;
    if (this.texture) gl.deleteTexture(this.texture);

    const srcW = imageSource.naturalWidth || imageSource.width;
    const srcH = imageSource.naturalHeight || imageSource.height;
    let targetW = srcW;
    let targetH = srcH;
    if (Math.max(srcW, srcH) > this.maxTexSize) {
      const ratio = this.maxTexSize / Math.max(srcW, srcH);
      targetW = Math.round(srcW * ratio);
      targetH = Math.round(srcH * ratio);
    }

    // Resize via 2D canvas only when exceeding GPU max texture size
    let uploadSource = imageSource;
    if (targetW !== srcW || targetH !== srcH) {
      const tmp = document.createElement('canvas');
      tmp.width = targetW;
      tmp.height = targetH;
      const ctx = tmp.getContext('2d');
      ctx.drawImage(imageSource, 0, 0, targetW, targetH);
      uploadSource = tmp;
    }

    this.imgWidth = targetW;
    this.imgHeight = targetH;

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, uploadSource);
    this.texture = tex;
  }

  render(params, { showOriginal = false, maxDimension = 1440 } = {}) {
    if (!this.texture || !this.imgWidth || !this.imgHeight) return;
    const gl = this.gl;

    let outW = this.imgWidth;
    let outH = this.imgHeight;
    if (maxDimension && Math.max(outW, outH) > maxDimension) {
      const ratio = maxDimension / Math.max(outW, outH);
      outW = Math.max(1, Math.round(outW * ratio));
      outH = Math.max(1, Math.round(outH * ratio));
    }

    if (this.canvas.width !== outW || this.canvas.height !== outH) {
      this.canvas.width = outW;
      this.canvas.height = outH;
    }

    const film = getFilmById(params.filmId);
    gl.viewport(0, 0, outW, outH);
    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.uniform1i(this.uniforms.uTex, 0);
    gl.uniform2f(this.uniforms.uTexSize, this.imgWidth, this.imgHeight);
    gl.uniform2f(this.uniforms.uOutSize, outW, outH);
    gl.uniform1i(this.uniforms.uShowOriginal, showOriginal ? 1 : 0);

    gl.uniform1f(this.uniforms.uExposure, params.exposure);
    gl.uniform1f(this.uniforms.uHighlights, params.highlights);
    gl.uniform1f(this.uniforms.uShadows, params.shadows);
    gl.uniform1f(this.uniforms.uColor, params.color);
    gl.uniform1f(this.uniforms.uClarity, params.clarity);
    gl.uniform1f(this.uniforms.uColorChrome, params.colorChrome);

    gl.uniform1f(this.uniforms.uWbTemp, params.wbTemp);
    gl.uniform1f(this.uniforms.uWbShiftR, params.wbShiftR);
    gl.uniform1f(this.uniforms.uWbShiftB, params.wbShiftB);

    gl.uniform1f(this.uniforms.uFilmContrast, film.contrast);
    gl.uniform1f(this.uniforms.uFilmSaturation, film.saturation);
    // WebGL expects column-major when transpose=false, or transpose row-major manually
    const m = film.matrix;
    gl.uniformMatrix3fv(this.uniforms.uFilmMatrix, false, new Float32Array([
      m[0], m[3], m[6],
      m[1], m[4], m[7],
      m[2], m[5], m[8]
    ]));
    gl.uniform3fv(this.uniforms.uShadowTint, new Float32Array(film.shadowTint));
    gl.uniform3fv(this.uniforms.uHighlightTint, new Float32Array(film.highlightTint));
    gl.uniform3f(this.uniforms.uHueSat0, film.hueSat[0], film.hueSat[1], film.hueSat[2]);
    gl.uniform3f(this.uniforms.uHueSat1, film.hueSat[3], film.hueSat[4], film.hueSat[5]);
    gl.uniform3f(this.uniforms.uHueShift0, film.hueShift[0], film.hueShift[1], film.hueShift[2]);
    gl.uniform3f(this.uniforms.uHueShift1, film.hueShift[3], film.hueShift[4], film.hueShift[5]);
    gl.uniform1f(this.uniforms.uColorChromeBias, film.colorChromeBias);
    gl.uniform1i(this.uniforms.uMonochrome, film.monochrome ? 1 : 0);
    gl.uniform3fv(this.uniforms.uMonoWeights, new Float32Array(film.monoWeights));
    gl.uniform1f(this.uniforms.uSepia, film.sepia || 0);

    gl.uniform1f(this.uniforms.uGrainAmount, params.grainAmount);
    gl.uniform1f(this.uniforms.uGrainSize, params.grainSize);
    gl.uniform1f(this.uniforms.uHalation, params.halation);
    gl.uniform1f(this.uniforms.uVignette, params.vignette);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.finish();
  }
}
