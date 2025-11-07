// app/components/ResponsiveRoomImage.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import roomPic from "@/public/interactive-room-pic.png";
import { HotspotOverlay } from "./hotspot-overlay"; // your separate overlay component

type Pt = [number, number];
type Hotspot = {
  id: string;
  title: string;
  description?: string;
  // Points are in **natural pixel** coords (relative to the source image)
  points: Pt[];
};

// Natural/original image size comes from the static import
const NAT_W = roomPic.width; // 1300
const NAT_H = roomPic.height; // 897

// Your measured corners (order: TL, TR, BR, BL)
const HOTSPOTS: Hotspot[] = [
  {
    id: "left",
    title: "Málverk A",
    points: [
      [268, 274],
      [316, 291],
      [316, 415],
      [269, 418],
    ],
  },
  {
    id: "center",
    title: "Málverk B",
    points: [
      [687, 224],
      [911, 225],
      [908, 510],
      [687, 511],
    ],
  },
  {
    id: "right",
    title: "Málverk C",
    points: [
      [1127, 251],
      [1275, 210],
      [1273, 444],
      [1127, 436],
    ],
  },
];

export function Room() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Rendered size (CSS pixels) of the image area
  const [renderSize, setRenderSize] = useState({ w: 0, h: 0 });

  const ratio = NAT_H / NAT_W;

  useEffect(() => {
    if (!containerRef.current) return;

    const measure = () => {
      const w = containerRef.current!.clientWidth;
      const h = Math.round(w * ratio);
      setRenderSize({ w: Math.round(w), h });
    };

    const ro = new ResizeObserver(measure);
    ro.observe(containerRef.current);
    measure();

    return () => ro.disconnect();
  }, [ratio]);

  return (
    <div className="w-full">
      <div
        ref={containerRef}
        className="max-w-full"
        style={{ position: "relative" }}
      >
        <Image
          src={roomPic}
          alt="Interactive room"
          width={NAT_W}
          height={NAT_H}
          placeholder="blur"
          sizes="100vw"
          style={{ width: "100%", height: "auto", display: "block" }}
          priority
          onClick={(e) => {
            const img = e.currentTarget as HTMLImageElement; // the <img> itself
            const rect = img.getBoundingClientRect();

            // Convert client coords -> natural image pixels (NOT renderSize)
            const xNat = ((e.clientX - rect.left) / rect.width) * NAT_W;
            const yNat = ((e.clientY - rect.top) / rect.height) * NAT_H;

            console.log(Math.round(xNat), Math.round(yNat));
          }}
        />

        {/* The overlay should use an <svg viewBox={`0 0 ${natW} ${natH}`}> internally */}
        <HotspotOverlay natW={NAT_W} natH={NAT_H} hotspots={HOTSPOTS} />
      </div>

      <p style={{ marginTop: 8, fontFamily: "monospace" }}>
        Rendered size: {renderSize.w}px × {renderSize.h}px | Natural: {NAT_W}px
        × {NAT_H}
        px
      </p>
    </div>
  );
}
