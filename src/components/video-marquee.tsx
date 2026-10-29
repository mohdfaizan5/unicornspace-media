"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import Link from "next/link";

import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog";
import { Marquee } from "@/components/magicui/marquee";
import type { ShowreelItem } from "@/components/video-gallery";

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const secondsRemainder = Math.floor(seconds % 60);
  return `${minutes}:${secondsRemainder.toString().padStart(2, "0")}`;
}

function MarqueeVideoCard({
  item,
  onOpen,
}: {
  item: ShowreelItem;
  onOpen: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [duration, setDuration] = useState<number | null>(null);

  const resetPreview = () => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.currentTime = 0;
  };

  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={() => videoRef.current?.play().catch(() => {})}
      onMouseLeave={resetPreview}
      onFocus={() => videoRef.current?.play().catch(() => {})}
      onBlur={resetPreview}
      aria-label={`Play ${item.client} — ${item.title}`}
      className="group/card relative w-[min(78vw,20rem)] shrink-0 overflow-hidden rounded-2xl bg-muted text-left shadow-[0_1px_2px_rgba(0,0,0,0.06),0_14px_32px_-18px_rgba(0,0,0,0.38)] outline outline-1 -outline-offset-1 outline-black/10 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_16px_32px_-16px_rgba(0,0,0,0.32)] focus-visible:outline-2 focus-visible:outline-ring dark:outline-white/10"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <video
          ref={videoRef}
          src={item.src}
          poster={item.poster}
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
          className="size-full object-cover transition-transform duration-700 group-hover/card:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/75 via-black/5 to-transparent" />
        <div className="pointer-events-none absolute inset-0 grid place-items-center transition-[opacity,scale] duration-300 group-hover/card:scale-90 group-hover/card:opacity-0">
          <span className="grid size-12 place-items-center rounded-full bg-white/18 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.5)] outline outline-1 -outline-offset-1 outline-white/30 backdrop-blur-md">
            <Play className="size-4 translate-x-px fill-white text-white" aria-hidden />
          </span>
        </div>
        {duration !== null && (
          <span className="absolute top-3 right-3 rounded-md bg-black/45 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-white/90 outline outline-1 -outline-offset-1 outline-white/15 backdrop-blur-md">
            {formatDuration(duration)}
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-white/65">{item.client}</p>
          <h3 className="mt-1 truncate text-sm font-semibold tracking-tight text-white">{item.title}</h3>
        </div>
      </div>
    </button>
  );
}

export function VideoMarquee({ items }: { items: readonly ShowreelItem[] }) {
  const [active, setActive] = useState<ShowreelItem | null>(null);
  const [open, setOpen] = useState(false);

  const openVideo = (item: ShowreelItem) => {
    setActive(item);
    setOpen(true);
  };

  return (
    <>
      <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <Marquee pauseOnHover className="[--marquee-duration:46s]">
          {items.map((item) => (
            <MarqueeVideoCard key={item.src} item={item} onOpen={() => openVideo(item)} />
          ))}
        </Marquee>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogPopup
          bottomStickOnMobile={false}
          closeProps={{ className: "absolute end-2 top-2 z-10 text-white hover:bg-white/15 hover:text-white" }}
          className="w-fit max-w-[min(96vw,60rem)] gap-0 overflow-hidden border-none bg-black p-0 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.6)] before:hidden"
        >
          {active && (
            <>
              <DialogHeader className="sr-only">
                <DialogTitle>{active.client} — {active.title}</DialogTitle>
                <DialogDescription>{active.description}</DialogDescription>
              </DialogHeader>
              <video key={active.src} src={active.src} poster={active.poster} autoPlay controls playsInline className="max-h-[78vh] w-auto max-w-full" />
              <div className="flex items-center justify-between gap-4 bg-black px-5 py-4">
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-white/60">{active.client} · {active.dates}</p>
                  <p className="mt-0.5 truncate font-medium tracking-tight text-white">{active.title}</p>
                </div>
                <Link href={active.href} target="_blank" rel="noopener noreferrer" className="flex shrink-0 items-center gap-1 rounded-lg px-2 py-1.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white">
                  Visit site <ArrowUpRight className="size-3.5" aria-hidden />
                </Link>
              </div>
            </>
          )}
        </DialogPopup>
      </Dialog>
    </>
  );
}
