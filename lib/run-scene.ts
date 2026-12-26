import { runWhileVisible } from "@/lib/run-while-visible"
import type { Part, StartPart } from "@/lib/scene-thread"

type Options<Data, In, Out> = {
  data: Data
  worker: () => Worker
  /** The same scene for browsers that cannot draw in a worker. */
  here: () => Promise<StartPart<Data, In, Out>>
  hear: (message: Out, canvas: HTMLCanvasElement) => void
  /** Called for the canvas that is used; there can be a second one if the worker fails. */
  prepare?: (canvas: HTMLCanvasElement) => void
  failed?: () => void
}

/** Puts a canvas into `box` and lets a worker draw on it, so the page stays free whatever the scene is doing. */
export function runScene<Data, In, Out>(box: HTMLElement, { data, worker, here, hear, prepare, failed }: Options<Data, In, Out>) {
  let over = false, tellPart: (message: In) => void, end = () => {}
  const told: In[] = [] // repeated if the scene has to start again on the page
  const place = () => {
    const canvas = document.createElement("canvas")
    prepare?.(canvas)
    box.prepend(canvas)
    return canvas
  }

  const onPage = () => {
    const canvas = place()
    let part: Part<In> | undefined, rest = () => {}
    tellPart = (m) => (part ? part.tell(m) : told.push(m))
    end = () => { rest(); part?.stop(); canvas.remove() }
    here().then((start) => start(canvas, data, (m) => { if (!over) hear(m, canvas) })).then((made) => {
      if (over) return made.stop()
      part = made
      told.forEach(made.tell)
      rest = runWhileVisible(canvas, made.frame)
    }).catch(() => {
      canvas.remove() // no 3D on this device
      if (!over) failed?.()
    })
  }

  const inWorker = () => {
    const thread = worker(), canvas = place()
    const watch = new IntersectionObserver((seen) => thread.postMessage({ visible: seen[seen.length - 1].isIntersecting }))
    let alive = false
    const stop = () => { watch.disconnect(); thread.terminate(); canvas.remove() }
    const again = () => { if (!over && !alive) { stop(); onPage() } }
    thread.onmessage = ({ data: m }: MessageEvent<{ say: Out } | { failed: true }>) => {
      if ("failed" in m) return again()
      if (!alive) { alive = true; told.length = 0 }
      if (!over) hear(m.say, canvas)
    }
    thread.onerror = again
    tellPart = (m) => { if (!alive) told.push(m); thread.postMessage({ tell: m }) }
    end = stop
    const sheet = canvas.transferControlToOffscreen()
    thread.postMessage({ canvas: sheet, data }, [sheet])
    watch.observe(canvas)
  }

  if (typeof Worker === "function" && "transferControlToOffscreen" in HTMLCanvasElement.prototype) inWorker()
  else onPage()
  return {
    tell: (message: In) => tellPart(message),
    end() { over = true; end() },
  }
}
