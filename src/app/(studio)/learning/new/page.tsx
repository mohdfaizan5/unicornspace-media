import type { Metadata } from "next";
import { DocForm } from "@/features/learning/components/doc-form";

export const metadata: Metadata = { title: "New page" };

export default async function Page({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const { kind } = await searchParams;
  return <DocForm kind={kind === "lesson" ? "lesson" : "note"} />;
}
