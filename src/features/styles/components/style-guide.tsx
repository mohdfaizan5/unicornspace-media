"use client";

import { CheckIcon, XIcon } from "lucide-react";
import { RichText } from "@/features/studio/components/rich-text";
import type { RichContent } from "@/features/studio/lib/types";

function Rules({ title, items, good }: { title: string; items: string[]; good: boolean }) {
  if (!items.length) return null;
  const Icon = good ? CheckIcon : XIcon;
  return (
    <div className="space-y-2 rounded-xl border p-3">
      <h3 className="font-medium text-sm">{title}</h3>
      <ul className="space-y-1.5 text-sm">
        {items.map((item) => (
          <li className="flex gap-2" key={item}>
            <Icon aria-hidden className={good ? "mt-0.5 size-4 shrink-0 text-success-foreground" : "mt-0.5 size-4 shrink-0 text-destructive-foreground"} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function StyleGuide({ guide, doList, avoidList }: { guide: RichContent; doList: string[]; avoidList: string[] }) {
  return (
    <div className="space-y-4">
      <RichText editable={false} label="Style guide" value={guide} />
      {(doList.length > 0 || avoidList.length > 0) && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Rules good items={doList} title="Do this" />
          <Rules good={false} items={avoidList} title="Avoid this" />
        </div>
      )}
    </div>
  );
}
