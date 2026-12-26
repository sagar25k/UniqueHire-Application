import * as THREE from "three"
import { breathe } from "@/components/ui/studio"
import { whenCalm } from "@/lib/when-calm"
import { address, BLUE, CREAM, envelope, grain, lining, NAVY, ORANGE, PEACH, seal, SKY, TALL } from "./stationery"
import { print, wordsOf } from "./print"

const { smoothstep: smooth, lerp } = THREE.MathUtils
const FIELD = 28

/** Light, shadow and a camera for which one unit is one CSS pixel; 0,0 is the top left corner of the canvas. */
export async function openDesk(canvas: HTMLCanvasElement) {
  await document.fonts.ready
  await whenCalm()
  const box = canvas.parentElement
  if (!box) throw new Error("the page has already closed this canvas")
  // no tone mapping: paper has to be as white as the page
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" }), scene = new THREE.Scene()
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production" // the check makes the page wait for the GPU
  renderer.shadowMap.enabled = true
  await breathe()
  const camera = new THREE.PerspectiveCamera(FIELD, 1, 10, 9000)
  const sun = new THREE.DirectionalLight("#ffffff", 1.75), wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ color: NAVY, opacity: 0.17 }))
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 9; sun.shadow.normalBias = 1.2; sun.shadow.bias = -0.0004
  wall.receiveShadow = true
  scene.add(sun, sun.target, wall, new THREE.HemisphereLight("#ffffff", "#dbe9fb", 2.05))
  const size = { w: 0, h: 0 }
  sun.shadow.mapSize.height = box.clientHeight > 2000 ? 4096 : 2048
  renderer.shadowMap.autoUpdate = false
  let turn = 0
  const desk = {
    /** Draws a frame; the shadows are soft, so every second frame is enough for them. */
    draw() { renderer.shadowMap.needsUpdate = turn++ % 2 === 0; renderer.render(scene, camera) },
    renderer, scene, box, size,
    /** Prepares all drawing programs on the browser's own time, then draws once out of sight. */
    async warm() {
      await renderer.compileAsync(scene, camera)
      // one object after the other, so no single frame has much to do
      const all = scene.children.filter((o) => o.visible && !(o instanceof THREE.Light))
      for (const o of all) o.visible = false
      for (const o of all) {
        o.visible = true
        renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera)
        await whenCalm(500)
      }
    },
    /** Frees the GPU. */
    close() {
      scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose() } })
      renderer.dispose(); renderer.forceContextLoss()
    },
    fit() {
      const w = box.clientWidth, h = box.clientHeight
      if (w === size.w && h === size.h) return // a new size is expensive
      size.w = w; size.h = h
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w * h > 1.6e6 ? 1.25 : 1.75)); renderer.setSize(w, h, false)
      camera.aspect = w / h; camera.position.set(w / 2, -h / 2, h / 2 / Math.tan((FIELD * Math.PI) / 360)); camera.updateProjectionMatrix()
      wall.scale.set(w * 1.5, h * 1.5, 1); wall.position.set(w / 2, -h / 2, -46)
      sun.target.position.set(w / 2, -h / 2, 0); sun.position.set(w / 2 - 330, -h / 2 + 460, 1200)
      Object.assign(sun.shadow.camera, { left: -w * 0.62, right: w * 0.62, top: h * 0.66, bottom: -h * 0.66, near: 1, far: 3200 }); sun.shadow.camera.updateProjectionMatrix()
    },
    /** Where an element of the page is on the canvas. */
    spot(el: HTMLElement) {
      const o = box.getBoundingClientRect(), r = el.getBoundingClientRect()
      return { x: r.left - o.left + r.width / 2, y: -(r.top - o.top + r.height / 2), w: r.width, h: r.height }
    },
  }
  desk.fit() // before any other work: a new size makes the page wait for all of it
  await whenCalm(400)
  return desk
}

type Parts = { paper: HTMLElement; slot: HTMLElement; button: HTMLElement; quill: HTMLImageElement }

/**
 * `paper` is the form: a sheet of 3D paper lies exactly under it. `slot` is where the envelope waits, `button` lies on the wax.
 * `quill` is the picture of the pen, which follows the writing above the page.
 */
