import Link from "next/link";
import { FlickeringGrid } from "@/components/magicui/flickering-grid";
import { Button } from "@/components/ui/button";
import { DATA } from "@/data/resume";
import { ArrowUpRight } from "lucide-react";

export default function ContactSection() {
  return (
    <div className="rounded-2xl p-10 relative shadow-[0_1px_2px_rgba(0,0,0,0.04),0_16px_48px_-24px_rgba(0,0,0,0.25)] ring-1 ring-black/10 dark:ring-white/10">
      <div className="absolute -top-4 border bg-primary z-10 rounded-xl px-4 py-1 left-1/2 -translate-x-1/2">
        <span className="text-background text-sm font-medium">Contact</span>
      </div>
      <div className="absolute inset-0 top-0 left-0 right-0 h-1/2 rounded-2xl overflow-hidden">
        <FlickeringGrid
          className="h-full w-full"
          squareSize={2}
          gridGap={2}
          style={{
            maskImage: "linear-gradient(to bottom, black, transparent)",
            WebkitMaskImage: "linear-gradient(to bottom, black, transparent)",
          }}
        />
      </div>
      <div className="relative flex flex-col items-center gap-5 text-center">
        <h2 className="text-3xl font-bold tracking-tighter text-balance sm:text-5xl">
          Build the next edit
        </h2>
        <p className="mx-auto max-w-lg text-muted-foreground text-pretty">
          Have a video batch, launch asset, or social campaign coming up? Send
          the brief and we&apos;ll turn it into a clean delivery plan — first
          cut usually within days, not weeks.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button
            size="lg"
            render={<Link href={DATA.contact.social.email.url} />}
            className="rounded-full px-6 active:scale-[0.98] transition-[scale,background-color]"
          >
            Start a project
            <ArrowUpRight className="size-4" aria-hidden />
          </Button>
          <span className="text-sm text-muted-foreground">
            or write to{" "}
            <Link
              href={DATA.contact.social.email.url}
              className="font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              {DATA.contact.email}
            </Link>
            , or call{" "}
            <Link
              href={DATA.contact.social.phone.url}
              className="font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              {DATA.contact.tel}
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
}
