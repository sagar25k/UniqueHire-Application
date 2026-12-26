import * as THREE from "three"
import { placeOf } from "@/lib/place"
import { whenCalm } from "@/lib/when-calm"
import { openStudio } from "./studio"

/*
 * One long ribbon that weaves through the words of the About section.
 * One unit is one pixel, with x to the right and y up from the top left corner of the section.
 * The words marked data-ink are drawn here as well, at depth 0, so the ribbon can pass behind and in front of them.
 */
const SPARE = 160 // pixels of canvas above and below the window
const INK = "#06264a", ORANGE = "#ff7a1a", SKY = "#5cabff"
const UP = new THREE.Vector3(0, 1, 0)

/** The strengths, printed once on a strip as wide as the ribbon. */
function print(words: string[], colour: string, high: number, font: string) {
  const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d")!
  const ratio = 2, style = `800 ${high * 0.46}px ${font}`, gap = high * 0.62
  ctx.font = style
  const widths = words.map((w) => ctx.measureText(w).width)
  const long = widths.reduce((a, w) => a + w + gap * 2, 0)
  canvas.width = Math.min(4096, long * ratio)
  canvas.height = high * ratio
  ctx.scale(canvas.width / long, ratio)
  ctx.fillStyle = colour
  ctx.fillRect(0, 0, long, high)
  ctx.font = style
  ctx.textBaseline = "middle"
  ctx.fillStyle = INK
  let x = gap / 2
  words.forEach((w, i) => {
    ctx.fillText(w, x, high * 0.52)
    x += widths[i] + gap
    ctx.beginPath()
    ctx.arc(x, high / 2, high * 0.1, 0, 7)
    ctx.fill()
    x += gap
  })
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.anisotropy = 8
  return { texture, long }
}

