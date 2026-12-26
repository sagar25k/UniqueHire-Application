import Link from "next/link"
import { ArrowDown, ArrowRight } from "lucide-react"
import { hero } from "./content"

const pill = "group inline-flex h-14 w-fit items-center gap-3 rounded-full px-7 text-lg font-bold transition-transform hover:scale-105"

export const ToJobs = () => <a href="#openings" className={`${pill} bg-[#06264a] text-white`}>{hero.action}<ArrowDown className="h-5 w-5 transition-transform group-hover:translate-y-1" /></a>

export const Apply = ({ id, title }: { id: number; title: string }) => (
  <Link href={`/contact?job=${id}`} aria-label={`Apply now: ${title}`} className={`${pill} bg-[#06264a] text-white`}>Apply Now<ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" /></Link>
)

export const NoFit = () => (
  <p className="text-lg font-medium">Don&apos;t see a role that fits? <Link href="/contact?job=general" className="font-bold underline decoration-[#ff7a1a] decoration-[3px] underline-offset-4">Send us your resume</Link> and we&apos;ll keep you in mind for future opportunities.</p>
)
