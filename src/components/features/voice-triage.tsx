'use client';
import { useState } from 'react';
import { Mic, Pause, Loader2, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { AIResultCard } from '../ai-result-card';

// Mock data to simulate AI response
const mockResponse = {
  conditionPrediction: "Common Cold",
  confidenceScore: 0.85,
  recommendedAction: "Rest, stay hydrated, and monitor symptoms. If fever persists for more than 3 days, consult a doctor.",
  shouldReferToDoctor: false,
};

export function VoiceTriage() {
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<typeof mockResponse | null>(null);
  const { toast } = useToast();

  const handleToggleRecording = () => {
    setIsRecording(!isRecording);
  };
  
  const handleAnalyze = () => {
    if (!isRecording) {
      toast({
        title: "No recording found",
        description: "Please record your symptoms first.",
        variant: "destructive"
      });
      return;
    }
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setAnalysisResult(mockResponse);
      setIsLoading(false);
      setIsRecording(false);
    }, 1500);
  };

  const handleReset = () => {
    setAnalysisResult(null);
    setIsRecording(false);
    setIsLoading(false);
  };

  if (analysisResult) {
    return (
      <AIResultCard
        title="Voice Analysis Result"
        diagnosis={analysisResult.conditionPrediction}
        confidence={analysisResult.confidenceScore}
        recommendation={analysisResult.recommendedAction}
        onReset={handleReset}
      />
    );
  }

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mic />
          Speak Symptoms
        </CardTitle>
        <CardDescription>Describe your symptoms in your local language. We'll analyze them for you.</CardDescription>
      </CardHeader>
      <CardFooter className="flex flex-col items-center gap-4">
        <Button size="icon" className="h-20 w-20 rounded-full" variant={isRecording ? 'destructive' : 'default'} onClick={handleToggleRecording}>
            {isRecording ? <Pause className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
        </Button>
        <Button onClick={handleAnalyze} className="w-full" disabled={isLoading || !isRecording}>
          {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
          Analyze Voice
        </Button>
      </CardFooter>
    </Card>
  );
}
