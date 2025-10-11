'use client';
import { useState, useRef, useEffect } from 'react';
import { Camera, Loader2, Sparkles, Video, Pause, Play, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export function VideoAnalysisForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Not Supported',
          description: 'Your browser does not support camera access.',
        });
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this app.',
        });
      }
    };

    getCameraPermission();

    return () => {
      // Clean up stream
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    }
  }, [toast]);

  const handleStartRecording = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      mediaRecorderRef.current = new MediaRecorder(stream);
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
  
  const handleReset = () => {
    setRecordedVideoUrl(null);
    if(videoRef.current && videoRef.current.srcObject){
        const stream = videoRef.current.srcObject as MediaStream;
        videoRef.current.play();
    }
  };

  const handleAnalyze = () => {
    setIsLoading(true);
    // Placeholder for AI analysis
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: 'Analysis Submitted',
        description: 'Your video has been sent for analysis (demo).',
      });
    }, 2000);
  };

  return (
    <Card className="flex flex-col justify-between md:col-span-2">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Video />
          Record a Video of Your Symptom
        </CardTitle>
        <CardDescription>Record a short video of your symptom (e.g., a tremor, cough, or limited movement).</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <div className="w-full max-w-md border-2 border-dashed rounded-lg p-2">
          <video ref={videoRef} className="w-full aspect-video rounded-md" autoPlay muted playsInline src={recordedVideoUrl || undefined} loop={!!recordedVideoUrl} controls={!!recordedVideoUrl}/>
        </div>
        {hasCameraPermission === false && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Camera Access Required</AlertTitle>
            <AlertDescription>
              Please allow camera access in your browser to use this feature.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
      <CardFooter className="justify-center flex-wrap gap-2">
        {!recordedVideoUrl ? (
            <Button onClick={isRecording ? handleStopRecording : handleStartRecording} disabled={hasCameraPermission === false}>
            {isRecording ? <Pause /> : <Play />}
            {isRecording ? 'Stop Recording' : 'Start Recording'}
            </Button>
        ) : (
            <>
                <Button onClick={handleReset} variant="outline">Record Again</Button>
                <Button onClick={handleAnalyze} disabled={isLoading}>
                    {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
                    Analyze Video
                </Button>
            </>
        )}
      </CardFooter>
    </Card>
  );
}
