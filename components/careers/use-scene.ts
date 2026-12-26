"use client"
import { useEffect, useRef, type RefObject } from "react"
import { mountScene } from "@/lib/mount-scene"

/** Runs a 3D scene in `box` for as long as the component is on the page. The result holds the scene once it draws. */
export function useScene<S extends { frame: (time: number) => void; stop: () => void }>(box: RefObject<HTMLElement | null>, start: (canvas: HTMLCanvasElement) => Promise<S>) {
  const scene = useRef<S | null>(null), first = useRef(start)
  useEffect(() => {
    const end = mountScene(box.current!, first.current, {
      // hidden until the camera stands where it belongs
      className: "opacity-0 transition-opacity duration-700",
      ready: (s) => { scene.current = s; requestAnimationFrame(() => box.current?.querySelector("canvas")?.classList.remove("opacity-0")) },
    })
    return () => { scene.current = null; end() }
  }, [box])
  return scene
}
