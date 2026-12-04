import { mutate } from "@/features/studio/lib/store";
import type { AccountStatus, Role } from "@/features/studio/lib/types";

// BACKEND: admin-only server actions. UPDATE public.profiles SET status/role, and
// refuse to demote the last approved admin inside the same transaction.
export function setAccountStatus(userId: string, status: AccountStatus) {
  mutate((d) => {
    const user = d.users.find((u) => u.id === userId);
    if (user) user.status = status;
  });
}

export function setRole(userId: string, role: Role): { ok: boolean; error?: string } {
  let error: string | undefined;
  mutate((d) => {
    const user = d.users.find((u) => u.id === userId);
    if (!user) return;
    const admins = d.users.filter((u) => u.role === "admin" && u.status === "approved");
    if (user.role === "admin" && role !== "admin" && admins.length <= 1) {
      error = "The studio needs at least one admin.";
      return;
    }
    user.role = role;
  });
  return { ok: !error, error };
}
