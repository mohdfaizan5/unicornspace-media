import type { Metadata } from "next";
import { LearningLibrary } from "@/features/learning/components/learning-library";

export const metadata: Metadata = { title: "Learning" };

export default function Page() {
  return <LearningLibrary />;
}
