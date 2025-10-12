'use client';
import { ImageBasedAnalysisForm } from "@/components/features/image-analysis-form";
import { VoiceTriage } from "@/components/features/voice-triage";

export default function Home() {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <VoiceTriage />
        <ImageBasedAnalysisForm />
      </div>
    </div>
  );
}
