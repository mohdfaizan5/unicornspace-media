import type { Metadata } from "next";
import { StyleDetail } from "@/features/styles/components/style-detail";

export const metadata: Metadata = { title: "Style" };

export default async function Page({ params }: { params: Promise<{ styleId: string }> }) {
  const { styleId } = await params;
  return <StyleDetail styleId={styleId} />;
}
