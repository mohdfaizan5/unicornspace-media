"use client";

import { useRef } from "react";
import {
  Bot,
  Clapperboard,
  FileVideo,
  Film,
  Mic2,
  Sparkles,
  WandSparkles,
} from "lucide-react";

import { AnimatedBeam } from "@/components/magicui/animated-beam";
import { BentoGrid } from "@/components/magicui/bento-grid";
import { cn } from "@/lib/utils";

function BeamNode({
  children,
  className,
  nodeRef,
}: {
  children: React.ReactNode;
  className?: string;
  nodeRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      ref={nodeRef}
      className={cn(
        "relative z-10 grid size-11 place-items-center rounded-xl bg-background shadow-[0_1px_2px_rgba(0,0,0,0.08)] outline outline-1 -outline-offset-1 outline-border",
        className,
      )}
    >
      {children}
    </div>
  );
}

function CreativeFlow() {
  const containerRef = useRef<HTMLDivElement>(null);
  const briefRef = useRef<HTMLDivElement>(null);
  const studioRef = useRef<HTMLDivElement>(null);
  const launchRef = useRef<HTMLDivElement>(null);
  const socialRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={containerRef} className="relative mt-6 grid min-h-44 grid-cols-[1fr_auto_1fr] items-center gap-3">
      <div className="flex flex-col items-start gap-2">
        <BeamNode nodeRef={briefRef}><Mic2 className="size-4" /></BeamNode>
        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Founder brief</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <BeamNode nodeRef={studioRef} className="size-14 rounded-2xl bg-primary text-primary-foreground">
          <Sparkles className="size-5" />
        </BeamNode>
        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Studio</span>
      </div>
      <div className="flex flex-col items-end gap-2">
        <BeamNode nodeRef={launchRef}><Clapperboard className="size-4" /></BeamNode>
        <BeamNode nodeRef={socialRef}><WandSparkles className="size-4" /></BeamNode>
      </div>
      <AnimatedBeam containerRef={containerRef} fromRef={briefRef} toRef={studioRef} curvature={-18} className="text-foreground" />
      <AnimatedBeam containerRef={containerRef} fromRef={studioRef} toRef={launchRef} curvature={18} className="text-foreground" />
      <AnimatedBeam containerRef={containerRef} fromRef={studioRef} toRef={socialRef} curvature={-18} className="text-foreground" />
    </div>
  );
}

function ServiceCard({
  title,
  icon: Icon,
  className,
}: {
  title: string;
  icon: typeof Bot;
  className?: string;
}) {
  return (
    <article className={cn("group relative flex h-full flex-col justify-end overflow-hidden rounded-2xl bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_28px_rgba(0,0,0,0.03)] outline outline-1 -outline-offset-1 outline-border transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_rgba(0,0,0,0.07)]", className)}>
      <Icon className="absolute right-5 top-5 size-4 text-muted-foreground transition-transform duration-300 group-hover:rotate-6" aria-hidden />
      <h3 className="max-w-48 text-xl font-semibold tracking-tight">{title}</h3>
    </article>
  );
}

export default function ServicesSection() {
  return (
    <section id="services" className="scroll-mt-24 mt-20">
      <div className="flex flex-col gap-7">
        <div className="flex flex-col gap-3">
          {/* <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-foreground" /> Commercial content for SaaS
          </div> */}
          <div className="flex flex-col gap-1 ">
            <h2 className="max-w-xl text-3xl font-bold tracking-tighter text-balance sm:text-4xl">
              Give the launch a story.
            </h2>
            <p className="max-w-xl1 text-pretty text-muted-foreground">AI films, launch videos, and social cuts for founders who are building in public.</p>
          </div>
        </div>

        <BentoGrid className="auto-rows-[minmax(12rem,auto)] md:grid-cols-3 md:auto-rows-[13rem]">
          <article className="relative overflow-hidden rounded-2xl bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_42px_rgba(0,0,0,0.04)] outline outline-1 -outline-offset-1 outline-border md:col-span-2 md:row-span-2 md:p-7">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_56%_52%,color-mix(in_srgb,var(--foreground)_8%,transparent),transparent_34%)]" />
            <div className="relative flex h-full flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">The process</p>
                  <h3 className="mt-2 max-w-md text-xl font-semibold tracking-tight sm:text-2xl">Brief in. Clear story out.</h3>
                </div>
                <Film className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              </div>
              <CreativeFlow />
            </div>
          </article>
          <ServiceCard title="AI video & avatars" icon={Bot} className="bg-[linear-gradient(145deg,color-mix(in_srgb,var(--color-violet-500)_17%,var(--card)),var(--card)_62%)]" />
          <ServiceCard title="AI SaaS launch films" icon={Clapperboard} className="bg-[linear-gradient(145deg,color-mix(in_srgb,var(--color-sky-500)_17%,var(--card)),var(--card)_62%)]" />
          <ServiceCard title="Long-form to social" icon={FileVideo} />
          <article className="relative flex flex-col justify-end overflow-hidden rounded-2xl bg-muted/50 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_28px_rgba(0,0,0,0.03)] outline outline-1 -outline-offset-1 outline-border md:col-span-2">
            <Film className="absolute right-5 top-5 size-5 text-muted-foreground" aria-hidden />
            <h3 className="text-xl font-semibold tracking-tight">Event shorts & brand IPs</h3>
          </article>
        </BentoGrid>
      </div>
    </section>
  );
}
