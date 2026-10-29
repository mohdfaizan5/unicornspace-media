"use client";

import { useEffect, useId, useState, type RefObject } from "react";

import { cn } from "@/lib/utils";

type Point = { x: number; y: number };

type AnimatedBeamProps = {
  containerRef: RefObject<HTMLElement | null>;
  fromRef: RefObject<HTMLElement | null>;
  toRef: RefObject<HTMLElement | null>;
  curvature?: number;
  className?: string;
};

function centerWithinContainer(
  element: HTMLElement,
  container: HTMLElement,
): Point {
  const rect = element.getBoundingClientRect();
  const containerRect = container.getBoundingClientRect();

  return {
    x: rect.left - containerRect.left + rect.width / 2,
    y: rect.top - containerRect.top + rect.height / 2,
  };
}

/** A small, dependency-free version of Magic UI's connection beam. */
export function AnimatedBeam({
  containerRef,
  fromRef,
  toRef,
  curvature = 0,
  className,
}: AnimatedBeamProps) {
  const [path, setPath] = useState("");
  const gradientId = useId().replace(/:/g, "");

  useEffect(() => {
    const container = containerRef.current;
    const from = fromRef.current;
    const to = toRef.current;

    if (!container || !from || !to) return;

    const updatePath = () => {
      const start = centerWithinContainer(from, container);
      const end = centerWithinContainer(to, container);
      const controlX = (start.x + end.x) / 2 + curvature;
      setPath(`M ${start.x} ${start.y} Q ${controlX} ${start.y} ${end.x} ${end.y}`);
    };

    updatePath();
    const observer = new ResizeObserver(updatePath);
    observer.observe(container);
    window.addEventListener("resize", updatePath);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updatePath);
    };
  }, [containerRef, curvature, fromRef, toRef]);

  if (!path) return null;

  return (
    <svg
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 size-full overflow-visible", className)}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" x2="100%" y1="0%" y2="0%">
          <stop stopColor="currentColor" stopOpacity="0.12" offset="0%" />
          <stop stopColor="currentColor" stopOpacity="0.85" offset="50%" />
          <stop stopColor="currentColor" stopOpacity="0.12" offset="100%" />
        </linearGradient>
      </defs>
      <path d={path} fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="1" />
      <path
        d={path}
        className="beam-dash motion-reduce:hidden"
        fill="none"
        pathLength="1"
        stroke={`url(#${gradientId})`}
        strokeLinecap="round"
        strokeWidth="2"
      />
    </svg>
  );
}
