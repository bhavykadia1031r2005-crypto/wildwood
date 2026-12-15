"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { useInView } from "motion/react";
import { pointsOfInterest } from "@/data/attractions";

const InteractiveMap = dynamic(() => import("@/components/explore/InteractiveMap"), { ssr: false });

const venue = pointsOfInterest.filter((p) => p.id === "convention-center");
const ignore = () => {};

/** Convention Center map. Tiles only load once the map is near the viewport. */
export function VenueMap() {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: "200px" });
  return (
    <div ref={ref} className="relative isolate h-full min-h-80 overflow-hidden bg-turquoise-50 [&_.leaflet-control-attribution]:pr-6!">
      {near && <InteractiveMap places={venue} selectedId={null} onSelect={ignore} />}
    </div>
  );
}
