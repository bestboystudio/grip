// Grip compositor. One module, one entry point per pass; renderer.ts drives them and joins glass.wgsl in.
// Colors are sRGB-encoded. Blended passes output premultiplied alpha. Coordinates are output px,
// origin top-left; "u" is unzoomed px (scene space), mapped to output by the zoom view.
// The frame target's alpha is not coverage: it is the dither mark (1 = smooth synthetic content
// such as gradients and shadows that needs dithering, 0 = video that must stay untouched).

struct Frame {
  a: vec4f,        // output w, h, unit (px per style unit), view samples
  viewT: vec4f,    // view at t: center x, y, scale; viewport corner radius
  scr: vec4f,      // rect of the whole recording (unzoomed px)
  scr2: vec4f,     // screen radius, has screen, mask count, shadow strength
  scr3: vec4f,     // screen source w, h (px), pixelate block (source px), blur mip level
  dev: vec4f,      // device parts, first part drawn over the screen, shadow casters, inset (px)
  sh: array<vec4f, 4>,      // shadow casters: rect, (radius)
  views: array<vec4f, 16>,  // shutter samples of the view: center x, y, scale
  parts: array<vec4f, 48>,  // device parts: rect, radii (tl tr br bl), top rgba, bottom rgba
  masks: array<vec4f, 32>,  // rect (screen source px), (kind 0 blur 1 pixelate 2 highlight, opacity, radius)
  cur: vec4f,      // cursor samples, opacity, samples per pixel, has cursor
  curImg: vec4f,   // image w, h, hotspot x, y (image px)
  curTex: vec4f,   // texture px per image px, clipped to the screen frame (a cropped recording)
  curBox: vec4f,   // swept bounds x0, y0, x1, y1 (output px)
  curS: array<vec4f, 16>,   // shutter samples of the cursor: x, y (unzoomed), unzoomed px per image px, angle
  cam: vec4f,      // rect (output px)
  cam1: vec4f,     // radius, shadow, opacity, mirror
  cam2: vec4f,     // crop (normalized)
  cam3: vec4f,     // remove background, has lut, lut size
  cam4: vec4f,     // camera source w, h
  lutMin: vec4f,
  lutMax: vec4f,
  fin: vec4f,      // has overlay, click effect (0 none, 1 swell, 2 wave, 3 circle, 4 focus ring), screen through the BT.709 curve (screenTap), px per unit of a click effect
  vp: vec4f,       // viewport (output px): the zoom view shows through it, everything outside is unzoomed
  vis: vec4f,      // shown part of the recording (unzoomed px): all of scr, or its crop; the frame is this grown by dev.w
  clicks: array<vec4f, 4>, // click effects: x, y, radius (unzoomed px), strength
  loupes: array<vec4f, 8>, // lenses at t, two slots each: center x, y (unzoomed), radius (unzoomed px), magnification;
                           // opacity, samples in loupeS (1: still), stretch (along the motion, length = elongation). Radius 0: none
  loupeS: array<vec4f, 72>, // each lens across the shutter: LENS_SAMPLES samples of two slots, laid out like loupes
  ins: vec4f,      // the inset band: rgb (r < 0: the recording's edge, stretched), opacity
  lift: vec4f,     // per lens in loupes: how far it is picked up off the screen, 0 to 1
  up: vec4f,       // region of the recording the upscaler redrew into upTex (recording px): x, y, w, h; w 0: none
  up2: vec4f,      // where its redraw holds (recording px): x0, y0, x1, y1
  up3: vec4f,      // upTex px per recording px
}

@group(0) @binding(0) var<uniform> F: Frame;
@group(0) @binding(1) var samp: sampler;
@group(0) @binding(2) var bgTex: texture_2d<f32>;
@group(0) @binding(3) var smallTex: texture_2d<f32>;
@group(0) @binding(4) var lutTex: texture_3d<f32>;
@group(0) @binding(5) var upTex: texture_2d<f32>;
@group(1) @binding(0) var screenTex: texture_external;
@group(1) @binding(1) var camTex: texture_external;
@group(1) @binding(2) var matteTex: texture_external;
@group(2) @binding(0) var cursorTex: texture_2d<f32>;

struct VO {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
}

@vertex fn vs_full(@builtin(vertex_index) i: u32) -> VO {
  let uv = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  var o: VO;
  o.pos = vec4f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, 0.0, 1.0);
  o.uv = uv;
  return o;
}

// Quad over b = (x0, y0, x1, y1) in output px, drawn as a 4-vertex triangle strip.
fn box(i: u32, b: vec4f) -> VO {
  let c = vec2f(f32(i & 1u), f32(i >> 1u));
  let p = mix(b.xy, b.zw, c);
  var o: VO;
  o.pos = vec4f(p.x / F.a.x * 2.0 - 1.0, 1.0 - p.y / F.a.y * 2.0, 0.0, 1.0);
  o.uv = c;
  return o;
}

// ---- Shared math ----

fn unview(p: vec2f, v: vec3f) -> vec2f { return (p - F.a.xy * 0.5) / v.z + v.xy; }
fn toOut(u: vec2f, v: vec3f) -> vec2f { return (u - v.xy) * v.z + F.a.xy * 0.5; }

// View across the shutter, f in 0..1, piecewise linear between samples.
fn viewAt(f: f32) -> vec3f {
  let n = i32(F.a.w);
  if (n <= 1) { return F.views[0].xyz; }
  let x = clamp(f, 0.0, 1.0) * f32(n - 1);
  let i = min(i32(x), n - 2);
  return mix(F.views[i].xyz, F.views[i + 1].xyz, x - f32(i));
}

fn curAt(f: f32) -> vec4f {
  let n = i32(F.cur.x);
  if (n <= 1) { return F.curS[0]; }
  let x = clamp(f, 0.0, 1.0) * f32(n - 1);
  let i = min(i32(x), n - 2);
  return mix(F.curS[i], F.curS[i + 1], x - f32(i));
}

// Signed distance to a rounded box centered at the origin; r4 = corner radii (tl, tr, br, bl).
fn sdBox(p: vec2f, half: vec2f, r4: vec4f) -> f32 {
  let rs = select(r4.xw, r4.yz, p.x > 0.0);
  let r = select(rs.x, rs.y, p.y > 0.0);
  let q = abs(p) - half + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, vec2f(0.0))) - r;
}

