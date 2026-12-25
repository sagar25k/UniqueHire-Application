"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { mountScene } from "@/lib/mount-scene"

/** Turning 3D globe with the countries we work in. Until `live` it only fetches its code. */
export function Globe({ live }: { live: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const [plain, setPlain] = useState(false)
  useEffect(() => {
    const code = import("./globe-scene")
    const el = box.current, names = labels.current
    if (!live || !el || !names) {
      code.catch(() => {})
      return
    }
    const since = performance.now()
    return mountScene(el, async (canvas) => {
      const { startGlobe } = await code
      // after the logo in the background (tile-scene.ts)
      return startGlobe(canvas, names, Math.max(0, 2500 - (performance.now() - since)))
    }, { failed: () => setPlain(true), className: "cursor-grab touch-pan-y active:cursor-grabbing" })
  }, [live])
  return (
    <div className="relative h-full w-full" role="img" aria-label="Globe showing where UniqueHire works: India, UAE, USA, Canada and Australia">
      {plain
        ? <Image src="/images/uh-logo.png" alt="" fill sizes="300px" className="object-contain p-[20%]" />
        : <div ref={box} className="absolute -inset-x-[4%] -inset-y-[7%] lg:-inset-[16%]"><div ref={labels} className="pointer-events-none absolute inset-0" /></div>}
    </div>
  )
}
