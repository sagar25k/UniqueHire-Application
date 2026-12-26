import * as THREE from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"

/** Lets the page answer clicks and draw a frame before more heavy work. */
export const breathe = () => new Promise<void>((next) => setTimeout(next, 16))

/** A renderer and a scene with soft room reflections, set up in small steps so the page never freezes. */
export async function openStudio(canvas: HTMLCanvasElement | OffscreenCanvas, reflections: number, ratio = window.devicePixelRatio || 1) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" })
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production" // the check makes the page wait for the GPU
  renderer.setPixelRatio(Math.min(ratio, 1.75))
  renderer.toneMapping = THREE.NeutralToneMapping
  await breathe()
  const scene = new THREE.Scene(), pmrem = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment()
  // the browser prepares the room's drawing programs on its own time; without this the page stands still for them
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })
  renderer.setRenderTarget(target)
  const prepared = renderer.compileAsync(room, new THREE.PerspectiveCamera())
  renderer.setRenderTarget(null)
  await prepared.catch(() => {})
  target.dispose()
  const light = pmrem.fromScene(room, 0.04)
  scene.environment = light.texture
  scene.environmentIntensity = reflections
  await breathe()
  return {
    renderer,
    scene,
    /** Frees the GPU, including everything still in the scene. */
    close() {
      scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose() } })
      room.dispose()
      light.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
