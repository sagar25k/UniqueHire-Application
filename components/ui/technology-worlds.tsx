/* The six worlds of the Technology Expertise section, each with its own moving picture. The movements (.tp-…) are in globals.css. */
import type { CSSProperties, ReactNode } from "react"

import { BLUE, NAVY, ORANGE, PEACH, WHITE } from "@/lib/look"

const SKY = "#7fc0ff" // a little darker than the usual one
const wait = (s: number, more: Record<string, string> = {}) => ({ animationDelay: `${s}s`, ...more }) as CSSProperties
const Frame = ({ children }: { children: ReactNode }) => <svg aria-hidden viewBox="0 0 800 600" className="h-full w-full overflow-visible">{children}</svg>

function Mind() {
  const columns = [[[270, 200], [250, 300], [290, 395]], [[375, 140], [365, 240], [375, 335], [385, 430]], [[480, 165], [485, 265], [475, 365]], [[575, 215], [570, 315]]]
  return (
    <Frame>
      <circle cx="400" cy="300" r="292" fill="#ff9a4d" />
      <path d="M250 640V500C170 440 140 350 160 250C185 120 300 45 420 55C550 65 635 160 632 270L682 360C692 380 682 390 662 392L640 396V440C640 490 610 512 560 508L508 502V640Z" fill={NAVY} />
      <rect className="hidden wide:block" x="250" y="620" width="258" height="260" fill={NAVY} />
      <g stroke={SKY} strokeWidth="4" strokeLinecap="round">
        {columns.slice(0, -1).flatMap((c, i) => c.flatMap(([x, y], a) => columns[i + 1].map(([X, Y], b) => <line key={`${i}${a}${b}`} x1={x} y1={y} x2={X} y2={Y} opacity=".45" />)))}
      </g>
      <g stroke={ORANGE} strokeWidth="7" strokeLinecap="round" fill="none">
        <path className="tp-march" d="M250 300L365 240L485 265L570 215" /><path className="tp-march" d="M290 395L375 335L475 365L570 315" /><path className="tp-march" d="M270 200L375 140L480 165L575 215" />
      </g>
      {columns.map((c, i) => c.map(([x, y], k) => <circle key={`${i}${k}`} className="tp-beat" style={wait(i * 0.35 + k * 0.1)} cx={x} cy={y} r={i === 3 ? 21 : 17} fill={i === 3 ? ORANGE : (i + k) % 2 ? WHITE : SKY} />))}
    </Frame>
  )
}

function Sky() {
  const puff = (x: number, y: number, s: number, c: string) => <path transform={`translate(${x} ${y}) scale(${s})`} fill={c} d="M60 150a60 60 0 0 1-5-119A95 95 0 0 1 235-5a75 75 0 0 1 118 48A55 55 0 0 1 350 150Z" />
  const box = (x: number, c: string, d: number) => (
    <g key={x} className="tp-lift" style={wait(d)}>
      <path d={`M${x + 45} 520V470`} stroke={NAVY} strokeWidth="5" /><rect x={x} y="520" width="90" height="62" rx="12" fill={c} />
      {[0, 1, 2].map((i) => <rect key={i} x={x + 17 + i * 23} y="533" width="10" height="36" rx="5" fill={WHITE} opacity=".85" />)}
    </g>
  )
  return (
    <Frame>
      <circle className="tp-bob" cx="610" cy="140" r="92" fill={ORANGE} />
      <g className="tp-bob" style={wait(-2)}>{puff(420, 120, 0.85, "#e6f3ff")}</g>
      {box(170, BLUE, 0)}{box(330, ORANGE, -2)}{box(490, NAVY, -4)}{box(250, NAVY, -5)}{box(410, BLUE, -3)}
      <g className="tp-bob">{puff(95, 95, 1.55, WHITE)}</g>
    </Frame>
  )
}

