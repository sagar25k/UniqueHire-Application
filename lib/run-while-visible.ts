/** Calls `frame` on every animation frame, but only while `el` is on screen. */
export function runWhileVisible(el: Element, frame: (time: number) => void) {
  let raf = 0
  const loop = (time: number) => {
    frame(time)
    raf = requestAnimationFrame(loop)
  }
  const observer = new IntersectionObserver((entries) => {
    cancelAnimationFrame(raf)
    if (entries[entries.length - 1].isIntersecting) raf = requestAnimationFrame(loop)
  })
  observer.observe(el)
  return () => {
    observer.disconnect()
    cancelAnimationFrame(raf)
  }
}
