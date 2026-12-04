import type { Metadata } from "next";
import { IdeaDetail } from "@/features/ideas/components/idea-detail";

export const metadata: Metadata = { title: "Idea" };

export default async function Page({ params }: { params: Promise<{ ideaId: string }> }) {
  const { ideaId } = await params;
  return <IdeaDetail ideaId={ideaId} />;
}
