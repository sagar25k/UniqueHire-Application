"use client"

import { useEffect, useRef, type RefObject } from "react"
import { useMotionValue } from "framer-motion"
import { placeOf, type Place } from "@/lib/place"

/** A 0..1 value that follows the scrolling: `read` works it out from where `ref` is in the window. */
export function useScrollValue(ref: RefObject<HTMLElement | null>, read: (box: Place) => number) {
  const value = useMotionValue(0)
  const latest = useRef(read)
  useEffect(() => { latest.current = read })
  useEffect(() => {
    const update = () => {
      const box = ref.current && placeOf(ref.current)
      if (box) value.set(Math.max(0, Math.min(1, latest.current(box))))
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [ref, value])
  return value
}

/** 0 when the top of `ref` reaches `top` pixels from the top of the window, 1 when its bottom reaches the bottom of the window. */
export const useProgress = (ref: RefObject<HTMLElement | null>, top = 0) =>
  useScrollValue(ref, (box) => (top - box.top) / Math.max(1, box.height + top - window.innerHeight))
