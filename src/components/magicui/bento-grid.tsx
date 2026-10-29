import { type ComponentPropsWithoutRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

type BentoGridProps = ComponentPropsWithoutRef<"div"> & {
  children: ReactNode;
};

export function BentoGrid({ children, className, ...props }: BentoGridProps) {
  return (
    <div className={cn("grid grid-cols-1 gap-3", className)} {...props}>
      {children}
    </div>
  );
}

export function BentoCard({ className, ...props }: ComponentPropsWithoutRef<"article">) {
  return (
    <article
      className={cn(
        "group relative min-h-56 overflow-hidden rounded-2xl bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_14px_32px_rgba(0,0,0,0.035)] outline outline-1 -outline-offset-1 outline-border transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_1px_2px_rgba(0,0,0,0.05),0_20px_42px_rgba(0,0,0,0.07)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.22),0_14px_32px_rgba(0,0,0,0.18)]",
        className,
      )}
      {...props}
    />
  );
}
