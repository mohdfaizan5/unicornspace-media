"use client";

import Link from "next/link";
import { backlinks } from "../lib/library-links";
import { useStudio } from "../lib/store";
import { Pill, Section } from "./ui-bits";

export function Backlinks({ targetId }: { targetId: string }) {
  const links = backlinks(useStudio(), targetId);
  return (
    <Section title="Linked from">
      {links.length === 0 ? (
        <p className="text-muted-foreground text-sm">Nothing links here yet. Type @ in any note or guide to link it.</p>
      ) : (
        <ul className="space-y-2 text-sm">
          {links.map((link) => (
            <li className="flex items-center justify-between gap-3" key={link.href}>
              <Link className="truncate underline-offset-4 hover:underline" href={link.href}>{link.label}</Link>
              <Pill>{link.kind}</Pill>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
