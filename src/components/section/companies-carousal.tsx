"use client";

import quantechLogo from "@/../public/logo-quantech-origin.png";
import wooddecor from "@/../public/logo-wood-decor.png";
import satgroupsLogo from "@/../public/satgroupsLogo.png";
import unlockPiLogo from "@/../public/unlockpi.png";
import mystablecorpLogo from "@/../public/mystablecorp.png";
import { cn } from "@/lib/utils";
import Image from "next/image";

const LOGOS = [
  { src: quantechLogo, alt: "Quantech Logo" },
  { src: wooddecor, alt: "Wood Decor Logo" },
  { src: satgroupsLogo, alt: "SAT Groups Logo" },
  { src: unlockPiLogo, alt: "Unlock PI Logo" },
  { src: mystablecorpLogo, alt: "MyStableCorp.com Logo" },
] as const;

const MARQUEE_LOGOS = Array.from({ length: 3 }, (_, groupIndex) =>
  LOGOS.map((logo) => ({
    ...logo,
    key: `${logo.alt}-${groupIndex}`,
  })),
).flat();

export default function CompaniesCarousal({
  className,
}: {
  className?: string;
}) {
  return (
    <section className={cn(` max-w-2xl mx-auto ${className}`)}>
      <div className="container">
        <div className="flex flex-col items-center gap-4">
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Trusted by growing teams
          </p>
          <div className="flex-1 min-w-0 overflow-hidden w-full">
            <div
              className="overflow-hidden w-full"
              style={{
                maskImage:
                  "linear-gradient(to right, transparent, black 20%, black 80%, transparent)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent, black 20%, black 80%, transparent)",
              }}
            >
              <div className="logo-marquee flex gap-12 w-max items-center">
                {MARQUEE_LOGOS.map((logo) => (
                  <Image
                    key={logo.key}
                    src={logo.src}
                    alt={logo.alt}
                    className="h-6 w-auto grayscale opacity-80"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
