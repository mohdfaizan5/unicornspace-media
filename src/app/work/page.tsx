import BlurFade from "@/components/magicui/blur-fade";
import { VideoGallery } from "@/components/video-gallery";
import { DATA } from "@/data/resume";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

const BLUR_FADE_DELAY = 0.04;

export const metadata: Metadata = {
  title: "Work",
  description:
    "The full showreel — video edits, brand films, and social cuts delivered by Unicorn Space Media.",
  openGraph: {
    title: "Work | Unicorn Space Media",
    description:
      "The full showreel — video edits, brand films, and social cuts delivered by Unicorn Space Media.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Work | Unicorn Space Media",
    description:
      "The full showreel — video edits, brand films, and social cuts delivered by Unicorn Space Media.",
  },
};

export default function WorkPage() {
  return (
    <section id="work-full">
      <BlurFade delay={BLUR_FADE_DELAY}>
        <Link
          href="/#work"
          className="group mb-6 inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          aria-label="Back to home"
        >
          <ChevronLeft className="size-3 transition-transform group-hover:-translate-x-px" />
          Back
        </Link>
      </BlurFade>

      <BlurFade delay={BLUR_FADE_DELAY * 2}>
        <div className="flex flex-col gap-3">
          <h1 className="text-3xl font-bold tracking-tighter text-balance sm:text-4xl">
            The full showreel
          </h1>
          <p className="max-w-lg text-pretty text-muted-foreground md:text-lg/relaxed">
            Every film and social cut we&apos;ve delivered so far — hover to
            preview, tap to watch.
          </p>
        </div>
      </BlurFade>

      <div className="mt-8">
        <VideoGallery items={DATA.showreel} delayOffset={3} />
      </div>
    </section>
  );
}
