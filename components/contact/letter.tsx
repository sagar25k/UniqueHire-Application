"use client"

import { useEffect, useRef } from "react"
import { mountScene } from "@/lib/mount-scene"
import { huge } from "@/lib/look"
import { locations, telHref } from "@/lib/site"
import { channels, infoText, intro, mailAbout } from "./content"
import { LetterForm } from "./letter-form"
import { useContactForm } from "./use-contact-form"

/** The contact page: a letter is written on 3D paper, put into an envelope, sealed and posted. */
export function ContactLetter() {
  const form = useContactForm(), { posted, status } = form
  const desk = useRef<HTMLDivElement>(null), paper = useRef<HTMLDivElement>(null), slot = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null), quill = useRef<HTMLImageElement>(null)
  const post = useRef<HTMLDivElement>(null), cells = useRef<HTMLUListElement>(null)
  const scene = useRef<{ send: () => void }>(null)

  useEffect(() => {
    const parts = { paper: paper.current!, slot: slot.current!, button: button.current!, quill: quill.current! }
    const box = post.current!, list = [...cells.current!.querySelectorAll<HTMLElement>("[data-city]")]
    let wait: ReturnType<typeof setTimeout>, endMail = () => {}
    // the other envelopes are made while the visitor reads, or at once when their section is already on screen
    const make = () => { clearTimeout(wait); eye.disconnect(); endMail = mountScene(box, async (canvas) => (await import("./mail-scene")).startMail(canvas, list)) }
    const eye = new IntersectionObserver((seen) => { if (seen.some((e) => e.isIntersecting)) make() })
    const next = () => { wait = setTimeout(make, 1500); eye.observe(box) }
    const endLetter = mountScene(desk.current!, async (canvas) => (await import("./letter-scene")).startLetter(canvas, parts), { ready: (s) => { scene.current = s; next() }, failed: next })
    return () => { clearTimeout(wait); eye.disconnect(); scene.current = null; endLetter(); endMail() }
  }, [])
  useEffect(() => { if (posted) scene.current?.send() }, [posted])

  return (
    <div className="text-[#06264a]">
      <section data-nav="Send Us a Message" className="relative overflow-clip">
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(255_255_255/0.92),rgb(255_255_255/0.6))] lg:bg-[linear-gradient(to_right,rgb(255_255_255/0.95)_34%,rgb(255_255_255/0.15)_75%)]" />
        <div ref={desk} aria-hidden className="absolute inset-0" />
        <div className="relative mx-auto grid max-w-[1800px] grid-cols-1 gap-x-14 px-4 pb-20 pt-28 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.22fr)] lg:pb-24 lg:pt-28 xl:gap-x-24 xl:px-16">
          <div className="flex flex-col px-2">
            <p className="font-semibold text-brand-orange-ink">Get In Touch</p>
            <h1 className={`mt-2 text-[clamp(2.9rem,5.6vw,6.4rem)] ${huge}`}>Let&apos;s Start a Conversation</h1>
            <p className="mt-6 max-w-[36rem] text-lg font-medium leading-relaxed xl:text-xl xl:leading-relaxed">{intro}</p>
            <div ref={slot} className="mx-auto mt-[calc(min(27vw,22rem)*0.44+2rem)] hidden aspect-[1.5] w-[min(27vw,22rem)] lg:block" />
          </div>
          <div className="relative mt-12 lg:mt-0">
            <LetterForm form={form} paper={paper} button={button} />
            {/* stands where the paper was, while the letter is on its way */}
            <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 peer-data-[away=yes]:opacity-100 peer-data-[away=yes]:transition-opacity peer-data-[away=yes]:delay-1000 peer-data-[away=yes]:duration-500">
              {(status === "success" || status === "mailto") && (
                <div className="rounded-[2.5rem] bg-white p-8 text-center sm:p-12">
                  <p className={`text-[clamp(2.4rem,4.6vw,5rem)] ${huge}`}>{status === "success" ? "Message Sent!" : "Almost there"}</p>
                  <p className="mx-auto mt-4 max-w-[26rem] text-lg font-medium">{status === "success" ? "Thanks! We've received your message and will reply within 24 hours." : "Your message is ready in your email app: press send there to finish."}</p>
                </div>
              )}
            </div>
          </div>
        </div>
        <img ref={quill} src="/images/pen.webp" alt="" className="max-w-none will-change-transform pointer-events-none absolute left-[-9.5rem] top-[-17.1rem] h-[19rem] w-[19rem] opacity-0 sm:left-[-15rem] sm:top-[-27.1rem] sm:h-[30rem] sm:w-[30rem]" />
      </section>

      <section data-nav="Contact Information" className="bg-[#1466d8] text-white">
        <div className="mx-auto grid max-w-[1700px] gap-x-16 gap-y-10 px-6 py-20 sm:px-10 lg:grid-cols-[1fr_1.6fr] lg:px-16 lg:py-28">
          <div><h2 className={`text-[clamp(2.4rem,4.6vw,5rem)] ${huge}`}>Contact Information</h2><p className="mt-5 text-lg font-medium">{infoText}</p></div>
          <dl className="grid gap-9">
            {channels.map((c) => <div key={c.title}><dt className="text-lg font-semibold text-[#cfe4ff]">{c.title}</dt><dd className="mt-1 text-[clamp(1.35rem,3.1vw,3.4rem)] font-extrabold leading-tight tracking-[-0.045em]">{c.href ? <a href={c.href} className="underline decoration-[#ff7a1a] decoration-4 underline-offset-8 hover:decoration-white">{c.text}</a> : c.text}</dd></div>)}
          </dl>
        </div>
      </section>

      <section data-nav="Global Locations" className="relative overflow-clip py-24 lg:py-32">
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(255_255_255/0.94)_88%,transparent)]" />
        <div ref={post} aria-hidden className="absolute inset-0" />
        <div className="relative mx-auto max-w-[1640px] px-4 sm:px-10">
          <div className="text-center"><p className="font-semibold text-brand-orange-ink">Where We Are</p><h2 className={`mt-2 text-[clamp(2.7rem,7.4vw,8rem)] ${huge}`}>Global Locations</h2></div>
          <ul ref={cells} className="mt-12 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-x-16">
            {locations.map((l) => (
              <li key={l.city} className="text-center">
                <a href={mailAbout(l.city)} data-city={l.city} data-country={l.country} aria-label={`Email us about ${l.city}`} className="block aspect-[1.2] rounded-3xl outline-offset-4 outline-[#1466d8]" />
                <h3 className="mt-3 text-3xl font-extrabold tracking-[-0.045em] lg:text-4xl">{l.city}{l.country && <span className="font-semibold tracking-[-0.03em]">, {l.country}</span>}</h3>
                {l.address && <p className="mt-1">{l.address}</p>}
                {l.phone && <a href={telHref(l.phone)} className="mt-1 block underline">{l.phone}</a>}
                <a href={mailAbout(l.city)} aria-label={`Email us about ${l.city}`} tabIndex={-1} className="inline-block py-2 text-lg font-bold underline decoration-[#ff7a1a] decoration-[3px] underline-offset-4">Email us</a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
