import type { Metadata } from "next";
import { VideoStage } from "@/components/video-stage";

export const metadata: Metadata = {
  title: "VIDEOS",
};

export default function VideosPage() {
  return <VideoStage />;
}
