import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageBasedAnalysisForm } from "@/components/features/image-analysis-form";
import { VoiceTriage } from "@/components/features/voice-triage";

export default function Home() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>AI Triage</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-2">
          <VoiceTriage />
          <ImageBasedAnalysisForm />
        </CardContent>
      </Card>
    </div>
  );
}
