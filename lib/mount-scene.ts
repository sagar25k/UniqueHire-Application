import { runWhileVisible } from "@/lib/run-while-visible"

type Scene = { frame: (time: number) => void; stop: () => void }

/**
 * Puts a new canvas into `box`, starts a 3D scene on it and draws while it is on screen.
 * Always a new canvas: a closed 3D canvas cannot be opened again. Returns a function that ends it.
 */
export function mountScene<S extends Scene>(
  box: HTMLElement,
  start: (canvas: HTMLCanvasElement) => Promise<S>,
  { ready, failed, className = "" }: { ready?: (scene: S) => void; failed?: () => void; className?: string } = {},
) {
  const canvas = document.createElement("canvas")
  canvas.className = `block h-full w-full ${className}`
  box.prepend(canvas)
  let over = false
  let end = () => {}
  start(canvas).then((scene) => {
    if (over) return scene.stop()
    const rest = runWhileVisible(canvas, scene.frame)
    end = () => { rest(); scene.stop() }
    ready?.(scene)
  }).catch(() => {
    // no 3D on this device
    canvas.remove()
    if (!over) failed?.()
  })
  return () => {
    over = true
    end()
    canvas.remove()
  }
}
