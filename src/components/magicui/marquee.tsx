import { type ComponentPropsWithoutRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

type MarqueeProps = ComponentPropsWithoutRef<"div"> & {
  children: ReactNode;
  pauseOnHover?: boolean;
  repeat?: number;
};

/** A small, project-local marquee based on the Magic UI composition pattern. */
export function Marquee({
  children,
  className,
  pauseOnHover = false,
  repeat = 2,
  ...props
}: MarqueeProps) {
  return (
    <div
      className={cn(
        "marquee group flex overflow-hidden [--marquee-gap:0.875rem] [--marquee-duration:42s]",
        className,
      )}
      {...props}
    >
      {Array.from({ length: repeat }, (_, index) => (
        <div
          key={index}
          aria-hidden={index > 0}
          className={cn(
            "marquee-track flex shrink-0 gap-(--marquee-gap) pr-(--marquee-gap)",
            pauseOnHover && "group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]",
          )}
        >
          {children}
        </div>
      ))}
    </div>
  );
}
