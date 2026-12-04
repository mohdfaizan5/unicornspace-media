import type { Metadata } from "next";
import { SopEditor } from "@/features/sops/components/sop-editor";

export const metadata: Metadata = { title: "Edit SOP" };

export default async function Page({ params }: { params: Promise<{ sopId: string }> }) {
  const { sopId } = await params;
  return <SopEditor sopId={sopId} />;
}
