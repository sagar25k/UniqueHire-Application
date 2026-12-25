"use client"

import { useEffect, type RefObject } from "react"
import { useMotionValue } from "framer-motion"

/** 0 when the top of `ref` reaches `top` pixels from the top of the window, 1 when its bottom reaches the bottom of the window. */
export function useProgress(ref: RefObject<HTMLElement | null>, top = 0) {
  const progress = useMotionValue(0)
  useEffect(() => {
    const read = () => {
      const box = ref.current?.getBoundingClientRect()
      if (box) progress.set(Math.max(0, Math.min(1, (top - box.top) / Math.max(1, box.height + top - window.innerHeight))))
    }
    read()
    window.addEventListener("scroll", read, { passive: true })
    window.addEventListener("resize", read)
    return () => {
      window.removeEventListener("scroll", read)
      window.removeEventListener("resize", read)
    }
  }, [ref, top, progress])
  return progress
}
