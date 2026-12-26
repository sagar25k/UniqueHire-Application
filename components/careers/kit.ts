import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { onLand } from "@/components/ui/globe-land"
import { openStudio } from "@/components/ui/studio"
import { BLUE, LIT_ORANGE as ORANGE, NAVY, SKY, WHITE } from "@/lib/look"
import { whenCalm } from "@/lib/when-calm"

export const { clamp } = THREE.MathUtils
export const near = (from: number, to: number, speed: number, dt: number) => from + (to - from) * (1 - Math.exp(-speed * dt))

export const clay = (color: string, more: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.42, ...more })
export function mesh(shape: THREE.BufferGeometry, color: string | THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(shape, typeof color === "string" ? clay(color) : color)
  m.position.set(x, y, z)
  return m
}
export const block = (w: number, h: number, d: number, r = 0.04) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01))
const rod = (r: number, h: number, r2 = r) => new THREE.CylinderGeometry(r, r2, h, 32)
const ball = (r: number) => new THREE.SphereGeometry(r, 32, 24)
const group = (...all: THREE.Object3D[]) => new THREE.Group().add(...all)
const turned = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o }
const lathe = (points: [number, number][]) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 48)

/** The same with a smooth outline. */
const hull = (points: [number, number][]) => new THREE.LatheGeometry(new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(28), 64)

/** The little person of the UniqueHire word mark. */
function guy(body: string, x = 0, y = 0, z = 0, size = 1) {
  const eyes = [-1, 1].map((s) => { const e = mesh(ball(0.026), NAVY, s * 0.062, 0.335, 0.135); e.scale.y = 1.5; return e })
  const g = group(mesh(new THREE.CapsuleGeometry(0.17, 0.2, 8, 32), body, 0, -0.05), mesh(ball(0.155), "#ffe0c7", 0, 0.32), ...eyes)
  g.position.set(x, y, z); g.scale.setScalar(size)
  return g
}

