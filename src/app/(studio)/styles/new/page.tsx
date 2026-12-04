import type { Metadata } from "next";
import { StyleForm } from "@/features/styles/components/style-form";

export const metadata: Metadata = { title: "New style" };

export default function Page() {
  return <StyleForm />;
}
