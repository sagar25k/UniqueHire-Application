/** Calls `frame` on every animation frame while `el` is on screen, and `rest` when it leaves. */
export function runWhileVisible(el: Element, frame: (time: number) => void, rest?: () => void) {
  let raf = 0
  const loop = (time: number) => {
    frame(time)
    raf = requestAnimationFrame(loop)
  }
  const observer = new IntersectionObserver((entries) => {
    cancelAnimationFrame(raf)
    if (entries[entries.length - 1].isIntersecting) raf = requestAnimationFrame(loop)
    else rest?.()
  })
  observer.observe(el)
  return () => {
    observer.disconnect()
    cancelAnimationFrame(raf)
  }
}
