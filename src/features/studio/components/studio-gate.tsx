"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import type * as React from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { can, type Permission } from "@/features/auth/lib/permissions";
import { useCurrentUser, useHydrated, useSessionUser } from "../lib/store";
import { AppShell } from "./app-shell";
import { EmptyState } from "./ui-bits";

export function LoadingScreen() {
  return (
    <div aria-busy className="mx-auto w-full max-w-5xl space-y-4 p-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-64 w-full" />
      <span className="sr-only">Loading studio</span>
    </div>
  );
}

/** BACKEND: replace with Neon Auth middleware (proxy.ts) plus a server-side session check. */
function SessionGate({ children }: { children: React.ReactNode }) {
  const user = useSessionUser();
  const router = useRouter();
  const redirect = !user ? "/login" : user.status !== "approved" ? "/pending-approval" : null;

  useEffect(() => {
    if (redirect) router.replace(redirect);
  }, [redirect, router]);

  if (redirect) return <LoadingScreen />;
  return <AppShell>{children}</AppShell>;
}

export function StudioGate({ children }: { children: React.ReactNode }) {
  // The mock store lives in the browser, so nothing meaningful can render on the server.
  const hydrated = useHydrated();
  // Remount page state when navigating between records of the same route.
  const pathname = usePathname();
  if (!hydrated) return <LoadingScreen />;
  return (
    <SessionGate>
      <div className="contents" key={pathname}>{children}</div>
    </SessionGate>
  );
}

export function NoAccess({ title = "You don't have access to this page", description = "Ask an admin if you think you should." }) {
  return (
    <EmptyState description={description} title={title}>
      <Button render={<Link href="/dashboard" />} variant="outline">Back to dashboard</Button>
    </EmptyState>
  );
}

export function RequirePermission({ permission, children }: { permission: Permission; children: React.ReactNode }) {
  const user = useCurrentUser();
  return can(user, permission) ? <>{children}</> : <NoAccess />;
}
