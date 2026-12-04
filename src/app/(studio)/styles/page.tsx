import type { Metadata } from "next";
import { StyleLibrary } from "@/features/styles/components/style-library";

export const metadata: Metadata = { title: "Styles" };

export default function Page() {
  return <StyleLibrary />;
}