// How much of output pixel p is inside the zoom viewport: 1 everywhere unless a split layout gives
// the screen its own panel, whose zoomed content must stay inside it.
fn inView(p: vec2f) -> f32 {
  let half = F.vp.zw * 0.5;
  return cover(sdBox(p - F.vp.xy - half, half, vec4f(F.viewT.w)), 1.0);
}

// Gaussian-blurred rounded box: exact along x (erf2, glass.wgsl), 4-tap integration along y.
fn shadowRow(x: f32, y: f32, sigma: f32, r: f32, half: vec2f) -> f32 {
  let d = min(half.y - r - abs(y), 0.0);
  let c = half.x - r + sqrt(max(0.0, r * r - d * d));
  let i = 0.5 + 0.5 * erf2((x + vec2f(-c, c)) * (0.70710678 / sigma));
  return i.y - i.x;
}
fn boxShadow(p: vec2f, half: vec2f, sigma: f32, r: f32) -> f32 {
  let a = clamp(-3.0 * sigma, p.y - half.y, p.y + half.y);
  let b = clamp(3.0 * sigma, p.y - half.y, p.y + half.y);
  let step = (b - a) * 0.25;
  var y = a + step * 0.5;
  var v = 0.0;
  for (var i = 0; i < 4; i++) {
    v += shadowRow(p.x, p.y - y, sigma, r, half) * exp(-y * y / (2.0 * sigma * sigma)) * step;
    y += step;
  }
  return v / (2.50662827 * sigma);
}

// ---- Zoomed layer: background, shadow, device, screen with masks ----

// Mirrored past the frame's edge, where a zoomed view may reach: clamped, the edge's pixels smear into streaks.
fn background(u: vec2f) -> vec3f { return textureSampleLevel(bgTex, samp, 1.0 - abs(1.0 - abs(u / F.a.xy)), 0.0).rgb; }

fn shadowAlpha(u: vec2f) -> f32 {
  let unit = F.a.z;
  let s1 = 30.0 * unit;
  let o1 = 16.0 * unit;
  let s2 = 3.0 * unit;
  var a = 0.0;
  for (var i = 0; i < i32(F.dev.z); i++) {
    let r = F.sh[i * 2];
    let rad = F.sh[i * 2 + 1].x;
    let half = r.zw * 0.5;
    let p = u - r.xy - half;
    let sd = sdBox(p, half, vec4f(rad));
    if (sd < -2.0 || sd > 3.0 * s1 + o1) { continue; } // hidden under the opaque caster, or too far
    let key = boxShadow(p - vec2f(0.0, o1), half, s1, rad);
    let amb = boxShadow(p - vec2f(0.0, unit), half, s2, rad);
    a = max(a, 1.0 - (1.0 - key * 0.65 * F.scr2.w) * (1.0 - amb * 0.35 * F.scr2.w));
  }
  return a;
}

fn part(c: vec3f, u: vec2f, i: i32, aa: f32) -> vec3f {
  let r = F.parts[i * 4];
  let half = r.zw * 0.5;
  let p = u - r.xy - half;
  if (any(abs(p) > half + vec2f(aa))) { return c; }
  let k = cover(sdBox(p, half, F.parts[i * 4 + 1]), aa);
  let col = mix(F.parts[i * 4 + 2], F.parts[i * 4 + 3], clamp((u.y - r.y) / r.w, 0.0, 1.0));
  return mix(c, col.rgb, k * col.a);
}

// A color of the recording as recorded. A screen recording's pixels are sRGB, but older ones are
// tagged BT.709, and a hardware-decoded BT.709 frame arrives through macOS's display curve for it
// (gamma 1.961, then sRGB), every midtone lifted (128 -> 139): fin.z undoes that curve.
fn recorded(c: vec3f) -> vec3f {
  if (F.fin.z < 0.5) { return c; }
  let s = clamp(c, vec3f(0.0), vec3f(1.0));
  let linear = select(pow((s + 0.055) / 1.055, vec3f(2.4)), s / 12.92, s <= vec3f(0.04045));
  return pow(linear, vec3f(1.0 / 1.961));
}

// One bilinear tap of the recording.
fn screenTap(uv: vec2f) -> vec3f { return recorded(textureSampleBaseClampToEdge(screenTex, samp, uv).rgb); }

// Past the recording's pixel density (m < 1), the upscaler's redraw of it (upscale.wgsl) shows
// instead, coming in from UP_FROM to UP_FULL, so a zoom passing through 1:1 shows no step.
const UP_FROM = 1.0;
const UP_FULL = 0.85;
fn upShare(uv: vec2f, m: f32) -> f32 {
  let p = uv * F.scr3.xy;
  if (F.up.z <= 0.0 || any(p < F.up2.xy) || any(p > F.up2.zw)) { return 0.0; }
  return clamp((UP_FROM - m) / (UP_FROM - UP_FULL), 0.0, 1.0);
}

// The redraw at uv, box-filtered like screenSample where it shows denser than the output.
fn upSample(uv: vec2f, m: f32) -> vec3f {
  let tex = vec2f(textureDimensions(upTex));
  let at = clamp((uv * F.scr3.xy - F.up.xy) * F.up3.x, vec2f(0.5), F.up.zw * F.up3.x - 0.5) / tex; // upTex can be larger than what it holds
  let n = m * F.up3.x; // upTex px per output px
  if (n <= 1.3) { return textureSampleLevel(upTex, samp, at, 0.0).rgb; }
  let k = min(ceil(n / 1.5), 4.0);
  let step = n / k / tex;
  var c = vec3f(0.0);
  for (var j = 0.0; j < k; j += 1.0) {
    for (var i = 0.0; i < k; i += 1.0) {
      c += textureSampleLevel(upTex, samp, at + (vec2f(i, j) - 0.5 * (k - 1.0)) * step, 0.0).rgb;
    }
  }
  return c / (k * k);
}

// Box-filtered screen sample: m = source px per output px. Minified video gets k x k bilinear
// taps so text does not shimmer or alias in small previews.
fn screenSample(uv: vec2f, m: f32) -> vec3f {
  if (m <= 1.3) {
    let c = screenTap(uv);
    let k = upShare(uv, m);
    if (k > 0.0) { return mix(c, upSample(uv, m), k); }
    return c;
  }
  let k = min(ceil(m / 1.5), 4.0);
  let step = m / k / F.scr3.xy;
  var c = vec3f(0.0);
  for (var j = 0.0; j < k; j += 1.0) {
    for (var i = 0.0; i < k; i += 1.0) {
      c += screenTap(uv + (vec2f(i, j) - 0.5 * (k - 1.0)) * step);
    }
  }
  return c / (k * k);
}

