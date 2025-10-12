'use client';
import { useState, useRef } from 'react';
import { Mic, Pause, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { AIResultCard } from '../ai-result-card';
import { VoiceBasedAISymptomTriageOutput, voiceBasedAISymptomTriage } from '@/ai/flows/voice-based-ai-symptom-triage';
import { useActivity } from '@/context/activity-context';
import { useTranslation } from 'react-i18next';
import { useFirebase } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export function VoiceTriage() {
  const { t, i18n } = useTranslation();
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<VoiceBasedAISymptomTriageOutput | null>(null);
  const [audioDataUri, setAudioDataUri] = useState<string | null>(null);
  const [transcribedText, setTranscribedText] = useState<string>('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();
  const { setLatestDiagnostic } = useActivity();
  const { firestore, user } = useFirebase();

  const getMicrophonePermission = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast({
            title: t('Media Devices Not Supported'),
            description: t('Your browser does not support the Media Devices API.'),
            variant: 'destructive',
        });
        return null;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      return stream;
    } catch (error) {
      console.error('Error accessing microphone:', error);
      toast({
        title: t('Microphone Access Denied'),
        description: t('Please enable microphone permissions in your browser settings.'),
        variant: 'destructive',
      });
      return null;
    }
  };

  const startRecording = async () => {
    const stream = await getMicrophonePermission();
    if (stream) {
      setIsRecording(true);
      setAudioDataUri(null);
      setTranscribedText('');
      audioChunksRef.current = [];
      
      const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
      recognition.lang = i18n.language;
      recognition.interimResults = true;
      
      recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        setTranscribedText(finalTranscript + interimTranscript);
      };
      
      recognition.start();

      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        recognition.stop();
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          setAudioDataUri(reader.result as string);
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleAnalyze = async () => {
    if (!audioDataUri) {
      toast({
        title: t('No recording found'),
        description: t('Please record your symptoms first.'),
        variant: 'destructive',
      });
      return;
    }
     if (!firestore || !user) {
        toast({ title: "Error", description: "User not authenticated", variant: "destructive" });
        return;
    }

    setIsLoading(true);
    setAnalysisResult(null);
    try {
      const result = await voiceBasedAISymptomTriage({
        voiceDataUri: audioDataUri,
        language: i18n.language,
        transcribedText,
      });
      setAnalysisResult(result);
      
      const diagnosticsCollection = collection(firestore, `users/${user.uid}/diagnostics`);
      const newDiagDoc = await addDocumentNonBlocking(diagnosticsCollection, {
          primaryDisease: result.conditionPrediction,
          createdAt: serverTimestamp(),
      });

      if (newDiagDoc) {
          const summariesCollection = collection(firestore, `users/${user.uid}/assistantSummaries`);
          await addDocumentNonBlocking(summariesCollection, {
              primaryDisease: result.conditionPrediction,
              diagId: newDiagDoc.id,
              createdAt: serverTimestamp(),
          });
          setLatestDiagnostic(newDiagDoc.id, result.conditionPrediction);

          if (result.medicationSuggestion) {
              const prescriptionsCollection = collection(firestore, `users/${user.uid}/prescriptions`);
              await addDocumentNonBlocking(prescriptionsCollection, {
                  diagId: newDiagDoc.id,
                  aiRecommended: true,
                  meds: [result.medicationSuggestion],
                  createdAt: serverTimestamp(),
              });
          }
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

  const handleReset = () => {
    setAnalysisResult(null);
    setIsRecording(false);
    setIsLoading(false);
    setAudioDataUri(null);
    setTranscribedText('');
  };

  if (analysisResult) {
    return (
      <AIResultCard
        title="Voice Analysis Result"
        diagnosis={analysisResult.conditionPrediction}
        confidence={analysisResult.confidenceScore}
        howToHandle={analysisResult.howToHandle}
        medicationSuggestion={analysisResult.medicationSuggestion}
        precautions={analysisResult.precautions}
        language={i18n.language}
        onReset={handleReset}
      />
    );
  }

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Mic />
          {t('Speak Symptoms')}
        </CardTitle>
        <CardDescription>{t('Speak Symptoms Description')}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <Button size="icon" className="h-20 w-20 rounded-full" variant={isRecording ? 'destructive' : 'default'} onClick={handleToggleRecording}>
          {isRecording ? <Pause className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
        </Button>
        {transcribedText && (
          <div className="w-full p-3 border rounded-md bg-muted text-muted-foreground text-sm">
            {transcribedText}
          </div>
        )}
      </CardContent>
      <CardFooter className="justify-center">
        <Button onClick={handleAnalyze} disabled={isLoading || isRecording || !audioDataUri}>
          {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {t('Analyze Voice')}
        </Button>
      </CardFooter>
    </Card>
  );
}
