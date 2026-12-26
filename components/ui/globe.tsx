"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { runScene } from "@/lib/run-scene"
import { places } from "./globe-places"
import type { GlobeData, GlobeIn, GlobeOut } from "./globe-scene"

/** Turning 3D globe with the countries we work in, drawn by a worker. It starts when `live`. */
export function Globe({ live }: { live: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const [plain, setPlain] = useState(false)
  useEffect(() => {
    const el = box.current, names = labels.current
    if (!live || !el || !names) return
    const { tell, end } = runScene<GlobeData, GlobeIn, GlobeOut>(el, {
      // after the logo in the background (tile-scene.ts)
      data: { at: Date.now() + 2500, ratio: window.devicePixelRatio || 1, logo: new URL("/images/uh-logo-512.webp", location.href).href },
      worker: () => new Worker(new URL("./globe-worker.ts", import.meta.url), { type: "module" }),
      here: async () => (await import("./globe-scene")).startGlobe,
      prepare: (canvas) => { canvas.className = "block h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" },
      hear: (m) => m.names.forEach(([opacity, x, y], i) => {
        const { style } = names.children[i] as HTMLElement
        style.opacity = String(opacity)
        style.transform = `translate(${x}px, ${y}px)`
      }),
      failed: () => setPlain(true),
    })
    const size = new ResizeObserver(() => tell({ size: [el.clientWidth, el.clientHeight] }))
    size.observe(el)

    const abort = new AbortController(), { signal } = abort
    let drag: { x: number; y: number } | null = null
    el.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); tell({ held: true }) }, { signal })
    el.addEventListener("pointermove", (e) => {
      if (!drag) return
      tell({ drag: [e.clientX - drag.x, e.clientY - drag.y] })
      drag = { x: e.clientX, y: e.clientY }
    }, { signal })
    for (const type of ["pointerup", "pointercancel"] as const) el.addEventListener(type, () => { drag = null; tell({ held: false }) }, { signal })
    window.addEventListener("pointermove", (e) => tell({ aim: [e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5] }), { signal, passive: true })
    return () => { abort.abort(); size.disconnect(); end() }
  }, [live])
  return (
    <div className="relative h-full w-full" role="img" aria-label="Globe showing where UniqueHire works: India, UAE, USA, Canada and Australia">
      {plain
        ? <Image src="/images/uh-logo.png" alt="" fill sizes="300px" className="object-contain p-[20%]" />
        : (
          <div ref={box} className="absolute -inset-x-[4%] -inset-y-[7%] lg:-inset-[16%]">
            <div ref={labels} className="pointer-events-none absolute inset-0">
              {places.map((p, i) => <span key={p.name} className={`absolute left-0 top-0 whitespace-nowrap rounded-full px-3 py-[5px] text-[13px] font-bold leading-[1.2] text-[#06264a] opacity-0 shadow-[0_8px_20px_rgb(6_38_74/0.28)] will-change-transform ${i ? "bg-white" : "bg-[#ff7a1a]"}`}>{p.name}</span>)}
            </div>
          </div>
        )}
    </div>
  )
}