// Blur mask color: a tent filter over a coarse level of the quarter-res screen pyramid.
fn blurred(uv: vec2f) -> vec3f {
  let lod = F.scr3.w;
  let t = exp2(lod) * 4.0 / F.scr3.xy;
  var c = vec3f(0.0);
  for (var j = -2; j <= 2; j++) {
    for (var i = -2; i <= 2; i++) {
      let w = (3.0 - abs(f32(i))) * (3.0 - abs(f32(j)));
      c += textureSampleLevel(smallTex, samp, uv + vec2f(f32(i), f32(j)) * t, lod).rgb * w;
    }
  }
  return c / 81.0;
}

// Blur and pixelate masks, in screen source px so they stay locked to the content through zooms.
fn masked(c0: vec3f, uv: vec2f, m: f32) -> vec4f {
  var c = c0;
  var mark = 0.0;
  let ps = uv * F.scr3.xy;
  for (var i = 0; i < i32(F.scr2.z); i++) {
    let r = F.masks[i * 2];
    let k = F.masks[i * 2 + 1];
    if (k.x > 1.5) { continue; }
    let half = r.zw * 0.5;
    let cv = cover(sdBox(ps - r.xy - half, half, vec4f(k.z)), max(m, 1.0)) * k.y;
    if (cv <= 0.0) { continue; }
    var e: vec3f;
    if (k.x < 0.5) {
      e = blurred(uv);
    } else {
      let b = F.scr3.z;
      let cell = r.xy + (floor((ps - r.xy) / b) + 0.5) * b;
      e = textureSampleLevel(smallTex, samp, cell / F.scr3.xy, log2(b / 4.0)).rgb;
    }
    c = mix(c, e, cv);
    mark = max(mark, cv);
  }
  return vec4f(c, mark);
}

// Coverage of the screen frame at unzoomed point u: the shown recording grown by the inset, rounded.
fn frameCover(u: vec2f, aa: f32) -> f32 {
  let half = F.vis.zw * 0.5;
  return cover(sdBox(u - F.vis.xy - half, half + F.dev.w, vec4f(F.scr2.x)), aa);
}

// Coverage of the recording itself, inside the inset band, its corners concentric with the frame's.
fn recCover(u: vec2f, aa: f32) -> f32 {
  let half = F.vis.zw * 0.5;
  return cover(sdBox(u - F.vis.xy - half, half, vec4f(max(F.scr2.x - F.dev.w, 0.0))), aa);
}

// The recording at unzoomed point u with its masks: rgb + dither mark.
fn screenAt(u: vec2f, aa: f32) -> vec4f {
  let r = F.scr;
  let uv = (clamp(u, F.vis.xy, F.vis.xy + F.vis.zw) - r.xy) / r.zw; // held to the shown part: the inset takes its edge color
  let m = F.scr3.x / r.z * aa;
  return masked(screenSample(uv, m), uv, m);
}

// ---- Click effects on the screen's glass (CLICK_FX in overlays/index.ts times them) ----
// clicks[i] is x, y, radius (unzoomed px), strength; fin.y picks the effect: 1 swell, 2 wave,
// 3 circle, 4 focus ring. They are drawn in this pass, so the loupe and motion blur carry them and
// the cursor, drawn later, floats above.
//
// Swell and wave raise one crest per click, h(r) = g((r - f) / w) + g((-r - f) / w) with
// g(x) = exp(-x^2), whose front f runs out from the click, mirrored so the surface stays smooth at
// its center. The recording is sampled along the slope, so the crest magnifies what it passes like
// a thin lens and dispersion bends the colors around it into a rainbow. Each crest stays several
// times wider than its shift, so text bends and swells instead of folding into rainbow noise.
// The swell is broad, unlit, and blurred along the bend. The wave is narrower and
// catches the loupe's key light, so it still shows over flat UI.

const SLOPE = 0.857764; // steepest |g'|, sqrt(2 / e)

struct Crest {
  w: f32,     // width, units
  shift: f32, // refraction at the steepest slope, units
  tilt: f32,  // surface tilt at the steepest slope, for the light
  shade: f32, // how much the light brightens and darkens the slopes
  spec: f32,  // specular highlight strength
  disp: f32,  // dispersion: red bends 1 - disp as far as green, blue 1 + disp
  blur: f32,  // smear along the bend, as a fraction of the shift
}

fn crest() -> Crest {
  if (F.fin.y == 1.0) { return Crest(60.0, 6.0, 0.0, 0.0, 0.0, 0.72, 0.5); }
  return Crest(22.0, 4.5, 0.45, 0.1, 0.6, 0.48, 0.0);
}

// Slope of every live crest at unzoomed point u: dimensionless, outward is uphill.
fn ripples(u: vec2f, k: Crest) -> vec2f {
  let w = k.w * F.fin.w;
  var v = vec2f(0.0);
  for (var i = 0; i < 4; i++) {
    let c = F.clicks[i]; // x, y, front, strength
    let q = u - c.xy;
    let r = length(q);
    if (c.w <= 0.0 || r > c.z + 3.0 * w) { continue; } // gone, or ahead of the front: still glass
    let a = (r - c.z) / w;
    let b = (r + c.z) / w;
    v += q / max(r, 1e-3) * -2.0 * (a * exp(-a * a) + b * exp(-b * b)) * c.w; // g'(a) - g'(-b)
  }
  return v;
}

// The recording shifted by off, red bending least and blue most.
fn bent(u: vec2f, off: vec2f, d: f32, aa: f32) -> vec4f {
  let s = screenAt(u + off, aa);
  return vec4f(screenAt(u + off * (1.0 - d), aa).r, s.g, screenAt(u + off * (1.0 + d), aa).b, s.a);
}