/* Six benefits. Each object is about 1 high, with its middle at 0. */
function heart() {
  const s = new THREE.Shape()
  s.moveTo(0, -0.42); s.bezierCurveTo(-0.2, -0.22, -0.5, -0.05, -0.5, 0.17); s.bezierCurveTo(-0.5, 0.45, -0.12, 0.5, 0, 0.24); s.bezierCurveTo(0.12, 0.5, 0.5, 0.45, 0.5, 0.17); s.bezierCurveTo(0.5, -0.05, 0.2, -0.22, 0, -0.42)
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.12, bevelSegments: 10, curveSegments: 28 })
  g.translate(0, 0, -0.06)
  return group(mesh(g, ORANGE), mesh(block(0.34, 0.1, 0.1), WHITE, 0, 0.05, 0.19), mesh(block(0.1, 0.34, 0.1), WHITE, 0, 0.05, 0.19))
}
function rocket() {
  const fins = [0, 1, 2].map((i) => { const f = mesh(block(0.05, 0.28, 0.2, 0.025), ORANGE, Math.sin(i * 2.094) * 0.2, -0.24, Math.cos(i * 2.094) * 0.2); f.rotation.y = i * 2.094; return f })
  return turned(group(
    mesh(hull([[0.13, -0.32], [0.195, -0.15], [0.212, 0.05], [0.18, 0.25], [0.125, 0.37]]), WHITE), mesh(hull([[0.125, 0.37], [0.075, 0.48], [0, 0.57]]), ORANGE),
    turned(mesh(new THREE.TorusGeometry(0.085, 0.025, 12, 32), BLUE, 0, 0.1, 0.205)), mesh(ball(0.075), SKY, 0, 0.1, 0.175), ...fins,
    mesh(lathe([[0, -0.62], [0.05, -0.5], [0.11, -0.4], [0.09, -0.33], [0, -0.32]]), clay("#ffb347", { emissive: "#ff7a1a", emissiveIntensity: 0.7 })),
  ), 0, 0.3, -0.4)
}
const crew = () => group(guy(BLUE, 0, 0.08, -0.12, 1.12), guy(ORANGE, -0.36, -0.08, 0.1, 0.9), guy(WHITE, 0.36, -0.08, 0.1, 0.9))
const cap = () => turned(group(
  mesh(rod(0.27, 0.26, 0.29), BLUE, 0, -0.08), turned(mesh(block(0.84, 0.07, 0.84), NAVY, 0, 0.1), 0, Math.PI / 4), mesh(ball(0.045), ORANGE, 0, 0.15),
  turned(mesh(block(0.5, 0.02, 0.035, 0.01), ORANGE, 0.22, 0.145, 0.12), 0, -0.5), mesh(rod(0.018, 0.3), ORANGE, 0.44, 0, 0.24), mesh(rod(0.03, 0.16, 0.06), ORANGE, 0.44, -0.2, 0.24),
), 0.32, 0.2)
const mug = () => group(
  mesh(lathe([[0, -0.38], [0.25, -0.38], [0.31, -0.33], [0.33, 0.3], [0.3, 0.33], [0.27, 0.3], [0.26, 0.2]]), ORANGE), turned(mesh(new THREE.CircleGeometry(0.27, 40), "#5b2c12", 0, 0.21), -Math.PI / 2),
  mesh(new THREE.TorusGeometry(0.17, 0.05, 16, 40), ORANGE, 0.37, -0.02), ...[-0.09, 0.09].map((x, i) => turned(mesh(new THREE.CapsuleGeometry(0.028, 0.16, 6, 12), WHITE, x, 0.48 + i * 0.05), 0, 0, 0.25)),
)
function world() {
  const dots: THREE.Vector3[] = []
  for (let i = 0; i < 1500; i++) {
    const y = 1 - (2 * (i + 0.5)) / 1500, a = i * 2.39996, r = Math.sqrt(1 - y * y), lat = (Math.asin(y) * 180) / Math.PI, lon = (((a * 180) / Math.PI) % 360) - 180
    if (onLand(lon, lat)) dots.push(new THREE.Vector3(Math.sin(((lon) * Math.PI) / 180) * r, y, Math.cos((lon * Math.PI) / 180) * r).multiplyScalar(0.42))
  }
  const land = new THREE.InstancedMesh(new THREE.SphereGeometry(0.023, 8, 6), clay(WHITE), dots.length), at = new THREE.Matrix4()
  dots.forEach((d, i) => land.setMatrixAt(i, at.makeTranslation(d)))
  const ring = turned(mesh(new THREE.TorusGeometry(0.58, 0.018, 12, 80), ORANGE), 1.25, 0.3)
  return group(turned(group(mesh(ball(0.42), BLUE), land), 0.3, -1.1), ring, mesh(ball(0.055), ORANGE, 0.55, 0.17, 0.1))
}
export const benefitItems = [heart, rocket, crew, cap, mug, world]

/** Camera, light and size. */
export async function openStage(canvas: HTMLCanvasElement) {
  await document.fonts.ready
  await whenCalm()
  const box = canvas.parentElement
  if (!box) throw new Error("the page has already closed this canvas")
  const studio = await openStudio(canvas, 0.5), { renderer, scene } = studio, camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100)
  renderer.toneMapping = THREE.NoToneMapping // keeps the brand colours as they are
  const sun = new THREE.DirectionalLight("#ffffff", 1.15)
  sun.position.set(-4, 7, 9); scene.add(sun, new THREE.HemisphereLight("#ffffff", "#fff6f0", 0.62))
  const stage = {
    ...studio, camera, w: 0, h: 0,
    fit() {
      const w = box.clientWidth, h = box.clientHeight
      if (!w || !h || (w === stage.w && h === stage.h)) return
      stage.w = w; stage.h = h
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w * h > 1.2e6 ? 1.25 : 1.75)); renderer.setSize(w, h, false)
      camera.aspect = w / h; camera.updateProjectionMatrix()
    },
    /** Prepares every object out of sight. */
    async warm() {
      const hidden: THREE.Object3D[] = []
      scene.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true } })
      await renderer.compileAsync(scene, camera)
      renderer.render(scene, camera)
      hidden.forEach((o) => { o.visible = false })
      await whenCalm(400)
    },
  }
  stage.fit()
  return stage
}
