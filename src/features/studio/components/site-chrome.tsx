"use client";

import { usePathname } from "next/navigation";
import type * as React from "react";
import { isStudioPath } from "../lib/routes";

/**
 * Keeps the marketing site's narrow column, backdrop and dock exactly as before,
 * and lets studio routes use the full viewport.
 */
export function SiteChrome({
  backdrop,
  dock,
  children,
}: {
  backdrop: React.ReactNode;
  dock: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  if (isStudioPath(pathname)) return <>{children}</>;
  return (
    <>
      {backdrop}
      <div className="relative z-10 max-w-2xl mx-auto py-12 pb-24 sm:py-24 px-6">{children}</div>
      {dock}
    </>
  );
}
