import type { Metadata } from "next";
import { EditorProfile } from "@/features/editors/components/profile";

export const metadata: Metadata = { title: "Editor profile" };

export default async function Page({ params }: { params: Promise<{ editorId: string }> }) {
  const { editorId } = await params;
  return <EditorProfile editorId={editorId} />;
}
