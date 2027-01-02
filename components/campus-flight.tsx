"use client";

import { useEffect, useRef } from "react";

/*
 * The campus photo as a place. It is a flat field, a flat building front and
 * the sky, so the photo can be projected back onto those three surfaces and
 * seen from another position. All numbers are measured in the photo, in pixels
 * of its 1360 x 765 size: measure them again if the photo is replaced.
 */
const VERTEX = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D photo;
uniform vec2 size;   // canvas
uniform vec2 focus;  // object-position, 0 to 1
uniform vec3 eye;    // right, up (1 = where the photo was taken), forward
uniform vec2 turn;   // yaw, pitch
out vec4 color;

const vec2 PHOTO = vec2(1360., 765.);
const float F = 982.;       // focal length
const float HORIZON = 377.;
const float WALL = F / 81.; // the building meets the ground 81px below the horizon
const int N = 13;
const vec2 ROOF[N] = vec2[N](
  vec2(0., 152.), vec2(15., 152.), vec2(16., 123.), vec2(272., 122.), vec2(306., 148.), vec2(614., 147.), vec2(616., 116.),
  vec2(857., 114.), vec2(859., 161.), vec2(1040., 158.), vec2(1120., 132.), vec2(1230., 114.), vec2(1360., 110.));

float roof(float x) {
  float y = ROOF[0].y;
  for (int i = 1; i < N; i++) y = mix(y, ROOF[i].y, clamp((x - ROOF[i-1].x) / (ROOF[i].x - ROOF[i-1].x), 0., 1.));
  return y;
}

vec3 sky(vec2 far) {
  // Where the photo shows sky, use it. Past its edges it is mirrored.
  vec2 seen = vec2(PHOTO.x - abs(mod(far.x, PHOTO.x * 2.) - PHOTO.x), abs(far.y));
  vec3 real = textureLod(photo, seen / PHOTO, 0.).rgb;
  // Behind the building, fill in with a very soft copy of the clear strip above the roofs
  vec2 at = vec2(PHOTO.x * .25 + far.x * .5, 52. - 36. * cos(far.y * 3.1416 / 208.));
  vec3 soft = vec3(0.);
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 2.4;
    soft += textureLod(photo, (at + vec2(90., 14.) * sqrt((float(i) + .5) / 12.) * vec2(cos(a), sin(a))) / PHOTO, 4.).rgb / 12.;
  }
  // Soft again before the top edge, or the mirrored clouds would meet in a fold
  return mix(real, soft, max(smoothstep(45., 104., seen.y), 1. - smoothstep(0., 30., far.y)));
}

