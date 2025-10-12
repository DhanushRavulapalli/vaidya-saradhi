
'use client';
import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Camera, Loader2, Sparkles, Upload, Video, X, CameraIcon } from 'lucide-react';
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
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

const formSchema = z.object({
  photoDataUri: z.string().min(1, 'Please upload or capture an image.'),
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

  const [cameraMode, setCameraMode] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      photoDataUri: '',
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
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUri = reader.result as string;
        setPreview(dataUri);
        form.setValue('photoDataUri', dataUri, { shouldValidate: true });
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
        form.setValue('photoDataUri', dataUri, { shouldValidate: true });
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
      form.setValue('photoDataUri', '', { shouldValidate: false });
      setCameraMode(true);
      await getCameraPermission();
    }
  };

  const handleUploadClick = () => {
      fileInputRef.current?.click();
  }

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

        const reportsCollection = collection(firestore, `users/${user.uid}/testReports`);
        await addDocumentNonBlocking(reportsCollection, {
            diagId: newDiagDoc.id,
            fileMeta: { name: 'Skin Analysis Image', type: 'image/jpeg', size: data.photoDataUri.length },
            createdAt: serverTimestamp(),
            testImage: data.photoDataUri, // Save the image data URI
        });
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
        title="Skin Analysis Result"
        diagnosis={analysisResult.diagnosis}
        confidence={analysisResult.confidenceScore}
        howToHandle={analysisResult.howToHandle}
        homeRemedy={analysisResult.homeRemedy}
        medicationSuggestion={analysisResult.medicationSuggestion}
        precautions={analysisResult.precautions}
        language="en-US" // Defaulting to English for this form
        onReset={resetForm}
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
        <CardContent className="flex flex-col items-center justify-center gap-4">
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
            <div
              onClick={handleUploadClick}
              className="flex w-48 h-32 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-6 text-center hover:border-primary"
            >
              {preview ? (
                <img src={preview} alt={t('Symptom preview')} className="h-full w-full rounded-md object-contain" />
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Upload className="h-8 w-8" />
                  <span>{t('Click to upload')}</span>
                </div>
              )}
            </div>
          )}
          <input ref={fileInputRef} id="image-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />

          <div className="flex items-center gap-2">
            {cameraMode ? (
                 <Button type="button" onClick={handleTakePicture} disabled={hasCameraPermission === false}>
                    <CameraIcon />
                    {t('Take Picture')}
                 </Button>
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
             {cameraMode && (
                <Button type="button" variant="ghost" size="icon" onClick={handleToggleCameraMode}>
                    <X />
                </Button>
             )}
          </div>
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
