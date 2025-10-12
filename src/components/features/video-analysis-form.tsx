'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Loader2, Sparkles, Video, Pause, Play, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useTranslation } from 'react-i18next';

export function VideoAnalysisForm() {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraOn(false);
    if(videoRef.current) {
        videoRef.current.srcObject = null;
    }
  }, []);


  const startLiveStream = useCallback(async () => {
    if (streamRef.current) {
      stopStream();
    }
    
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: t('Camera Not Supported'),
        description: t('Your browser does not support camera access.'),
      });
      return null;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      setHasCameraPermission(true);
      setIsCameraOn(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      return stream;
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      setIsCameraOn(false);
      toast({
        variant: 'destructive',
        title: t('Camera Access Denied'),
        description: t('Please enable camera permissions in your browser settings to use this app.'),
      });
      return null;
    }
  }, [toast, stopStream, t]);


  useEffect(() => {
    // Cleanup stream when component unmounts
    return () => {
      stopStream();
    }
  }, [stopStream]);

  const handleStartRecording = async () => {
    let stream = streamRef.current;
    if (!isCameraOn || !stream) {
      stream = await startLiveStream();
      if (!stream) return; // Could not get stream
    }

    if (stream) {
      // Use a common MIME type for web
      const options = { mimeType: 'video/webm' };
      mediaRecorderRef.current = new MediaRecorder(stream, options);
      recordedChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setRecordedVideoUrl(url);
        stopStream();
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };
  
  const handleReset = async () => {
    if (recordedVideoUrl) {
      URL.revokeObjectURL(recordedVideoUrl);
    }
    setRecordedVideoUrl(null);
    setIsRecording(false);
    stopStream();
  };

  const handleAnalyze = () => {
    setIsLoading(true);
    // Placeholder for AI analysis
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: t('Analysis Submitted'),
        description: t('Your video has been sent for analysis (demo).'),
      });
    }, 2000);
  };

  return (
    <Card className="flex flex-col justify-between md:col-span-2">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Video />
          {t('Record Video Symptom')}
        </CardTitle>
        <CardDescription>{t('Record Video Symptom Description')}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <div className="w-full max-w-md border-2 border-dashed rounded-lg p-2 bg-black">
          <video 
            ref={videoRef} 
            className="w-full aspect-video rounded-md" 
            autoPlay 
            muted 
            playsInline 
            src={recordedVideoUrl || undefined} 
            loop={!!recordedVideoUrl} 
            controls={!!recordedVideoUrl}
          />
        </div>
        {hasCameraPermission === false && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>{t('Camera Access Required')}</AlertTitle>
            <AlertDescription>
              {t('Please allow camera access in your browser to use this feature.')}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
      <CardFooter className="justify-center flex-wrap gap-2">
        {!recordedVideoUrl ? (
          <>
            {!isCameraOn && !isRecording && (
                <Button onClick={startLiveStream} disabled={hasCameraPermission === false}>
                    <Camera />
                    {t('Turn on Camera')}
                </Button>
            )}
            {isCameraOn && (
              <Button onClick={isRecording ? handleStopRecording : handleStartRecording} disabled={hasCameraPermission !== true}>
                {isRecording ? <Pause /> : <Play />}
                {isRecording ? t('Stop Recording') : t('Start Recording')}
              </Button>
            )}
          </>
        ) : (
            <>
                <Button onClick={handleReset} variant="outline">{t('Record Again')}</Button>
                <Button onClick={handleAnalyze} disabled={isLoading}>
                    {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
                    {t('Analyze Video')}
                </Button>
            </>
        )}
      </CardFooter>
    </Card>
  );
}