fn rippled(u: vec2f, v: vec2f, k: Crest, aa: f32) -> vec4f {
  let off = v * (k.shift / SLOPE) * F.fin.w;
  var s: vec4f;
  if (k.blur > 0.0) { // taps along the bend: blur follows the distortion, still glass stays sharp
    s = vec4f(0.0);
    for (var i = 0; i < 7; i++) { s += bent(u, off * (1.0 + k.blur * (f32(i) / 3.0 - 1.0)), k.disp, aa); }
    s /= 7.0;
  } else {
    s = bent(u, off, k.disp, aa);
  }
  let tilt = k.tilt / SLOPE;
  let n = normalize(vec3f(-v * tilt, 1.0));
  let L = normalize(KEY);
  let lit = dot(n, L) / L.z - 1.0; // 0 on still glass, > 0 facing the light
  let spec = pow(max(dot(n, normalize(L + vec3f(0.0, 0.0, 1.0))), 0.0), 90.0) * k.spec;
  return vec4f(max(s.rgb * (1.0 + k.shade * lit), vec3f(0.0)) + spec, max(s.a, min(length(v) * tilt * 4.0, 1.0)));
}

const FOCUS_W = 2.5; // focus ring line width, units
const FOCUS_TINT = vec3f(0.525, 0.463, 1.0); // violet, sRGB

// The circle and the focus ring over the recording's color c at u: rgb and coverage (for the dither mark).
fn clickMarks(c: vec3f, u: vec2f, aa: f32) -> vec4f {
  var o = c;
  var cover = 0.0;
  let circle = F.fin.y == 3.0;
  for (var i = 0; i < 4; i++) {
    let k = F.clicks[i]; // x, y, radius, opacity
    if (k.w <= 0.0) { continue; }
    let r = length(u - k.xy);
    if (circle) {
      // A tinted disc, lighter in the middle with a crisp rim. It darkens light UI and lightens dark
      // UI, with one tone per click taken from around it so it never flips color across text.
      if (r > k.z + 2.0 * aa) { continue; }
      var l = 0.0;
      for (var j = 0; j < 8; j++) {
        let ang = f32(j) * 0.785398;
        l += dot(screenAt(k.xy + vec2f(cos(ang), sin(ang)) * 14.0 * F.fin.w, aa).rgb, vec3f(0.2126, 0.7152, 0.0722));
      }
      let tone = select(vec3f(1.0), vec3f(0.0), l > 4.0);
      let inside = 1.0 - smoothstep(k.z - aa, k.z + aa, r);
      let rim = 1.0 - smoothstep(0.0, 1.5 * aa, abs(r - k.z + aa));
      let rn = min(r / k.z, 1.0);
      let a = k.w * clamp(inside * (0.55 + 0.45 * rn * rn) + 0.96 * rim, 0.0, 1.0);
      o = mix(o, tone, a);
      cover = max(cover, a);
    } else {
      // A violet line with a soft light rim that keeps it off dark text.
      let w = FOCUS_W * F.fin.w;
      let d = abs(r - k.z);
      let halo = exp(-pow(d / (1.8 * w + F.fin.w), 2.0));
      let line = 1.0 - smoothstep(0.5 * (w - aa), 0.5 * (w + aa), d);
      o = mix(mix(o, vec3f(1.0), 0.5 * halo * k.w), FOCUS_TINT, 0.95 * line * k.w);
      cover = max(cover, max(0.5 * halo, line) * k.w);
    }
  }
  return vec4f(o, cover);
}

// Everything under the zoom view except the cursor, at unzoomed point u. rgb + dither mark.
fn zoomed(u: vec2f, aa: f32) -> vec4f {
  var c = background(u);
  if (F.scr2.y < 0.5) { return vec4f(c, 1.0); }
  let cv = frameCover(u, aa);
  // The shadow falls outside the frame only, as the camera's does: a see-through band shows the background
  // clean, where a shadow cut off inside the frame's edge showed as a hard dark rim.
  if (F.scr2.w > 0.0) { c *= 1.0 - shadowAlpha(u) * (1.0 - cv); }
  let n = i32(F.dev.x);
  let over = i32(F.dev.y);
  for (var i = 0; i < over; i++) { c = part(c, u, i, aa); }
  var mark = 1.0;
  if (cv > 0.0) {
    let fx = F.fin.y;
    var s: vec4f;
    var v = vec2f(0.0);
    var k: Crest;
    if (fx == 1.0 || fx == 2.0) { k = crest(); v = ripples(u, k); }
    if (dot(v, v) > 1e-8) { s = rippled(u, v, k, aa); } else { s = screenAt(u, aa); }
    if (fx >= 3.0) { let m = clickMarks(s.rgb, u, aa); s = vec4f(m.rgb, max(s.a, m.a)); }
    // The band under the recording: its color, or the recording's edge (s, held there), at its opacity.
    let edge = F.ins.x < 0.0;
    let rc = recCover(u, aa);
    c = mix(c, select(F.ins.rgb, s.rgb, edge), cv * F.ins.w);
    c = mix(c, s.rgb, rc);
    mark = mix(1.0, s.a, select(rc, cv, edge && F.ins.w >= 1.0)); // an opaque edge band is video too
  }
  for (var i = over; i < n; i++) { c = part(c, u, i, aa); }
  return vec4f(c, mark);
}

@fragment fn fs_main(v: VO) -> @location(0) vec4f {
  let p = v.pos.xy;
  let k = inView(p);
  var c = vec4f(0.0);
  if (k > 0.0) { c = zoomed(unview(p, F.viewT.xyz), 1.0 / F.viewT.z); }
  if (k < 1.0) { c = mix(zoomed(p, 1.0), c, k); }
  return c;
}

// Motion blur of the zoomed layer, drawn from the frame rendered at t (zTex). Everything under the
// view is still in scene space, so the content under pixel p at shutter time f sits exactly at
// toOut(unview(p, view_f), view_t) in that frame: averaging those taps equals rendering every
// sub-frame, at one texture fetch per tap. The tap count follows the pixel's own displacement.
@group(0) @binding(30) var zTex: texture_2d<f32>;

@fragment fn fs_viewblur(v: VO) -> @location(0) vec4f {
  let p = v.pos.xy;
  if (inView(p) < 1.0) { return textureLoad(zTex, vec2i(p), 0); } // unzoomed there: nothing moves
  let n = i32(F.a.w);
  let vt = F.viewT.xyz;
  let d = length(unview(p, F.views[n - 1].xyz) - unview(p, F.views[0].xyz)) * vt.z;
  let count = clamp(i32(ceil(d / 1.25)), 1, 64);
  if (count == 1) { return textureLoad(zTex, vec2i(p), 0); }
  let j = ign(p);
  var acc = vec4f(0.0);
  var w = 0.0;
  for (var i = 0; i < count; i++) {
    let q = toOut(unview(p, viewAt((f32(i) + j) / f32(count))), vt);
    if (all(q >= vec2f(0.0)) && all(q <= F.a.xy) && inView(q) >= 1.0) { // outside the rendered zoomed layer: skip, never smear the edge
      acc += textureSampleLevel(zTex, samp, q / F.a.xy, 0.0);
      w += 1.0;
    }
  }
  return select(textureLoad(zTex, vec2i(p), 0), acc / w, w > 0.0);
}

