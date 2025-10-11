import { ImageBasedAnalysisForm } from "@/components/features/image-analysis-form";
import { VoiceTriage } from "@/components/features/voice-triage";

export default function Home() {
  return (
    <div className="grid gap-6">
      <VoiceTriage />
      <ImageBasedAnalysisForm />
    </div>
  );
}
