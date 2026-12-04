"use client";

import { ExternalLinkIcon, ImageOffIcon, PlayIcon } from "lucide-react";
import type * as React from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogHeader, DialogPanel, DialogPopup, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Pill } from "@/features/studio/components/ui-bits";
import { isHttpUrl } from "@/features/studio/lib/format";
import type { StyleReference } from "@/features/studio/lib/types";
import { cn } from "@/lib/utils";
import { useImageUrl } from "../lib/images";
import { videoEmbed } from "../lib/media";

export function ReferenceMedia({ reference, className }: { reference: StyleReference; className?: string }) {
  const stored = useImageUrl(reference.imageKey);
  const video = reference.videoUrl ? videoEmbed(reference.videoUrl) : null;
  const src = reference.kind === "video" ? video?.thumbnailUrl : (reference.imageUrl ?? stored);

  if (reference.imageKey && stored === undefined) return <span aria-busy className={cn("block aspect-video w-full animate-pulse bg-muted", className)} />;

  return (
    <span className={cn("relative block overflow-hidden bg-muted", className)}>
      {src ? (
        // Local blob and data URLs: next/image has nothing to optimise here.
        // eslint-disable-next-line @next/next/no-img-element
        <img alt={reference.title} className="h-auto w-full object-cover" loading="lazy" src={src} />
      ) : (
        <span className="flex aspect-video items-center justify-center gap-2 p-3 text-center text-muted-foreground text-xs">
          {reference.kind === "video" ? "Video link" : (
            <>
              <ImageOffIcon aria-hidden className="size-4" /> Image isn&apos;t stored in this browser
            </>
          )}
        </span>
      )}
      {reference.kind === "video" && (
        <span aria-hidden className="absolute inset-0 flex items-center justify-center">
          <span className="rounded-full bg-black/60 p-3 text-white">
            <PlayIcon className="size-5 fill-current" />
          </span>
        </span>
      )}
    </span>
  );
}

function FullReference({ reference }: { reference: StyleReference }) {
  const video = reference.videoUrl ? videoEmbed(reference.videoUrl) : null;
  return (
    <div className="space-y-3">
      {video ? (
        <iframe
          allow="encrypted-media; picture-in-picture; fullscreen"
          className="aspect-video w-full rounded-lg border"
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
          src={video.embedUrl}
          title={reference.title}
        />
      ) : (
        reference.kind === "image" && <ReferenceMedia className="rounded-lg" reference={reference} />
      )}
      {reference.videoUrl && isHttpUrl(reference.videoUrl) && (
        <Button render={<a aria-label="Open video in a new tab" href={reference.videoUrl} rel="noopener noreferrer" target="_blank" />} size="sm" variant="outline">
          <ExternalLinkIcon aria-hidden /> Open original
        </Button>
      )}
      {reference.tags.length > 0 && (
        <p className="flex flex-wrap gap-1.5">
          {reference.tags.map((t) => (
            <Pill key={t}>{t}</Pill>
          ))}
        </p>
      )}
    </div>
  );
}

export function ReferenceCard({ reference, context, children }: { reference: StyleReference; context?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <li className="mb-3 break-inside-avoid overflow-hidden rounded-xl border bg-card">
      <Dialog>
        <DialogTrigger
          render={<button aria-label={`View ${reference.title}`} className="block w-full cursor-zoom-in text-start outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset" type="button" />}
        >
          <ReferenceMedia reference={reference} />
        </DialogTrigger>
        <DialogPopup className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{reference.title}</DialogTitle>
            <DialogDescription>{reference.caption}</DialogDescription>
          </DialogHeader>
          <DialogPanel>
            <FullReference reference={reference} />
          </DialogPanel>
        </DialogPopup>
      </Dialog>
      <div className="space-y-2 p-3">
        <p className="font-medium text-sm">{reference.title}</p>
        <p className="text-muted-foreground text-xs">{reference.caption}</p>
        {context}
        {reference.tags.length > 0 && (
          <p className="flex flex-wrap gap-1">
            {reference.tags.map((t) => (
              <Pill key={t}>{t}</Pill>
            ))}
          </p>
        )}
        {children && <div className="flex flex-wrap gap-2">{children}</div>}
      </div>
    </li>
  );
}

/** Masonry grid that keeps each image's own proportions. */
export const ReferenceGrid = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <ul className={cn("columns-1 gap-3 sm:columns-2 xl:columns-3", className)}>{children}</ul>
);
