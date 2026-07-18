"use client";

import quantechLogo from "@/../public/logo-quantech-origin.png";
import wooddecor from "@/../public/logo-wood-decor.png";
import satgroupsLogo from "@/../public/satgroupsLogo.png";
import unlockPiLogo from "@/../public/unlockpi.png";
import Image from "next/image";

const LOGOS = [
  { src: quantechLogo, alt: "Quantech Logo" },
  { src: wooddecor, alt: "Wood Decor Logo" },
  { src: satgroupsLogo, alt: "SAT Groups Logo" },
  { src: unlockPiLogo, alt: "Unlock PI Logo" },
] as const;

const MARQUEE_LOGOS = Array.from({ length: 3 }, (_, groupIndex) =>
  LOGOS.map((logo) => ({
    ...logo,
    key: `${logo.alt}-${groupIndex}`,
  }))
).flat();

export default function CompaniesCarousal() {
  return (
    <section className="py-20 md:py-24 max-w-2xl mx-auto">
      <div className="container">
        <div className="flex flex-col md:flex-row items-center gap-5">
          <div className="md:flex md:flex-none hidden">
            <h2 className="text-balance">Trusted by growing teams</h2>
          </div>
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
              <div className="logo-marquee flex gap-12 w-max">
                {MARQUEE_LOGOS.map((logo) => (
                  <Image
                    key={logo.key}
                    src={logo.src}
                    alt={logo.alt}
                    className="h-6 w-auto grayscale"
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
