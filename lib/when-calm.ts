let moved = -1000, watching = false

/**
 * Resolves when the page draws smoothly and nobody is scrolling (or after `limit` ms),
 * so heavy work never piles up and never falls into a movement.
 */
export function whenCalm(limit = 1200) {
  if (!watching) {
    watching = true
    window.addEventListener("scroll", () => { moved = performance.now() }, { passive: true })
  }
  return new Promise<void>((done) => {
    let good = 0, last = performance.now()
    const start = last
    const look = (now: number) => {
      good = now - last < 34 && now - moved > 180 ? good + 1 : 0
      last = now
      if (good >= 4 || now - start > limit) done()
      else requestAnimationFrame(look)
    }
    requestAnimationFrame(look)
  })
}
