import type { Metadata } from "next";
import { StyleForm } from "@/features/styles/components/style-form";

export const metadata: Metadata = { title: "Edit style" };

export default async function Page({ params }: { params: Promise<{ styleId: string }> }) {
  const { styleId } = await params;
  return <StyleForm styleId={styleId} />;
}
