import type { CSSProperties, Ref } from "react"
import { contactEmail } from "@/lib/site"
import type { ContactForm, Letter } from "./use-contact-form"
import { formText } from "./content"

const fields = {
  name: { label: "Full Name", need: true, auto: "name", max: 100, type: "text" },
  company: { label: "Company", need: false, auto: "organization", max: 150, type: "text" },
  subject: { label: "Subject", need: true, auto: undefined, max: 150, type: "text" },
  email: { label: "Email Address", need: true, auto: "email", max: 254, type: "email" },
  phone: { label: "Phone Number", need: false, auto: "tel", max: 30, type: "tel" },
} as const

/** The message form as a letter: sentences with blanks, written straight on the paper. */
export function LetterForm({ form, paper, button }: { form: ContactForm; paper: Ref<HTMLDivElement>; button: Ref<HTMLButtonElement> }) {
  const { data, status, error, change } = form
  const blank = (id: Exclude<keyof Letter, "message">) => {
    const f = fields[id], hint = f.label + (f.need ? " *" : "")
    return (
      <>
        <label htmlFor={id} className="sr-only">{f.label}{f.need && " (required)"}</label>
        <input suppressHydrationWarning id={id} name={id} type={f.type} autoComplete={f.auto} maxLength={f.max} required={f.need} placeholder={hint} value={data[id]} onChange={change}
          style={{ width: `${Math.max(data[id].length, hint.length) * 0.6 + 0.9}em` }}
          className="h-[1.5em] max-w-full border-b-[3px] border-[#ff7a1a] bg-[#ff7a1a]/10 px-[0.3em] font-extrabold tracking-[-0.03em] text-[#1257bb] outline-none transition-colors placeholder:font-semibold placeholder:text-[#5d6f84] hover:bg-[#ff7a1a]/20 focus:border-[#1466d8] focus:bg-[#1466d8]/10" />
      </>
    )
  }
  return (
    <div ref={paper} className="relative bg-[#fffdf9] peer px-6 pb-8 pt-11 shadow-2xl transition-opacity duration-150 data-[away=yes]:pointer-events-none data-[away=yes]:opacity-0 data-[live]:bg-transparent data-[live]:shadow-none sm:px-14 sm:pb-9 sm:pt-12 xl:px-20">
      <h2 className="text-[clamp(2.2rem,3.4vw,4rem)] font-extrabold leading-[0.95] tracking-[-0.055em]">Send Us a Message</h2>
      <p className="mt-3 font-medium sm:text-lg">{formText}</p>
      <form onSubmit={form.submit} className="mt-6 text-[1.2rem] font-semibold leading-[2] tracking-[-0.02em] sm:mt-6 sm:text-[1.45rem]">
        <input suppressHydrationWarning type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <p>Hello UniqueHire,</p>
        <p>my name is {blank("name")} from {blank("company")} and I am writing to you about {blank("subject")}</p>
        <label htmlFor="message" className="sr-only">Message (required)</label>
        <textarea suppressHydrationWarning id="message" name="message" rows={4} maxLength={5000} required value={data.message} onChange={change}
          style={{ "--row": "1.75em" } as CSSProperties}
          className="mt-2 block w-full resize-none bg-[repeating-linear-gradient(transparent_0_calc(var(--row)-2px),#b9d3f0_calc(var(--row)-2px)_var(--row))] bg-local leading-[var(--row)] outline-none transition-colors placeholder:text-[#5d6f84] focus:bg-[#1466d8]/5"
          placeholder={form.isApplication ? "Tell us about yourself and paste a link to your resume (Google Drive, LinkedIn...) *" : "Tell us about your project or requirements... *"} />
        <p className="mt-2">Write back to {blank("email")} or call {blank("phone")}</p>
        <div className="mt-2 flex items-end justify-between gap-5">
          <div className="min-w-0 pb-3 leading-tight">
            <p>Kind regards,</p>
            <p aria-hidden className="mt-2 min-h-[1.2em] truncate text-[1.6em] font-extrabold tracking-[-0.05em] text-[#1257bb]">{data.name}</p>
          </div>
          <button suppressHydrationWarning ref={button} data-noprint="" type="submit" disabled={status === "submitting" || status === "success"} className="grid h-36 w-36 shrink-0 cursor-pointer place-items-center rounded-full bg-[#ff6d0a] text-lg font-extrabold leading-[1.05] tracking-[-0.03em] text-[#06264a] outline-offset-8 outline-[#1466d8] disabled:cursor-default sm:h-40 sm:w-40 sm:text-2xl [[data-live]_&]:bg-transparent">
            <span className="w-min">{status === "submitting" ? "Sending..." : status === "success" ? "Message Sent!" : "Send Message"}</span>
          </button>
        </div>
        <div data-noprint="" aria-live="polite" role="status" className="mt-4 text-base font-semibold leading-relaxed tracking-normal empty:hidden">
          {status === "success" && <p>Thanks! We&apos;ve received your message and will reply within 24 hours.</p>}
          {status === "mailto" && <p>Your message is ready in your email app: press send there to finish. If nothing opened, write to us at <a href={`mailto:${contactEmail}`} className="underline">{contactEmail}</a>.</p>}
          {status === "error" && <p className="text-red-700">{error}</p>}
        </div>
      </form>
    </div>
  )
}
