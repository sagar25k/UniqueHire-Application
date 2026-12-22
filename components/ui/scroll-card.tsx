"use client";

import { ReactLenis } from "lenis/react";
import { useEffect, useRef, useState, forwardRef } from "react";
import { useInView } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import type { LucideIcon } from "lucide-react";

export interface ScrollCardData {
  title: string;
  description: string;
  color: string;
  rotation: string;
  value?: string | number;
  suffix?: string;
  isYear?: boolean;
  icon?: LucideIcon;
}

export interface ScrollCardLayoutProps {
  cards: ScrollCardData[];
}

const COUNT_DURATION = 2000;

/** Counts up from 0 the first time it scrolls into view. */
function AnimatedCounter({ value }: { value: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!isInView) return;
    let raf = 0;
    let start: number | null = null;
    const tick = (now: number) => {
      start ??= now;
      const progress = reduce ? 1 : Math.min((now - start) / COUNT_DURATION, 1);
      setCount(Math.round(value * progress));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isInView, reduce, value]);

  return <span ref={ref} className="tabular-nums">{count}</span>;
}

const ScrollCardLayout = forwardRef<HTMLElement, ScrollCardLayoutProps>(   
  ({ cards }, ref) => {
    return (
      <ReactLenis root>
        <section className="text-foreground w-full py-16" ref={ref}>
          <div className="flex flex-col lg:flex-row justify-between px-4 lg:px-16 gap-12">
            {/* The sticky Cards */}
            <div className="grid gap-4 w-full lg:w-1/2">
              {cards.map((card, i) => (
                <figure key={i} className="sticky top-10 lg:top-[20vh] h-[80vh] lg:h-screen grid place-content-start lg:place-content-center">
                  <article
                    className={`h-[400px] w-full max-w-[30rem] rounded-3xl ${card.rotation} p-8 lg:p-12 border shadow-2xl relative overflow-hidden backdrop-blur-md`}
                    style={{ backgroundColor: card.color }}
                  >
                    {card.icon && (
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 mb-6 drop-shadow-sm">
                        <card.icon className="h-8 w-8 text-white/90" />
                      </div>
                    )}

                    <div className="text-center mt-4">
                      {card.value && (
                        <p className="text-6xl font-bold text-white drop-shadow-sm">
                          {typeof card.value === "number" && !card.isYear ? (
                            <AnimatedCounter value={card.value} />
                          ) : (
                            card.value
                          )}
                          {card.suffix}
                        </p>
                      )}
                      <h3 className="text-3xl font-bold text-white mt-4 drop-shadow-sm">{card.title}</h3>
                      <p className="mt-3 text-lg text-white font-medium leading-relaxed drop-shadow-sm bg-black/10 p-4 rounded-xl">
                        {card.description}
                      </p>
                    </div>

                    {/* Glossy overlay */}
                    <div className="absolute top-0 right-0 left-0 h-[40%] bg-gradient-to-b from-white/30 to-transparent pointer-events-none rounded-t-3xl" />
                  </article>
                </figure>
              ))}
            </div>

            {/* The sticky right side context */}
            <div className="hidden lg:grid sticky top-[20vh] h-screen place-content-center w-1/2 pl-16">
              <span className="text-sm font-medium uppercase tracking-wider text-brand-orange-ink mb-4">
                Our Impact
              </span>
              <h2 className="text-4xl lg:text-5xl lg:px-0 font-bold tracking-tight leading-[1.2] text-foreground text-balance">
                Numbers That Speak <br />
                <span className="text-muted-foreground mt-4 block text-3xl font-medium tracking-normal text-balance">
                  A decade of excellence in digital transformation.
                </span>
              </h2>
            </div>
          </div>
        </section>
      </ReactLenis>
    );
  }
);

ScrollCardLayout.displayName = "ScrollCardLayout";

export default ScrollCardLayout;
