/** The home page scene: a few thousand cubes that rebuild themselves from a 0 into a chip, a snake, a cup… */
import { BoxGeometry, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PerspectiveCamera, Scene, ShaderMaterial, Vector3, WebGLRenderer } from 'three';
import { SHAPES, SIZES, build } from './shapes.ts';

const vertex = /* glsl */ `
attribute vec4 s0; attribute vec4 s1; attribute vec4 s2; attribute vec4 s3; attribute vec4 s4; attribute vec4 s5;
attribute vec3 rnd;
uniform float uP; uniform float uTime; uniform vec3 uMouse; uniform float uIn;
varying vec3 vN; varying vec3 vC; varying vec3 vW; varying vec2 vUv;

vec4 pick(float i) { return i < .5 ? s0 : i < 1.5 ? s1 : i < 2.5 ? s2 : i < 3.5 ? s3 : i < 4.5 ? s4 : s5; }
vec3 tone(float k) {
  return k < .5 ? vec3(.64, .55, 1.) : k < 1.5 ? vec3(.33, .51, 1.) : k < 2.5 ? vec3(.3, .85, .92) : k < 3.5 ? vec3(1., .57, .28)
    : k < 4.5 ? vec3(.92, .92, .97) : k < 5.5 ? vec3(.15, .15, .2) : k < 6.5 ? vec3(1., .42, .45) : k < 7.5 ? vec3(.33, .87, .6) : vec3(.4, .4, .54);
}
mat3 turn(float a, float b) {
  float c = cos(a), s = sin(a), d = cos(b), e = sin(b);
  return mat3(c, 0., -s, 0., 1., 0., s, 0., c) * mat3(1., 0., 0., 0., d, e, 0., -e, d);
}
void main() {
  float i = floor(min(uP, 4.9999));
  float f = uP - i;
  vec4 a = pick(i);
  vec4 b = pick(i + 1.);
  float late = rnd.x * .48;
  float t = smoothstep(late, late + .52, f);
  float arc = sin(t * 3.14159);
  vec3 dir = normalize(rnd * 2. - 1. + .0001);
  vec3 pos = mix(a.xyz, b.xyz, t);
  float whirl = arc * (rnd.y - .5) * 2.4;
  pos.xz = mat2(cos(whirl), -sin(whirl), sin(whirl), cos(whirl)) * pos.xz;
  pos += dir * arc * (.5 + rnd.y * .9);
  // the first appearance: cubes arrive from all around
  float born = smoothstep(rnd.z * .55, rnd.z * .55 + .45, uIn);
  pos += dir * (1. - born) * (3. + rnd.y * 4.);
  pos += dir * sin(uTime * .9 + rnd.x * 6.283) * .012;
  float size = mix(fract(a.w), fract(b.w), t) * .5 * born;
  mat3 spin = turn((arc + 1. - born) * 5. * (rnd.z - .5), (arc + 1. - born) * 4. * (rnd.y - .5));
  vec4 w = modelMatrix * vec4(pos + spin * position * size, 1.);
  vec2 off = w.xy - uMouse.xy;
  float push = (1. - smoothstep(0., 1.15, length(off))) * uMouse.z;
  w.xy += normalize(off + .0001) * push * .42;
  w.z += push * (.25 + rnd.x * .7);
  vN = mat3(modelMatrix) * spin * normal;
  vC = mix(tone(floor(a.w)), tone(floor(b.w)), t);
  vW = w.xyz;
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const fragment = /* glsl */ `
varying vec3 vN; varying vec3 vC; varying vec3 vW; varying vec2 vUv;
uniform float uSide;
void main() {
  vec3 n = normalize(vN);
  vec3 eye = normalize(cameraPosition - vW);
  float key = max(dot(n, normalize(vec3(-.45, .85, .6))), 0.);
  float side = max(dot(n, normalize(vec3(.95, -.1, .25))), 0.);
  float rim = pow(1. - max(dot(n, eye), 0.), 2.2);
  vec3 c = vC * (.17 + .88 * key + .24 * side) + vC * rim * .4;
  c += pow(max(dot(reflect(-normalize(vec3(-.45, .85, .6)), n), eye), 0.), 26.) * .45;
  float e = max(abs(vUv.x - .5), abs(vUv.y - .5));
  c += vC * smoothstep(.4, .5, e) * .17;
  // farther cubes sink into the dark
  c = mix(c, vec3(.03, .03, .05), smoothstep(.2, -2.6, vW.z) * .62);
  // loose cubes on the side where the text stands stay in the background
  c = mix(c, vec3(.045, .045, .07), smoothstep(-.4, .5, -vW.x * uSide) * .93);
  gl_FragColor = vec4(c, 1.);
}`;

/** How each object stands when it is complete: tilt forward, turn, and how large. */
const POSE: [x: number, y: number, z: number, scale: number][] = [
  [0.04, -0.42, 0, 1],
  [-0.92, 0.12, 0.62, 1.04],
  [0.34, -0.18, 0, 1.02],
  [0.42, -0.5, 0, 1.02],
  [0.04, 0.34, 0, 0.98],
  [0.04, 0.42, 0, 1.03],
];
/** Which side of the screen it stands on: 1 is the end side, -1 the start side. */
const SIDE = [1, -1, 1, -1, 1, -1];

export interface BitsScene {
  /** 0 … 5, the chapter; fractions are the way from one object to the next */
  progress(p: number): void;
  pointer(x: number, y: number, on: boolean): void;
  rtl(on: boolean): void;
  run(on: boolean): void;
  dispose(): void;
}

export function createBits(canvas: HTMLCanvasElement, o: { calm: boolean; small: boolean; onLost: () => void }): BitsScene {
  const n = o.small ? 1500 : 3000;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  let ratio = Math.min(window.devicePixelRatio, o.small ? 1.6 : 1.75);

  const geo = new InstancedBufferGeometry();
  const box = new BoxGeometry(1, 1, 1);
  geo.index = box.index;
  for (const k of ['position', 'normal', 'uv']) geo.setAttribute(k, box.getAttribute(k));
  SHAPES.forEach((s, i) => geo.setAttribute(`s${i}`, new InstancedBufferAttribute(build(s, SIZES[n]![i]!, n, 11 + i), 4)));
  const rnd = new Float32Array(n * 3);
  let seed = 5;
  for (let i = 0; i < rnd.length; i++) {
    seed = (seed * 16807) % 2147483647;
    rnd[i] = seed / 2147483647;
  }
  geo.setAttribute('rnd', new InstancedBufferAttribute(rnd, 3));
  geo.instanceCount = n;

  const u = { uP: { value: 0 }, uTime: { value: 0 }, uMouse: { value: new Vector3(0, 0, 0) }, uIn: { value: o.calm ? 1 : 0 }, uSide: { value: 0 } };
  const mat = new ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: u });
  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  const scene = new Scene();
  scene.add(mesh);
  const cam = new PerspectiveCamera(30, 1, 1, 40);
  cam.position.z = 11.5;

  let goal = 0;
  let shown = 0;
  let dir = 1;
  let wide = true;
  const mouse = { x: 0, y: 0, on: 0, tx: 0, ty: 0, ton: 0 };
  let frame = 0;
  let running = false;
  let last = 0;
  let slow = 0;
  let frames = 0;
  const born = performance.now();

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    wide = w / h > 1.05 && w >= 900;
    if (!running) draw(performance.now());
  };
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const draw = (now: number) => {
    const i = Math.min(4, Math.floor(shown));
    const f = shown - i;
    const s = f * f * (3 - 2 * f);
    const [a, b] = [POSE[i]!, POSE[i + 1]!];
    const time = (now - born) / 1000;
    const sway = o.calm ? 0 : Math.sin(time * 0.35) * 0.2;
    mesh.rotation.set(mix(a[0], b[0], s) - mouse.y * 0.1, mix(a[1], b[1], s) * dir + sway + mouse.x * 0.16 + Math.sin(f * Math.PI) * 0.9 * dir, mix(a[2], b[2], s) * dir);
    const view = Math.tan((15 * Math.PI) / 180) * 11.5; // half the visible height
    const room = view * cam.aspect;
    const side = mix(SIDE[i]!, SIDE[i + 1]!, s) * dir;
    const size = mix(a[3], b[3], s) * (wide ? Math.min(1.02, room / 4.6) : Math.min(0.68, room / 2.5));
    mesh.scale.setScalar(size);
    mesh.position.set(wide ? side * Math.min(room * 0.46, 2.75) : 0, wide ? 0 : view * 0.36, 0);
    u.uSide.value = wide ? side : 0;
    u.uP.value = shown;
    u.uTime.value = o.calm ? 0 : time;
    if (!o.calm) u.uIn.value = Math.min(1, time / 1.9);
    u.uMouse.value.set(mouse.x * room, mouse.y * view, mouse.on);
    renderer.render(scene, cam);
  };
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const k = 1 - Math.exp(-dt * 7);
    shown += (goal - shown) * k;
    mouse.x += (mouse.tx - mouse.x) * k;
    mouse.y += (mouse.ty - mouse.y) * k;
    mouse.on += (mouse.ton - mouse.on) * k;
    draw(now);
    // on a slow graphics chip, draw fewer pixels
    frames++;
    if (dt > 0.034) slow++;
    if (frames === 60) {
      if (slow > 25 && ratio > 0.8) {
        ratio = Math.max(0.8, ratio * 0.72);
        resize();
      }
      frames = slow = 0;
    }
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const lost = (e: Event) => {
    e.preventDefault();
    o.onLost();
  };
  canvas.addEventListener('webglcontextlost', lost);
  resize();

  return {
    progress(p) {
      goal = p;
      if (o.calm) {
        shown = p;
        draw(performance.now());
      }
    },
    pointer(x, y, on) {
      mouse.tx = x;
      mouse.ty = y;
      mouse.ton = on ? 1 : 0;
    },
    rtl(on) {
      dir = on ? -1 : 1;
      if (!running) draw(performance.now());
    },
    run(on) {
      if (o.calm || on === running) return;
      running = on;
      if (on) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else cancelAnimationFrame(frame);
    },
    dispose() {
      running = false;
      cancelAnimationFrame(frame);
      ro.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      geo.dispose();
      box.dispose();
      mat.dispose();
      renderer.dispose();
      // A browser only allows about 16 of these contexts. Once the canvas has left the page, give this one back at once.
      if (!canvas.isConnected) renderer.forceContextLoss();
    },
  };
}