function Guard() {
  const hits: [number, number, number, number, number][] = [[205, 170, -240, -130, 0], [600, 190, 240, -150, -0.7], [215, 330, -260, 60, -1.3], [592, 340, 260, 90, -1.9], [400, 72, 40, -200, -2.3]]
  const shield = "M400 60C450 100 520 118 596 118C606 320 552 470 400 560C248 470 194 320 204 118C280 118 350 100 400 60Z"
  return (
    <Frame>
      <circle cx="400" cy="305" r="285" fill="#d8e9ff" />
      <circle className="tp-spin" cx="400" cy="305" r="285" fill="none" stroke={BLUE} strokeWidth="8" strokeDasharray="70 45" strokeLinecap="round" />
      <path d={shield} fill={BLUE} />
      <path d="M400 60C450 100 520 118 596 118C606 320 552 470 400 560Z" fill="#0f55b8" />
      <g className="tp-bob">
        <path d="M335 290v-45a65 65 0 0 1 130 0v45" fill="none" stroke={WHITE} strokeWidth="26" strokeLinecap="round" />
        <rect x="300" y="280" width="200" height="155" rx="34" fill={ORANGE} /><circle cx="400" cy="345" r="20" fill={NAVY} /><rect x="391" y="348" width="18" height="48" rx="9" fill={NAVY} />
      </g>
      {hits.map(([x, y, dx, dy, d], i) => <g key={i} className="tp-hit" style={wait(d, { "--x": `${dx}px`, "--y": `${dy}px` })}><circle cx={x} cy={y} r="22" fill={NAVY} /><path d={`M${x - 8} ${y - 8}l16 16m0-16l-16 16`} stroke={ORANGE} strokeWidth="6" strokeLinecap="round" /></g>)}
    </Frame>
  )
}

function City() {
  const towers: [number, number, number, string, string][] = [[70, 105, 250, SKY, NAVY], [190, 120, 390, WHITE, BLUE], [325, 150, 510, ORANGE, WHITE], [490, 105, 320, WHITE, ORANGE], [610, 125, 430, SKY, WHITE]]
  return (
    <Frame>
      <circle cx="560" cy="160" r="120" fill="#3b8bf2" />
      <path d="M400 80V20" stroke={ORANGE} strokeWidth="10" strokeLinecap="round" /><circle className="tp-beat" cx="400" cy="16" r="11" fill={WHITE} />
      {towers.map(([x, w, h, c, l], t) => (
        <g key={x}>
          <rect x={x} y={580 - h} width={w} height={h + 20} rx="16" fill={c} />
          <rect className="hidden wide:block" x={x} y="570" width={w} height="260" fill={c} />
          {Array.from({ length: Math.floor((h - 60) / 46) * 3 }, (_, i) => <rect key={i} className="tp-wink" style={wait(-((i * 7 + t * 3) % 10) / 2)} x={x + w / 2 - 38 + (i % 3) * 29} y={610 - h + Math.floor(i / 3) * 46} width="18" height="26" rx="5" fill={l} />)}
        </g>
      ))}
      <g className="tp-ride" style={wait(0, { "--to": "350px" })}><rect x="296" y="180" width="24" height="42" rx="7" fill={NAVY} /></g>
      <rect className="wide:hidden" x="30" y="584" width="740" height="16" rx="8" fill={NAVY} />
    </Frame>
  )
}

