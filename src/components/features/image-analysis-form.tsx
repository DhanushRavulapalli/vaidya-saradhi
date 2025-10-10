'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Camera, Loader2, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { imageBasedSkinConditionAnalysis, ImageBasedSkinConditionAnalysisOutput } from '@/ai/flows/image-based-skin-condition-analysis';
import { useToast } from '@/hooks/use-toast';
import { AIResultCard } from '../ai-result-card';
import { useActivity } from '@/context/activity-context';
import Link from 'next/link';

const formSchema = z.object({
  photoDataUri: z.string().min(1, 'Please upload an image.'),
});

type FormValues = z.infer<typeof formSchema>;

export function ImageBasedAnalysisForm() {
  const [analysisResult, setAnalysisResult] = useState<ImageBasedSkinConditionAnalysisOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const { toast } = useToast();
  const { addActivity, addAiDiagnosis } = useActivity();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      photoDataUri: '',
    },
    mode: 'onChange',
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUri = reader.result as string;
        setPreview(dataUri);
        form.setValue('photoDataUri', dataUri, { shouldValidate: true });
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    setAnalysisResult(null);
    try {
      const result = await imageBasedSkinConditionAnalysis(data);
      setAnalysisResult(result);
      const diagnosisResult = `${result.diagnosis} (${Math.round(result.confidenceScore * 100)}%)`;
      addActivity({
        type: 'Skin Analysis',
        result: diagnosisResult,
        status: 'Completed'
      });
      addAiDiagnosis({
        type: 'Skin Analysis',
        result: diagnosisResult,
        imageId: 'skinRash', // Using a placeholder for now
      });
    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        title: 'Analysis Failed',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (analysisResult) {
    return (
      <AIResultCard
        title="Skin Analysis Result"
        diagnosis={analysisResult.diagnosis}
        confidence={analysisResult.confidenceScore}
        howToHandle={analysisResult.howToHandle}
        medicationSuggestion={analysisResult.medicationSuggestion}
        precautions={analysisResult.precautions}
        language="en-US" // Defaulting to English for this form
        onReset={() => {
          setAnalysisResult(null);
          setPreview(null);
          form.reset();
        }}
      />
    );
  }

  return (
    <Card className="flex flex-col justify-between">
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <Camera />
            Upload Symptoms
          </CardTitle>
          <CardDescription>Upload a photo of a skin rash or other visual symptom for analysis.</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <label
            htmlFor="image-upload"
            className="flex w-48 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-6 text-center hover:border-primary"
          >
            {preview ? (
              <img src={preview} alt="Symptom preview" className="mx-auto h-24 w-24 rounded-md object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <Camera className="h-8 w-8" />
                <span>Click to upload</span>
              </div>
            )}
          </label>
          <input id="image-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </CardContent>
        <CardFooter className="justify-center">
          <Button type="submit" disabled={isLoading || !form.formState.isValid}>
            {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
            Analyze Image
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
