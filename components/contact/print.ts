/* Copies the words of a page element on a canvas, each exactly where it stands. */

/** Every word of a text area with its place. */
export function wordsOf(area: HTMLTextAreaElement, text: string) {
  const s = getComputedStyle(area), copy = document.createElement("div"), at = area.getBoundingClientRect()
  for (const k of ["font", "letterSpacing", "lineHeight", "padding", "border", "boxSizing"] as const) copy.style[k] = s[k]
  Object.assign(copy.style, { position: "fixed", left: `${at.left}px`, top: `${at.top - area.scrollTop}px`, width: `${area.clientWidth}px`, whiteSpace: "pre-wrap", overflowWrap: "break-word", visibility: "hidden" })
  copy.textContent = text
  document.body.append(copy)
  const words = wordsIn(copy)
  copy.remove()
  return words
}

function wordsIn(node: Element | Text): { word: string; box: DOMRect }[] {
  const found: { word: string; box: DOMRect }[] = [], range = document.createRange(), walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT)
  for (let t = node instanceof Text ? node : walk.nextNode(); t; t = walk.nextNode()) for (const m of t.textContent!.matchAll(/\S+/g)) {
    range.setStart(t, m.index); range.setEnd(t, m.index + m[0].length)
    found.push({ word: m[0], box: range.getBoundingClientRect() })
  }
  return found
}

/** Leaves out what is marked `data-noprint` and what only screen readers see. */
export function print(c: CanvasRenderingContext2D, el: HTMLElement, scale: number) {
  const o = el.getBoundingClientRect()
  c.setTransform(scale, 0, 0, scale, -o.left * scale, -o.top * scale)
  c.textBaseline = "alphabetic"
  const put = (word: string, box: { left: number; top: number; height: number }, s: CSSStyleDeclaration, colour = s.color) => {
    c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; c.letterSpacing = s.letterSpacing === "normal" ? "0px" : s.letterSpacing; c.fillStyle = colour
    const m = c.measureText(word)
    c.fillText(word, box.left, box.top + (box.height + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2)
  }
  const walk = (node: Element) => {
    for (const child of node.childNodes) {
      if (child instanceof Text) { const s = getComputedStyle(node); wordsIn(child).forEach((w) => put(w.word, w.box, s)) }
      if (!(child instanceof HTMLElement) || child.dataset.noprint !== undefined || child.classList.contains("sr-only") || child.classList.contains("hidden")) continue
      if (child instanceof HTMLInputElement) {
        const s = getComputedStyle(child), r = child.getBoundingClientRect()
        put(child.value || child.placeholder, { left: r.left + parseFloat(s.paddingLeft), top: r.top, height: r.height }, s, child.value ? s.color : "#7a8ca1")
        c.fillStyle = s.borderBottomColor; c.fillRect(r.left, r.bottom - 3, r.width, 3)
      } else if (child instanceof HTMLTextAreaElement) {
        const s = getComputedStyle(child), r = child.getBoundingClientRect()
        wordsOf(child, child.value || child.placeholder).forEach((w) => { if (w.box.bottom < r.bottom + 4 && w.box.top > r.top - 4) put(w.word, w.box, s, child.value ? s.color : "#7a8ca1") })
      } else walk(child)
    }
  }
  walk(el)
}
