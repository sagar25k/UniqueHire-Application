import * as THREE from "three"
import { jobs } from "@/lib/jobs"
import { BLUE, LIT_ORANGE as ORANGE, NAVY, PEACH, SKY, WHITE } from "@/lib/look"
import { benefitItems, block, clamp, clay, mesh, near, openStage } from "./kit"

const W = 2.5, H = 3.62, LINKS = 12, TALL = 10
const looks = [[BLUE, ORANGE], [ORANGE, NAVY], [SKY, BLUE], [PEACH, ORANGE], [NAVY, SKY], ["#ff9a4d", BLUE]]

function printer(font: string, logo: HTMLImageElement) {
  const canvas = document.createElement("canvas"), c = canvas.getContext("2d")!
  canvas.width = 900; canvas.height = 1303
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8
  const write = (text: string, x: number, y: number, size: number, weight: number, color: string, room = 780) => {
    c.fillStyle = color; c.letterSpacing = `${-size * 0.045}px`
    do c.font = `${weight} ${size}px ${font}`; while (c.measureText(text).width > room && (size -= 3) > 20)
    c.fillText(text, x, y)
  }
  return {
    texture,
    print(name: string, at: number) {
      const job = jobs[at], [back, body] = looks[at], ink = back === BLUE || back === NAVY ? WHITE : NAVY
      c.fillStyle = back; c.fillRect(0, 0, 900, 1303)
      // rings behind the portrait
      ;[430, 330].forEach((r, i) => { c.globalAlpha = 0.16 + i * 0.1; c.fillStyle = WHITE; c.beginPath(); c.arc(450, 560, r, 0, 7); c.fill() })
      c.globalAlpha = 1
      c.fillStyle = body; c.beginPath(); c.roundRect(215, 560, 470, 420, [220, 220, 0, 0]); c.fill()
      c.fillStyle = "#ffe0c7"; c.beginPath(); c.arc(450, 425, 168, 0, 7); c.fill()
      c.fillStyle = NAVY; for (const x of [388, 512]) { c.beginPath(); c.ellipse(x, 415, 17, 27, 0, 0, 7); c.fill() }
      c.strokeStyle = NAVY; c.lineWidth = 13; c.lineCap = "round"; c.beginPath(); c.arc(450, 455, 52, 0.45, Math.PI - 0.45); c.stroke()
      c.fillStyle = WHITE; c.beginPath(); c.arc(112, 128, 56, 0, 7); c.fill(); c.drawImage(logo, 66, 82, 92, 92)
      write("UniqueHire", 186, 147, 54, 800, ink)
      c.fillStyle = WHITE; c.fillRect(0, 815, 900, 488)
      write(name || "Your Name", 58, 935, 116, 800, NAVY)
      write(job.title, 60, 1005, 52, 700, "#b84a00")
      ;[["Team", job.department], ["Place", job.location], ["Experience", job.experience]].forEach(([k, v], i) => { const x = [60, 330, 620][i]; write(k, x, 1105, 30, 600, "#5a6b7e"); write(v, x, 1148, 37, 700, NAVY, 235) })
      c.fillStyle = NAVY; for (let x = 60, i = 0; x < 836; i++) { const w = 3 + ((i * 7 + at * 5 + name.length * 3) % 5) * 3; c.fillRect(x, 1190, w, 62); x += w + 5 + ((i * 5) % 3) * 3 }
      texture.needsUpdate = true
    },
  }
}

