"use client";

import { can } from "@/features/auth/lib/permissions";
import { useCurrentUser } from "@/features/studio/lib/store";
import { AdminDashboard } from "./admin-dashboard";
import { EditorDashboard } from "./editor-dashboard";

export function DashboardView() {
  const user = useCurrentUser();
  return can(user, "projects:viewAll") ? <AdminDashboard /> : <EditorDashboard />;
}
