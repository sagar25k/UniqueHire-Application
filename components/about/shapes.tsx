import type { ReactNode } from "react"

import { BLUE, NAVY, ORANGE, PEACH, SKY, WHITE } from "@/lib/look"

export { BLUE, NAVY, ORANGE, PEACH, SKY, WHITE }

/** The small person of the UniqueHire word mark, standing on 0,0. About 100 high. */
export function Guy({ body = NAVY, eyes = WHITE, children }: { body?: string; eyes?: string; children?: ReactNode }) {
  return (
    <g>
      <rect x="-17" y="-56" width="34" height="56" rx="10" fill={body} />
      <circle cy="-80" r="21" fill={body} />
      <ellipse cx="-7" cy="-81" rx="3.4" ry="5" fill={eyes} /><ellipse cx="7" cy="-81" rx="3.4" ry="5" fill={eyes} />
      {children}
    </g>
  )
}

/** Outline of a gear around 0,0. */
export function gear(teeth: number, outer: number, inner: number) {
  const step = (Math.PI * 2) / teeth
  const at = (a: number, r: number) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`
  return `M${Array.from({ length: teeth }, (_, i) => [at((i - 0.32) * step, inner), at((i - 0.18) * step, outer), at((i + 0.18) * step, outer), at((i + 0.32) * step, inner)].join("L")).join("L")}Z`
}