/** An ID card on a strap that hangs from the top of the window, next to the section being read. Elements with `data-slot` are its places. */
export async function startBadge(canvas: HTMLCanvasElement, page: HTMLElement, first: { name: string; job: number }) {
  const stage = await openStage(canvas), { scene, camera, renderer } = stage
  camera.position.z = TALL / 2 / Math.tan((14 * Math.PI) / 180)
  const logo = new Image(); logo.src = "/images/uh-logo-256.webp"; await logo.decode()
  const font = getComputedStyle(document.body).fontFamily, front = printer(font, logo)
  front.print(first.name, first.job)

  const all = new THREE.Group(), card = new THREE.Group(); scene.add(all); all.add(card)
  const face = new THREE.ShapeGeometry(rounded(W - 0.1, H - 0.1, 0.17), 16), uv = face.attributes.uv, pos = face.attributes.position
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / (W - 0.1) + 0.5, pos.getY(i) / (H - 0.1) + 0.5)
  const glossy = { roughness: 0.32 }
  const back = mesh(face, clay(PEACH, glossy), 0, -H / 2, -0.061); back.rotation.y = Math.PI
  const steel = clay("#cfd8e3", { metalness: 0.9, roughness: 0.25 })
  const hook = mesh(new THREE.TorusGeometry(0.15, 0.04, 12, 32), steel, 0, 0.2)
  card.add(mesh(block(W, H, 0.12, 0.06), WHITE, 0, -H / 2), mesh(face, new THREE.MeshStandardMaterial({ map: front.texture, color: "#e2e2e2", ...glossy }), 0, -H / 2, 0.061), back, mesh(block(0.62, 0.17, 0.2, 0.06), steel, 0, 0.02), hook, mesh(block(0.52, 0.26, 0.12, 0.05), NAVY, 0, 0.44))

  const rear = document.createElement("canvas"), r = rear.getContext("2d")!; rear.width = 900; rear.height = 1303
  r.fillStyle = PEACH; r.fillRect(0, 0, 900, 1303)
  ;[["#ffd9bd", 640], ["#ffe8d6", 470], ["#fff6ee", 300]].forEach(([c, size]) => { r.fillStyle = c as string; r.beginPath(); r.arc(450, 760, size as number, 0, 7); r.fill() })
  r.fillStyle = NAVY; r.font = `800 84px ${font}`; r.letterSpacing = "-4px"; r.textAlign = "center"; r.fillText("UniqueHire", 450, 175)
  const rearPrint = new THREE.CanvasTexture(rear); rearPrint.colorSpace = THREE.SRGBColorSpace; rearPrint.anisotropy = 8
  back.material = clay("#e2e2e2", { ...glossy, map: rearPrint })

  /* Strap */
  const woven = document.createElement("canvas"), t = woven.getContext("2d")!; woven.width = 128; woven.height = 1024
  t.fillStyle = ORANGE; t.fillRect(0, 0, 128, 1024); t.fillStyle = "#ffffff"; t.fillRect(8, 0, 5, 1024); t.fillRect(115, 0, 5, 1024)
  t.translate(64, 512); t.rotate(Math.PI / 2); t.textAlign = "center"; t.textBaseline = "middle"; t.font = `800 74px ${font}`; t.letterSpacing = "-3px"; t.fillText("UniqueHire", 0, 4)
  const print = new THREE.CanvasTexture(woven); print.wrapT = THREE.RepeatWrapping; print.colorSpace = THREE.SRGBColorSpace; print.anisotropy = 8
  const strap = new THREE.BufferGeometry(), place = new Float32Array(LINKS * 6), index: number[] = []
  for (let i = 0; i < LINKS - 1; i++) { const a = i * 2; index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) }
  strap.setAttribute("position", new THREE.BufferAttribute(place, 3)); strap.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(LINKS * 4), 2)); strap.setIndex(index)
  const band = new THREE.Mesh(strap, clay(WHITE, { map: print, side: THREE.DoubleSide, roughness: 0.7 })); band.frustumCulled = false; all.add(band)

  const items = benefitItems.map((make) => { const g = make(); g.visible = false; all.add(g); return { g, size: 0, y: g.rotation.y } })

  /* The strap is a chain of points; the last one is the lower edge of the card. */
  const p = Array.from({ length: LINKS + 1 }, () => ({ x: 0, y: 0, ox: 0, oy: 0 }))
  type Slot = { el: HTMLElement; side: number; top: number; end: number; x: number; y: number; w: number; h: number }
  let slots: Slot[] = [], rows: { top: number; h: number }[] = []
  const measure = () => {
    stage.fit()
    const s = window.scrollY
    slots = [...page.querySelectorAll<HTMLElement>("[data-slot]")].map((el) => { const r = el.getBoundingClientRect(), o = el.closest("section")!.getBoundingClientRect(); return { el, side: el.dataset.slot === "back" ? 1 : 0, top: o.top + s, end: o.bottom + s, x: r.left + r.width / 2, y: r.top + s + r.height / 2, w: r.width, h: r.height } })
    rows = [...page.querySelectorAll<HTMLElement>("[data-perk]")].map((el) => { const r = el.getBoundingClientRect(); return { top: r.top + s, h: r.height } })
  }
  const columns = window.matchMedia("(min-width: 1024px), (min-width: 560px) and (max-height: 600px)") // `wide:` in globals.css
  const edge = new THREE.Plane(new THREE.Vector3(0, -1, 0), 99); renderer.clippingPlanes = [edge]
  const mouse = { x: 0, y: 0, sx: 0 }, hand = { on: false, x: 0, y: 0 }
  const move = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY }
  const grab = (e: PointerEvent) => { if ((e.target as Element).closest?.("[data-slot]")) { move(e); hand.on = true; e.preventDefault() } }
  const drop = () => { hand.on = false }
  window.addEventListener("pointermove", move, { passive: true }); page.addEventListener("pointerdown", grab); window.addEventListener("pointerup", drop); window.addEventListener("pointercancel", drop)
  measure()
  const watch = new ResizeObserver(measure); watch.observe(page)
  let name = first.name, job = first.job, yaw = -2.4, spin = 0, turns = 0, x = 0, y = 0, k = 1, clip = 0, high = 0, started = false, last = 0, wait: ReturnType<typeof setTimeout>
  await stage.warm()
  // what was typed or pointed at while the card was being made
  if (first.name !== name || first.job !== job) { ({ name, job } = first); front.print(name, job) }

  return {
    write(next: string) { name = next; front.print(name, job) },
    pick(next: number) {
      if (next === job) return
      job = next; turns += 1; clearTimeout(wait)
      wait = setTimeout(() => front.print(name, job), 170) // while its back is in front
    },
    frame(now: number) {
      const dt = clamp((now - last) / 1000, 0.001, 0.034), scroll = window.scrollY, u = TALL / stage.h
      last = now
      const mid = scroll + stage.h * 0.55
      const at = slots.find((s) => mid >= s.top && mid < s.end) ?? slots[mid < (slots[0]?.top ?? 0) ? 0 : slots.length - 1]
      if (!at) return
      const shown = at.w > 40, wide = columns.matches
      const k2 = shown ? Math.min((at.w * u) / (W + 0.3), (wide ? stage.h * 0.62 : at.h * 0.72) * u / H) : k
      const x2 = (at.x - stage.w / 2) * u, y2 = shown ? (wide ? -0.25 : (stage.h / 2 - (at.y - scroll)) * u - 0.2) : TALL
      const x0 = x, clip0 = clip, high0 = high
      if (started && shown) x += clamp((x2 - x) * (1 - Math.exp(-3 * dt)), -9 * dt, 9 * dt)
      k = started ? near(k, k2, 6, dt) : k2; y = started ? near(y, y2, wide || !shown ? 3.2 : 14, dt) : y2
      if (!started) x = x2
      all.scale.setScalar(k)

      // the strap is as long as needed, and is stretched evenly when that changes, so it never folds
      clip = y / k + H / 2 + 0.45; high = Math.max(TALL / 2 / k + 0.6, clip + 0.5)
      const link = (high - clip) / (LINKS - 1)
      p.forEach((o, i) => {
        const part = Math.min(1, i / (LINKS - 1))
        if (!started) { o.x = o.ox = x / k + part * 0.7; o.y = o.oy = high + (clip - high) * part - (i === LINKS ? H : 0); return }
        const dx = ((x - x0) / k) * 0.8, dy = (clip - clip0) * part + (high - high0) * (1 - part) // the rest of the movement makes it swing
        o.x += dx; o.ox += dx; o.y += dy; o.oy += dy
      })
      started = true
      for (let step = 0; step < 2; step++) {
        const d = dt / 2, hold = Math.exp(-2.4 * d)
        p.forEach((o) => { const vx = (o.x - o.ox) * hold, vy = (o.y - o.oy) * hold; o.ox = o.x; o.oy = o.y; o.x += vx; o.y += vy - 30 * d * d })
        if (hand.on) { hand.x = ((mouse.x - stage.w / 2) * u) / k; hand.y = ((stage.h / 2 - mouse.y) * u) / k; const o = p[LINKS]; o.x = near(o.x, hand.x, 18, d); o.y = near(o.y, hand.y - H * 0.35, 18, d) }
        for (let n = 0; n < 14; n++) {
          p[0].x = x / k; p[0].y = high
          for (let i = 0; i < LINKS; i++) {
            const a = p[i], b = p[i + 1], long = i === LINKS - 1 ? H : link, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, off = (len - long) / len, wa = i ? (i === LINKS - 1 ? 0.75 : 0.5) : 0
            a.x += dx * off * wa; a.y += dy * off * wa; b.x -= dx * off * (1 - wa); b.y -= dy * off * (1 - wa)
          }
        }
      }
      // turning
      mouse.sx = near(mouse.sx, mouse.x / stage.w - 0.5, 4, dt)
      const goal = turns * Math.PI * 2 + at.side * Math.PI + mouse.sx * 0.7 - 0.12 + Math.sin(now / 1700) * 0.07
      spin += (goal - yaw) * 46 * dt; spin *= Math.exp(-6.5 * dt); yaw += spin * dt
      const a = p[LINKS - 1], b = p[LINKS], lean = Math.atan2(b.x - a.x, a.y - b.y)
      card.position.set(a.x, a.y - 0.45, 0); card.rotation.set(0, 0, lean); card.rotateY(yaw)

      const twist = Math.atan2(Math.sin(yaw), Math.cos(yaw)), tex = strap.attributes.uv
      for (let i = 0, way = 0; i < LINKS; i++) {
        const o = p[i], n = p[Math.min(LINKS - 1, i + 1)], m = p[Math.max(0, i - 1)], dx = n.x - m.x, dy = n.y - m.y, len = Math.hypot(dx, dy) || 1, s = twist * Math.max(0, (i / (LINKS - 1)) * 2 - 1), c = Math.cos(s) * 0.23, z = -Math.sin(s) * 0.23
        place.set([o.x + (dy / len) * c, o.y - (dx / len) * c, z, o.x - (dy / len) * c, o.y + (dx / len) * c, -z], i * 6)
        tex.setXY(i * 2, 1, way); tex.setXY(i * 2 + 1, 0, way)
        way -= link / 3.6
      }
      strap.attributes.position.needsUpdate = tex.needsUpdate = true; strap.computeVertexNormals()

      // the benefit being read stands in front of the card
      let active = -1
      if (at.side && !wide) active = Math.floor(now / 2000) % 6 // on phones the card is only beside the title
      else if (at.side) { active = 0; rows.forEach((r, i) => { if (mid > r.top) active = i }) }
      items.forEach((o, i) => {
        o.size = near(o.size, i === active && Math.cos(yaw) < 0.2 ? 1 : 0, 9, dt)
        o.g.visible = o.size > 0.02
        o.g.scale.setScalar(o.size * 2.05); o.g.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 - 0.4 + Math.sin(now / 900) * 0.08, 0.95)
        o.g.rotation.y = o.y + mouse.sx * 1.2 + Math.sin(now / 1500) * 0.25 + (1 - o.size) * 3
      })
      // on phones the strap comes out from behind the section above, not across its words
      edge.constant = !wide && at.side ? (stage.h / 2 - (at.top - scroll)) * u : 99
      renderer.render(scene, camera)
    },
    stop() {
      clearTimeout(wait); watch.disconnect(); front.texture.dispose(); rearPrint.dispose(); print.dispose()
      window.removeEventListener("pointermove", move); page.removeEventListener("pointerdown", grab); window.removeEventListener("pointerup", drop); window.removeEventListener("pointercancel", drop)
      stage.close()
    },
  }
}

function rounded(w: number, h: number, r: number) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y)
  return s
}