// ---- Cursor ----

// vs: output px per unzoomed px.
fn cursorAt(u: vec2f, s: vec4f, vs: f32) -> vec4f {
  let d = u - s.xy;
  let ca = cos(s.w);
  let sa = sin(s.w);
  let q = vec2f(ca * d.x + sa * d.y, -sa * d.x + ca * d.y) / s.z + F.curImg.zw;
  let uv = q / F.curImg.xy;
  if (any(uv < vec2f(0.0)) || any(uv > vec2f(1.0))) { return vec4f(0.0); }
  let lod = log2(max(F.curTex.x / (s.z * vs), 1e-4));
  let c = textureSampleLevel(cursorTex, samp, uv, max(lod - 0.5, 0.0)); // slight sharpening bias: the art is 8x supersampled
  // A crop hides the cursor past the shown part, like the content under it.
  return select(c, c * frameCover(u, 1.0 / vs), F.curTex.y > 0.5);
}

@vertex fn vs_cursor(@builtin(vertex_index) i: u32) -> VO { return box(i, F.curBox); }

@fragment fn fs_cursor(v: VO) -> @location(0) vec4f {
  let p = v.pos.xy;
  let count = i32(F.cur.z);
  if (count <= 1) { return cursorAt(unview(p, viewAt(0.5)), curAt(0.5), viewAt(0.5).z) * F.cur.y * inView(p); }
  let j = ign(p);
  var acc = vec4f(0.0);
  for (var i = 0; i < count; i++) {
    let f = (f32(i) + j) / f32(count);
    let w = viewAt(f);
    acc += cursorAt(unview(p, w), curAt(f), w.z);
  }
  return acc / f32(count) * F.cur.y * inView(p);
}

// ---- Highlight masks: dim everything outside them ----

fn dimAt(u: vec2f, aa: f32) -> f32 {
  var inside = 0.0;
  var op = 0.0;
  let k = F.scr.zw / F.scr3.xy; // unzoomed px per source px
  for (var i = 0; i < i32(F.scr2.z); i++) {
    let m = F.masks[i * 2 + 1];
    if (m.x < 1.5) { continue; }
    let r = F.masks[i * 2];
    let half = r.zw * k * 0.5;
    inside = max(inside, cover(sdBox(u - F.scr.xy - r.xy * k - half, half, vec4f(m.z * k.x)), aa));
    op = max(op, m.y);
  }
  return 0.55 * op * (1.0 - inside);
}

@fragment fn fs_highlight(v: VO) -> @location(0) vec4f {
  let p = v.pos.xy;
  let k = inView(p);
  var d = 0.0;
  if (k > 0.0) { d = dimAt(unview(p, F.viewT.xyz), 1.0 / F.viewT.z); }
  if (k < 1.0) { d = mix(dimAt(p, 1.0), d, k); }
  return vec4f(0.0, 0.0, 0.0, d);
}

// ---- Glass loupe: a lens over the zoomed layer, masks, cursor and highlight included ----
// Its optics, light, and shadow are glass.wgsl's. Several lenses draw in order, a later one over an earlier one.

const LENSES = 4u;
const LENS_SAMPLES = 9u; // per lens in F.loupeS (renderer.ts LOUPE_SAMPLES)

// What the lens shows at unzoomed point um, but the cursor: the zoomed layer under the highlight dim.
fn underLens(um: vec2f, aa: f32) -> vec3f { return zoomed(um, aa).rgb * (1.0 - dimAt(um, aa)); }

// What lens L shows at unzoomed point u (aa unzoomed px per output px), bent and split into colors at
// the rim, but the cursor; and the highlight dim there, which falls on the cursor too.
fn lensView(L: Lens, u: vec2f, aa: f32) -> vec4f {
  let c = L.a.xy;
  let q = u - c;
  let rho = min(length(drop(q, L.b.zw)) / L.a.z, 1.0);
  let m = lensMap(rho, L.a.w);
  let shown = m.x / max(rho, 1e-4);
  let foot = aa * max(abs(m.y), shown); // unzoomed px per output px
  let dim = dimAt(c + q * shown, foot);
  var col = zoomed(c + q * shown, foot).rgb * (1.0 - dim);
  if (rho > 1.0 - BEVEL) { // dispersion
    let rb = dispersed(rho, L.a.w, m.x);
    col = vec3f(underLens(c + q * rb.x, foot).r, col.g, underLens(c + q * rb.y, foot).b);
  }
  return vec4f(col, dim);
}

struct Lens { a: vec4f, b: vec4f } // two slots of F.loupes

// Lens i at shutter time f in 0..1, piecewise linear between its samples; at t when f < 0 or it is still.
fn lensOf(i: u32, f: f32) -> Lens {
  let n = u32(F.loupes[2u * i + 1u].y);
  if (f < 0.0 || n <= 1u) { return Lens(F.loupes[2u * i], F.loupes[2u * i + 1u]); }
  let x = clamp(f, 0.0, 1.0) * f32(n - 1u);
  let k = min(u32(x), n - 2u);
  let w = x - f32(k);
  let j = 2u * (i * LENS_SAMPLES + k);
  return Lens(mix(F.loupeS[j], F.loupeS[j + 2u], w), mix(F.loupeS[j + 1u], F.loupeS[j + 3u], w));
}

