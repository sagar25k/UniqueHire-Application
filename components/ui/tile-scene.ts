import * as THREE from "three"
import type { Part } from "@/lib/scene-thread"
import { loadTexture } from "./texture"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"

/*
 * Living tiles: the floor first rises into the UniqueHire logo, then rings of colour spread out from behind the globe over a 3D floor.
 * Each tile turns orange, then white, then blue, and rises as a ring passes.
 * Pearls fly from tile to tile: they leave blue (talent), land orange (a company)
 * and the floor ripples. The cursor lifts tiles; a click sends out a ring.
 */

const RADIUS = 25 // of the floor, in tiles
const PAGE = "#f7faff"
const MATCHES = 4 // pearls in the air at most
/** Seconds the logo stays before the rings carry it away. The globe appears after this (globe.tsx). */
export const LOGO_SECONDS = 1.7
const { smoothstep, lerp } = THREE.MathUtils

const ramp = (...stops: string[]) => stops.map((s) => new THREE.Color(s))
const ORANGES = ramp("#ffffff", "#ffe2cf", "#ffb383", "#ff8534", "#ff6400")
const BLUES = ramp("#ffffff", "#dbe8fb", "#9cc3f5", "#4088e6", "#0f57b5")

/** Colour for -1 (blue) .. 0 (white) .. 1 (orange). The two only meet through white, so they never turn purple. */
function brand(out: THREE.Color, tone: number) {
  const stops = tone > 0 ? ORANGES : BLUES
  const p = Math.min(Math.abs(tone), 0.9999) * (stops.length - 1), i = Math.floor(p)
  return out.lerpColors(stops[i], stops[i + 1], p - i)
}

export type TileData = {
  /** Every page but home: no logo opening, colour spreads from the middle, text sits in the centre. */
  inner: boolean
  /** Screen pixels per CSS pixel. */
  ratio: number
  /** Scrolled part of the page, in window heights. */
  scroll: number
  logo: string
}
export type TileIn =
  | { size: [width: number, height: number] }
  | { scroll: number }
  /** The opening may play: when that was, from Date.now(). Until then the loader covers the page. */
  | { play: number }
  /** -1..1 from the left and from the bottom. */
  | { pointer: [x: number, y: number]; on: boolean }
  | { click: [x: number, y: number] }
  | { left: true }
/** `veil`: strength of the white glow behind the hero text; it fades as the page scrolls to calmer colours. */
export type TileOut = { shown: boolean } | { veil: number }

