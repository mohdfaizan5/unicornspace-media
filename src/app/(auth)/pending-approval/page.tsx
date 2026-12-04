import type { Metadata } from "next";
import { PendingScreen } from "@/features/auth/components/pending-screen";

export const metadata: Metadata = { title: "Pending approval" };

export default function Page() {
  return <PendingScreen />;
}
