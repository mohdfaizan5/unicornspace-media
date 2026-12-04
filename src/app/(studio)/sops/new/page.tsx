import type { Metadata } from "next";
import { SopEditor } from "@/features/sops/components/sop-editor";

export const metadata: Metadata = { title: "New SOP" };

export default function Page() {
  return <SopEditor />;
}
