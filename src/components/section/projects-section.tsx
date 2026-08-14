import BlurFade from "@/components/magicui/blur-fade";
import { DATA } from "@/data/resume";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const BLUR_FADE_DELAY = 0.04;

export default function ProjectsSection() {
  return (
    <section id="projects">
      <div className="flex min-h-0 flex-col gap-y-8">
        <div className="flex flex-col items-center justify-center gap-y-4">
          <div className="flex w-full items-center">
            <div className="h-px flex-1 bg-linear-to-r from-transparent from-5% via-border via-95% to-transparent" />
            <div className="z-10 rounded-xl border bg-primary px-4 py-1">
              <span className="text-sm font-medium text-background">
                Clients
              </span>
            </div>
            <div className="h-px flex-1 bg-linear-to-l from-transparent from-5% via-border via-95% to-transparent" />
          </div>
          <div className="flex flex-col items-center justify-center gap-y-3">
            <h2 className="text-3xl font-bold tracking-tighter text-balance sm:text-4xl">
              Ongoing collaborations
            </h2>
            <p className="max-w-lg text-center text-pretty text-muted-foreground md:text-lg/relaxed">
              Beyond video — brands we support with creative direction,
              product presentation, and digital assets.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 px-1">
          {DATA.projects.map((project, id) => {
            const hasHref = project.href.length > 0;
            const body = (
              <div className="flex h-full flex-col gap-3 rounded-2xl bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-16px_rgba(0,0,0,0.2)] ring-1 ring-black/10 transition-[scale,box-shadow] duration-300 ease-out group-hover:shadow-[0_2px_4px_rgba(0,0,0,0.05),0_16px_40px_-16px_rgba(0,0,0,0.3)] group-active:scale-[0.98] dark:ring-white/10">
                <div className="flex items-start justify-between gap-2">
                  {project.image ? (
                    <Image
                      src={project.image}
                      alt={`${project.title} logo`}
                      width={40}
                      height={40}
                      className="size-10 rounded-lg object-contain ring-1 ring-black/10 dark:ring-white/10"
                    />
                  ) : (
                    <div className="size-10 rounded-lg bg-muted" />
                  )}
                  {hasHref && (
                    <ArrowUpRight
                      className="size-4 text-muted-foreground transition-colors group-hover:text-foreground"
                      aria-hidden
                    />
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-semibold tracking-tight">
                    {project.title}
                  </h3>
                  <time className="text-xs text-muted-foreground tabular-nums">
                    {project.dates}
                  </time>
                </div>
                <p className="flex-1 text-xs leading-relaxed text-pretty text-muted-foreground">
                  {project.description}
                </p>
              </div>
            );

            return (
              <BlurFade
                key={project.title}
                delay={BLUR_FADE_DELAY * 12 + id * 0.05}
                className="h-full"
              >
                {hasHref ? (
                  <Link
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${project.title}`}
                    className="group block h-full"
                  >
                    {body}
                  </Link>
                ) : (
                  <div className="group h-full">{body}</div>
                )}
              </BlurFade>
            );
          })}
        </div>
      </div>
    </section>
  );
}
