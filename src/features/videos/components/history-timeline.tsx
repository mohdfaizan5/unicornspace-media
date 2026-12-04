"use client";

import { formatDateTime } from "@/features/studio/lib/format";
import { useUserMap } from "@/features/studio/lib/store";
import type { HistoryEvent } from "@/features/studio/lib/types";

export function HistoryTimeline({ events }: { events: HistoryEvent[] }) {
  const users = useUserMap();
  return (
    <ol className="space-y-4 border-s ps-4">
      {[...events].reverse().map((e) => (
        <li className="relative" key={e.id}>
          <span aria-hidden className="-start-[1.28rem] absolute top-1.5 size-2 rounded-full bg-ring" />
          <p className="text-sm">{e.message}</p>
          <p className="text-muted-foreground text-xs">
            {users.get(e.actorId)?.name ?? "System"} · <time dateTime={e.at}>{formatDateTime(e.at)}</time>
          </p>
        </li>
      ))}
    </ol>
  );
}
