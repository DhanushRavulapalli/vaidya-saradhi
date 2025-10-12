
'use client';

import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Camera, FlaskConical, Loader2, Sparkles, Video, X, Upload } from 'lucide-react';
import { collection, serverTimestamp } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { interpretTestResults, InterpretTestResultsOutput } from '@/ai/flows/diagnostic-test-result-interpretation';
import { useToast } from '@/hooks/use-toast';
import { AIResultCard } from '../ai-result-card';
import { useTranslation } from 'react-i18next';
import { useActivity } from '@/context/activity-context';
import { useFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Alert, AlertTitle, AlertDescription } from '../ui/alert';

const formSchema = z.object({
  testType: z.string().min(1, 'Please select a test type.'),
  testImage: z.string().min(1, 'Please upload an image of the test result.'),
});

type FormValues = z.infer<typeof formSchema>;

export function DiagnosticTestForm() {
  const { t } = useTranslation();
  const [analysisResult, setAnalysisResult] = useState<InterpretTestResultsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileInfo, setFileInfo] = useState<{name: string, type: string, size: number} | null>(null);
  const { toast } = useToast();
  const { currentDiagnosticId } = useActivity();
  const { firestore, user } = useFirebase();

  const [cameraMode, setCameraMode] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      testType: '',
      testImage: '',
    },
    mode: 'onChange',
  });

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    }
  };

  useEffect(() => {
    return () => {
      stopCamera(); // Cleanup on unmount
    };
  }, []);

  const getCameraPermission = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast({
        title: t('Camera Not Supported'),
        description: t('Your browser does not support camera access.'),
        variant: 'destructive',
      });
      setHasCameraPermission(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      setHasCameraPermission(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: t('Camera Access Denied'),
        description: t('Please enable camera permissions in your browser settings to use this app.'),
      });
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileInfo({ name: file.name, type: file.type, size: file.size });
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUri = reader.result as string;
        setPreview(dataUri);
        form.setValue('testImage', dataUri, { shouldValidate: true });
        setCameraMode(false);
        stopCamera();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTakePicture = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUri = canvas.toDataURL('image/jpeg');
        setPreview(dataUri);
        form.setValue('testImage', dataUri, { shouldValidate: true });
        setCameraMode(false);
        stopCamera();
      }
    }
  };

  const handleToggleCameraMode = async () => {
    if (cameraMode) {
      setCameraMode(false);
      stopCamera();
    } else {
      setPreview(null);
      form.setValue('testImage', '', { shouldValidate: false });
      setCameraMode(true);
      await getCameraPermission();
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const onSubmit = async (data: FormValues) => {
    if (!currentDiagnosticId || !firestore || !user) {
      toast({
        title: t('Error'),
        description: t('Not ready to save test results. Please ensure you have an active diagnosis.'),
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setAnalysisResult(null);
    try {
      // First, save the report to Firestore
      const reportsCollection = collection(firestore, `users/${user.uid}/testReports`);
      await addDocumentNonBlocking(reportsCollection, {
          diagId: currentDiagnosticId,
          fileMeta: fileInfo,
          createdAt: serverTimestamp(),
      });
      
      // Then, run the AI interpretation
      const result = await interpretTestResults(data);
      setAnalysisResult(result);

      toast({
        title: t('Report Submitted'),
        description: t('Your test report has been saved.'),
      });

    } catch (error) {
      console.error('Submission or Interpretation failed:', error);
      toast({
        title: t('Submission Failed'),
        description: t('Something went wrong. Please try again.'),
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
      setAnalysisResult(null);
      setPreview(null);
      setCameraMode(false);
      stopCamera();
      form.reset();
  };

  if (analysisResult) {
    return (
      <AIResultCard
        title="Diagnostic Test Result"
        diagnosis={analysisResult.interpretation}
        confidence={analysisResult.confidenceScore}
        howToHandle={analysisResult.howToHandle}
        medicationSuggestion={analysisResult.medicationSuggestion}
        precautions={analysisResult.precautions}
        language="en-US" // Defaulting to English for this form
        onReset={resetForm}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FlaskConical />
          {t('Scan Diagnostic Test')}
        </CardTitle>
        <CardDescription>{t('Scan Diagnostic Test Description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="testType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('Test Type')}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('Select a test type')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Urine Strip">{t('Urine Strip')}</SelectItem>
                      <SelectItem value="Glucometer">{t('Glucometer')}</SelectItem>
                      <SelectItem value="BP Monitor">{t('BP Monitor')}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="testImage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('Test Result Image')}</FormLabel>
                  <FormControl>
                    <div className="flex flex-col items-center gap-4">
                      {cameraMode ? (
                        <div className="w-full max-w-sm aspect-video bg-muted rounded-md overflow-hidden relative flex items-center justify-center">
                          <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                          {hasCameraPermission === false && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4">
                              <Alert variant="destructive">
                                <AlertTitle>{t('Camera Access Required')}</AlertTitle>
                                <AlertDescription>{t('Please allow camera access in your browser to use this feature.')}</AlertDescription>
                              </Alert>
                            </div>
                          )}
                        </div>
                      ) : (
                        <label
                          htmlFor="test-image-upload"
                          className="flex w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-6 text-center hover:border-primary"
                        >
                          {preview ? (
                            <img src={preview} alt={t('Test preview')} className="mx-auto max-h-48 rounded-md object-contain" />
                          ) : (
                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                              <Upload className="h-8 w-8" />
                              <span>{t('Click to upload image')}</span>
                            </div>
                          )}
                        </label>
                      )}
                      <input ref={fileInputRef} id="test-image-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                      
                      <div className="flex items-center gap-2">
                        {cameraMode ? (
                          <>
                            <Button type="button" onClick={handleTakePicture} disabled={hasCameraPermission === false}>
                              <Camera />
                              {t('Take Picture')}
                            </Button>
                            <Button type="button" variant="ghost" size="icon" onClick={handleToggleCameraMode}>
                              <X />
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button type="button" variant="outline" onClick={handleUploadClick}>
                              <Upload />
                              {t('Click to upload')}
                            </Button>
                            <Button type="button" variant="outline" onClick={handleToggleCameraMode}>
                              <Video />
                              {t('Use Camera')}
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Button type="submit" className="w-full" disabled={isLoading || !form.formState.isValid || !currentDiagnosticId}>
              {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
              {t('Interpret Results')}
            </Button>
            {!currentDiagnosticId && <p className="text-xs text-center text-destructive">{t("Please start a new diagnosis from the home page first.")}</p>}
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

    

    