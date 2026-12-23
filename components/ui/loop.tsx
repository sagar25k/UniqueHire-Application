"use client"

import { useEffect, useRef } from "react"
import { useReducedMotion } from "@/lib/use-reduced-motion"

type Values = readonly (number | string)[]

interface LoopProps {
  /** Keyframes. Numbers are px for x/y and degrees for rotations. */
  x?: Values
  y?: Values
  scale?: Values
  rotate?: Values
  rotateX?: Values
  rotateY?: Values
  opacity?: Values
  /** Seconds. */
  duration: number
  delay?: number
  /** Seconds to rest between rounds. */
  pause?: number
  ease?: "linear" | "ease-in-out"
  /** Play every other round backwards. */
  alternate?: boolean
  className?: string
  style?: React.CSSProperties
  children?: React.ReactNode
  "aria-hidden"?: boolean
}

const TRANSFORMS = [
  ["x", "translateX", "px"],
  ["y", "translateY", "px"],
  ["scale", "scale", ""],
  ["rotate", "rotate", "deg"],
  ["rotateX", "rotateX", "deg"],
  ["rotateY", "rotateY", "deg"],
] as const

/** Value of a keyframe list at `at` (0..1), keeping any unit written in the strings. */
function valueAt(values: Values, at: number, unit: string) {
  const position = at * (values.length - 1)
  const i = Math.min(Math.floor(position), values.length - 2)
  const from = parseFloat(String(values[i]))
  const to = parseFloat(String(values[i + 1]))
  const ownUnit = typeof values[0] === "string" ? values[0].replace(/[-\d.]/g, "") : unit
  return `${+(from + (to - from) * (position - i)).toFixed(4)}${ownUnit}`
}

type Tracks = Partial<Record<(typeof TRANSFORMS)[number][0] | "opacity", Values>>

function frameAt(tracks: Tracks, at: number) {
  const transform = TRANSFORMS.flatMap(([key, fn, unit]) => {
    const values = tracks[key]
    return values ? [`${fn}(${valueAt(values, at, unit)})`] : []
  }).join(" ")
  return {
    ...(transform && { transform }),
    ...(tracks.opacity && { opacity: valueAt(tracks.opacity, at, "") }),
  }
}

/**
 * An endless decorative animation. It runs on the browser's compositor instead of
 * in JavaScript, so it costs the page nothing while people click and scroll, and
 * the browser rests it off screen.
 */
export function Loop({
  x, y, scale, rotate, rotateX, rotateY, opacity,
  duration, delay = 0, pause = 0, ease = "ease-in-out", alternate = false,
  style, ...rest
}: LoopProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const tracks: Tracks = { x, y, scale, rotate, rotateX, rotateY, opacity }
  const tracksKey = JSON.stringify(tracks)

  useEffect(() => {
    const el = ref.current
    if (!el || reduce) return
    const parsed: Tracks = JSON.parse(tracksKey)
    const stops = new Set<number>()
    for (const values of Object.values(parsed)) {
      values.forEach((_, i) => stops.add(i / (values.length - 1)))
    }
    const total = duration + pause
    const frames: Keyframe[] = [...stops].sort((a, b) => a - b).map((at) => ({
      ...frameAt(parsed, at),
      offset: (at * duration) / total,
      easing: ease,
    }))
    if (pause) frames.push({ ...frameAt(parsed, 1), offset: 1 })
    const animation = el.animate(frames, {
      duration: total * 1000,
      delay: delay * 1000,
      iterations: Infinity,
      direction: alternate ? "alternate" : "normal",
      fill: "backwards",
    })
    return () => animation.cancel()
  }, [tracksKey, duration, delay, pause, ease, alternate, reduce])

  return <div ref={ref} style={{ ...frameAt(tracks, 0), ...style }} {...rest} />
}
