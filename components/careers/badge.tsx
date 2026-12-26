"use client"
import { useRef, useState } from "react"
import { jobs } from "@/lib/jobs"
import { huge } from "@/lib/look"
import { benefits, culture, hero, openings, perks, stats } from "./content"
import { Apply, NoFit, ToJobs } from "./parts"
import { useScene } from "./use-scene"

const wash = "absolute inset-0"
const slot = "touch-pan-y cursor-grab active:cursor-grabbing"

/** The careers page as your first ID card: it takes your name, and the job you point at. */
export function Badge() {
  const page = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null)
  const [name, setName] = useState(""), [job, setJob] = useState(0)
  const chosen = useRef({ name: "", job: 0 }) // also kept while the card is still loading
  const scene = useScene(box, async (canvas) => (await import("./badge-scene")).startBadge(canvas, page.current!, chosen.current))
  const write = (text: string) => { chosen.current.name = text; setName(text); scene.current?.write(text) }
  const pick = (i: number) => { chosen.current.job = i; setJob(i); scene.current?.pick(i) }
  return (
    <div ref={page} className="relative text-[#06264a]">
      <div aria-hidden className="pointer-events-none absolute inset-0 z-10"><div ref={box} className="sticky top-0 h-svh" /></div>

      <section className="relative">
        <div aria-hidden className={`${wash} bg-[linear-gradient(to_bottom,rgb(255_255_255/0.94)_45%,rgb(255_255_255/0.35))] wide:bg-[linear-gradient(to_right,rgb(255_255_255/0.95)_40%,rgb(255_255_255/0.1)_78%)]`} />
        <div className="relative z-20 mx-auto grid min-h-svh max-w-[1700px] gap-8 px-5 pb-10 pt-20 sm:px-10 wide:grid-cols-[1.35fr_1fr] wide:items-center wide:pb-16 wide:pt-28 xl:px-16">
          <div>
            <p className="font-semibold text-brand-orange-ink">{hero.label}</p>
            <h1 className={`mt-3 text-[clamp(3rem,min(7.4vw,14svh),8.4rem)] ${huge}`}>{hero.title}</h1>
            <p className="mt-6 max-w-[38rem] text-lg font-medium leading-relaxed xl:text-xl xl:leading-relaxed">{hero.text}</p>
            <div className="mt-8 flex flex-wrap items-end gap-x-8 gap-y-6">
              <label className="block w-full max-w-[20rem]"><span className="font-semibold">Your name</span>
                <input suppressHydrationWarning value={name} maxLength={22} autoComplete="off" placeholder="Type it on the badge" onChange={(e) => write(e.target.value)} className="mt-1 block h-14 w-full border-b-4 border-[#ff7a1a] bg-transparent text-2xl font-extrabold tracking-[-0.03em] outline-none placeholder:font-semibold placeholder:text-[#5a6b7e] focus:border-[#1466d8]" /></label>
              <ToJobs />
            </div>
          </div>
          <div data-slot="front" className={`order-first h-[46svh] wide:order-none ${slot} wide:h-[80svh]`} />
        </div>
      </section>

      <section data-nav={perks.title} className="relative">
        <div aria-hidden className={`${wash} bg-[#1466d8]`} />
        <div className="relative z-20 mx-auto grid max-w-[1700px] gap-x-16 px-5 py-20 text-white sm:px-10 wide:grid-cols-[1.35fr_1fr] wide:py-32 xl:px-16">
          <div>
            <h2 className={`text-[clamp(2.8rem,6.6vw,7.4rem)] ${huge}`}>{perks.title}</h2>
            <p className="mt-6 max-w-[34rem] text-lg font-medium xl:text-xl">{perks.text}</p>
            <ul className="mt-10 wide:mt-24">
              {benefits.map((b) => (
                <li key={b.title} data-perk className="flex flex-col justify-center py-8 wide:min-h-[44svh]">
                  <h3 className="text-[clamp(2rem,4.3vw,4.8rem)] font-extrabold leading-none tracking-[-0.055em]">{b.title}</h3>
                  <p className="mt-4 max-w-[30rem] text-lg font-medium text-[#dcebff] xl:text-2xl xl:leading-snug">{b.text}</p>
                </li>
              ))}
            </ul>
          </div>
          <div data-slot="back" className={`order-first h-[52svh] wide:order-none wide:h-auto ${slot}`} />
        </div>
      </section>

      <section data-nav={culture.label} className="relative">
        <div aria-hidden className={`${wash} bg-[#ff7a1a]`} />
        <div className="relative z-20 mx-auto grid max-w-[1700px] gap-x-16 gap-y-10 px-5 py-20 sm:px-10 wide:min-h-svh wide:grid-cols-[1.35fr_1fr] wide:items-center wide:py-28 xl:px-16">
          <div>
            <p className="font-bold">{culture.label}</p>
            <h2 className={`mt-3 text-[clamp(2.6rem,5.6vw,6.2rem)] ${huge}`}>{culture.title}</h2>
            <p className="mt-6 max-w-[42rem] text-lg font-medium leading-relaxed xl:text-xl xl:leading-relaxed">{culture.text}</p>
            <ul className="mt-6 grid gap-x-8 gap-y-2 text-lg font-bold sm:grid-cols-2 xl:text-xl">{culture.points.map((x) => <li key={x}>{x}</li>)}</ul>
            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-[repeat(4,auto)] sm:justify-between lg:max-w-[52rem]">{stats.map(([n, l]) => <div key={l} className="flex flex-col-reverse"><dt className="font-bold">{l}</dt><dd className="text-[clamp(2.6rem,4.2vw,5rem)] font-extrabold leading-none tracking-[-0.06em] text-white [text-shadow:0_2px_0_#c24e00]">{n}</dd></div>)}</dl>
          </div>
          <div data-slot="front" className={`hidden wide:block wide:h-[80svh] ${slot}`} />
        </div>
      </section>

      <section id="openings" data-nav={openings.label} className="relative scroll-mt-10">
        <div aria-hidden className={`${wash} bg-[linear-gradient(to_bottom,rgb(255_255_255/0.94)_88%,transparent)] wide:bg-[linear-gradient(to_right,rgb(255_255_255/0.96)_56%,rgb(255_255_255/0.15))]`} />
        <div className="relative z-20 mx-auto grid max-w-[1700px] gap-x-16 px-5 py-20 sm:px-10 wide:grid-cols-[1.7fr_1fr] wide:py-28 xl:px-16">
          <div>
            <h2 className={`text-[clamp(2.8rem,6vw,6.8rem)] ${huge}`}>{openings.title}</h2>
            <p className="mt-5 text-lg font-medium xl:text-xl">{openings.text}</p>
            <ul className="mt-10">
              {jobs.map((j, i) => (
                <li key={j.id} onPointerEnter={() => pick(i)} onFocus={() => pick(i)} data-on={job === i} className="relative flex flex-wrap items-center justify-between gap-4 rounded-[2rem] px-1 py-5 transition-[background-color] duration-300 wide:data-[on=true]:bg-[#ffe3cd] wide:-mx-7 wide:px-7">
                  <div><h3 className="text-[clamp(1.7rem,3vw,3.2rem)] font-extrabold leading-none tracking-[-0.05em]">{j.title}</h3><p className="mt-2 text-lg font-medium">{j.department}, {j.location}. {j.type}, {j.experience}</p></div>
                  <Apply id={j.id} title={j.title} />
                </li>
              ))}
            </ul>
            <div className="mt-10"><NoFit /></div>
          </div>
          <div data-slot="front" className={`hidden wide:block ${slot}`} />
        </div>
      </section>
    </div>
  )
}
