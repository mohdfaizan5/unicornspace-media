"use client";

import BlurFade from "@/components/magicui/blur-fade";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog";
import { DATA } from "@/data/resume";
import { ArrowUpRight, Play } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";

const BLUR_FADE_DELAY = 0.04;

type ShowreelItem = (typeof DATA.showreel)[number];

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function ShowreelCard({
  item,
  onOpen,
}: {
  item: ShowreelItem;
  onOpen: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [duration, setDuration] = useState<number | null>(null);

  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={() => videoRef.current?.play().catch(() => {})}
      onMouseLeave={() => {
        const video = videoRef.current;
        if (video) {
          video.pause();
          video.currentTime = 0;
        }
      }}
      aria-label={`Play ${item.client} — ${item.title}`}
      className="group relative block w-full cursor-pointer overflow-hidden rounded-2xl bg-muted text-left shadow-[0_1px_2px_rgba(0,0,0,0.05),0_12px_32px_-16px_rgba(0,0,0,0.25)] ring-1 ring-black/10 transition-[scale,box-shadow] duration-300 ease-out hover:shadow-[0_2px_4px_rgba(0,0,0,0.05),0_20px_48px_-16px_rgba(0,0,0,0.35)] active:scale-[0.98] dark:ring-white/10"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <video
          ref={videoRef}
          src={item.src}
          poster={item.poster}
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          className="absolute inset-0 size-full object-cover transition-[scale] duration-700 ease-out group-hover:scale-[1.03]"
        />

        {/* bottom scrim for legibility of the caption */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/70 via-black/25 to-transparent"
        />

        {/* center play affordance — fades away while the muted preview plays */}
        <div
          aria-hidden
          className="absolute inset-0 flex items-center justify-center transition-opacity duration-300 group-hover:opacity-0"
        >
          <span className="flex size-14 items-center justify-center rounded-full bg-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_8px_24px_-8px_rgba(0,0,0,0.5)] ring-1 ring-white/30 backdrop-blur-md transition-[scale] duration-300 group-hover:scale-95">
            {/* optical alignment: play triangle nudged right */}
            <Play className="size-5 translate-x-0.5 fill-white text-white" />
          </span>
        </div>

        {duration !== null && (
          <span
            aria-hidden
            className="absolute top-3 right-3 rounded-lg bg-black/45 px-2 py-0.5 text-xs font-medium tabular-nums text-white/90 ring-1 ring-white/15 backdrop-blur-md"
          >
            {formatDuration(duration)}
          </span>
        )}

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-wide text-white/70 uppercase">
              {item.client}
            </p>
            <h3 className="mt-0.5 truncate font-semibold tracking-tight text-balance text-white">
              {item.title}
            </h3>
          </div>
          <span className="hidden shrink-0 rounded-lg bg-white/15 px-2 py-0.5 text-xs font-medium text-white/85 ring-1 ring-white/15 backdrop-blur-md sm:block">
            {item.tags[0]}
          </span>
        </div>
      </div>
    </button>
  );
}

export default function ShowreelSection() {
  const [active, setActive] = useState<ShowreelItem | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <section id="work">
      <div className="flex min-h-0 flex-col gap-y-8">
        <div className="flex flex-col items-center justify-center gap-y-4">
          <div className="flex w-full items-center">
            <div className="h-px flex-1 bg-linear-to-r from-transparent from-5% via-border via-95% to-transparent" />
            <div className="z-10 rounded-xl border bg-primary px-4 py-1">
              <span className="text-sm font-medium text-background">
                Selected Work
              </span>
            </div>
            <div className="h-px flex-1 bg-linear-to-l from-transparent from-5% via-border via-95% to-transparent" />
          </div>
          <div className="flex flex-col items-center justify-center gap-y-3">
            <h2 className="text-3xl font-bold tracking-tighter text-balance sm:text-4xl">
              Work that speaks for itself
            </h2>
            <p className="max-w-lg text-center text-pretty text-muted-foreground md:text-lg/relaxed">
              Hover to preview, tap to watch. A few recent films and social
              cuts we delivered for our clients.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {DATA.showreel.map((item, id) => (
            <BlurFade
              key={item.src}
              delay={BLUR_FADE_DELAY * 12 + id * 0.05}
              className="h-full"
            >
              <ShowreelCard
                item={item}
                onOpen={() => {
                  setActive(item);
                  setOpen(true);
                }}
              />
            </BlurFade>
          ))}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogPopup
          bottomStickOnMobile={false}
          closeProps={{
            className:
              "absolute end-2 top-2 z-10 text-white hover:bg-white/15 hover:text-white",
          }}
          className="w-fit max-w-[min(96vw,60rem)] gap-0 overflow-hidden border-none bg-black p-0 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.6)] before:hidden"
        >
          {active && (
            <>
              <DialogHeader className="sr-only">
                <DialogTitle>
                  {active.client} — {active.title}
                </DialogTitle>
                <DialogDescription>{active.description}</DialogDescription>
              </DialogHeader>
              <video
                key={active.src}
                src={active.src}
                poster={active.poster}
                autoPlay
                controls
                playsInline
                className="max-h-[78vh] w-auto max-w-full"
              />
              <div className="flex items-center justify-between gap-4 bg-black px-5 py-4">
                <div className="min-w-0">
                  <p className="text-xs font-medium tracking-wide text-white/60 uppercase">
                    {active.client} · {active.dates}
                  </p>
                  <p className="mt-0.5 truncate font-medium tracking-tight text-white">
                    {active.title}
                  </p>
                </div>
                <Link
                  href={active.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex shrink-0 items-center gap-1 rounded-lg px-2 py-1.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                >
                  Visit site
                  <ArrowUpRight className="size-3.5" aria-hidden />
                </Link>
              </div>
            </>
          )}
        </DialogPopup>
      </Dialog>
    </section>
  );
}
