import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Page Not Found" }

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 pt-32 pb-24 text-center">
        <p className="text-6xl font-bold text-[#043b73]">404</p>
        <h1 className="mt-4 text-3xl font-bold sm:text-4xl">Page not found</h1>
        <p className="mt-4 max-w-md text-muted-foreground">
          The page you are looking for does not exist or has moved.
        </p>
        <Button asChild size="lg" className="mt-8 bg-[#043b73] text-white hover:bg-[#043b73]/90">
          <Link href="/">Back to Home</Link>
        </Button>
      </main>
      <Footer />
    </>
  )
}
