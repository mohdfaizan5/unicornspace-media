import type { Metadata } from "next";
import { DocView } from "@/features/learning/components/doc-view";

export const metadata: Metadata = { title: "Learning" };

export default async function Page({ params }: { params: Promise<{ docId: string }> }) {
  const { docId } = await params;
  return <DocView docId={docId} />;
}
