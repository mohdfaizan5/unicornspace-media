import BlurFade from "@/components/magicui/blur-fade";
import BlurFadeText from "@/components/magicui/blur-fade-text";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DATA } from "@/data/resume";
import ContactSection from "@/components/section/contact-section";
import ProjectsSection from "@/components/section/projects-section";
// The original grid-based ShowreelSection is retained in its component file for reuse.
import ShowreelMarqueeSection from "@/components/section/showreel-marquee-section";
import CompaniesCarousal from "@/components/section/companies-carousal";
import ServicesSection from "@/components/section/services-section";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown } from "lucide-react";

const BLUR_FADE_DELAY = 0.04;
export const metadata: Metadata = {
  title: "Unicorn Space Media | Video & Social Creative",
  description:
    "Bangalore-based creative media team producing video edits, social creatives, and product stories for startups and growing brands.",
};
export default function Page() {
  return (
    <main className="min-h-dvh flex flex-col gap-16 relative overflow-x-hidden">
      <section id="hero">
        <div className="mx-auto w-full max-w-2xl space-y-8">
          <div className="gap-2 gap-y-6 flex flex-col md:flex-row justify-between">
            <div className="gap-3 flex flex-col order-2 md:order-1">
              <BlurFade delay={BLUR_FADE_DELAY}>
                <div className="flex w-fit items-center gap-2 rounded-full border border-border bg-card px-3 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                  <span className="relative flex size-2" aria-hidden>
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                    <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">
                    Taking on new projects
                  </span>
                </div>
              </BlurFade>
              <BlurFadeText
                delay={BLUR_FADE_DELAY}
                className="text-3xl font-semibold tracking-tighter text-balance sm:text-4xl lg:text-5xl"
                yOffset={8}
                text={DATA.name}
              />
              <BlurFadeText
                className="text-muted-foreground max-w-[600px] text-pretty md:text-lg lg:text-xl"
                delay={BLUR_FADE_DELAY}
                text={DATA.description}
              />
              <BlurFade delay={BLUR_FADE_DELAY * 4}>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <Button
                    render={<Link href="#work" />}
                    className="rounded-full px-5 active:scale-[0.98] transition-[scale,background-color]"
                  >
                    Watch the work
                    <ArrowDown className="size-4" aria-hidden />
                  </Button>
                  <Button
                    variant="outline"
                    render={<Link href={DATA.contact.social.email.url} />}
                    className="rounded-full px-5 active:scale-[0.98] transition-[scale,background-color]"
                  >
                    Start a project
                  </Button>
                </div>
              </BlurFade>
            </div>
            <BlurFade delay={BLUR_FADE_DELAY} className="order-1 md:order-2">
              <Avatar className="size-24 md:size-32 ">
                <AvatarImage alt={DATA.name} src={DATA.avatarUrl} />
                <AvatarFallback>{DATA.initials}</AvatarFallback>
              </Avatar>
            </BlurFade>
          </div>
        </div>
      </section>
      <section id="skills">
        <div className="flex min-h-0 flex-col gap-y-4">
          <BlurFade delay={BLUR_FADE_DELAY * 9}>
            <h2 className="text-xl font-bold tracking-tight">What we do</h2>
          </BlurFade>
          <div className="flex flex-wrap gap-2">
            {DATA.skills.map((skill, id) => (
              <BlurFade
                key={skill.name}
                delay={BLUR_FADE_DELAY * 10 + id * 0.05}
              >
                <div className="border bg-background border-border rounded-full h-8 w-fit px-4 flex items-center gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                  {skill.icon && (
                    <skill.icon className="size-4 rounded overflow-hidden object-contain" />
                  )}
                  <span className="text-foreground text-sm font-medium">
                    {skill.name}
                  </span>
                </div>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>
      <CompaniesCarousal />
      <BlurFade delay={BLUR_FADE_DELAY * 10}>
        <ServicesSection />
      </BlurFade>
      <BlurFade delay={BLUR_FADE_DELAY * 11}>
        {/* <ShowreelSection /> */}
        <ShowreelMarqueeSection />
      </BlurFade>
      <BlurFade delay={BLUR_FADE_DELAY * 12}>
        <ProjectsSection />
      </BlurFade>

      <section id="contact">
        <BlurFade delay={BLUR_FADE_DELAY * 16}>
          <ContactSection />
        </BlurFade>
      </section>
    </main>
  );
}
