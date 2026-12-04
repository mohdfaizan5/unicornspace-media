import type { Metadata } from "next";
import { Suspense } from "react";
import { VideoForm } from "@/features/videos/components/video-form";

export const metadata: Metadata = { title: "New video" };

export default function Page() {
  // useSearchParams (?ideaId=) needs a Suspense boundary.
  return (
    <Suspense>
      <VideoForm />
    </Suspense>
  );
}
