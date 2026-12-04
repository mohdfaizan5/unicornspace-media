"use client";

import Link from "next/link";
import type * as React from "react";
import { useHydrated } from "@/features/studio/lib/store";
import { LoadingScreen } from "@/features/studio/components/studio-gate";

export function AuthFrame({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-4">
      <Link className="font-semibold text-lg tracking-tight" href="/">
        Unicorn Space Media
      </Link>
      <div className="w-full max-w-sm">{hydrated ? children : <LoadingScreen />}</div>
    </main>
  );
}
