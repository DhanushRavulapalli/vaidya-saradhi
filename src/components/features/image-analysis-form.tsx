'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Camera, Loader2, Sparkles } from 'lucide-react';
import { collection, serverTimestamp } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { imageBasedSkinConditionAnalysis, ImageBasedSkinConditionAnalysisOutput } from '@/ai/flows/image-based-skin-condition-analysis';
import { useToast } from '@/hooks/use-toast';
import { AIResultCard } from '../ai-result-card';
import { useActivity } from '@/context/activity-context';
import { useTranslation } from 'react-i18next';
import { useFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';

const formSchema = z.object({
  photoDataUri: z.string().min(1, 'Please upload an image.'),
});

type FormValues = z.infer<typeof formSchema>;

export function ImageBasedAnalysisForm() {
  const { t } = useTranslation();
  const [analysisResult, setAnalysisResult] = useState<ImageBasedSkinConditionAnalysisOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const { toast } = useToast();
  const { setLatestDiagnostic } = useActivity();
  const { firestore, user } = useFirebase();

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
    if (!firestore || !user) {
        toast({ title: "Error", description: "User not authenticated", variant: "destructive" });
        return;
    }

    setIsLoading(true);
    setAnalysisResult(null);
    try {
      const result = await imageBasedSkinConditionAnalysis(data);
      setAnalysisResult(result);
      
      const diagnosticsCollection = collection(firestore, `users/${user.uid}/diagnostics`);
      const newDiagDoc = await addDocumentNonBlocking(diagnosticsCollection, {
          primaryDisease: result.diagnosis,
          createdAt: serverTimestamp(),
      });

      if (newDiagDoc) {
          const summariesCollection = collection(firestore, `users/${user.uid}/assistantSummaries`);
          await addDocumentNonBlocking(summariesCollection, {
              primaryDisease: result.diagnosis,
              diagId: newDiagDoc.id,
              createdAt: serverTimestamp(),
          });
          setLatestDiagnostic(newDiagDoc.id, result.diagnosis);
      }

    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        title: t('Analysis Failed'),
        description: t('Something went wrong. Please try again.'),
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
            {t('Upload Symptoms')}
          </CardTitle>
          <CardDescription>{t('Upload Symptoms Description')}</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <label
            htmlFor="image-upload"
            className="flex w-48 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-6 text-center hover:border-primary"
          >
            {preview ? (
              <img src={preview} alt={t('Symptom preview')} className="mx-auto h-24 w-24 rounded-md object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <Camera className="h-8 w-8" />
                <span>{t('Click to upload')}</span>
              </div>
            )}
          </label>
          <input id="image-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </CardContent>
        <CardFooter className="justify-center">
          <Button type="submit" disabled={isLoading || !form.formState.isValid}>
            {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
            {t('Analyze Image')}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
