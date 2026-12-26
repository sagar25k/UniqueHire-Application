import * as THREE from "three"
import { breathe } from "@/components/ui/studio"
import { whenCalm } from "@/lib/when-calm"
import { openDesk } from "./letter-scene"
import { address, BLUE, CREAM, dots, envelope, grain, lining, NAVY, ORANGE, paint, PEACH, SKY, type Country } from "./stationery"

const india: Country = { middle: [80, 22], span: 36 }
/** Part of the world on the card, and the place of the pin, by name in lib/site.ts. */
const maps: Record<string, [Country, [number, number]]> = {
  Bangalore: [india, [77.6, 13]], Hyderabad: [india, [78.5, 17.4]],
  USA: [{ middle: [-96, 39], span: 58 }, [-98, 39]], Canada: [{ middle: [-95, 60], span: 58 }, [-106, 55]],
  UAE: [{ middle: [51, 24], span: 34 }, [54.5, 24]], Australia: [{ middle: [134, -27], span: 46 }, [134, -25]],
}
const looks = [
  { paper: "#3f8bee", flap: BLUE, wax: ORANGE, ground: BLUE, ink: CREAM, inner: [PEACH, ORANGE, CREAM] },
  { paper: "#ff9142", flap: ORANGE, wax: BLUE, ground: ORANGE, ink: NAVY, inner: [SKY, BLUE, CREAM] },
  { paper: "#f1f6fd", flap: "#ffffff", wax: ORANGE, ground: CREAM, ink: NAVY, inner: [SKY, BLUE, ORANGE] },
  { paper: "#bfdfff", flap: SKY, wax: BLUE, ground: SKY, ink: NAVY, inner: [PEACH, ORANGE, CREAM] },
] as const
const order = [0, 1, 2, 3, 0, 1]
const { smoothstep: smooth, lerp } = THREE.MathUtils

/** An envelope for each place in `cells`. Pointed at, it turns round and opens, and a card with the map slides out. */
export async function startMail(canvas: HTMLCanvasElement, cells: HTMLElement[]) {
  const desk = await openDesk(canvas), { renderer, scene } = desk
  const font = getComputedStyle(document.body).fontFamily, bump = grain(), linings: THREE.Texture[] = []
  for (const l of looks) { linings.push(lining(l.inner[0], l.inner[1], l.inner[2])); await breathe() }
  const items: { el: HTMLElement; mail: ReturnType<typeof envelope>; card: THREE.Mesh; at: ReturnType<typeof desk.spot>; open: number; born: number }[] = []
  for (const [i, el] of cells.entries()) {
    const city = el.dataset.city!, country = el.dataset.country, look = looks[order[i % 6]], [map, pin] = maps[city] ?? [india, [78, 15]]
    const mail = envelope({
      paper: look.paper, flap: look.flap, wax: look.wax, bump, inner: linings[order[i % 6]],
      front: address(font, [city, country ?? ""], look.ground, look.ink, (c, w, h) => { const warm = look.ground !== ORANGE; c.fillStyle = warm ? ORANGE : BLUE; c.fillRect(0, 0, w, h); dots(c, 8, 38, w - 16, h - 76, map, pin, CREAM, NAVY) }),
    })
    await breathe()
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.58), new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide, bumpMap: bump, bumpScale: 0.8, map: paint(1080, 696, (c) => {
      c.fillStyle = CREAM; c.fillRect(0, 0, 1080, 696)
      dots(c, 420, 20, 640, 656, map, pin, "#8fc3fb", ORANGE)
      c.fillStyle = NAVY; c.textBaseline = "alphabetic"
      let size = 104
      do { c.font = `800 ${size}px ${font}`; c.letterSpacing = `${-size * 0.05}px`; size -= 3 } while (c.measureText(city).width > 400)
      c.fillText(city, 56, 140)
      c.fillStyle = ORANGE; c.beginPath(); c.roundRect(56, 184, 250, 82, 41); c.fill()
      c.fillStyle = NAVY; c.font = `800 40px ${font}`; c.letterSpacing = "-1px"; c.fillText("Email us", 100, 239)
    }, 0.75) }))
    card.castShadow = card.receiveShadow = true
    mail.group.add(card); mail.shut(1); mail.press(1)
    scene.add(mail.group)
    items.push({ el, mail, card, at: desk.spot(el), open: 0, born: -0.12 * (i % 3) - 0.05 * i })
    // pictures go to the graphics card one envelope at a time, so the page never waits long
    await breathe()
    for (const o of mail.group.children) if (o instanceof THREE.Mesh && o.material.map) renderer.initTexture(o.material.map)
    await whenCalm(700)
  }
  const fit = () => { desk.fit(); for (const it of items) it.at = desk.spot(it.el) }
  const watch = new ResizeObserver(fit)
  fit(); await desk.warm()
  watch.observe(desk.box); cells.forEach((c) => watch.observe(c)); fit()

  const mouse = { x: 0, y: 0 }, move = (e: PointerEvent) => { const o = desk.box.getBoundingClientRect(); mouse.x = e.clientX - o.left; mouse.y = -(e.clientY - o.top) }
  window.addEventListener("pointermove", move, { passive: true })
  const hover = window.matchMedia("(hover: hover)").matches
  let before = 0, time = 0
  return {
    frame(now: number) {
      const step = Math.min(0.05, (now - before) / 1000 || 0.016)
      before = now; time += step
      const top = hover ? 0 : desk.box.getBoundingClientRect().top
      items.forEach((it, i) => {
        const { at, mail, card } = it, g = mail.group
        // without a mouse the envelope in the middle of the screen opens
        const here = hover ? it.el.matches(":hover, :focus-visible, :focus-within") : Math.abs(top - at.y - window.innerHeight * 0.48) < at.h * 0.45
        it.open = Math.max(0, Math.min(1, it.open + (here ? step / 1.25 : -step / 0.85)))
        it.born = Math.min(1, it.born + step / 0.9)
        const o = it.open, turn = smooth(o, 0, 0.45), lift = smooth(o, 0.3, 0.42), flap = smooth(o, 0.4, 0.68), out = smooth(o, 0.62, 1), b = 1 - (1 - Math.max(0, it.born)) ** 3
        const near = Math.exp(-(((mouse.x - at.x) / at.w) ** 2 + ((mouse.y - at.y) / at.h) ** 2) * 1.2), lx = (mouse.x - at.x) / at.w, ly = (mouse.y - at.y) / at.h
        const w = Math.min(at.w * 0.92, at.h * 1.08)
        g.scale.setScalar(w * (0.6 + 0.4 * b))
        g.position.set(at.x, at.y + at.h * 0.02 - flap * at.h * 0.14 + Math.sin(time * 0.9 + i * 1.7) * 5 - (1 - b) * 260, 40 + Math.sin(turn * Math.PI) * w * 0.42 + near * 26)
        g.rotation.set(-ly * near * 0.4 - 0.05, Math.PI * (1 - turn) + lx * near * 0.5 + Math.sin(time * 0.6 + i) * 0.05, [-0.06, 0.045, -0.03][i % 3] * (1 - turn * 0.6) * (1 - turn > 0.5 ? -1 : 1) + (1 - b) * 0.5)
        mail.stamp.visible = lift < 0.99
        mail.stamp.scale.setScalar(0.078 * (1 - lift))
        mail.shut(1 - flap)
        card.position.set(0, lerp(0, 0.36, out), lerp(-0.004, 0.002, out)); card.rotation.z = out * 0.03
        card.visible = flap > 0.05
      })
      desk.draw()
    },
    stop() { watch.disconnect(); window.removeEventListener("pointermove", move); desk.close() },
  }
}
