import { gear, Guy, NAVY, ORANGE, SKY, WHITE } from "./shapes"
import styles from "./about.module.css"

const word = "relative block text-center text-[15.5vw] font-extrabold leading-none tracking-[-0.06em] lg:text-[min(7.6vw,8.6rem)]"

/** Technology and talent slide together and are joined by the "&". */
export function Opening() {
  return (
    <section className="overflow-hidden px-4 pb-20 pt-32 text-[#06264a] sm:px-8 lg:pb-28 lg:pt-36">
      <div className="mx-auto max-w-[1500px]">
        <div className="soft-glow mx-auto w-fit max-w-full text-center">
          <p className="font-semibold text-brand-orange-ink">About UniqueHire</p>
          <h1 className="mt-2 text-[clamp(1.9rem,4.6vw,4.8rem)] font-extrabold leading-[1.02] tracking-[-0.05em]">
            Transforming Businesses Through<span className="sr-only"> Technology & Talent</span>
          </h1>
        </div>

        <div aria-hidden className="relative mt-[21vw] flex flex-col gap-[17vw] lg:mt-[clamp(6rem,8.6vw,9.5rem)] lg:flex-row lg:gap-0">
          <div className={`relative lg:w-[58%] ${styles.fromLeft}`}>
            <svg viewBox="0 0 800 150" className="absolute inset-x-[7%] bottom-[calc(100%-1px)] w-[86%] overflow-visible">
              {[[150, 85, 90, 12, ORANGE], [325, 40, 66, 9, NAVY], [520, 90, 104, 14, SKY], [686, 48, 62, 9, ORANGE]].map(([x, y, r, n, c], i) => (
                <g key={i} transform={`translate(${x} ${150 - Number(y) / 3})`}>
                  <g className={i % 2 ? styles.back : styles.turn}><path d={gear(Number(n), Number(r), Number(r) * 0.8)} fill={String(c)} /><circle r={Number(r) * 0.42} fill={WHITE} /></g>
                </g>
              ))}
            </svg>
            <span className="relative block rounded-full bg-[#1466d8] py-[6vw] text-white lg:py-[min(3.6vw,4rem)] lg:pr-[5%]"><span className={word}>Technology</span></span>
          </div>
          <div className={`relative lg:-ml-[1.2%] lg:w-[43.2%] ${styles.fromRight}`}>
            <svg viewBox="0 0 600 120" className="absolute inset-x-[10%] bottom-[calc(100%-4px)] w-[80%] overflow-hidden">
              {[70, 160, 250, 345, 440, 530].map((x, i) => (
                <g key={x} className={i === 2 || i === 3 ? "max-lg:hidden" : ""} transform={`translate(${x} ${i % 2 ? 128 : 142})`}><g className={styles.peek} style={{ animationDelay: `${-i * 0.9}s` }}><Guy body={[NAVY, "#1466d8", NAVY, ORANGE, "#1466d8", NAVY][i]} /></g></g>
              ))}
            </svg>
            <span className="relative block rounded-full bg-[#ff7a1a] py-[6vw] lg:py-[min(3.6vw,4rem)] lg:pl-[4%]"><span className={word}>Talent</span></span>
          </div>
          <span className={`absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 lg:left-[57.4%] ${styles.join}`}>
            <span className={`grid h-[17vw] w-[17vw] place-items-center rounded-full bg-white text-[10vw] font-extrabold leading-none shadow-[0_18px_40px_-14px_rgb(6_38_74/0.55)] lg:h-[min(7.4vw,8.4rem)] lg:w-[min(7.4vw,8.4rem)] lg:text-[min(4.6vw,5.2rem)] ${styles.nod}`}>&</span>
          </span>
        </div>

        <p className="soft-glow mx-auto mt-14 max-w-3xl text-balance text-center text-lg font-medium leading-relaxed lg:mt-16 lg:text-xl">
          UniqueHire is a digital transformation IT consulting & services company established in 2014 by recruitment leaders with strong corporate and consulting experience.
        </p>
      </div>
    </section>
  )
}
