import type { Metadata } from "next";
import { IdeaForm } from "@/features/ideas/components/idea-form";

export const metadata: Metadata = { title: "New idea" };

export default function Page() {
  return <IdeaForm />;
}
