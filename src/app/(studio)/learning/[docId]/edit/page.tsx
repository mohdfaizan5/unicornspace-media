import type { Metadata } from "next";
import { DocForm } from "@/features/learning/components/doc-form";

export const metadata: Metadata = { title: "Edit page" };

export default async function Page({ params }: { params: Promise<{ docId: string }> }) {
  const { docId } = await params;
  return <DocForm docId={docId} />;
}
