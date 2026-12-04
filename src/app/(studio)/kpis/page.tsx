import type { Metadata } from "next";
import { KpiLibrary } from "@/features/kpis/components/kpi-library";

export const metadata: Metadata = { title: "KPI library" };

export default function Page() {
  return <KpiLibrary />;
}
