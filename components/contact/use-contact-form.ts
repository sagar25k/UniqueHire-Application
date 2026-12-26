"use client"

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { jobs } from "@/lib/jobs"
import { contactEmail } from "@/lib/site"

const WEB3FORMS_ACCESS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY

const emptyForm = { name: "", email: "", company: "", phone: "", subject: "", message: "" }
export type Letter = typeof emptyForm

/** Subject for visitors arriving from a careers link (/contact?job=<id>). */
function getApplicationSubject(search: string) {
  const id = new URLSearchParams(search).get("job")
  if (id === "general") return "General application"
  const job = jobs.find((j) => String(j.id) === id)
  return job ? `Application: ${job.title} (${job.location})` : null
}

/** What the visitor writes, and sending it. */
export function useContactForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "mailto" | "error">("idle")
  const [error, setError] = useState("")
  const [data, setData] = useState(emptyForm)
  const [posted, setPosted] = useState(0)
  const [isApplication, setIsApplication] = useState(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(() => {
    // Read after mount so the page itself stays statically prerendered
    const subject = getApplicationSubject(window.location.search)
    if (subject) {
      setIsApplication(true)
      setData((prev) => ({ ...prev, subject }))
    }
    const running = timers.current
    return () => running.forEach(clearTimeout)
  }, [])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // Honeypot: people never see this field, so a ticked box means a bot
    const botcheck = new FormData(e.currentTarget).get("botcheck") !== null

    if (!WEB3FORMS_ACCESS_KEY) {
      // No form service configured: hand the message to the visitor's email app
      const body = [data.message, "", data.name, data.email, data.company, data.phone].join("\n").trim()
      window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(body)}`
      setStatus("mailto")
      setPosted((n) => n + 1)
      return
    }

    setStatus("submitting")
    setError("")
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, access_key: WEB3FORMS_ACCESS_KEY, subject: `New enquiry: ${data.subject}`, from_name: data.name, botcheck }),
      })
      const answer = await res.json()
      if (res.ok && answer.success) {
        setStatus("success")
        setPosted((n) => n + 1)
        // the words are first copied on the 3D letter, and the thanks stay until it has flown away
        timers.current.push(setTimeout(() => setData(emptyForm), 1200), setTimeout(() => setStatus("idle"), 6500))
      } else {
        setStatus("error")
        setError(answer.message || "Something went wrong. Please try again.")
      }
    } catch {
      setStatus("error")
      setError("Network error. Please check your connection and try again.")
    }
  }

  const change = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  return { data, status, error, isApplication, submit, change, posted }
}
export type ContactForm = ReturnType<typeof useContactForm>
