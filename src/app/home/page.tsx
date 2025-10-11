'use client';
import { ImageBasedAnalysisForm } from "@/components/features/image-analysis-form";
import { VideoAnalysisForm } from "@/components/features/video-analysis-form";
import { VoiceTriage } from "@/components/features/voice-triage";

export default function Home() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <VoiceTriage />
      <ImageBasedAnalysisForm />
      <VideoAnalysisForm />
    </div>
  );
}
