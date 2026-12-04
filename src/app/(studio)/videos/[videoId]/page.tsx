import type { Metadata } from "next";
import { VideoDetail } from "@/features/videos/components/video-detail";

export const metadata: Metadata = { title: "Video" };

export default async function Page({ params }: { params: Promise<{ videoId: string }> }) {
  const { videoId } = await params;
  return <VideoDetail videoId={videoId} />;
}
