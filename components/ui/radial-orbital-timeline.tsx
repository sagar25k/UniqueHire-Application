"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useReducedMotion } from "@/lib/use-reduced-motion";

interface TimelineItem {
  id: number;
  title: string;
  content: string;
  icon: React.ComponentType<{ size?: number | string }>;
  relatedIds: number[];
  energy: number;
}

interface RadialOrbitalTimelineProps {
  timelineData: TimelineItem[];
}

const RADIUS = 200;
const TOP_ANGLE = 270;
/** degrees either side of the top within which a passing node opens itself */
const AUTO_EXPAND_RANGE = 15;

export default function RadialOrbitalTimeline({ timelineData }: RadialOrbitalTimelineProps) {
  const [rotationAngle, setRotationAngle] = useState(0);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(orbitRef);
  const reduce = useReducedMotion();

  const autoRotate = selectedId === null && !reduce;
  const total = timelineData.length;
  const baseAngle = (index: number) => (index / total) * 360;

  useEffect(() => {
    if (!autoRotate || !isInView) return;
    const timer = setInterval(() => {
      setRotationAngle((prev) => Number(((prev + 0.2) % 360).toFixed(3)));
    }, 16);
    return () => clearInterval(timer);
  }, [autoRotate, isInView]);

  // While rotating, the node passing the top is the one that is open.
  const autoExpandedId = autoRotate
    ? timelineData.find((_, index) => {
        const diff = Math.abs(((baseAngle(index) + rotationAngle) % 360) - TOP_ANGLE);
        return Math.min(diff, 360 - diff) <= AUTO_EXPAND_RANGE;
      })?.id
    : undefined;
  const expandedId = selectedId ?? autoExpandedId;
  const relatedIds = timelineData.find((item) => item.id === selectedId)?.relatedIds ?? [];

  const toggleItem = (id: number, index: number) => {
    if (selectedId === id) {
      setSelectedId(null);
      return;
    }
    setSelectedId(id);
    setRotationAngle((TOP_ANGLE - baseAngle(index) + 360) % 360);
  };

  return (
    <>
      {/* The orbit needs about 700px of width, so small screens get a plain list */}
      <ul className="space-y-4 md:hidden">
        {timelineData.map(({ id, title, content, icon: Icon }) => (
          <li key={id} className="flex gap-4 rounded-2xl border bg-card p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#043b73] text-white">
              <Icon size={16} />
            </div>
            <div>
              <h3 className="font-semibold text-[#043b73]">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{content}</p>
            </div>
          </li>
        ))}
      </ul>

      <div
        ref={orbitRef}
        className="relative mx-auto hidden h-[600px] w-full max-w-4xl items-center justify-center overflow-hidden md:flex"
      >
        <div
          aria-hidden
          className="absolute w-16 h-16 rounded-full bg-gradient-to-br from-[#043b73] to-[#FF6B00] animate-pulse flex items-center justify-center z-10 shadow-lg shadow-[#043b73]/20"
        >
          <div className="absolute w-20 h-20 rounded-full border border-[#043b73]/30 animate-ping opacity-70" />
          <div
            className="absolute w-24 h-24 rounded-full border border-[#FF6B00]/30 animate-ping opacity-50"
            style={{ animationDelay: "0.5s" }}
          />
          <div className="w-8 h-8 rounded-full bg-background backdrop-blur-md shadow-sm" />
        </div>

        <div aria-hidden className="absolute w-96 h-96 rounded-full border border-border/60" />

        {timelineData.map((item, index) => {
          const radian = (((baseAngle(index) + rotationAngle) % 360) * Math.PI) / 180;
          const isExpanded = expandedId === item.id;
          const isRelated = relatedIds.includes(item.id);
          const glow = item.energy * 0.5 + 40;
          const Icon = item.icon;

          return (
            <div
              key={item.id}
              className={`absolute ${autoRotate ? "transition-none" : "transition-all duration-700 ease-in-out"}`}
              style={{
                transform: `translate(${(RADIUS * Math.cos(radian)).toFixed(3)}px, ${(RADIUS * Math.sin(radian)).toFixed(3)}px)`,
                zIndex: isExpanded ? 200 : Math.round(100 + 50 * Math.cos(radian)),
                opacity: isExpanded ? 1 : Number((0.8 + 0.1 * (1 + Math.sin(radian))).toFixed(3)),
              }}
            >
              <div
                aria-hidden
                className={`pointer-events-none absolute rounded-full ${isRelated ? "animate-pulse duration-1000" : ""}`}
                style={{
                  background:
                    "radial-gradient(circle, rgba(11,94,215,0.15) 0%, rgba(11,94,215,0) 70%)",
                  width: glow,
                  height: glow,
                  left: -(glow - 40) / 2,
                  top: -(glow - 40) / 2,
                }}
              />

              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() => toggleItem(item.id, index)}
                className="relative block cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#043b73] focus-visible:ring-offset-4"
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                    isExpanded
                      ? "scale-150 border-[#043b73] bg-[#043b73] text-white shadow-lg shadow-[#043b73]/20"
                      : isRelated
                        ? "animate-pulse border-[#FF6B00] bg-[#043b73]/10 text-[#043b73]"
                        : "border-border bg-card text-foreground hover:border-[#043b73]/50"
                  }`}
                >
                  <Icon size={16} />
                </span>
                <span
                  className={`absolute top-12 left-1/2 -translate-x-1/2 whitespace-nowrap text-center text-xs font-semibold tracking-wider transition-all duration-300 ${
                    isExpanded ? "scale-125 text-[#043b73]" : "text-foreground"
                  }`}
                >
                  {item.title}
                </span>
              </button>

              {isExpanded && (
                <Card className="absolute top-20 left-1/2 -translate-x-1/2 w-72 bg-card/95 backdrop-blur-lg border border-[#043b73]/20 shadow-xl shadow-black/5 overflow-visible z-50">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-px h-3 bg-[#043b73]/50" />
                  <CardHeader className="pb-2 text-center">
                    <CardTitle className="text-lg mt-2 text-[#043b73]">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground text-center leading-relaxed">
                    <p>{item.content}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