/** The same word as in the page, as a picture. */
function letters(el: HTMLElement, wide: number, high: number) {
  const css = getComputedStyle(el), canvas = document.createElement("canvas"), ctx = canvas.getContext("2d")!
  const ratio = Math.min(window.devicePixelRatio || 1, 2), pad = Math.ceil(high * 0.15)
  canvas.width = (wide + pad * 2) * ratio
  canvas.height = (high + pad * 2) * ratio
  ctx.scale(ratio, ratio)
  ctx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`
  ctx.letterSpacing = css.letterSpacing
  ctx.fillStyle = css.color
  const text = el.textContent!.trim(), size = ctx.measureText(text)
  ctx.translate(pad, pad + (high - size.fontBoundingBoxAscent - size.fontBoundingBoxDescent) / 2 + size.fontBoundingBoxAscent)
  ctx.scale(wide / size.width, 1) // browsers without letterSpacing still get the right width
  ctx.fillText(text, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return { texture, w: wide + pad * 2, h: high + pad * 2 }
}

export async function startRibbon(canvas: HTMLCanvasElement, section: HTMLElement, strengths: string[]) {
  const steps = window.innerWidth < 1024 ? 260 : 560 // pieces of ribbon; a phone screen needs fewer
  await document.fonts.ready
  await whenCalm()
  const { renderer, scene, close } = await openStudio(canvas, 0.55)
  renderer.toneMapping = THREE.NoToneMapping // keeps the brand colours exact
  renderer.shadowMap.enabled = true
  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, 1, 3000)
  camera.position.z = 1500
  const sun = new THREE.DirectionalLight("#ffffff", 1.9)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 9
  sun.shadow.normalBias = 2
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ color: INK, opacity: 0.15 }))
  wall.receiveShadow = true
  scene.add(sun, sun.target, wall)

  /* Ribbon: orange where it runs to the left, sky blue where it runs to the right, so the print always reads upright */
  const place = new Float32Array((steps + 1) * 6), face = new Float32Array((steps + 1) * 6), uv = new Float32Array((steps + 1) * 4), index: number[] = []
  for (let i = 0; i <= steps; i++) {
    uv.set([i / steps, 1, i / steps, 0], i * 4)
    if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3)
  }
  const shape = new THREE.BufferGeometry()
  const places = new THREE.BufferAttribute(place, 3), faces = new THREE.BufferAttribute(face, 3)
  shape.setAttribute("position", places).setAttribute("normal", faces).setAttribute("uv", new THREE.BufferAttribute(uv, 2)).setIndex(index)
  // the print fades where the ribbon runs behind the words, so they stay easy to read
  const cloth = (side: THREE.Side, plain: string) => {
    const material = new THREE.MeshPhysicalMaterial({ side, roughness: 0.6, clearcoat: 0.22, clearcoatRoughness: 0.4 })
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uPlain = { value: new THREE.Color(plain) }
      shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying float vDeep;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvDeep = position.z;")
      shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uPlain;\nvarying float vDeep;")
        .replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb = mix(uPlain, diffuseColor.rgb, smoothstep(-30.0, 10.0, vDeep));")
    }
    return material
  }
  const toRight = new THREE.Mesh(shape, cloth(THREE.FrontSide, SKY)), toLeft = new THREE.Mesh(shape, cloth(THREE.BackSide, ORANGE))
  for (const m of [toRight, toLeft]) {
    m.castShadow = m.receiveShadow = true
    m.frustumCulled = false
    scene.add(m)
  }
  toRight.material.shadowSide = toLeft.material.shadowSide = THREE.DoubleSide
  toLeft.castShadow = false // one side is enough for the shadow

  let W = 0, H = 0, tall = 0, from = -1, high = 0, long = 1, printed = 1
  let base: THREE.Vector3[] = []
  let words: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[] = []

  /** Reads where the words are and lays the ribbon around them. */
  const lay = () => {
    W = section.clientWidth
    H = section.clientHeight
    if (!W || !H) return
    // the canvas is a little higher than the window and follows the scrolling (see frame)
    tall = Math.min(H, window.innerHeight + SPARE * 2)
    canvas.style.height = `${tall}px`
    renderer.setSize(W, tall, false)
    camera.right = W
    from = -1
    wall.scale.set(W * 1.2, H * 1.2, 1)
    wall.position.x = W / 2
    wall.position.y = -H / 2
    sun.target.position.set(W / 2, -H / 2, 0)
    sun.position.set(W / 2 - 330, -H / 2 + 420, 1200)
    Object.assign(sun.shadow.camera, { left: -W * 0.6, right: W * 0.6, top: H * 0.6, bottom: -H * 0.6, near: 300, far: 2200 })
    sun.shadow.camera.updateProjectionMatrix()

    words.forEach((m) => { scene.remove(m); m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose() })
    const box = section.getBoundingClientRect()
    const spots = [...section.querySelectorAll<HTMLElement>("[data-ink]")].map((el) => {
      const r = el.getBoundingClientRect()
      return { el, x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height }
    })
    words = spots.map((s) => {
      const { texture, w, h } = letters(s.el, s.w, s.h)
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }))
      m.position.set(s.x + s.w / 2, -(s.y + s.h / 2), 0)
      scene.add(m)
      return m
    })

    const first = spots[0], last = spots[spots.length - 2], years = spots[spots.length - 1]
    const wide = W >= 1024
    high = wide ? Math.min(96, W * 0.062) : Math.max(44, Math.min(70, W * 0.115))
    const deep = wide ? 150 : 90
    wall.position.z = -deep * 1.25
    const y1 = first.y + first.h * 0.52
    const y2 = wide ? last.y + last.h * 0.58 : last.y + last.h + high * 0.95
    const cx = years.x + years.w / 2, cy = years.y + years.h / 2, rx = years.w * 0.62, size = years.h
    const free = spots[1].x + spots[1].w // the first line ends here
    const path: [number, number, number][] = [
      // from the right edge, to the left behind the first line
      [W * 1.12, y1 - high * 0.9, deep * 0.4], [(W + free) / 2, y1 - high * 0.1, deep * 0.5], [free - high * 0.2, y1 + high * 0.2, -deep * 0.35], [W * 0.36, y1 + high * 0.05, -deep * 0.8], [W * 0.14, y1 - high * 0.12, -deep * 0.8],
      // turn at the left edge
      [-W * 0.02, y1 + (y2 - y1) * 0.3, -deep * 0.2], [-W * 0.015, y1 + (y2 - y1) * 0.72, deep * 0.7],
      ...(wide
        ? [
            // to the right, then under the last line
            [W * 0.13, y2 + high * 0.05, deep * 0.7], [last.x - W * 0.035, y2 + high * 0.3, -deep * 0.15], [last.x + last.w * 0.3, last.y + last.h + high * 0.5, -deep * 0.4],
            // round the number: behind it, in front of its foot, behind it again and away
            [cx - rx * 0.15, cy - size * 0.3, -deep], [cx + rx * 0.85, cy - size * 0.22, -deep * 0.8], [cx + rx * 1.06, cy - size * 0.02, 0], [cx + rx * 0.75, cy + size * 0.24, deep * 0.9],
            [cx - rx * 0.6, cy + size * 0.35, deep * 0.9], [cx - rx * 1.08, cy + size * 0.24, 0], [cx - rx * 0.75, cy + size * 0.1, -deep * 0.9], [cx + rx * 0.4, cy + size * 0.02, -deep], [W * 1.15, cy + size * 0.12, -deep * 0.9],
          ]
        : [
            // to the right under the headline, turn at the edge, back behind the number and out in front of its foot
            [W * 0.24, y2, deep * 0.4], [W * 0.68, y2 + high * 0.25, deep * 0.4], [W * 1.02, y2 + (cy - size * 0.24 - y2) * 0.45, deep * 0.1], [W * 0.96, y2 + (cy - size * 0.24 - y2) * 0.85, -deep * 0.7],
            [W * 0.6, cy - size * 0.24, -deep], [W * 0.2, cy - size * 0.14, -deep], [-W * 0.01, cy + size * 0.06, -deep * 0.2], [W * 0.06, cy + size * 0.27, deep * 0.8], [W * 0.5, cy + size * 0.33, deep], [W * 1.15, cy + size * 0.2, deep * 0.8],
          ]) as [number, number, number][],
    ]
    const curve = new THREE.CatmullRomCurve3(path.map(([x, y, z]) => new THREE.Vector3(x, -y, z)), false, "centripetal")
    curve.arcLengthDivisions = 900
    long = curve.getLength()
    base = curve.getSpacedPoints(steps)

    const font = getComputedStyle(section).fontFamily
    for (const [m, colour, way] of [[toRight, SKY, 1], [toLeft, ORANGE, -1]] as const) {
      m.material.map?.dispose()
      const p = print(strengths, colour, high, font)
      printed = p.long
      p.texture.repeat.x = (way * long) / printed
      m.material.map = p.texture
      m.material.needsUpdate = true
    }
  }
  let timer: ReturnType<typeof setTimeout> | undefined
  const resized = () => {
    // small height changes are a phone hiding its address bar: the spare canvas covers those
    const fits = tall === H || Math.abs(window.innerHeight + SPARE * 2 - tall) < SPARE * 0.7
    if (section.clientWidth === W && section.clientHeight === H && fits) return
    clearTimeout(timer)
    timer = setTimeout(lay, 120)
  }
  const observer = new ResizeObserver(resized)
  await whenCalm()
  lay()
  await renderer.compileAsync(scene, camera).catch(() => {})
  // pictures one by one, then one drawing nobody sees: nothing is left to prepare when it scrolls into view
  for (const m of [toRight, toLeft, ...words]) {
    if (m.material.map) renderer.initTexture(m.material.map)
    await whenCalm(500)
  }
  renderer.render(scene, camera)
  observer.observe(section)
  window.addEventListener("resize", resized)

  const mouse = { x: -9999, y: -9999, on: 0 }, listeners = new AbortController()
  window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = 1 }, { passive: true, signal: listeners.signal })
  document.documentElement.addEventListener("pointerleave", () => { mouse.on = 0 }, { signal: listeners.signal })

  const points = Array.from({ length: steps + 1 }, () => new THREE.Vector3())
  const along = new THREE.Vector3(), across = new THREE.Vector3(), out = new THREE.Vector3()
  const push = { x: 0, y: 0, on: 0 }
  let t = 0, last = 0, drawn = 0, run = 0, scrolled = window.scrollY
  return {
    frame(now: number) {
      if (!base.length) return
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      t += dt
      const box = { ...placeOf(section), left: section.offsetLeft }, seen = window.innerHeight

      // scrolling pulls the ribbon through the words and speeds up the print
      const goal = THREE.MathUtils.clamp((seen * 0.95 - box.top) / (H * 0.98), 0, 1)
      drawn += (goal - drawn) * (1 - Math.exp(-dt * 3.2))
      run += dt * 46 + (window.scrollY - scrolled) * 0.25
      scrolled = window.scrollY
      const shift = -run / printed
      toRight.material.map!.offset.x = shift
      toLeft.material.map!.offset.x = -shift
      shape.setDrawRange(0, Math.floor(drawn * steps) * 6)

      const ease = 1 - Math.exp(-dt * 8)
      push.x += (mouse.x - box.left - push.x) * ease
      push.y += (box.top - mouse.y - push.y) * ease
      push.on += (mouse.on - push.on) * ease
      const reach = high * 2.4
      for (let i = 0; i <= steps; i++) {
        const b = base[i], s = (i / steps) * long
        const dx = b.x - push.x, dy = b.y - push.y, near = Math.exp(-(dx * dx + dy * dy) / (reach * reach)) * push.on
        points[i].set(b.x, b.y + Math.sin(s * 0.0062 - t * 1.1) * high * 0.09 + near * 0.85 * dy, b.z - near * high * 0.5 + Math.sin(s * 0.0105 - t * 1.7) * high * 0.2)
      }
      for (let i = 0; i <= steps; i++) {
        const s = (i / steps) * long
        along.subVectors(points[Math.min(steps, i + 1)], points[Math.max(0, i - 1)]).normalize()
        across.copy(UP).addScaledVector(along, -UP.dot(along)).normalize().applyAxisAngle(along, Math.sin(s * 0.0048 - t * 0.9) * 0.42)
        out.crossVectors(along, across)
        const p = points[i], half = high / 2
        place.set([p.x + across.x * half, p.y + across.y * half, p.z + across.z * half, p.x - across.x * half, p.y - across.y * half, p.z - across.z * half], i * 6)
        face.set([out.x, out.y, out.z, out.x, out.y, out.z], i * 6)
      }
      places.needsUpdate = faces.needsUpdate = true

      // move the canvas along in steps, only when the window is about to leave it
      const need = Math.max(0, Math.min(H - tall, -box.top - SPARE))
      if (from < 0 || Math.abs(need - from) > SPARE * 0.6) {
        from = Math.round(need)
        canvas.style.transform = `translateY(${from}px)`
        camera.top = -from
        camera.bottom = -from - tall
        camera.updateProjectionMatrix()
      }
      renderer.render(scene, camera)
    },
    stop() {
      clearTimeout(timer)
      listeners.abort()
      window.removeEventListener("resize", resized)
      observer.disconnect()
      words.forEach((m) => m.material.map?.dispose())
      toRight.material.map?.dispose()
      toLeft.material.map?.dispose()
      close()
    },
  }
}
