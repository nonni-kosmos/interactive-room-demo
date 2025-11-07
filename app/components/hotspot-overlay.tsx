// app/components/HotspotOverlay.tsx
"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Pt = [number, number];

export type Hotspot = {
  id: string;
  title: string;
  description?: string;
  points: Pt[];
};

export function HotspotOverlay({
  natW,
  natH,
  hotspots,
}: {
  natW: number;
  natH: number;
  hotspots: Hotspot[];
}) {
  const [activeId, setActiveId] = useState<string | null>(null);

  // Tooltip anchors (centroids)
  const anchorsPct = useMemo(() => {
    const toPct = (p: Pt): [number, number] => [
      (p[0] / natW) * 100,
      (p[1] / natH) * 100,
    ];
    const out: Record<string, [number, number]> = {};
    hotspots.forEach((h) => {
      const n = h.points.length;
      const sx = h.points.reduce((a, p) => a + p[0], 0);
      const sy = h.points.reduce((a, p) => a + p[1], 0);
      out[h.id] = toPct([sx / n, sy / n]);
    });
    return out;
  }, [hotspots, natW, natH]);

  return (
    <>
      <svg
        viewBox={`0 0 ${natW} ${natH}`}
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 h-full w-full pointer-events-none"
      >
        <defs>
          {/* gradient for fancy dim */}
          <linearGradient id="dimGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(0,0,0,0.05)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.28)" />
          </linearGradient>
        </defs>

        {hotspots.map((h) => (
          <motion.polygon
            key={h.id}
            points={h.points.map(([x, y]) => `${x},${y}`).join(" ")}
            tabIndex={0}
            role="button"
            aria-label={h.title}
            className="pointer-events-auto cursor-pointer"
            onMouseEnter={() => setActiveId(h.id)}
            onMouseLeave={() =>
              setActiveId((cur) => (cur === h.id ? null : cur))
            }
            onFocus={() => setActiveId(h.id)}
            onBlur={() => setActiveId((cur) => (cur === h.id ? null : cur))}
            onClick={() => setActiveId((cur) => (cur === h.id ? null : h.id))}
            initial={{ opacity: 0 }}
            animate={{
              opacity: activeId === h.id ? 1 : 0,
              fill: activeId === h.id ? "url(#dimGradient)" : "rgba(0,0,0,0)",
            }}
            transition={{ duration: 0.2 }}
          />
        ))}
      </svg>

      {/* Tooltip */}
      <AnimatePresence>
        {hotspots.map((h) => {
          if (activeId !== h.id) return null;
          const [lx, ly] = anchorsPct[h.id];

          return (
            <motion.div
              key={`${h.id}-tooltip`}
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={{
                type: "spring",
                stiffness: 380,
                damping: 25,
                mass: 0.4,
              }}
              className="absolute pointer-events-none"
              style={{
                left: `${lx}%`,
                top: `${ly}%`,
                transform: "translate(-50%, -110%)",
              }}
            >
              <div className="rounded-xl bg-neutral-900/95 text-white shadow-xl ring-1 ring-black/20 px-3.5 py-2.5">
                <div className="text-[13px] font-semibold">{h.title}</div>
                <div className="text-[12px] opacity-90">
                  {h.description ??
                    "Gullfallegt málverk eftir Georg Guðna. Málað 1966 í kjallara í Reykjavík."}
                </div>
              </div>
              <div className="mx-auto mt-1 h-0 w-0 border-x-8 border-x-transparent border-t-8 border-t-neutral-900/95 drop-shadow" />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </>
  );
}