// Lens L at unzoomed point u (vt the view, aa unzoomed px per output px, cs the cursor sample) as
// one of count shutter samples, over view, what it shows there at t (lensView): premultiplied color, coverage.
fn lensAt(L: Lens, u: vec2f, vt: vec3f, aa: f32, cs: vec4f, count: i32, view: vec4f) -> vec4f {
  let c = L.a.xy;
  let R = L.a.z;
  let mag = L.a.w;
  let op = L.b.x;
  let st = L.b.zw;
  let q = u - c;
  let sq = drop(q, st);
  let d = length(sq);
  let cv = cover(d - R, 2.0 * aa); // glass ends in a crisp cut
  if (cv <= 0.0) { return vec4f(0.0); }

  let rho = min(d / R, 1.0);
  let gq = drop(sq, st); // gradient of d: the rim's normal
  let dir = gq / max(length(gq), 1e-6);
  let m = lensMap(rho, mag);
  let shown = m.x / max(rho, 1e-4); // 1 / mag on the flat top: the magnification stays round when stretched
  let s = clamp((rho - (1.0 - BEVEL)) / BEVEL, 0.0, 1.0); // 0 on the flat top, 1 at the rim
  let foot = aa * max(abs(m.y), shown); // unzoomed px per output px
  var col = view.rgb;
  if (F.cur.w > 0.5) {
    let vs = vt.z / foot * aa;
    let k = cursorAt(c + q * shown, cs, vs) * F.cur.y;
    var kr = k;
    var kb = k;
    if (s > 0.0 && count <= 4) { // dispersion: smeared further than a few px, the cursor's fringes are gone in the blur
      let rb = dispersed(rho, mag, m.x);
      kr = cursorAt(c + q * rb.x, cs, vs) * F.cur.y;
      kb = cursorAt(c + q * rb.y, cs, vs) * F.cur.y;
    }
    col = vec3f(kr.r, k.g, kb.b) * (1.0 - view.a) + col * (1.0 - vec3f(kr.a, k.a, kb.a));
  }

  // Appearing, the magnification grows from 1, where the lens shows exactly what lies under it, so
  // the content stays opaque and swells in place while only the glass fades in and its shadow drops. Fading
  // the content too would show it twice, magnified over unmagnified, and so would a rim that lets the
  // screen under it through.
  col = mix(col, glassLight(col, rho, s, dir, R, d, aa), op);
  return vec4f(col * cv, cv);
}

// Every lens over output pixel p as one of count shutter samples, at shutter time f (< 0: at t).
// views holds what each lens shows at p at t, read the first time a sample needs it (alpha < 0 until then).
fn lensesAt(p: vec2f, f: f32, count: i32, views: ptr<function, array<vec4f, LENSES>>) -> vec4f {
  let vt = select(viewAt(f), F.viewT.xyz, f < 0.0);
  let u = unview(p, vt);
  let aa = 1.0 / vt.z;
  let cs = curAt(select(f, 0.5, f < 0.0));
  var out = vec4f(0.0);
  for (var j = 0u; j < LENSES; j++) {
    if (F.loupes[2u * j].z <= 0.0) { continue; }
    let L = lensOf(j, f);
    if (length(drop(u - L.a.xy, L.b.zw)) - L.a.z >= aa) { continue; } // off the glass: lensAt covers nothing
    if ((*views)[j].a < 0.0) { (*views)[j] = lensView(lensOf(j, -1.0), unview(p, F.viewT.xyz), 1.0 / F.viewT.z); }
    let l = lensAt(L, u, vt, aa, cs, count, (*views)[j]);
    out = l + out * (1.0 - l.a);
  }
  return out;
}

// The lenses' shadows at t, drawn just under the lenses: rgb multiplies the frame, alpha raises the
// dither mark. A shadow is its lens's drop moved away from the light and blurred wide, gone two radii
// from its edge. Over video the mark is 0, so it marks every pixel the shadow darkens by half a level
// or more: without the dither, flat UI under the ramp bands into rings.
// An encoder strips that dither, so in an export a ramp is smooth only while it steps a level every
// few px. A shadow that multiplies has as many levels to cross as the content under it is bright: a
// white page gives the wide ramp over a hundred, and a dark one a handful, each a ring tens of px
// wide. So the shadow's reach follows what it falls on, SHADOW_STEP units of blur for each level it
// darkens: wide and soft on a light page, a contact shadow at the rim on a dark one, where the wide
// one showed only as its rings.
// A lens lying flat on the screen casts none: picked up, its shadow darkens with the square of its lift,
// so it lands last, and drops away from under the rim as it softens. A shadow that shows at full
// strength while the glass is still flat reads as a dark ring around it.
@fragment fn fs_lensshadow(v: VO) -> @location(0) vec4f {
  let vt = F.viewT.xyz;
  let u = unview(v.pos.xy, vt);
  var levels = -1.0; // the 8-bit luma under this pixel, read once a shadow reaches it
  var sh = 0.0;
  for (var i = 0u; i < LENSES; i++) {
    let L = F.loupes[2u * i];
    if (L.z <= 0.0) { continue; }
    let b = F.loupes[2u * i + 1u];
    let shade = shadeOf(L.z, F.lift[i]);
    // The wide shadow first: the tight one is the same at the lens's edge and weaker everywhere past it.
    let wide = shadowEdge(u - L.xy, b.zw, L.z, shade, 1.0);
    if (wide < 1.0 / 1020.0) { continue; }
    if (levels < 0.0) { levels = 255.0 * dot(zoomed(u, 1.0 / vt.z).rgb, vec3f(0.2126, 0.7152, 0.0722)); }
    sh = max(sh, shadowEdge(u - L.xy, b.zw, L.z, shade, shadowReach(shade, levels, F.a.z, vt.z)));
  }
  return vec4f(vec3f(1.0 - sh), min(sh * 510.0, 1.0));
}

// Output px the glass over p travels across the shutter: the lens gliding or growing, the view moving
// under it, and the cursor it magnifies moving inside it. What the glass shows holds still (fs_loupe).
fn lensTravel(p: vec2f) -> f32 {
  var moving = F.a.w > 1.5 || F.cur.z > 1.5;
  for (var i = 0u; i < LENSES; i++) { moving = moving || (F.loupes[2u * i].z > 0.0 && F.loupes[2u * i + 1u].y > 1.5); }
  if (!moving) { return 0.0; }
  var was: array<vec3f, 4>; // per lens: p from its center, its radius
  var wasCur: array<vec2f, 4>; // per lens: where it shows the cursor
  var travel = 0.0;
  for (var k = 0; k <= 8; k++) {
    let f = f32(k) / 8.0;
    let vt = viewAt(f);
    let u = unview(p, vt);
    let cs = curAt(f);
    let reach = max(F.curImg.x, F.curImg.y) * cs.z; // the cursor's extent, unzoomed px
    var step = 0.0;
    for (var i = 0u; i < LENSES; i++) {
      if (F.loupes[2u * i].z <= 0.0) { continue; }
      let L = lensOf(i, f);
      let now = vec3f(u - L.a.xy, L.a.z);
      let cur = L.a.xy + (cs.xy - L.a.xy) * L.a.w;
      if (k > 0 && length(now.xy) < 1.5 * L.a.z) {
        step = max(step, (length(now.xy - was[i].xy) + abs(now.z - was[i].z)) * vt.z);
        if (F.cur.w > 0.5 && length(u - cur) < reach * L.a.w + length(cur - wasCur[i])) { step = max(step, length(cur - wasCur[i]) * vt.z); }
      }
      was[i] = now;
      wasCur[i] = cur;
    }
    travel += step;
  }
  return travel;
}

