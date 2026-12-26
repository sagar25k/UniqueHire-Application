import type { CSSProperties } from "react"
import type { Person as Leader } from "./people"

/** A cut-out portrait stepping out of a circle: the head stands free, the body follows the circle's edge. */
export function Person({ p, className = "", ring, style }: { p: Leader; className?: string; ring?: string; style?: CSSProperties }) {
  return (
    <span className={`relative block ${className}`} style={{ aspectRatio: "741 / 999", ...style }}>
      <span aria-hidden style={{ background: ring ?? p.mark }} className="absolute inset-x-0 bottom-0 aspect-square rounded-full" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.cut} alt={`${p.first} ${p.last}`} draggable={false} style={{ borderRadius: "0 0 50% 50% / 0 0 37% 37%" }} className="absolute bottom-0 left-0 w-full" />
    </span>
  )
}
