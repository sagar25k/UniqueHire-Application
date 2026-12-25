import * as THREE from "three"
import { landPoints } from "./globe-land"
import { breathe, openStudio } from "./studio"

/* The five countries we work in (lib/site.ts). Light runs from India to the others. */
const places = [
  { name: "India", lon: 78, lat: 15.5 },
  { name: "UAE", lon: 54.5, lat: 24.2 },
  { name: "USA", lon: -98, lat: 39 },
  { name: "Canada", lon: -106, lat: 55 },
  { name: "Australia", lon: 134, lat: -25 },
]
const on = (lon: number, lat: number, r = 1) => {
  const a = THREE.MathUtils.degToRad(lon), b = THREE.MathUtils.degToRad(lat)
  return new THREE.Vector3(Math.cos(b) * Math.sin(a) * r, Math.sin(b) * r, Math.cos(b) * Math.cos(a) * r)
}
const UP = new THREE.Vector3(0, 1, 0)

/** Draws the globe on `canvas` and puts the country names into `labels`. The globe builds itself after `wait` ms. */
export async function startGlobe(canvas: HTMLCanvasElement, labels: HTMLElement, wait: number) {
  let begin = performance.now() + wait, shown = false
  const { renderer, scene, close } = await openStudio(canvas, 0.7)
  const sun = new THREE.DirectionalLight("#ffffff", 2)
  sun.position.set(-3, 4, 4)
  const warm = new THREE.DirectionalLight("#ffd2ad", 0.6)
  warm.position.set(4, -2.5, -0.5)
  scene.add(sun, warm)
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 30)
  camera.position.z = 6.3

  const tilt = new THREE.Group(), world = new THREE.Group()
  tilt.add(world)
  scene.add(tilt)
  const time = { value: 0 }, grow = { value: 0 }

  /* Sea and the soft light around it */
  world.add(new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshPhysicalMaterial({ color: "#1262d6", roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.14 })))
  const rim = (r: number, side: THREE.Side, alpha: string) => new THREE.Mesh(new THREE.SphereGeometry(r, 64, 48), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side,
    vertexShader: "varying float vEdge; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vEdge = dot(normalize(normalMatrix * normal), normalize(-p.xyz)); gl_Position = projectionMatrix * p; }",
    fragmentShader: `varying float vEdge; void main() { ${alpha} }`,
  }))
  scene.add(rim(1.2, THREE.BackSide, "gl_FragColor = vec4(1.0, 1.0, 1.0, pow(clamp(-vEdge * 1.75, 0.0, 1.0), 2.2) * 0.85);"))
  scene.add(rim(1.004, THREE.FrontSide, "gl_FragColor = vec4(0.72, 0.88, 1.0, pow(1.0 - clamp(vEdge, 0.0, 1.0), 2.6) * 0.9);"))

  /* Land: raised dots. Every few seconds a warm wave runs over them from India. */
  const spots = landPoints(2.35), home = on(places[0].lon, places[0].lat)
  const pebble = new THREE.CylinderGeometry(0.0135, 0.0165, 0.012, 14)
  pebble.translate(0, 0.006, 0)
  const pebbles = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.4, clearcoat: 0.6 })
  pebbles.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time
    shader.uniforms.uGrow = grow
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aFar;\nuniform float uTime, uGrow;\nvarying float vHeat;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        float gap = aFar - mod(uTime, 6.0) * 0.85;
        vHeat = exp(-gap * gap * 38.0);
        float born = smoothstep(0.0, 0.35, uGrow * 3.6 - aFar);
        transformed.xz *= born * (1.0 + vHeat * 0.35);
        transformed.y *= born * (1.0 + vHeat * 5.0 + (1.0 - born) * 6.0);`)
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vHeat;")
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.3, 0.0), vHeat * 0.9);")
  }
  const dots = new THREE.InstancedMesh(pebble, pebbles, spots.length)
  const matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1)
  pebble.setAttribute("aFar", new THREE.InstancedBufferAttribute(new Float32Array(spots.map(([lon, lat], i) => {
    const p = on(lon, lat)
    dots.setMatrixAt(i, matrix.compose(p, q.setFromUnitVectors(UP, p), one))
    return p.angleTo(home)
  })), 1))
  world.add(dots)

  await breathe()

  /* Countries */
  const orange = new THREE.MeshPhysicalMaterial({ color: "#ff7600", roughness: 0.25, clearcoat: 1, emissive: "#ff5a00", emissiveIntensity: 0.35 })
  const white = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.3, clearcoat: 1 })
  const head = new THREE.SphereGeometry(0.036, 24, 16), stem = new THREE.CylinderGeometry(0.007, 0.007, 0.11, 8), ripple = new THREE.RingGeometry(0.88, 1, 48)
  const pins = places.map((place, i) => {
    const p = on(place.lon, place.lat), pin = new THREE.Group()
    pin.position.copy(p)
    pin.quaternion.setFromUnitVectors(UP, p)
    const top = new THREE.Mesh(head, orange), leg = new THREE.Mesh(stem, white)
    if (!i) top.scale.setScalar(1.45)
    top.position.y = 0.125
    leg.position.y = 0.055
    pin.add(top, leg)
    const waves = [0, 0.5].map((off) => {
      const wave = new THREE.Mesh(ripple, new THREE.MeshBasicMaterial({ color: "#ff7600", transparent: true, depthWrite: false, side: THREE.DoubleSide }))
      wave.rotation.x = -Math.PI / 2
      wave.position.y = 0.03
      pin.add(wave)
      return { wave, off }
    })
    world.add(pin)
    const label = document.createElement("span")
    label.textContent = place.name
    label.style.cssText = `position:absolute;left:0;top:0;padding:5px 12px;border-radius:99px;font:700 13px/1.2 inherit;font-size:13px;font-weight:700;white-space:nowrap;opacity:0;will-change:transform;box-shadow:0 8px 20px rgb(6 38 74/.28);${i ? "background:#fff;color:#06264a" : "background:#ff7a1a;color:#06264a"}`
    labels.append(label)
    return { pin, waves, label, tip: p.clone().multiplyScalar(1.13), normal: p }
  })

  /* Routes from India, each with a light running along it */
  const routes = places.slice(1).map((place, i) => {
    const end = on(place.lon, place.lat), angle = home.angleTo(end), line: THREE.Vector3[] = []
    for (let k = 0; k <= 40; k++) {
      const s = k / 40
      line.push(home.clone().multiplyScalar(Math.sin((1 - s) * angle)).add(end.clone().multiplyScalar(Math.sin(s * angle))).divideScalar(Math.sin(angle)).multiplyScalar(1.03 + Math.sin(Math.PI * s) * (0.05 + angle * 0.13)))
    }
    const path = new THREE.CatmullRomCurve3(line), at = { value: -1 }
    world.add(new THREE.Mesh(new THREE.TubeGeometry(path, 90, 0.0085, 8), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uAt: at, uGrow: grow },
      vertexShader: "varying float vS; void main() { vS = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `varying float vS; uniform float uAt, uGrow;
        void main() {
          float behind = uAt - vS;
          float tail = behind > 0.0 ? exp(-behind * 5.0) : 0.0;
          float drawn = step(vS, (uGrow - 0.45) * 1.9);
          gl_FragColor = vec4(mix(vec3(1.0), vec3(1.0, 0.45, 0.02), clamp(tail * 1.6, 0.0, 1.0)), (0.42 + tail * 0.58) * drawn);
        }`,
    })))
    const spark = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 12), white)
    world.add(spark)
    return { path, at, spark, off: i * 0.27, speed: 0.62 / (0.6 + angle) }
  })

  /* Our logo travels round the globe as a coin */
  const orbit = new THREE.Group()
  orbit.rotation.set(0.42, 0, -0.32)
  scene.add(orbit)
  const track = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.0065, 8, 160), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85 }))
  track.rotation.x = Math.PI / 2
  const coin = new THREE.Group()
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.05, 64), white)
  disc.rotation.x = Math.PI / 2
  coin.add(disc)
  const face = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false })
  new THREE.TextureLoader().load("/images/uh-logo-512.webp", (t) => {
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    face.map = t
    face.needsUpdate = true
    const front = new THREE.Mesh(new THREE.PlaneGeometry(0.385, 0.385), face)
    front.position.z = 0.027
    coin.add(front)
  })
  const beads = [orange, white].map((m) => { const bead = new THREE.Mesh(new THREE.SphereGeometry(0.04, 24, 16), m); orbit.add(bead); return bead })
  orbit.add(track)
  scene.add(coin)

  /* Turning by hand */
  const turn = { y: -1.45, x: 0.3, vy: 0, vx: 0 }, aim = { x: 0, y: 0, sx: 0, sy: 0 }
  let drag: { x: number; y: number } | null = null
  const stopper = new AbortController(), { signal } = stopper
  canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId) }, { signal })
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return
    turn.vy = (e.clientX - drag.x) * 0.006
    turn.vx = (e.clientY - drag.y) * 0.004
    drag = { x: e.clientX, y: e.clientY }
  }, { signal })
  for (const type of ["pointerup", "pointercancel"] as const) canvas.addEventListener(type, () => { drag = null }, { signal })
  window.addEventListener("pointermove", (e) => {
    aim.x = e.clientX / window.innerWidth - 0.5
    aim.y = e.clientY / window.innerHeight - 0.5
  }, { signal, passive: true })

  let w = 0, h = 0
  const fit = () => {
    w = canvas.clientWidth
    h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = w < h ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(14)) * (h / w))) : 28
    camera.updateProjectionMatrix()
  }
  const observer = new ResizeObserver(fit)
  observer.observe(canvas)
  fit()

  // prepare the drawing programs in the background, so nothing stutters when the globe appears
  let ready = false
  renderer.compileAsync(scene, camera).catch(() => {}).then(() => { ready = true })
  const point = new THREE.Vector3(), normal = new THREE.Vector3(), eye = new THREE.Vector3()
  let last = 0
  return {
    frame(now: number) {
      if (now < begin || !w || !ready) return
      if (!shown) {
        shown = true
        begin = now
      }
      const dt = Math.min((now - last) / 1000, 0.05), t = (now - begin) / 1000
      last = now
      time.value = t
      grow.value = Math.min(1, t / 2.2)
      const pop = 1 - Math.pow(1 - Math.min(1, t / 1.3), 4)
      scene.scale.setScalar(0.55 + 0.45 * pop)

      if (!drag) turn.y += dt * 0.17
      turn.y += turn.vy + (1 - pop) * dt * 2.2
      turn.x = THREE.MathUtils.clamp(turn.x + turn.vx, -0.7, 0.9)
      turn.vy *= 0.93
      turn.vx *= 0.9
      if (!drag) turn.x += (0.3 - turn.x) * 0.02
      aim.sx += (aim.x - aim.sx) * 0.06
      aim.sy += (aim.y - aim.sy) * 0.06
      tilt.rotation.set(turn.x + aim.sy * 0.25, aim.sx * 0.35, -0.12)
      world.rotation.y = turn.y
      orbit.rotation.set(0.42 + aim.sy * 0.2, 0, -0.32 + aim.sx * 0.15)

      routes.forEach((r) => {
        const s = (t * r.speed * 0.6 + r.off) % 1.25 - 0.05
        r.at.value = s
        r.spark.visible = s > 0 && s < 1 && grow.value === 1
        if (r.spark.visible) r.path.getPoint(s, r.spark.position)
      })
      // hurry behind the globe, take time in front
      const a = t * 0.5 + 0.45 * Math.sin(t * 0.5 + 1.2)
      scene.updateMatrixWorld()
      coin.position.copy(orbit.localToWorld(point.set(Math.cos(a) * 1.42, 0, Math.sin(a) * 1.42)))
      scene.worldToLocal(coin.position)
      coin.rotation.set(-0.08, Math.sin(t * 0.9) * 0.35, 0)
      beads.forEach((b, i) => { const k = a + 2.1 + i * 2.1; b.position.set(Math.cos(k) * 1.42, 0, Math.sin(k) * 1.42) })

      scene.updateMatrixWorld()
      camera.getWorldPosition(eye)
      pins.forEach(({ waves, label, tip, normal: n, pin }, i) => {
        pin.scale.setScalar(Math.max(0.001, Math.min(1, (grow.value - 0.4 - i * 0.08) * 4)))
        waves.forEach(({ wave, off }) => {
          const k = (t * 0.55 + off + i * 0.2) % 1
          wave.scale.setScalar(0.03 + k * 0.13)
          ;(wave.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.95
        })
        world.localToWorld(point.copy(tip))
        world.localToWorld(normal.copy(n))
        const facing = normal.clone().normalize().dot(eye.clone().sub(normal).normalize())
        point.project(camera)
        label.style.opacity = String(THREE.MathUtils.smoothstep(facing, 0.04, 0.2) * THREE.MathUtils.smoothstep(t, 1.8, 2.4))
        label.style.transform = `translate(${((point.x + 1) / 2) * w + 12}px, ${((1 - point.y) / 2) * h - 14}px)`
      })
      renderer.render(scene, camera)
    },
    stop() {
      stopper.abort()
      observer.disconnect()
      labels.replaceChildren()
      face.map?.dispose()
      close()
    },
  }
}