/** Draws the floor on `canvas`. It knows nothing of the page, so it can run in a worker (tile-worker.ts). Throws without WebGL. */
export function startTiles(canvas: HTMLCanvasElement | OffscreenCanvas, { inner, ratio, scroll, logo: logoUrl }: TileData, say: (message: TileOut) => void): Part<TileIn> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" })
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production" // the check makes the drawing wait for the GPU
  renderer.shadowMap.enabled = true

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(PAGE)
  scene.fog = new THREE.Fog(PAGE, 29, 47)
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 80)

  scene.add(new THREE.HemisphereLight("#ffffff", "#f1f5fb", 2))
  const sun = new THREE.DirectionalLight("#ffffff", 1.75)
  sun.position.set(-13, 15, 5)
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.radius = 4
  sun.shadow.normalBias = 0.1
  sun.shadow.bias = -0.0015
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 60 })
  scene.add(sun)

  /* Floor: round, so it can turn without showing corners */
  const spots: [x: number, z: number][] = []
  for (let x = -RADIUS; x <= RADIUS; x++) for (let z = -RADIUS; z <= RADIUS; z++) if (x * x + z * z <= RADIUS * RADIUS) spots.push([x, z])
  const count = spots.length
  const tiles = new THREE.InstancedMesh(new RoundedBoxGeometry(0.95, 2.4, 0.95, 2, 0.09), new THREE.MeshStandardMaterial({ roughness: 0.38 }), count)
  tiles.receiveShadow = true
  // The logo is painted across the tile tops as seen from the camera, so it is sharp and
  // undistorted. aLogo says how much of it each tile shows.
  const logo = { uLogo: { value: null as THREE.Texture | null }, uAt: { value: new THREE.Vector2() }, uSize: { value: new THREE.Vector2(1, 1) } }
  const logoShare = new THREE.InstancedBufferAttribute(new Float32Array(count), 1)
  tiles.geometry.setAttribute("aLogo", logoShare)
  tiles.material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, logo)
    shader.vertexShader = "attribute float aLogo;\nvarying float vShare;\nvarying vec3 vSeen;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      vec4 onFloor = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
      onFloor.y = 0.9;
      vSeen = (projectionMatrix * viewMatrix * onFloor).xyw;
      vShare = aLogo;`
    )
    shader.fragmentShader = "uniform sampler2D uLogo;\nuniform vec2 uAt, uSize;\nvarying float vShare;\nvarying vec3 vSeen;\n" + shader.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
      if (vShare > 0.0) {
        vec2 at = (vSeen.xy / vSeen.z - uAt) / uSize * 0.5 + 0.5;
        vec4 mark = texture2D(uLogo, clamp(at, 0.0, 1.0));
        float inside = step(abs(at.x - 0.5), 0.5) * step(abs(at.y - 0.5), 0.5);
        diffuseColor.rgb = mix(diffuseColor.rgb, mark.rgb, mark.a * inside * vShare);
      }`
    )
  }
  // plain boxes cast the shadows: far fewer triangles, same look
  const casters = new THREE.InstancedMesh(new THREE.BoxGeometry(0.93, 2.36, 0.93), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), count)
  casters.castShadow = true
  casters.instanceMatrix = tiles.instanceMatrix

  /* Matches: a pearl and the trail it draws */
  const pearls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.36, 24, 16), new THREE.MeshStandardMaterial({ roughness: 0.18 }), MATCHES)
  pearls.castShadow = true
  const trail = new THREE.InstancedBufferGeometry()
  const strip = new THREE.PlaneGeometry(1, 1, 64, 6)
  trail.index = strip.index
  trail.attributes = strip.attributes
  trail.instanceCount = MATCHES
  const from = new THREE.InstancedBufferAttribute(new Float32Array(MATCHES * 3), 3)
  const to = new THREE.InstancedBufferAttribute(new Float32Array(MATCHES * 3), 3)
  const head = new THREE.InstancedBufferAttribute(new Float32Array(MATCHES).fill(-1), 1)
  trail.setAttribute("aFrom", from).setAttribute("aTo", to).setAttribute("aHead", head)
  const trails = new THREE.Mesh(trail, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uCalm: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute vec3 aFrom, aTo;
      attribute float aHead;
      varying float vT, vAlpha;
      vec3 arc(float t) {
        vec3 p = mix(aFrom, aTo, t);
        p.y += t * (1.0 - t) * 1.3 * distance(aFrom, aTo);
        return p;
      }
      void main() {
        float t = uv.x;
        vec3 dir = normalize(arc(t + 0.01) - arc(t - 0.01));
        vec3 side = normalize(cross(dir, vec3(0.0, 1.0, 0.001))), up = cross(side, dir);
        vAlpha = smoothstep(aHead - 0.5, aHead, t) * (1.0 - smoothstep(aHead - 0.05, aHead - 0.02, t));
        float ring = uv.y * 6.28318;
        vec3 p = arc(t) + (side * cos(ring) + up * sin(ring)) * mix(0.01, 0.045, vAlpha);
        vT = t;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uCalm;
      varying float vT, vAlpha;
      void main() {
        if (vAlpha < 0.01) discard;
        vec3 mid = vec3(1.0, 0.97, 0.94);
        vec3 c = vT < 0.5 ? mix(vec3(0.06, 0.34, 0.71), mid, smoothstep(0.2, 0.5, vT)) : mix(mid, vec3(1.0, 0.39, 0.0), smoothstep(0.5, 0.8, vT));
        gl_FragColor = vec4(c, vAlpha * uCalm);
      }`,
  }))
  const flights = Array.from({ length: MATCHES }, (_, i) => ({ wait: 2.2 + i * 1.3, progress: -1, length: 1, from: new THREE.Vector3(), to: new THREE.Vector3() }))

  const floor = new THREE.Group()
  floor.add(tiles, casters, pearls, trails)
  for (const o of floor.children) o.frustumCulled = false
  scene.add(floor)

  const height = new Float32Array(count), tone = new Float32Array(count)
  const luck = Float32Array.from({ length: count }, () => Math.random())
  const colour = new THREE.Color(), matrix = new THREE.Matrix4(), spot = new THREE.Vector3(), turn = new THREE.Euler()
  for (let i = 0; i < count; i++) tiles.setColorAt(i, colour.set("#ffffff"))
  for (let i = 0; i < MATCHES; i++) pearls.setColorAt(i, colour)

  const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), screen = new THREE.Vector2()
  /** Puts the floor position under a screen position (-1..1) into `out`. */
  const under = (x: number, y: number, out: THREE.Vector3) => {
    ray.setFromCamera(screen.set(x, y), camera)
    const found = ray.ray.intersectPlane(ground, out)
    if (found) floor.worldToLocal(out)
    return !!found
  }

  let rings: { x: number; z: number; age: number; power: number; hue: number }[] = []
  const ring = (at: THREE.Vector3, power: number, hue: number) => {
    rings.push({ x: at.x, z: at.z, age: 0, power, hue })
    if (rings.length > 6) rings.shift()
  }

  /* Input */
  const cursor = { x: 0, y: 0, on: 0 }, smooth = { x: 0, y: 0, on: 0, scroll }
  let clicked = false, playing: number | undefined, boxWide = 0, boxHigh = 0
  const tell = (m: TileIn) => {
    if ("size" in m) [boxWide, boxHigh] = m.size
    else if ("scroll" in m) scroll = m.scroll
    else if ("play" in m) playing ??= performance.now() - (Date.now() - m.play)
    else if ("left" in m) cursor.on = 0
    else {
      [cursor.x, cursor.y] = "click" in m ? m.click : m.pointer
      if ("click" in m) clicked = true
      else cursor.on = m.on ? 1 : 0
    }
  }
  // if the browser takes the GPU away, the plain gradient behind the canvas takes over
  let shown = false
  const show = (on: boolean) => { if (on !== shown) say({ shown: (shown = on) }) }
  canvas.addEventListener("webglcontextlost", () => show(false))
  let veil = -1

  /* Frame */
  const centre = new THREE.Vector3(), pointer = new THREE.Vector3()
  let age = 0 // of the rings; below zero while the logo shows
  let opened = false
  const draw = (dt: number, aspect: number) => {
    const since = playing
    if (since !== undefined) {
      if (!opened) {
        opened = true
        // too late on a slow connection? skip the logo, the globe is about to appear
        age = logo.uLogo.value && performance.now() - since < 600 ? -LOGO_SECONDS : 0
      }
      // the logo keeps real time, even when frames drop, so it is gone before the globe appears
      age = age < 0 ? Math.min((performance.now() - since) / 1000 - LOGO_SECONDS, 0.05) : age + dt
    }
    const { x, y, on, scroll } = smooth
    const wide = aspect > 1
    camera.position.set(x * 0.9, 19.5 - y * 0.5, 18)
    camera.lookAt(0, 0, -1)
    camera.updateMatrixWorld()
    floor.rotation.y = Math.PI / 5 + scroll * 0.16
    floor.updateMatrixWorld()

    // the rings start behind the globe, then from the middle further down the page
    const down = smoothstep(scroll, 0, 1)
    if (inner) under(0, 0, centre)
    else under(lerp(wide ? 0.475 : 0, 0, down), lerp(wide ? -0.18 : -0.5, 0, down), centre)
    const found = under(x, y, pointer)
    if (clicked) {
      if (under(cursor.x, cursor.y, spot)) ring(spot, 1, 0)
      clicked = false
    }
    for (const r of rings) r.age += dt
    rings = rings.filter((r) => r.age < 3)

    const calm = 1 - down * (wide ? 0.56 : 0.68) // softer colours behind the text-heavy sections
    // no glow over the logo; the floor around it is still white
    const glow = Math.round((1 - down * (inner ? 0.35 : 0.7)) * smoothstep(age, -0.3, 0.5) * 200) / 200
    if (glow !== veil) say({ veil: (veil = glow) })

    const atX = wide ? 0.475 : 0, atY = wide ? -0.16 : -0.45, tall = wide ? 0.68 : 0.4
    logo.uAt.value.set(atX, atY)
    logo.uSize.value.set(tall / aspect, tall)
    const opening = opened && age < 3 && down < 1, entered = age + LOGO_SECONDS

    /* tiles */
    const ease = 1 - Math.exp(-dt * 7)
    let drawn = 0
    for (let i = 0; i < count; i++) {
      const [px, pz] = spots[i]
      // skip tiles that are off the screen
      spot.set(px, 0, pz).applyMatrix4(floor.matrixWorld).project(camera)
      if (Math.abs(spot.x) > (wide ? 1.15 : 1.4) || Math.abs(spot.y) > 1.25) continue
      const dx = px - centre.x, dz = pz - centre.z, far = Math.hypot(dx, dz)
      // slightly uneven rings: alive, not a target board
      const wobble = Math.sin(px * 0.21 + age * 0.23) * 0.55 + Math.cos(pz * 0.24 - age * 0.19) * 0.55
      const phase = far * 0.36 - age * 0.75 + wobble + (luck[i] - 0.5) * 0.7
      const wave = Math.sin(phase)
      const front = Math.max(age, 0) * 11 - far
      const shown = smoothstep(front, 0, 5) // the first ring colours a white floor
      const bloom = Math.exp(-((front - 2) ** 2) * 0.12) * Math.exp(-Math.max(age, 0) * 0.7) * smoothstep(age, 0, 0.3) // and lifts it as it goes

      let lift = (Math.abs(wave) ** 1.6 * 0.95 - 0.3) * shown + bloom * 1.6 + (luck[i] - 0.5) * 0.14
      let hue = wave * shown
      let share = 0
      if (opening && logo.uLogo.value) {
        const out = Math.hypot((spot.x - atX) * aspect, spot.y - atY) / tall // 1 = the logo's edge
        share = smoothstep(entered * 2.6 - out, 0, 0.45) * (1 - shown)
        lift += share * (out < 1.02 ? 0.95 : -0.25)
        share *= wide ? 1 : 0.4 // on a phone it sits behind text
      }
      logoShare.setX(drawn, share)
      const near = found ? on * Math.exp(-((px - pointer.x) ** 2 + (pz - pointer.z) ** 2) / 6) : 0
      lift += near * 1.25
      hue += near * (hue < 0 ? -0.6 : 0.6)
      for (const r of rings) {
        const gap = Math.hypot(px - r.x, pz - r.z) - r.age * 9
        const hit = Math.exp(-gap * gap * 0.6) * (1 - r.age / 3) * r.power
        lift += hit * 1.3
        hue += hit * 1.4 * (r.hue || (hue < 0 ? 1 : -1)) // a click flips the colour as it passes
      }
      height[i] += (lift - height[i]) * ease
      tone[i] += (hue - tone[i]) * ease

      // tiles lean with the wave
      const lean = (Math.cos(phase) * Math.sign(wave) * 0.1 * shown) / (far + 0.5)
      matrix.makeRotationFromEuler(turn.set(dz * lean, 0, -dx * lean)).setPosition(px, height[i] - 1.2, pz)
      tiles.setMatrixAt(drawn, matrix)
      const strength = smoothstep(Math.abs(tone[i]), 0.04, 1) * (0.78 + luck[i] * 0.3) * calm
      tiles.setColorAt(drawn++, brand(colour, strength * Math.sign(tone[i])))
    }
    tiles.count = casters.count = drawn
    tiles.instanceMatrix.needsUpdate = logoShare.needsUpdate = true
    tiles.instanceColor!.needsUpdate = true

    /* matches */
    if (age > 0) flights.forEach((f, i) => {
      if (f.progress < 0) {
        f.wait -= dt
        // only while the hero is showing: further down they would pass behind text
        if (f.wait <= 0 && scroll < 0.35) {
          // beside the text on wide screens: right of it on home, either side elsewhere
          const side = inner && wide ? (Math.random() < 0.5 ? -1 : 1) : 0
          const left = side ? 0.55 : wide ? -0.05 : -0.9
          const somewhere = (out: THREE.Vector3) => under(lerp(left, 0.92, Math.random()) * (side || 1), lerp(-0.85, 0.6, Math.random()), out)
          somewhere(f.from)
          for (let tries = 0; tries < 8; tries++) {
            somewhere(f.to)
            f.length = f.from.distanceTo(f.to)
            if (f.length > 5 && f.length < 13) break
          }
          f.from.y = f.to.y = 0.7
          f.from.toArray(from.array, i * 3)
          f.to.toArray(to.array, i * 3)
          from.needsUpdate = to.needsUpdate = true
          f.progress = 0
          ring(f.from, 0.35, -1)
        }
      } else {
        const before = f.progress
        f.progress += dt / (1.1 + f.length * 0.09)
        if (before < 1 && f.progress >= 1) ring(f.to, 0.75, 1)
        if (f.progress > 1.5) { // the trail has run out too
          f.progress = -1
          f.wait = 0.8 + Math.random() * 2.6
        }
      }
      const t = Math.min(f.progress, 1)
      const size = f.progress < 0 ? 0 : smoothstep(f.progress, 0, 0.12) * (1 - smoothstep(f.progress, 1, 1.15)) * (1 - down)
      spot.lerpVectors(f.from, f.to, Math.max(t, 0))
      spot.y += t * (1 - t) * 1.3 * f.length
      pearls.setMatrixAt(i, matrix.makeScale(size, size, size).setPosition(spot))
      pearls.setColorAt(i, brand(colour, lerp(-1, 1, smoothstep(t, 0.3, 0.85))))
      head.setX(i, f.progress)
    })
    else for (let i = 0; i < MATCHES; i++) pearls.setMatrixAt(i, matrix.makeScale(0, 0, 0))
    pearls.instanceMatrix.needsUpdate = pearls.instanceColor!.needsUpdate = head.needsUpdate = true
    trails.material.uniforms.uCalm.value = 1 - down

    renderer.render(scene, camera)
  }

  let ready = false, stopped = false, last = performance.now(), width = 0, high = 0
  let sharpness = Math.min(ratio, 1.5), frames = 0, slow = 0
  const frame = (now: number) => {
    if (!ready || !boxWide || !boxHigh) return
    const gap = Math.max(now - last, 0)
    last = now
    if (playing === undefined && shown) return // drawn once, waiting behind the loader

    // slow computer: draw fewer pixels. A few long frames while something loads do not count as slow
    if (age > 1 && gap < 250) {
      if (gap > 24) slow++
      if (++frames === 60) {
        if (slow > 36 && sharpness > 0.6) {
          sharpness *= 0.8
          width = 0
        }
        frames = slow = 0
      }
    }
    if (boxWide !== width || boxHigh !== high) {
      width = boxWide
      high = boxHigh
      renderer.setPixelRatio(sharpness)
      renderer.setSize(width, high, false)
      camera.aspect = width / high
      camera.updateProjectionMatrix()
    }

    const dt = Math.min(gap / 1000, 0.05), follow = 1 - Math.exp(-dt * 6)
    smooth.x += (cursor.x - smooth.x) * follow
    smooth.y += (cursor.y - smooth.y) * follow
    smooth.on += (cursor.on - smooth.on) * follow
    smooth.scroll += (scroll - smooth.scroll) * follow
    draw(dt, width / high)
    if (!shown && !renderer.getContext().isContextLost()) show(true)
  }
  const texture = inner ? null : loadTexture(logoUrl).then((t) => {
    if (stopped) return t.dispose()
    t.anisotropy = 4
    logo.uLogo.value = t
  }).catch(() => {}) // no logo: the rings start straight away
  Promise.allSettled([renderer.compileAsync(scene, camera), texture]).then(() => { ready = true })

  const stop = () => {
    stopped = true
    for (const o of [tiles, casters, pearls, trails]) {
      o.geometry.dispose()
      o.material.dispose()
    }
    sun.dispose()
    logo.uLogo.value?.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return { tell, frame, stop }
}
