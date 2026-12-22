"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

interface FlippingCardProps {
  className?: string;
  height?: number | string;
  width?: number | string;
  frontContent?: React.ReactNode;
  backContent?: React.ReactNode;
}

export function FlippingCard({
  className,
  frontContent,
  backContent,
  height = 300,
  width = "100%",
}: FlippingCardProps) {
  const [flipped, setFlipped] = useState(false);

  // Tailwind only applies hover styles on devices that can hover, so on touch
  // screens a tap flips the card. Taps on a link must still follow it.
  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" || (e.target as Element).closest("a")) return;
    setFlipped((prev) => !prev);
  };

  return (
    <div
      onPointerUp={handlePointerUp}
      className="group/flipping-card [perspective:1000px] w-full"
      style={
        {
          "--height": typeof height === "number" ? `${height}px` : height,
          "--width": typeof width === "number" ? `${width}px` : width,
        } as React.CSSProperties
      }
    >
      <div
        className={cn(
          "relative rounded-xl border border-neutral-200 bg-white shadow-lg transition-all duration-700 [transform-style:preserve-3d] group-hover/flipping-card:[transform:rotateY(180deg)] group-has-[:focus-visible]/flipping-card:[transform:rotateY(180deg)] dark:border-white/10 dark:bg-background",
          "h-[var(--height)] w-[var(--width)]",
          flipped && "[transform:rotateY(180deg)]",
          className
        )}
      >
        {/* Front Face */}
        <div className="absolute inset-0 h-full w-full rounded-[inherit] bg-white text-neutral-950 [transform-style:preserve-3d] [backface-visibility:hidden] [transform:rotateY(0deg)] dark:bg-background dark:text-foreground">
          <div className="[transform:translateZ(70px)_scale(.93)] h-full w-full">
            {frontContent}
          </div>
        </div>
        {/* Back Face */}
        <div className="absolute inset-0 h-full w-full rounded-[inherit] bg-white text-neutral-950 [transform-style:preserve-3d] [backface-visibility:hidden] [transform:rotateY(180deg)] dark:bg-background dark:text-foreground">
          <div className="[transform:translateZ(70px)_scale(.93)] h-full w-full">
            {backContent}
          </div>
        </div>
      </div>
    </div>
  );
}
