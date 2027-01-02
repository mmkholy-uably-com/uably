"use client";

import { useEffect, useRef } from "react";

const LOGO_SRC = "/uably-mark.png";
const MAX_PIXEL_RATIO = 2;
const MIN_PIXEL_RATIO = 0.75;
const SLOW_FRAME_MS = 24;

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

// The logo's U as a solid, in units of its bend radius, in polished
// sapphire metal lit by studio softboxes.
const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform vec2 uTurn;
uniform float uSweep;
uniform float uLight;
uniform float uZoom;

const float HALF_WIDTH = .185;
const float ARM = 1.36;
const float EDGE = .05;
const float TOUCH = .0006;
const vec3 BOUNDS = vec3(1.2, 1.29, .2);

mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float solid(vec3 p){
  p.y += .0875;
  float across = p.y < 0. ? abs(length(p.xy) - 1.) : abs(abs(p.x) - 1.);
  vec3 q = vec3(across - HALF_WIDTH, p.y - ARM, abs(p.z) - HALF_WIDTH) + EDGE;
  return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - EDGE;
}

vec3 normalAt(vec3 p){
  vec2 e = vec2(.0012, -.0012);
  return normalize(e.xyy * solid(p + e.xyy) + e.yyx * solid(p + e.yyx)
    + e.yxy * solid(p + e.yxy) + e.xxx * solid(p + e.xxx));
}

float softbox(vec3 d, vec3 dir, vec2 size, float blur){
  vec3 n = normalize(dir);
  vec3 u = normalize(cross(vec3(0., 1., .001), n));
  vec3 v = cross(n, u);
  float f = dot(d, n);
  vec2 q = abs(vec2(dot(d, u), dot(d, v)) / max(f, .001)) - size;
  vec2 soft = min(vec2(blur), size);
  vec2 edge = 1. - smoothstep(-soft, soft, q);
  return smoothstep(0., .45, f) * edge.x * edge.y;
}

vec3 studio(vec3 d){
  vec3 dark = mix(vec3(.01, .02, .06), vec3(.16, .24, .5), smoothstep(-.7, 1., d.y));
  vec3 pale = mix(vec3(.05, .08, .2), vec3(.4, .5, .8), smoothstep(-.7, 1., d.y));
  vec3 c = mix(dark, pale, uLight);
  d.xz *= rot(uSweep);
  c += vec3(1., .98, .95) * 3.4 * softbox(d, vec3(-.6, .75, .75), vec2(.34, .7), .45);
  c += vec3(.75, .86, 1.) * 2.2 * softbox(d, vec3(1., .15, .3), vec2(.2, 1.2), .18);
  c += vec3(.5, .68, 1.) * .9 * softbox(d, vec3(.1, -.8, .7), vec2(1., .2), .3);
  return c;
}

