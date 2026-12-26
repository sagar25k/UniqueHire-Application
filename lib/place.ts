/*
 * Asking the browser where something is makes it lay out the page again. While scrolling, only the scroll
 * position changes, so places are remembered until the page changes its size.
 */
let known = new WeakMap<HTMLElement, { top: number; height: number }>()
let watching = false

/** Where `el` is in the window now, without its own or its parents' transforms. Not for sticky or fixed elements. */
export function placeOf(el: HTMLElement) {
  if (!watching) {
    watching = true
    const forget = () => { known = new WeakMap() }
    new ResizeObserver(forget).observe(document.body)
    window.addEventListener("resize", forget)
  }
  let place = known.get(el)
  if (!place) {
    let top = 0
    for (let at: HTMLElement | null = el; at; at = at.offsetParent as HTMLElement | null) top += at.offsetTop
    known.set(el, (place = { top, height: el.offsetHeight }))
  }
  const top = place.top - window.scrollY
  return { top, height: place.height, bottom: top + place.height }
}
export type Place = ReturnType<typeof placeOf>
