'use client';
import { ImageBasedAnalysisForm } from "@/components/features/image-analysis-form";
import { VoiceTriage } from "@/components/features/voice-triage";
import { useActivity } from "@/context/activity-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

export default function Home() {
  const { primaryDisease } = useActivity();

  return (
    <div className="space-y-6">
      {primaryDisease && (
        <Card className="bg-yellow-100 dark:bg-yellow-900 border-yellow-400">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
              <AlertCircle />
              Current Diagnosis: {primaryDisease}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-yellow-700 dark:text-yellow-300">
            All actions and records are now related to this diagnosis. To start a new diagnosis for a different issue, use one of the AI assistant tools below.
          </CardContent>
        </Card>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        <VoiceTriage />
        <ImageBasedAnalysisForm />
      </div>
    </div>
  );
}
