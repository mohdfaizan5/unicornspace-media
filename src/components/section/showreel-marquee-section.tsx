import BlurFade from "@/components/magicui/blur-fade";
import { VideoMarquee } from "@/components/video-marquee";
import { DATA } from "@/data/resume";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const BLUR_FADE_DELAY = 0.04;

export default function ShowreelMarqueeSection() {
  return (
    <section id="work">
      <div className="flex min-h-0 flex-col gap-y-7 border-t border-border/70 pt-12 sm:pt-16">
        <div className="flex flex-col items-center justify-center gap-y-3">
          <div className="flex w-full items-center">
            <div className="h-px flex-1 bg-linear-to-r from-transparent from-5% via-border via-95% to-transparent" />
            <span className="px-4 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Selected work</span>
            <div className="h-px flex-1 bg-linear-to-l from-transparent from-5% via-border via-95% to-transparent" />
          </div>
          <div className="flex flex-col items-center justify-center gap-y-3">
            <h2 className="text-3xl font-bold tracking-tighter text-balance sm:text-4xl">Work that speaks for itself</h2>
            <p className="max-w-lg text-center text-pretty text-muted-foreground md:text-lg/relaxed">Hover to preview. Click to watch.</p>
          </div>
        </div>

        <VideoMarquee items={DATA.showreel} />

        <BlurFade delay={BLUR_FADE_DELAY * 20}>
          <div className="flex justify-center">
            <Link href="/work" className="group inline-flex items-center gap-1 rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              More work <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
