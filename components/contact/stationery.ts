import * as THREE from "three"
import { onLand } from "@/components/ui/globe-land"

/* Paper, envelopes and wax, all built here. An envelope is 1 wide; scale it to the size you need. */
import { BLUE, LIT_ORANGE as ORANGE, NAVY, PEACH, SKY } from "@/lib/look"
export { BLUE, NAVY, ORANGE, PEACH, SKY }
export const CREAM = "#fffdf9"
const HW = 0.5, HH = 0.33
export const TALL = HH * 2

/** A picture of w x h, kept at `keep` of that size: an envelope is small on the screen. */
export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, keep = 1) {
  const canvas = document.createElement("canvas"), c = canvas.getContext("2d")!
  canvas.width = Math.round(w * keep); canvas.height = Math.round(h * keep)
  c.scale(keep, keep); draw(c)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

let fibres: HTMLCanvasElement | undefined
/** Fibres of cotton paper, as a height map. */
export function grain() {
  if (!fibres) {
    fibres = document.createElement("canvas"); fibres.width = fibres.height = 256
    const c = fibres.getContext("2d")!
    c.fillStyle = "#808080"; c.fillRect(0, 0, 256, 256)
    // all fibres of one tone are drawn in one go
    for (let tone = 90; tone < 180; tone += 9) {
      c.strokeStyle = `rgb(${tone} ${tone} ${tone} / 0.35)`; c.beginPath()
      for (let i = 0; i < 225; i++) { const a = Math.random() * 6.3, l = 2 + Math.random() * 7, x = Math.random() * 256, y = Math.random() * 256; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l) }
      c.stroke()
    }
  }
  const t = new THREE.CanvasTexture(fibres)
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2)
  return t
}

