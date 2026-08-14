import BlurFade from "@/components/magicui/blur-fade";
import { VideoGallery } from "@/components/video-gallery";
import { DATA } from "@/data/resume";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const BLUR_FADE_DELAY = 0.04;

export default function ShowreelSection() {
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

        <VideoGallery items={DATA.showreel} delayOffset={12} />

        <BlurFade delay={BLUR_FADE_DELAY * 20}>
          <div className="flex justify-center">
            <Link
              href="/work"
              className="group inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
            >
              More work
              <ArrowRight
                className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