void main(){
  vec2 uv = (gl_FragCoord.xy * 2. - uSize) / uSize.y;
  vec3 ro = vec3(0., 0., 9.);
  vec3 rd = normalize(vec3(uv * 1.72 / uZoom, -9.));
  float pixel = 3.44 / (uSize.y * uZoom);
  mat2 yaw = rot(uTurn.y), pitch = rot(uTurn.x);

  vec3 o = ro, d = rd;
  o.yz *= pitch; d.yz *= pitch;
  o.xz *= yaw; d.xz *= yaw;

  vec3 inv = 1. / d, a = (-BOUNDS - pixel - o) * inv, b = (BOUNDS + pixel - o) * inv;
  vec3 lo = min(a, b), hi = max(a, b);
  float t = max(lo.x, max(lo.y, lo.z)), end = min(hi.x, min(hi.y, hi.z));
  if (t > end) { gl_FragColor = vec4(0.); return; }

  float nearest = 1e3, hitT = t;
  for (int i = 0; i < 64; i++) {
    float s = solid(o + d * t);
    if (s < nearest) { nearest = s; hitT = t; }
    if (s < TOUCH || t > end) break;
    t += s;
  }
  float cover = 1. - smoothstep(TOUCH, TOUCH + pixel, nearest);
  if (cover <= 0.) { gl_FragColor = vec4(0.); return; }

  vec3 p = o + d * hitT, n = normalAt(p);

  float open = 1.;
  for (int i = 1; i <= 4; i++) {
    float h = .11 * float(i);
    open -= max(h - solid(p + n * h), 0.) * .34 / float(i);
  }
  open = clamp(open, 0., 1.);

  // Bow the flat faces slightly so highlights travel across them.
  float y = p.y + .0875;
  // Ease into the bend, or the reflections show a seam where the arms end.
  float turn = min(y, 0.);
  vec2 outward = normalize(vec2(p.x, -turn * turn / (.45 - turn)));
  float across = y < 0. ? length(vec2(p.x, y)) - 1. : abs(p.x) - 1.;
  n = normalize(n + .34 * vec3(outward * across, p.z) / HALF_WIDTH);

  n.xz = n.xz * yaw; n.yz = n.yz * pitch;
  p.xz = p.xz * yaw; p.yz = p.yz * pitch;

  // The lights are close, so their reflections shift along the arms.
  vec3 r = normalize(reflect(rd, n) * 2. + p * .8);
  float fresnel = pow(1. - max(dot(n, -rd), 0.), 5.);
  vec3 tint = mix(vec3(.07, .2, .78), vec3(.5, .72, 1.), fresnel * .6 + .03);
  float key = max(dot(n, normalize(vec3(-.6, .75, .8))), 0.);
  vec3 c = studio(r) * tint * mix(.35, 1., open);
  c += vec3(.004, .022, .16) * (.3 + key) * open;

  c = pow(1. - exp(-c * 1.35), vec3(1. / 2.2));
  gl_FragColor = vec4(c * cover, cover);
}`;

function createRenderer(canvas) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (!gl.isContextLost()) console.warn("The 3D logo could not be drawn.", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.useProgram(program);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniform = (name) => gl.getUniformLocation(program, name);
  const size = uniform("uSize"), turn = uniform("uTurn"), sweep = uniform("uSweep"), light = uniform("uLight"), zoom = uniform("uZoom");

  return {
    draw(view) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, canvas.width, canvas.height);
      gl.uniform2f(turn, view.pitch, view.yaw);
      gl.uniform1f(sweep, view.sweep);
      gl.uniform1f(zoom, view.zoom);
      gl.uniform1f(light, document.documentElement.dataset.theme === "light" ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

// Poses. `story` is the scroll position of the closing scene, see components/story.jsx.
function heroPose(clock) {
  return { yaw: -0.38 + Math.sin(clock * 0.42) * 0.3, pitch: 0.14 + Math.sin(clock * 0.31) * 0.035, zoom: 1, lean: 1 };
}

function storyPose(clock, { gather, door }) {
  const away = 1 - door;
  return {
    yaw: (-0.6 + gather * 1.05) * away + Math.sin(clock * 0.42) * (0.05 + 0.1 * away),
    pitch: 0.05 + 0.1 * away,
    zoom: 0.56 + 0.44 * door,
    lean: 0.25 + 0.75 * away,
  };
}

// The flat logo is shown instead when JavaScript or WebGL is unavailable.
export function Mark({ story }) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const renderer = createRenderer(canvas);
    if (!renderer) {
      root.dataset.state = "flat";
      return undefined;
    }

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };
    let ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    let raf = 0;
    let last = 0;
    let clock = 0;
    let average = 16;
    let samples = 0;
    let visible = true;

    const draw = () => {
      // Turns in from the side, then settles into a slow sway.
      const arrive = still ? 0 : Math.exp(-clock * 1.5);
      const pose = story ? storyPose(clock, story.current) : heroPose(clock);
      renderer.draw({
        yaw: pose.yaw + eased.x * 0.28 * pose.lean - (story ? 0 : arrive * 1.1),
        pitch: pose.pitch + eased.y * 0.14 * pose.lean,
        zoom: pose.zoom,
        sweep: Math.sin(clock * 0.27) * 0.32,
      });
    };

    const resize = () => {
      const side = Math.max(1, Math.round(canvas.clientWidth * ratio));
      if (canvas.width !== side) canvas.width = canvas.height = side;
      draw();
    };

    const frame = (now) => {
      const elapsed = last ? now - last : 16;
      last = now;
      clock += Math.min(elapsed, 50) / 1000;
      const ease = 1 - Math.exp(-Math.min(elapsed, 50) / 320);
      eased.x += (pointer.x - eased.x) * ease;
      eased.y += (pointer.y - eased.y) * ease;
      draw();

      average += (Math.min(elapsed, 100) - average) * 0.05;
      if (++samples > 45 && average > SLOW_FRAME_MS && ratio > MIN_PIXEL_RATIO) {
        ratio = Math.max(MIN_PIXEL_RATIO, ratio * 0.75);
        average = 16;
        samples = 0;
        resize();
      }
      raf = requestAnimationFrame(frame);
    };

    const play = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (!still && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const onPointer = (e) => {
      if (e.pointerType !== "mouse") return;
      const box = root.getBoundingClientRect();
      pointer.x = (e.clientX - box.left - box.width / 2) / window.innerWidth;
      pointer.y = (e.clientY - box.top - box.height / 2) / window.innerHeight;
    };
    const onLost = () => {
      cancelAnimationFrame(raf);
      visible = false;
      root.dataset.state = "flat";
    };

    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    const view = new IntersectionObserver(([entry]) => {
      if (root.dataset.state === "flat") return;
      visible = entry.isIntersecting;
      play();
    });
    view.observe(root);
    document.addEventListener("visibilitychange", play);
    canvas.addEventListener("webglcontextlost", onLost);
    if (!still) window.addEventListener("pointermove", onPointer);

    resize();
    root.dataset.state = "live";

    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      theme.disconnect();
      view.disconnect();
      document.removeEventListener("visibilitychange", play);
      canvas.removeEventListener("webglcontextlost", onLost);
      window.removeEventListener("pointermove", onPointer);
      renderer.dispose();
    };
  }, [story]);

  return (
    <div className="mark" ref={rootRef} aria-hidden="true">
      <canvas ref={canvasRef} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={LOGO_SRC} alt="" width="180" height="193" />
    </div>
  );
}