/** A curved piece of paper: `at` gives the place for u -1..1 and v 0..1. The picture on it is laid over the whole envelope. */
function sheet(at: (u: number, v: number) => [number, number, number], nu = 24, nv = 20) {
  const place: number[] = [], uv: number[] = [], index: number[] = []
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const p = at((i / nu) * 2 - 1, j / nv)
    place.push(...p); uv.push(p[0] + 0.5, p[1] / TALL + 0.5)
    if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; index.push(a, a + 1, b, b, a + 1, b + 1) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute("position", new THREE.Float32BufferAttribute(place, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(index)
  g.computeVertexNormals()
  return g
}
const pillow = (x: number, y: number) => 0.024 * Math.max(0, 1 - (x / HW) ** 4) * Math.max(0, 1 - (y / HH) ** 4)
/** Width of a flap on its way to the rounded tip. */
const taper = (v: number) => Math.max(0, 1 - v ** 1.22) ** 0.78

/** Uneven disc of wax with a pressed middle, radius about 1. */
function waxShape() {
  const rings = 40, round = 120, place: number[] = [], uv: number[] = [], index: number[] = []
  for (let j = 0; j <= rings; j++) for (let i = 0; i <= round; i++) {
    const r = j / rings, a = (i / round) * Math.PI * 2, R = 1 + 0.06 * Math.sin(a * 3 + 1) + 0.045 * Math.sin(a * 5 + 2) + 0.025 * Math.sin(a * 11)
    const far = r * (r > 0.7 ? THREE.MathUtils.lerp(1, R, (r - 0.7) / 0.3) : 1)
    const plate = 0.17, rim = 0.3 + 0.03 * Math.sin(a * 4), up = THREE.MathUtils.smoothstep(r, 0.68, 0.79)
    const z = (plate + (rim - plate) * up) * Math.sqrt(Math.max(0, 1 - THREE.MathUtils.smoothstep(r, 0.8, 1) ** 2))
    place.push(Math.cos(a) * far, Math.sin(a) * far, z); uv.push(Math.cos(a) * r / 2 + 0.5, Math.sin(a) * r / 2 + 0.5)
    if (i < round && j < rings) { const p = j * (round + 1) + i, q = p + round + 1; index.push(p, q, p + 1, p + 1, q, q + 1) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute("position", new THREE.Float32BufferAttribute(place, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(index)
  g.computeVertexNormals()
  return g
}
let wax: THREE.BufferGeometry | undefined
/** A seal of radius 1. With `mark` it shows the little person of the word mark. */
export function seal(color: string, mark = true) {
  const press = paint(256, 256, (c) => {
    c.scale(0.5, 0.5); c.fillStyle = "#000"; c.fillRect(0, 0, 512, 512)
    c.filter = "blur(1.5px)"; c.strokeStyle = c.fillStyle = "#fff"; c.lineWidth = 7
    c.beginPath(); c.arc(256, 256, 158, 0, 7); c.stroke()
    if (mark) {
      c.beginPath(); c.arc(256, 196, 43, 0, 7); c.fill()
      c.beginPath(); c.roundRect(217, 250, 78, 102, [26, 26, 14, 14]); c.fill()
      c.fillStyle = "#000"; c.beginPath(); c.ellipse(241, 194, 7, 11, 0, 0, 7); c.ellipse(271, 194, 7, 11, 0, 0, 7); c.fill()
    }
  })
  press.colorSpace = THREE.NoColorSpace
  const mesh = new THREE.Mesh(wax ??= waxShape(), new THREE.MeshStandardMaterial({ color, roughness: 0.3, bumpMap: press, bumpScale: 9 }))
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

/** The lining of an envelope: rows of small blocks, like the floor of this site. */
export function lining(a: string, b: string, c: string) {
  const t = paint(1024, 690, (x) => {
    x.fillStyle = b; x.fillRect(0, 0, 1024, 690)
    const s = 46, h = s * 0.5
    for (let j = -1; j < 30; j++) for (let i = -1; i < 24; i++) {
      const px = i * s + (j % 2 ? h : 0), py = j * s * 0.75
      const face = (p: number[], color: string) => { x.fillStyle = color; x.beginPath(); for (let k = 0; k < p.length; k += 2) x.lineTo(px + p[k], py + p[k + 1]); x.fill() }
      face([0, h / 2, h, 0, s, h / 2, h, h], c); face([0, h / 2, h, h, h, h + h, 0, h * 1.5], a); face([s, h / 2, h, h, h, h + h, s, h * 1.5], b)
    }
  }, 0.7)
  t.wrapT = THREE.RepeatWrapping // it runs on over the flap
  return t
}

export type Country = { middle: [number, number]; span: number }
/** The country drawn in dots that get smaller towards the edge of the box. */
export function dots(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, { middle: [lon, lat], span }: Country, pin: [number, number], ground: string, mark: string) {
  const n = 38, step = w / n, squeeze = Math.cos((lat * Math.PI) / 180), deg = span / w
  c.fillStyle = ground
  for (let j = 0; j < h / step; j++) for (let i = 0; i < n; i++) {
    const px = (i + 0.5) * step, py = (j + 0.5) * step, near = 1 - THREE.MathUtils.smoothstep(Math.hypot((px / w) * 2 - 1, (py / h) * 2 - 1), 0.55, 1.02)
    if (near > 0 && onLand(lon + ((px - w / 2) * deg) / squeeze, lat - (py - h / 2) * deg)) {
      c.beginPath(); c.arc(x + px, y + py, step * 0.42 * near, 0, 7); c.fill()
    }
  }
  const px = x + w / 2 + ((pin[0] - lon) * squeeze) / deg, py = y + h / 2 - (pin[1] - lat) / deg
  c.fillStyle = mark; c.beginPath(); c.arc(px, py, step * 1.5, 0, 7); c.fill()
  c.strokeStyle = mark; c.lineWidth = step * 0.35; c.beginPath(); c.arc(px, py, step * 2.7, 0, 7); c.stroke()
}

/** The side with the address: striped edge, stamp and postmark. */
export function address(font: string, lines: string[], ground: string, ink: string, stamp: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  return paint(1400, 924, (c) => {
    c.fillStyle = ground; c.fillRect(0, 0, 1400, 924)
    c.save(); c.beginPath(); c.rect(0, 0, 1400, 924); c.rect(34, 34, 1332, 856); c.clip("evenodd")
    for (let i = -16; i < 40; i++) { c.fillStyle = [BLUE, CREAM, ORANGE, CREAM][((i % 4) + 4) % 4]; c.beginPath(); c.moveTo(i * 44, 0); c.lineTo(i * 44 + 44, 0); c.lineTo(i * 44 - 356, 924); c.lineTo(i * 44 - 400, 924); c.fill() }
    c.restore()
    c.fillStyle = ink; c.textBaseline = "alphabetic"
    c.letterSpacing = "-1px"; c.font = `600 44px ${font}`; c.fillText("UniqueHire", 110, 160)
    let size = 170
    do { c.font = `800 ${size}px ${font}`; c.letterSpacing = `${-size * 0.055}px`; size -= 4 } while (c.measureText(lines[0]).width > 1150)
    c.fillText(lines[0], 104, 660)
    if (lines[1]) { c.font = `600 72px ${font}`; c.letterSpacing = "-2px"; c.fillText(lines[1], 112, 760) }
    // stamp with a perforated edge
    c.save(); c.translate(1010, 96); c.rotate(0.035)
    c.shadowColor = "rgb(6 38 74 / 0.35)"; c.shadowBlur = 14; c.shadowOffsetY = 6
    c.fillStyle = CREAM; c.beginPath(); c.rect(0, 0, 270, 330)
    c.fill(); c.shadowColor = "transparent"; c.fillStyle = ground
    for (let i = 0; i <= 9; i++) for (const y of [0, 330]) { c.beginPath(); c.arc(i * 30, y, 9.5, 0, 7); c.fill() }
    for (let i = 0; i <= 11; i++) for (const x of [0, 270]) { c.beginPath(); c.arc(x, i * 30, 9.5, 0, 7); c.fill() }
    c.translate(24, 24); c.beginPath(); c.rect(0, 0, 222, 282); c.clip(); stamp(c, 222, 282); c.restore()
    // postmark
    c.save(); c.translate(960, 330); c.rotate(-0.24); c.globalAlpha = 0.72; c.strokeStyle = c.fillStyle = NAVY; c.lineWidth = 6
    for (const r of [118, 78]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke() }
    c.font = `800 26px ${font}`; c.letterSpacing = "0px"; c.textAlign = "center"
    ;[..."UNIQUEHIRE • SINCE 2014 • "].forEach((ch, i, all) => { c.save(); c.rotate((i / all.length) * Math.PI * 2); c.fillText(ch, 0, -89); c.restore() })
    c.font = `800 54px ${font}`; c.fillText("UH", 0, 19)
    for (let i = -2; i < 3; i++) { c.beginPath(); for (let x = 126; x < 400; x += 6) c.lineTo(x, i * 32 + Math.sin(x / 17) * 8); c.stroke() }
    c.restore()
  }, 0.75)
}

/** An envelope 1 wide. Its opening looks at the reader; the address is on the other side. */
export function envelope({ paper, flap: flapColor, inner, front, wax: waxColor, bump }: { paper: string; flap: string; inner: THREE.Texture; front: THREE.Texture; wax: string; bump: THREE.Texture }) {
  const group = new THREE.Group()
  const stock = (more: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.72, bumpMap: bump, bumpScale: 1.6, ...more })
  const add = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D = group) => { const mesh = new THREE.Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true; to.add(mesh); return mesh }
  const body = stock({ color: paper, side: THREE.DoubleSide }), over = stock({ color: flapColor, side: THREE.DoubleSide })
  add(sheet((u, v) => [u * HW, (v * 2 - 1) * HH, -0.016]), stock({ map: inner }))
  const back = add(sheet((u, v) => [u * HW, (v * 2 - 1) * HH, pillow(u * HW, (v * 2 - 1) * HH)]), stock({ map: front }))
  back.rotation.y = Math.PI; back.position.z = -0.018; back.scale.set(0.992, 0.992, 1)
  // sides first, the bottom flap lies over them
  for (const s of [-1, 1]) add(sheet((u, v) => { const x = s * (HW - v * 0.53), y = u * HH * taper(v) * s * -1; return [x, y, 0.004 + pillow(x, y) * 0.8] }), body)
  add(sheet((u, v) => { const x = u * HW * taper(v), y = -HH + v * 0.41; return [x, y, 0.011 + pillow(x, y)] }), over)
  const flap = new THREE.Group()
  flap.position.set(0, HH, -0.012); group.add(flap)
  const lid = sheet((u, v) => [u * HW * taper(v), v * 0.43, 0.012 * Math.sin(v * Math.PI) * -1])
  add(lid, stock({ map: inner, side: THREE.FrontSide }), flap)
  add(lid, stock({ color: flapColor, side: THREE.BackSide }), flap)
  const stamp = seal(waxColor)
  stamp.scale.setScalar(0.078); group.add(stamp)
  return {
    group, stamp,
    /** 0 is open, 1 is closed. */
    shut(t: number) {
      flap.rotation.x = THREE.MathUtils.lerp(-0.3, Math.PI - 0.012, t)
      flap.position.z = THREE.MathUtils.lerp(-0.012, 0.03, THREE.MathUtils.smoothstep(t, 0.35, 0.8))
    },
    /** 0 is in the air in front, 1 is pressed on. */
    press(t: number) {
      stamp.visible = t > 0
      stamp.position.set(0, HH - 0.4, THREE.MathUtils.lerp(0.9, 0.05, t * t)); stamp.rotation.z = (1 - t) * 1.2 - 0.12
    },
  }
}
