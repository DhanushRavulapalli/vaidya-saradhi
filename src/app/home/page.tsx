'use client';
import { ImageBasedAnalysisForm } from "@/components/features/image-analysis-form";
import { VoiceTriage } from "@/components/features/voice-triage";
import { useActivity } from "@/context/activity-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

export default function Home() {
  const { primaryDisease } = useActivity();

  return (
    <div className="space-y-6">
      {primaryDisease && (
        <Card className="bg-yellow-100 dark:bg-yellow-900 border-yellow-400">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200 text-base md:text-lg">
              <AlertCircle />
              Current Diagnosis: {primaryDisease}
            </CardTitle>
            <CardDescription className="text-yellow-700 dark:text-yellow-300">
              All actions and records are now related to this diagnosis. To start a new diagnosis, use one of the AI tools below.
            </CardDescription>
          </CardHeader>
        </Card>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        <VoiceTriage />
        <ImageBasedAnalysisForm />
      </div>
    </div>
  );
}