void main() {
  // The same crop as object-fit: cover
  float fit = max(size.x / PHOTO.x, size.y / PHOTO.y);
  vec2 at = (vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) - (size - PHOTO * fit) * focus) / fit;

  vec3 ray = vec3((at.x - PHOTO.x * .5) / F, (HORIZON - at.y) / F, 1.);
  float c = cos(turn.y), s = sin(turn.y);
  ray = vec3(ray.x, ray.y * c - ray.z * s, ray.y * s + ray.z * c);
  c = cos(turn.x); s = sin(turn.x);
  ray = vec3(ray.x * c + ray.z * s, ray.y, ray.z * c - ray.x * s);

  vec3 hit = eye + ray * (WALL - eye.z) / ray.z;
  if (hit.y < 0.) hit = eye - ray * eye.y / ray.y;
  vec2 uv = vec2(PHOTO.x * .5 + F * hit.x / hit.z, HORIZON - F * (hit.y - 1.) / hit.z);

  vec2 far = vec2(PHOTO.x * .5 + F * ray.x / ray.z, HORIZON - F * ray.y / ray.z);

  float edge = fwidth(uv.y) * .75 + .35;
  float solid = smoothstep(-edge, edge, uv.y - roof(uv.x));
  vec3 a = solid < 1. ? sky(far) : vec3(0.);
  vec3 b = texture(photo, uv / PHOTO).rgb;
  color = vec4(mix(a, b, solid), 1.);
}`;

type View = { x: number; up: number; z: number; yaw: number; pitch: number };
const KEYS = ["x", "up", "z", "yaw", "pitch"] as const;

// Close under the crest on the building, looking up
const CREST: View = { x: -3, up: 0.7, z: 8.3, yaw: 0.52, pitch: -0.29 };
const CREST_X = -0.84;
const WALL_Z = 982 / 81;
const PHOTO_SPOT: View = { x: 0, up: 1, z: 0, yaw: 0, pitch: 0 };
const GROUND: View = { x: 0, up: 1, z: 0.5, yaw: 0, pitch: 0 };
const ENTRANCE: View = { x: 0.6, up: 0.75, z: 5.4, yaw: 0, pitch: -0.04 };
const FLIGHT_MS = 3200;

const mix = (a: View, b: View, t: number) =>
  Object.fromEntries(KEYS.map((k) => [k, a[k] + (b[k] - a[k]) * t])) as View;
// Sets off gently, lands softly
const glide = (t: number) => 1 - (1 - t ** 1.5) ** 3;

/** From the crest to the whole campus, looking at the crest all the way so it drifts only one way. */
function flight(t: number) {
  const view = mix(CREST, GROUND, t);
  view.yaw = Math.atan2(CREST_X - view.x, WALL_Z - view.z) + 0.005 + 0.067 * t;
  return view;
}

// Once per visit: coming back to the home page does not play it again
let flown = false;

function createPainter(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    powerPreference: "low-power",
    // Without a graphics card it would stutter: the plain photo is better
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
  if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const [size, focus, eye, turn] = ["size", "focus", "eye", "turn"].map(uniform);

  return {
    resize() {
      const scale = Math.min(window.devicePixelRatio, 2, 2560 / Math.max(canvas.clientWidth, 1));
      canvas.width = Math.round(canvas.clientWidth * scale);
      canvas.height = Math.round(canvas.clientHeight * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, canvas.width, canvas.height);
      const [fx, fy] = getComputedStyle(image).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
      gl.uniform2f(focus, fx, fy);
    },
    paint(view: View) {
      gl.uniform3f(eye, view.x, view.up, view.z);
      gl.uniform2f(turn, view.yaw, view.pitch);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    free() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

/**
 * Opens under the school crest and glides back until the whole campus is in view,
 * walks towards it on scroll and
 * looks round with the mouse. It is drawn over the plain photo (its previous
 * sibling), which stays when motion is reduced or WebGL is missing.
 */
export function CampusFlight({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const image = canvas?.previousElementSibling;
    const hero = canvas?.closest<HTMLElement>(".hero");
    if (!canvas || !hero || !(image instanceof HTMLImageElement)) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (still.matches) return;

    let stopped = false;
    let stop = () => {};

    image.decode().then(() => {
      if (stopped) return;
      const painter = createPainter(canvas, image);
      if (!painter) return;

      // On a slow connection the plain photo is already up: only ease forward from it then
      const fly = !flown && Number(getComputedStyle(image).opacity) < 0.05 && window.scrollY < 40;
      flown = true;
      let start = -1;
      let frame = 0;
      let visible = true;
      const look = { x: 0, y: 0, toX: 0, toY: 0 };

      const draw = (now: number) => {
        frame = 0;
        if (start === -1) start = now;
        const t = Math.min(1, (now - start) / FLIGHT_MS);
        const walked = Math.min(1, Math.max(0, window.scrollY / hero.offsetHeight));
        look.x += (look.toX - look.x) * 0.07;
        look.y += (look.toY - look.y) * 0.07;
        const view = mix(fly ? flight(glide(t)) : mix(PHOTO_SPOT, GROUND, glide(t)), ENTRANCE, walked);
        view.x += look.x * 0.42;
        view.up += look.y * 0.16;
        view.yaw -= look.x * 0.022;
        painter.paint(view);
        canvas.dataset.ready = t < 1 ? "flying" : "landed";
        if (t < 1 || Math.abs(look.toX - look.x) + Math.abs(look.toY - look.y) > 0.002) request();
      };
      const request = () => {
        if (!frame && visible && !stopped) frame = requestAnimationFrame(draw);
      };
      const onPointer = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        look.toX = (event.clientX / window.innerWidth) * 2 - 1;
        look.toY = 1 - (event.clientY / window.innerHeight) * 2;
        request();
      };
      const resized = new ResizeObserver(() => {
        painter.resize();
        request();
      });
      const seen = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        request();
      });
      const onStill = () => still.matches && stop();

      stop = () => {
        stopped = true;
        cancelAnimationFrame(frame);
        resized.disconnect();
        seen.disconnect();
        window.removeEventListener("scroll", request);
        window.removeEventListener("pointermove", onPointer);
        canvas.removeEventListener("webglcontextlost", stop);
        still.removeEventListener("change", onStill);
        delete canvas.dataset.ready;
        painter.free();
      };

      painter.resize();
      resized.observe(canvas);
      seen.observe(canvas);
      window.addEventListener("scroll", request, { passive: true });
      window.addEventListener("pointermove", onPointer, { passive: true });
      canvas.addEventListener("webglcontextlost", stop);
      still.addEventListener("change", onStill);
      request();
    }, () => {});

    return () => {
      stopped = true;
      stop();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={className} />;
}
