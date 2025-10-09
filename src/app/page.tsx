import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageBasedAnalysisForm } from "@/components/features/image-analysis-form";
import { VoiceTriage } from "@/components/features/voice-triage";
import { RecentActivity } from "@/components/features/recent-activity";

export default function Home() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="flex flex-col gap-6">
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
      <div className="flex flex-col gap-6">
        <RecentActivity />
      </div>
    </div>
  );
}