function Home() {
  return (
    <Frame>
      {[0, 1, 2].map((i) => <circle key={i} className="tp-wave" style={wait(-i)} cx="400" cy="320" r="330" fill="none" stroke={ORANGE} strokeWidth="14" />)}
      <g fill="none" stroke={NAVY} strokeWidth="8" strokeLinecap="round">{["M400 330L130 150", "M400 330L670 150", "M400 330L120 490", "M400 330L685 490"].map((d) => <path key={d} className="tp-march" d={d} />)}</g>
      <path d="M255 300V500a22 22 0 0 0 22 22H523a22 22 0 0 0 22-22V300L400 180Z" fill={WHITE} />
      <path d="M215 325L400 165L585 325" fill="none" stroke={ORANGE} strokeWidth="44" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="362" y="395" width="76" height="127" rx="14" fill={NAVY} /><circle cx="420" cy="460" r="6" fill={ORANGE} />
      <rect x="290" y="345" width="50" height="50" rx="10" fill={SKY} className="tp-wink" /><rect x="460" y="345" width="50" height="50" rx="10" fill={SKY} className="tp-wink" style={wait(-2)} />
      <g className="tp-bob"><circle cx="130" cy="150" r="70" fill={BLUE} /><circle cx="130" cy="150" r="46" fill="none" stroke={WHITE} strokeWidth="10" strokeDasharray="200 90" strokeLinecap="round" transform="rotate(125 130 150)" /><path d="M130 150L152 128" stroke={ORANGE} strokeWidth="10" strokeLinecap="round" /></g>
      <g className="tp-bob" style={wait(-1.5)}><rect x="620" y="65" width="100" height="170" rx="24" fill={NAVY} /><rect x="632" y="80" width="76" height="126" rx="12" fill={SKY} /><path d="M650 160v20M670 130v50M690 145v35" stroke={BLUE} strokeWidth="11" strokeLinecap="round" /></g>
      <g className="tp-bob" style={wait(-3)}><path d="M82 500a52 52 0 1 1 76 0v16H82Z" fill="#ffd34d" transform="translate(0 -20)" /><rect x="92" y="500" width="56" height="30" rx="9" fill={NAVY} /></g>
      <g className="tp-bob" style={wait(-2.2)}><rect x="655" y="425" width="60" height="140" rx="22" fill={ORANGE} /><rect x="634" y="448" width="102" height="94" rx="30" fill={NAVY} /><path className="tp-beat" d="M685 520l-22-22a14 14 0 0 1 22-16a14 14 0 0 1 22 16Z" fill={ORANGE} /></g>
    </Frame>
  )
}

function Sorter() {
  const lanes: [string, number][] = [[ORANGE, 190], [WHITE, 400], [NAVY, 610]]
  return (
    <Frame>
      <g fill="none" strokeWidth="50" strokeLinecap="round" stroke="#a9d5ff"><path d="M400 260V330C400 390 190 350 190 430" /><path d="M400 260V430" /><path d="M400 260V330C400 390 610 350 610 430" /></g>
      {lanes.map(([c, x], l) => (
        <g key={x}>
          <rect x={x - 80} y="410" width="160" height="185" rx="30" fill="#d9ecff" />
          <g className="tp-bob" style={wait(-l)}><path d={`M${x - 66} ${490 - l * 14}q33 -22 66 0t66 0V565a18 18 0 0 1 -18 18H${x - 48}a18 18 0 0 1 -18 -18Z`} fill={c} /></g>
          {Array.from({ length: 5 }, (_, i) => {
            const from = 190 + ((i * 3 + l * 2) % 7) * 70
            return <circle key={i} r="17" fill={c}><animateMotion dur="4.5s" begin={`${-(i * 0.9 + l * 0.3)}s`} repeatCount="indefinite" path={`M${from} -40C${from} 60 400 90 400 200V320C400 390 ${x} 350 ${x} 480`} /></circle>
          })}
        </g>
      ))}
      <path d="M170 90H630L455 235V275H345V235Z" fill={BLUE} opacity=".94" /><rect x="150" y="66" width="500" height="44" rx="22" fill={NAVY} />
      <path d="M345 170H455M375 200H425" stroke={WHITE} strokeWidth="10" strokeLinecap="round" />
    </Frame>
  )
}

export const worlds = [
  { words: ["AI /", "Data", "Science"], title: "AI / Data Science", text: "Machine learning, data analytics, and AI-powered solutions", back: "#ff7a1a", ink: NAVY, Picture: Mind },
  { words: ["Cloud", "& DevOps"], title: "Cloud & DevOps", text: "Cloud migration, infrastructure automation, and CI/CD", back: "#a9d5ff", ink: NAVY, Picture: Sky },
  { words: ["Cyber", "security"], title: "Cybersecurity", text: "Security assessments, compliance, and threat protection", back: "#ffffff", ink: NAVY, Picture: Guard },
  { words: ["Enterprise", "IT"], title: "Enterprise IT", text: "End-to-end enterprise solutions and digital transformation", back: "#1466d8", ink: WHITE, Picture: City },
  { words: ["IoT", "Solutions"], title: "IoT Solutions", text: "Connected devices, edge computing, and smart systems", back: PEACH, ink: NAVY, Picture: Home },
  { words: ["Data", "Engineering"], title: "Data Engineering", text: "Data pipelines, warehousing, and big data solutions", back: SKY, ink: NAVY, Picture: Sorter },
]
