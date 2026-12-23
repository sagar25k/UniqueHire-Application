import Image from "next/image"
import { cn } from "@/lib/utils"
import styles from "./loading-screen.module.css"

/** How long the fade-out in the stylesheet takes. */
export const LOADER_FADE_MS = 400

export function LoadingScreen({ leaving }: { leaving: boolean }) {
  return (
    <div
      data-loading-screen
      className={cn(
        "fixed inset-0 z-[9999] flex items-center justify-center bg-background",
        styles.screen,
        leaving && styles.leaving
      )}
    >
      <div className="flex flex-col items-center gap-8">
        <div className={cn("relative", styles.logoIn)}>
          <div className={styles.breathe}>
            {/* Glow behind the logo */}
            <div className={cn("absolute inset-0 blur-2xl", styles.glow)}>
              <div className="h-full w-full bg-gradient-to-r from-[#043b73] to-[#FF6B00] opacity-50" />
            </div>
            <Image
              src="/images/logo.png"
              alt="UniqueHire"
              width={240}
              height={64}
              className="relative h-16 w-auto"
              priority
              loading="eager"
              style={{ width: "auto", height: "64px" }}
            />
          </div>
        </div>

        <p className={cn("text-sm text-muted-foreground", styles.tagline)}>
          Empowering Digital Transformation
        </p>

        {/* Loading bar */}
        <div className={cn("h-1 w-48 overflow-hidden rounded-full bg-muted", styles.track)}>
          <div className={cn("h-full bg-gradient-to-r from-[#043b73] to-[#FF6B00]", styles.bar)} />
        </div>

        {/* Orbiting dots */}
        <div className={cn("absolute", styles.orbit)}>
          <div className="relative h-40 w-40">
            <div className={cn("absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-[#043b73]", styles.dot)} />
            <div
              className={cn("absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#FF6B00]", styles.dot)}
              style={{ animationDelay: "0.5s" }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
