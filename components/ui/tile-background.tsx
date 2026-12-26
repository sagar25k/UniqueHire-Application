"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { runScene } from "@/lib/run-scene"
import type { TileData, TileIn, TileOut } from "./tile-scene"

/**
 * The same floor on every page except home, which places its own so that it can play
 * the logo opening. It lives in the layout: moving between pages never restarts it.
 */
export function InnerPagesBackground() {
  return usePathname() === "/" ? null : <TileBackground playing inner />
}

/**
 * Site background: a 3D floor of tiles in the brand colours (see tile-scene.ts).
 * It is drawn by a worker, so the page never waits for it. Until then, and wherever WebGL is
 * unavailable, a soft gradient in the same colours shows instead.
 */
export function TileBackground({ playing, inner = false }: { playing: boolean; inner?: boolean }) {
  const container = useRef<HTMLDivElement>(null)
  const veil = useRef<HTMLDivElement>(null)
  const scene = useRef<{ tell: (message: TileIn) => void }>(null)
  const since = useRef<number>(undefined)

  useEffect(() => {
    const box = container.current!, glow = veil.current!.style, abort = new AbortController(), { signal } = abort
    const { tell, end } = runScene<TileData, TileIn, TileOut>(box, {
      data: { inner, ratio: window.devicePixelRatio || 1, scroll: window.scrollY / window.innerHeight, logo: new URL("/images/uh-logo-512.webp", location.href).href },
      worker: () => new Worker(new URL("./tile-worker.ts", import.meta.url), { type: "module" }),
      here: async () => (await import("./tile-scene")).startTiles,
      prepare: (canvas) => { canvas.style.cssText = "display:block;width:100%;height:100%;opacity:0;transition:opacity .5s" },
      hear: (m, canvas) => {
        if ("shown" in m) canvas.style.opacity = m.shown ? "1" : "0"
        else glow.opacity = String(m.veil)
      },
    })
    scene.current = { tell }
    if (since.current) tell({ play: since.current })
    const size = new ResizeObserver(() => tell({ size: [box.clientWidth, box.clientHeight] }))
    size.observe(box)
    const at = (e: MouseEvent): [number, number] => [(e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2]
    window.addEventListener("scroll", () => tell({ scroll: window.scrollY / window.innerHeight }), { passive: true, signal })
    window.addEventListener("pointermove", (e) => tell({ pointer: at(e), on: e.pointerType !== "touch" }), { passive: true, signal })
    window.addEventListener("click", (e) => tell({ click: at(e) }), { signal })
    document.documentElement.addEventListener("pointerleave", () => tell({ left: true }), { signal })
    return () => { scene.current = null; abort.abort(); size.disconnect(); end() }
  }, [inner])

  useEffect(() => {
    if (!playing || since.current) return
    since.current = Date.now()
    scene.current?.tell({ play: since.current })
  }, [playing])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-1 overflow-hidden bg-[#f7faff]">
      <div
        ref={container}
        className="absolute inset-0"
        style={{ background: "radial-gradient(circle at 78% 45%, #ffd3b5, transparent 38%), radial-gradient(circle at 100% 100%, #bcd8fa, transparent 45%)" }}
      />
      <div
        ref={veil}
        className="absolute inset-0"
        style={{
          background: inner
            ? "radial-gradient(ellipse max(50vw, 560px) 85vh at 50% 42%, rgb(255 255 255 / 0.88) 45%, rgb(255 255 255 / 0) 100%)"
            : "radial-gradient(ellipse max(62vw, 560px) 74vh at 18% 40%, rgb(255 255 255 / 0.85) 48%, rgb(255 255 255 / 0) 100%)",
        }}
      />
    </div>
  )
}
