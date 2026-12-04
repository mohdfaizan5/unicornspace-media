import type { Metadata } from "next";
import { IdeaList } from "@/features/ideas/components/idea-list";

export const metadata: Metadata = { title: "Ideas" };

export default function Page() {
  return <IdeaList />;
}
