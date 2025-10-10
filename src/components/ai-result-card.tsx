'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Stethoscope } from 'lucide-react';

interface AIResultCardProps {
  title: string;
  diagnosis: string;
  confidence: number;
  howToHandle?: string;
  medicationSuggestion?: string;
  precautions?: string;
  onReset: () => void;
}

export function AIResultCard({ title, diagnosis, confidence, howToHandle, medicationSuggestion, precautions, onReset }: AIResultCardProps) {
  const confidencePercent = Math.round(confidence * 100);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>This is a preliminary analysis. Always consult a doctor for a final diagnosis.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="font-semibold text-lg">Potential Condition</h3>
          <p className="text-xl text-primary font-bold">{diagnosis}</p>
        </div>
        <div>
          <div className="flex justify-between text-sm mb-1">
            <h3 className="font-semibold">Confidence Score</h3>
            <span className="font-bold text-primary">{confidencePercent}%</span>
          </div>
          <Progress value={confidencePercent} />
        </div>
        {howToHandle && (
          <div>
            <h3 className="font-semibold text-lg">How to Handle</h3>
            <p>{howToHandle}</p>
          </div>
        )}
        {medicationSuggestion && (
          <div>
            <h3 className="font-semibold text-lg">Medication Suggestion</h3>
            <p>{medicationSuggestion}</p>
          </div>
        )}
        {precautions && (
            <div>
                <h3 className="font-semibold text-lg">Precautions & Next Steps</h3>
                <p>{precautions}</p>
            </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col sm:flex-row gap-2">
        <Button onClick={onReset} variant="outline" className="w-full sm:w-auto">
          <ArrowLeft />
          New Analysis
        </Button>
        <Button className="w-full sm:w-auto">
          <Stethoscope />
          Consult a Doctor
        </Button>
      </CardFooter>
    </Card>
  );
}
