import type { Metadata } from "next";
import { Board } from "@/features/videos/components/board";

export const metadata: Metadata = { title: "Videos" };

export default function Page() {
  return <Board />;
}
