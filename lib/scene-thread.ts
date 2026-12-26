/** A 3D scene that knows nothing of the page: it gets messages, and says things back. So it can run on its own thread. */
export type Part<In> = { tell: (message: In) => void; frame: (now: number) => void; stop: () => void }
export type StartPart<Data, In, Out> = (canvas: HTMLCanvasElement | OffscreenCanvas, data: Data, say: (message: Out) => void) => Part<In> | Promise<Part<In>>

type Order<Data, In> = { canvas: OffscreenCanvas; data: Data } | { visible: boolean } | { tell: In }
type Port<Data, In> = { postMessage: (message: unknown) => void; onmessage: ((e: MessageEvent<Order<Data, In>>) => void) | null }

/** The worker's side of lib/run-scene.ts. */
export function serve<Data, In, Out>(start: StartPart<Data, In, Out>) {
  const port = self as unknown as Port<Data, In>
  let part: Part<In> | undefined, visible = false, raf = 0
  const early: In[] = []
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop)
    part!.frame(now)
  }
  const run = () => {
    cancelAnimationFrame(raf)
    if (part && visible) raf = requestAnimationFrame(loop)
  }
  port.onmessage = async ({ data: order }) => {
    if ("visible" in order) {
      visible = order.visible
      run()
    } else if ("tell" in order) {
      if (part) part.tell(order.tell)
      else early.push(order.tell)
    } else {
      try {
        if (typeof requestAnimationFrame !== "function") throw new Error("no frames in workers here")
        const made = await start(order.canvas, order.data, (say) => port.postMessage({ say }))
        early.forEach(made.tell)
        part = made
        run()
      } catch {
        port.postMessage({ failed: true })
      }
    }
  }
}
