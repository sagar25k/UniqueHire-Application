"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

/**
 * The same floor on every page except home, which places its own so that it can play
 * the logo opening. It lives in the layout: moving between pages never restarts it.
 */
export function InnerPagesBackground() {
  return usePathname() === "/" ? null : <TileBackground playing inner />
}

/**
 * Site background: a 3D floor of tiles in the brand colours (see tile-scene.ts).
 * The 3D code loads on its own, after the page. Until then, and wherever WebGL is
 * unavailable, a soft gradient in the same colours shows instead.
 */
export function TileBackground({ playing, inner = false }: { playing: boolean; inner?: boolean }) {
  const container = useRef<HTMLDivElement>(null)
  const veil = useRef<HTMLDivElement>(null)
  const readyAt = useRef<number>(undefined)

  useEffect(() => {
    if (playing) readyAt.current ??= performance.now()
  }, [playing])

  useEffect(() => {
    let stop: (() => void) | undefined
    let cancelled = false
    import("./tile-scene")
      .then(({ startTiles }) => {
        if (cancelled || !container.current || !veil.current) return
        stop = startTiles(container.current, { veil: veil.current, readyAt: () => readyAt.current, inner })
      })
      .catch((error) => console.warn("3D background unavailable:", error))
    return () => {
      cancelled = true
      stop?.()
    }
  }, [inner])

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