export async function startLetter(canvas: HTMLCanvasElement, { paper, slot, button, quill }: Parts) {
  const desk = await openDesk(canvas), { scene, spot } = desk
  const font = getComputedStyle(document.body).fontFamily, bump = grain(), logo = new Image()
  logo.src = "/images/uh-logo-256.webp"
  await Promise.all([logo.decode(), quill.decode()])

  /* Paper */
  const nu = 30, nv = 60, grid = new THREE.PlaneGeometry(1, 1, nu, nv), flat = grid.attributes.position.array.slice() as Float32Array
  const page = document.createElement("canvas"), ink = page.getContext("2d")!
  let sheetPrint = new THREE.CanvasTexture(page)
  const paperBump = bump.clone(); paperBump.repeat.set(2, 2.4)
  const front = new THREE.Mesh(grid, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85, bumpMap: paperBump, bumpScale: 0.6 }))
  const rear = new THREE.Mesh(grid, new THREE.MeshStandardMaterial({ color: CREAM, roughness: 0.85, bumpMap: paperBump, bumpScale: 0.6, side: THREE.BackSide }))
  const letter = new THREE.Group()
  letter.add(front, rear); front.castShadow = front.receiveShadow = rear.castShadow = true
  // a second sheet peeps out from under it
  const under = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: BLUE, roughness: 0.8, bumpMap: paperBump, bumpScale: 1.4 }))
  under.castShadow = under.receiveShadow = true
  const wax = seal(ORANGE, false)
  scene.add(letter, under, wax)

  const mail = envelope({
    paper: "#3f8bee", flap: BLUE, wax: ORANGE, bump, inner: lining(PEACH, ORANGE, CREAM),
    front: address(font, ["UniqueHire", "Bangalore, India"], CREAM, NAVY, (c, w, h) => { c.fillStyle = SKY; c.fillRect(0, 0, w, h); c.drawImage(logo, w / 2 - 88, h / 2 - 88, 176, 176) }),
  })
  scene.add(mail.group)
  await breathe()

  let P = { x: 0, y: 0, w: 1, h: 1 }, E = P, B = P
  const blank = () => {
    // plain paper with a striped top edge
    const k = Math.min(2, 1250 / P.w), W = Math.round(P.w * k), H = Math.round(P.h * k)
    if (page.width !== W || page.height !== H) { sheetPrint.dispose(); page.width = W; page.height = H; sheetPrint = new THREE.CanvasTexture(page); sheetPrint.colorSpace = THREE.SRGBColorSpace; sheetPrint.anisotropy = 8; front.material.map = sheetPrint; front.material.needsUpdate = true }
    ink.setTransform(k, 0, 0, k, 0, 0)
    ink.fillStyle = CREAM; ink.fillRect(0, 0, P.w, P.h)
    const band = 13
    ink.save(); ink.beginPath(); ink.rect(0, 0, P.w, band); ink.clip()
    for (let x = -30, i = 0; x < P.w + 30; x += 26, i++) { ink.fillStyle = [BLUE, CREAM, ORANGE, CREAM][i % 4]; ink.beginPath(); ink.moveTo(x, 0); ink.lineTo(x + 26, 0); ink.lineTo(x + 16, band); ink.lineTo(x - 10, band); ink.fill() }
    ink.restore()
    sheetPrint.needsUpdate = true
    return k
  }
  const fit = () => {
    const { w, h } = P
    desk.fit(); P = spot(paper); E = spot(slot); B = spot(button)
    if (sending < 0 && (P.w !== w || P.h !== h)) blank()
  }

  /** Folds the paper in three. Unfolded, its corners curl; the middle stays flat, so it fits the words of the page. */
  const bend = (fold: number, time: number, curl: number) => {
    const p = grid.attributes.position, down = smooth(fold, 0.45, 1) * 3.09, up = smooth(fold, 0, 0.55) * 3.1, third = P.h / 6, calm = (1 - smooth(fold, 0, 0.4)) * curl, little = Math.min(1, P.w / 800)
    for (let i = 0; i < p.count; i++) {
      const u = flat[i * 3], v = flat[i * 3 + 1], x = u * P.w
      let y = v * P.h, z = 0
      if (y > third + 0.01) { const r = y - third; y = third + Math.cos(down) * r; z = Math.sin(down) * r + 5 * smooth(fold, 0.6, 1) }
      else if (y < -third - 0.01) { const r = -third - y; y = -third - Math.cos(up) * r; z = Math.sin(up) * r }
      const corner = (cu: number, cv: number, reach: number) => Math.max(0, 1 - Math.hypot((u - cu) * P.w, (v - cv) * P.h) / (reach * little)) ** 2
      z += calm * little * (corner(0.5, -0.5, 210) * (74 + Math.sin(time * 1.3) * 9) + corner(-0.5, 0.5, 130) * 34 + corner(0.5, 0.5, 90) * 16 + corner(-0.5, -0.5, 90) * 12)
      p.setXYZ(i, x, y, z)
    }
    p.needsUpdate = true
    grid.computeVertexNormals()
  }

  /* The pen (a picture, because it has to pass over the words of the page) goes where the writing is */
  const ruler = document.createElement("canvas").getContext("2d")!
  const nib = { x: 0, y: 0, tx: 0, ty: 0, busy: 0, on: false, seen: 0 }
  const follow = () => {
    const el = document.activeElement
    nib.on = paper.contains(el) && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)
    if (!nib.on) return
    const field = el as HTMLInputElement | HTMLTextAreaElement, s = getComputedStyle(field), r = field.getBoundingClientRect(), o = desk.box.getBoundingClientRect()
    let x = r.left + parseFloat(s.paddingLeft), y = r.bottom - 9
    if (field instanceof HTMLTextAreaElement) {
      const last = wordsOf(field, field.value).pop()?.box
      y = r.top + parseFloat(s.lineHeight) * 0.74
      if (last) { x = last.right + 3; y = Math.min(r.bottom - 8, last.bottom - 3) }
    } else if (field.value) {
      ruler.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; ruler.letterSpacing = s.letterSpacing
      x = Math.min(r.right, x + ruler.measureText(field.value).width + 3)
    }
    nib.tx = x - o.left; nib.ty = y - o.top
  }
  const typed = () => { nib.busy = 0.32; follow() }
  const later = () => requestAnimationFrame(follow)
  paper.addEventListener("focusin", later); paper.addEventListener("focusout", later); paper.addEventListener("input", typed)

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 }
  const move = (e: PointerEvent) => { mouse.x = e.clientX / window.innerWidth - 0.5; mouse.y = e.clientY / window.innerHeight - 0.5 }
  window.addEventListener("pointermove", move, { passive: true })

  let time = 0, before = 0, frames = 0, sending = -1, arrive = 1, enter = 0, press = 0, shown = true
  const watch = new ResizeObserver(() => fit())
  fit(); bend(0, 0, 0); mail.shut(0); mail.press(1)
  await desk.warm()
  watch.observe(desk.box); watch.observe(paper); fit()
  nib.x = nib.tx = P.x + P.w * 0.36; nib.y = nib.ty = -P.y + P.h * 0.3
  paper.dataset.live = ""

  const show = (on: boolean) => { if (on !== shown) { shown = on; paper.dataset.away = on ? "no" : "yes" } }
  return {
    send() {
      if (sending >= 0) return
      const k = blank()
      print(ink, paper, k) // from here on the words are on the 3D paper
      sheetPrint.needsUpdate = true
      sending = 0
    },
    frame(now: number) {
      const step = Math.min(0.05, (now - before) / 1000 || 0.016), soft = 1 - Math.exp(-step * 5)
      before = now; time += step; arrive = Math.min(1, arrive + step / 1.15); enter = Math.min(1, enter + step / 1.3)
      mouse.sx += (mouse.x - mouse.sx) * soft; mouse.sy += (mouse.y - mouse.sy) * soft
      if (sending >= 0) sending += step
      const s = Math.max(0, sending), come = 1 - (1 - arrive) ** 3
      show(sending < 0 && arrive > 0.97)

      /* 0-1.1 folds, 0.9-1.9 flies over the envelope, 1.9-2.5 slides in, 2.5-3.1 closes, 3.1-3.4 is sealed, 3.6-4.4 turns, 4.4-5.6 flies off */
      const fold = smooth(s, 0.05, 1.1), over = smooth(s, 0.85, 1.85), into = smooth(s, 1.9, 2.5), shut = smooth(s, 2.5, 3.1), stamp = smooth(s, 3.05, 3.4), turn = smooth(s, 3.65, 4.4), fly = Math.max(0, (s - 4.4) / 1.2)
      const small = (E.w * 0.86) / P.w, k = lerp(1, small, over), high = E.w * TALL

      // at rest the paper only breathes: every second frame, together with its shadow
      if (s > 0 || enter < 1 || frames++ % 2 === 0) bend(fold, time, smooth(enter, 0.1, 1))
      const float = Math.sin(time * 0.95) * 7
      letter.position.set(lerp(P.x, E.x, over), lerp(P.y, E.y + high * 0.98 + float, over) - into * high * 0.98 + (1 - come) * desk.size.h * 0.9, Math.sin(over * Math.PI) * 170 + smooth(s, 0, 0.5) * 30 * (1 - over) + lerp(0, 2, over))
      letter.rotation.set(0, 0, (1 - come) * 0.35 + Math.sin(over * Math.PI) * 0.16)
      letter.scale.set(k, k, k * lerp(1, 0.18, smooth(s, 1.5, 1.95)))
      letter.visible = s < 3
      under.position.set(P.x, P.y - (smooth(s, 0.15, 1.1) + 1 - come) * desk.size.h, -14); under.scale.set(P.w, P.h, 1); under.rotation.z = -0.021 * smooth(enter, 0.1, 1)

      // the wax under the button
      const over_ = button.matches(":hover, :focus-visible") ? 1 : 0, down = button.matches(":active") ? 1 : 0
      press += (over_ * 0.07 - down * 0.12 - press) * (1 - Math.exp(-step * 14))
      const gone = smooth(s, 0, 0.18), r = (B.w / 2) * (1 + press) * (1 - gone) * smooth(come, 0.75, 1)
      wax.visible = r > 1
      wax.position.set(B.x, B.y, 4 + press * 90); wax.scale.set(r, r, r * 0.8); wax.rotation.z = press * 1.5

      mail.shut(shut); mail.press(stamp)
      const g = mail.group, back = 1 - (1 - enter) ** 3, bumpy = Math.sin(Math.min(1, Math.max(0, (s - 3.38) / 0.3)) * Math.PI) * 9
      const still = 1 - smooth(s, 1.2, 1.9) * (1 - turn)
      g.scale.setScalar(E.w)
      g.position.set(E.x + fly * fly * desk.size.w * 0.75 - (1 - back) * desk.size.w * 0.7, E.y + float - bumpy + fly * fly * desk.size.h * 0.75, fly * fly * -900 + Math.sin(turn * Math.PI) * 160)
      g.rotation.set((mouse.sy * 0.35 - 0.1) * still + fly * 0.5, (mouse.sx * 0.6 + 0.16) * still + turn * Math.PI, -0.07 * still - fly * 0.3)
      if (s > 1.2 && s < 3) letter.rotation.z += -0.07 * still * over

      // pen
      nib.busy = Math.max(0, nib.busy - step)
      if (!nib.on) { nib.tx = P.x + P.w * 0.4; nib.ty = -P.y + P.h * 0.19 }
      const quick = 1 - Math.exp(-step * (nib.on ? 15 : 5)), wobble = nib.busy > 0 ? 1 : 0
      nib.x += (nib.tx - nib.x) * quick; nib.y += (nib.ty - nib.y) * quick
      nib.seen += ((shown && (nib.on || P.w >= 600) ? 1 : 0) - nib.seen) * (1 - Math.exp(-step * 9))
      quill.style.opacity = nib.seen.toFixed(3)
      quill.style.transform = `translate(${nib.x + wobble * Math.sin(time * 47) * 2.2}px, ${nib.y + wobble * Math.sin(time * 61) * 2.6 - (nib.on ? 0 : Math.sin(time * 1.4) * 4) + (1 - nib.seen) * -60}px)`

      if (sending > 5.7) { sending = -1; arrive = enter = 0; blank(); follow() }
      desk.draw()
    },
    stop() {
      watch.disconnect(); window.removeEventListener("pointermove", move)
      paper.removeEventListener("focusin", later); paper.removeEventListener("focusout", later); paper.removeEventListener("input", typed)
      delete paper.dataset.live; delete paper.dataset.away
      sheetPrint.dispose(); desk.close()
    },
  }
}