// A lens is there to be read, so what it shows holds still across the shutter: the screen through
// it at t, read once per lens. Only the glass smears, its edge and light, and the cursor moving in it:
// whole lens renders averaged across the shutter, as many as the glass travels. Blurred like the rest
// of the frame, a lens riding the cursor smeared the very text it magnified, 7 px at 400 px/s.
@fragment fn fs_loupe(v: VO) -> @location(0) vec4f {
  let p = v.pos.xy;
  let count = clamp(i32(ceil(lensTravel(p) / 1.5)), 1, 32);
  var views: array<vec4f, LENSES>;
  for (var i = 0u; i < LENSES; i++) { views[i] = vec4f(-1.0); }
  if (count == 1) { return lensesAt(p, -1.0, 1, &views); }
  let j = ign(p);
  var acc = vec4f(0.0);
  for (var i = 0; i < count; i++) { acc += lensesAt(p, (f32(i) + j) / f32(count), count, &views); }
  return acc / f32(count);
}

// ---- Camera ----

fn camBox() -> vec4f {
  let m = 64.0 * F.a.z;
  return vec4f(F.cam.xy - m, F.cam.xy + F.cam.zw + m);
}

@vertex fn vs_camera(@builtin(vertex_index) i: u32) -> VO { return box(i, camBox()); }

fn camSample(uv: vec2f, m: f32) -> vec3f {
  if (m <= 1.3) { return textureSampleBaseClampToEdge(camTex, samp, uv).rgb; }
  let k = min(ceil(m / 1.5), 4.0);
  let step = m / k / F.cam4.xy;
  var c = vec3f(0.0);
  for (var j = 0.0; j < k; j += 1.0) {
    for (var i = 0.0; i < k; i += 1.0) {
      c += textureSampleBaseClampToEdge(camTex, samp, uv + (vec2f(i, j) - 0.5 * (k - 1.0)) * step).rgb;
    }
  }
  return c / (k * k);
}

fn camUV(p: vec2f) -> vec2f {
  var lp = (p - F.cam.xy) / F.cam.zw;
  if (F.cam1.w > 0.5) { lp.x = 1.0 - lp.x; }
  return F.cam2.xy + lp * F.cam2.zw;
}

// Camera alpha at output point p: the shape, times the person matte when the background is removed.
fn camAlpha(p: vec2f) -> f32 {
  let half = F.cam.zw * 0.5;
  var a = cover(sdBox(p - F.cam.xy - half, half, vec4f(F.cam1.x)), 1.0);
  if (F.cam3.x > 0.5 && a > 0.0) { a *= textureSampleBaseClampToEdge(matteTex, samp, camUV(p)).r; }
  return a;
}

fn grade(c: vec3f) -> vec3f {
  let n = F.cam3.z;
  let x = clamp((c - F.lutMin.xyz) / (F.lutMax.xyz - F.lutMin.xyz), vec3f(0.0), vec3f(1.0));
  return textureSampleLevel(lutTex, samp, x * ((n - 1.0) / n) + 0.5 / n, 0.0).rgb;
}

@fragment fn fs_camera(v: VO) -> @location(0) vec4f {
  let p = v.pos.xy;
  let unit = F.a.z;
  var out = vec4f(0.0);
  let a = camAlpha(p);
  if (a > 0.0) {
    let uv = camUV(p);
    var rgb = camSample(uv, F.cam4.x * F.cam2.z / F.cam.z);
    if (F.cam3.y > 0.5) { rgb = grade(rgb); }
    out = vec4f(rgb * a, a);
  }
  var sh = 0.0;
  if (F.cam1.y > 0.0) {
    let half = F.cam.zw * 0.5;
    let q = p - F.cam.xy - half;
    if (F.cam3.x < 0.5) {
      sh = boxShadow(q - vec2f(0.0, 10.0 * unit), half, 22.0 * unit, F.cam1.x) * 0.5;
      sh = 1.0 - (1.0 - sh) * (1.0 - boxShadow(q - vec2f(0.0, unit), half, 2.5 * unit, F.cam1.x) * 0.25);
    } else {
      // Background removed: a soft shadow of the person's silhouette.
      for (var i = 0; i < 12; i++) {
        let ang = f32(i) * 2.39996323;
        let rr = sqrt((f32(i) + 0.5) / 12.0) * 10.0 * unit;
        sh += camAlpha(p - vec2f(0.0, 8.0 * unit) + vec2f(cos(ang), sin(ang)) * rr);
      }
      sh = sh / 12.0 * 0.4;
    }
    sh *= F.cam1.y;
  }
  return (out + vec4f(0.0, 0.0, 0.0, sh) * (1.0 - out.a)) * F.cam1.z;
}

// ---- Final: overlay canvas on top, then dither to the 8-bit canvas ----

@group(0) @binding(10) var frameTex: texture_2d<f32>;
@group(0) @binding(11) var overlayTex: texture_2d<f32>;

@fragment fn fs_final(v: VO) -> @location(0) vec4f {
  let ip = vec2i(v.pos.xy);
  let c = textureLoad(frameTex, ip, 0);
  var rgb = c.rgb;
  var mark = c.a;
  if (F.fin.x > 0.5) {
    let o = textureLoad(overlayTex, ip, 0);
    rgb = o.rgb + rgb * (1.0 - o.a);
    mark *= 1.0 - o.a;
  }
  // +-0.5 LSB uniform noise before the hardware rounds to 8 bits: smooth ramps stop banding, and
  // values that are already exact (flat UI, solid colors) round back to themselves.
  rgb += (ign(v.pos.xy + vec2f(17.0, 59.0)) - 0.5) / 255.0 * mark;
  return vec4f(rgb, 1.0);
}

// ---- Utility passes: background generation, blur, mipmaps, mask pyramid ----

struct Pass {
  a: vec4f,
  b: vec4f,
  c: vec4f,
  pts: array<vec4f, 28>,
  cols: array<vec4f, 20>,
}

