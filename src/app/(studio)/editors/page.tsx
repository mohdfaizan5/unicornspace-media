import type { Metadata } from "next";
import { EditorDirectory } from "@/features/editors/components/directory";

export const metadata: Metadata = { title: "Editors" };

export default function Page() {
  return <EditorDirectory />;
}
