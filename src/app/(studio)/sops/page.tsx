import type { Metadata } from "next";
import { SopLibrary } from "@/features/sops/components/sop-library";

export const metadata: Metadata = { title: "SOP library" };

export default function Page() {
  return <SopLibrary />;
}