@group(0) @binding(20) var srcTex: texture_2d<f32>;
@group(0) @binding(21) var<uniform> P: Pass;
@group(0) @binding(22) var imgTex: texture_2d<f32>;

fn encodeSrgb(c: vec3f) -> vec3f {
  return select(1.055 * pow(c, vec3f(1.0 / 2.4)) - 0.055, c * 12.92, c <= vec3f(0.0031308));
}

fn oklabToSrgb(lab: vec3f) -> vec3f {
  let l_ = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  let m_ = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  let s_ = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;
  let l = l_ * l_ * l_;
  let m = m_ * m_ * m_;
  let s = s_ * s_ * s_;
  let lin = vec3f(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  );
  return encodeSrgb(clamp(lin, vec3f(0.0), vec3f(1.0)));
}

// ---- What every wallpaper style draws with (src/engine/backgrounds/picture.ts) ----

// A picture's sheet is 1 high with its middle at 0, 0, x to the right and y down. The output's aspect decides
// how much of it shows to the sides, so a square shows the middle of a wide frame.
fn sheet(uv: vec2f, wh: vec2f) -> vec2f { return (uv - 0.5) * vec2f(wh.x / wh.y, 1.0); }

fn turned(p: vec2f, a: f32) -> vec2f {
  let c = cos(a);
  let s = sin(a);
  return vec2f(c * p.x + s * p.y, c * p.y - s * p.x);
}

fn hash21(p: vec2f) -> f32 {
  var q = fract(p.xyx * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

// A smoothstep whose edges may run either way.
fn ramp(a: f32, b: f32, x: f32) -> f32 {
  let t = saturate((x - a) / (b - a));
  return t * t * (3.0 - 2.0 * t);
}

// A mix in OKLab that stays as vivid as its two ends: across two far hues a plain mix passes through gray.
fn vivid(x: vec3f, y: vec3f, t: f32) -> vec3f {
  let m = mix(x, y, t);
  return vec3f(m.x, m.yz * min(1.5, mix(length(x.yz), length(y.yz), t) / (length(m.yz) + 1e-5)));
}

// The sky behind every picture, in OKLab: four colors (P.cols[0..3]), each at its own point (P.pts[0..3] = x, y,
// weight), that run into each other.
fn sky(p: vec2f) -> vec3f {
  var c = vec3f(0.0);
  var sum = 0.0;
  var chroma = 0.0;
  for (var i = 0; i < 4; i++) {
    let d = p - P.pts[i].xy;
    let w = P.pts[i].z / pow(dot(d, d) + 0.18, 1.25);
    c += w * P.cols[i].xyz;
    sum += w;
    chroma += w * length(P.cols[i].yz);
  }
  c /= sum;
  return vec3f(c.x, c.yz * min(1.5, chroma / sum / (length(c.yz) + 1e-5)));
}

// P.a = kind (0 color, 1 linear gradient, 2 wallpaper, 3 image), count, angle (rad) | wallpaper style
// P.b = unused, width, height, image lod.  P.c = image uv scale, offset.  cols = OKLab.
// Wallpapers: P.pts holds the sky's points, then the style's rows, and P.cols the sky's colors, then the
// style's; wallpaper() (generated by the renderer) dispatches to wp_<style>(uv, wh) in
// src/engine/gpu/wallpapers/<style>.wgsl, which returns encoded sRGB. The final pass dithers, so a style does not.
@fragment fn fs_bg(v: VO) -> @location(0) vec4f {
  let kind = P.a.x;
  let n = i32(P.a.y);
  let wh = P.b.yz;
  if (kind < 0.5) { return vec4f(oklabToSrgb(P.cols[0].xyz), 1.0); }
  if (kind < 1.5) {
    // CSS linear-gradient geometry: 0 rad points up, the line spans the box's projection.
    let dir = vec2f(sin(P.a.z), -cos(P.a.z));
    let len = abs(wh.x * dir.x) + abs(wh.y * dir.y);
    let t = clamp(dot((v.uv - 0.5) * wh, dir) / len + 0.5, 0.0, 1.0);
    let x = t * f32(n - 1);
    let i = min(i32(x), n - 2);
    return vec4f(oklabToSrgb(mix(P.cols[i].xyz, P.cols[i + 1].xyz, x - f32(i))), 1.0);
  }
  if (kind < 2.5) {
    // 4 rotated-grid samples per pixel keep layer edges and fine lines clean. The background is
    // rendered once per size, so a wallpaper may spend freely here.
    let style = i32(P.a.z);
    var c = wallpaper(v.uv + vec2f(0.125, 0.375) / wh, wh, style);
    c += wallpaper(v.uv + vec2f(-0.375, 0.125) / wh, wh, style);
    c += wallpaper(v.uv + vec2f(0.375, -0.125) / wh, wh, style);
    c += wallpaper(v.uv + vec2f(-0.125, -0.375) / wh, wh, style);
    return vec4f(c * 0.25, 1.0);
  }
  return vec4f(textureSampleLevel(imgTex, samp, v.uv * P.c.xy + P.c.zw, P.b.w).rgb, 1.0);
}

// Separable Gaussian. P.a = direction (uv per texel), sigma (texels), source lod.
@fragment fn fs_blur(v: VO) -> @location(0) vec4f {
  let sigma = P.a.z;
  let r = i32(ceil(sigma * 3.0));
  var acc = vec4f(0.0);
  var sum = 0.0;
  for (var i = -r; i <= r; i++) {
    let w = exp(-f32(i * i) / (2.0 * sigma * sigma));
    acc += textureSampleLevel(srcTex, samp, v.uv + P.a.xy * f32(i), P.a.w) * w;
    sum += w;
  }
  return acc / sum;
}

@fragment fn fs_mip(v: VO) -> @location(0) vec4f { return textureSampleLevel(srcTex, samp, v.uv, 0.0); }

// Screen frame -> quarter resolution (a 4x4 box from 4 bilinear taps), base of the mask pyramid.
@fragment fn fs_small(v: VO) -> @location(0) vec4f {
  let t = 1.0 / F.scr3.xy;
  var c = screenTap(v.uv + vec2f(-t.x, -t.y));
  c += screenTap(v.uv + vec2f(t.x, -t.y));
  c += screenTap(v.uv + vec2f(-t.x, t.y));
  c += screenTap(v.uv + vec2f(t.x, t.y));
  return vec4f(c * 0.25, 1.0);
}
