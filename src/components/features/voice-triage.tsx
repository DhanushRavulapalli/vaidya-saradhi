'use client';
import { useState, useRef } from 'react';
import { Mic, Pause, Loader2, Sparkles, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { AIResultCard } from '../ai-result-card';
import { VoiceBasedAISymptomTriageOutput, voiceBasedAISymptomTriage } from '@/ai/flows/voice-based-ai-symptom-triage';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Label } from '../ui/label';
import { useActivity } from '@/context/activity-context';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

const languages = [
    { code: 'en-US', name: 'English (US)' },
    { code: 'as-IN', name: 'Assamese' },
    { code: 'bn-IN', name: 'Bengali' },
    { code: 'brx-IN', name: 'Bodo' },
    { code: 'doi-IN', name: 'Dogri' },
    { code: 'gu-IN', name: 'Gujarati' },
    { code: 'hi-IN', name: 'Hindi' },
    { code: 'kn-IN', name: 'Kannada' },
    { code: 'ks-IN', name: 'Kashmiri' },
    { code: 'kok-IN', name: 'Konkani' },
    { code: 'mai-IN', name: 'Maithili' },
    { code: 'ml-IN', name: 'Malayalam' },
    { code: 'mni-IN', name: 'Manipuri' },
    { code: 'mr-IN', name: 'Marathi' },
    { code: 'ne-IN', name: 'Nepali' },
    { code: 'or-IN', name: 'Odia' },
    { code: 'pa-IN', name: 'Punjabi' },
    { code: 'sa-IN', name: 'Sanskrit' },
    { code: 'sat-IN', name: 'Santali' },
    { code: 'sd-IN', name: 'Sindhi' },
    { code: 'ta-IN', name: 'Tamil' },
    { code: 'te-IN', name: 'Telugu' },
    { code: 'ur-IN', name: 'Urdu' },
];

export function VoiceTriage() {
  const { t } = useTranslation();
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<VoiceBasedAISymptomTriageOutput | null>(null);
  const [audioDataUri, setAudioDataUri] = useState<string | null>(null);
  const [transcribedText, setTranscribedText] = useState<string>('');
  const [language, setLanguage] = useState('en-US'); 
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();
  const { addActivity, addAiDiagnosis } = useActivity();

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
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
      recognition.lang = language;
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
    setIsLoading(true);
    setAnalysisResult(null);
    try {
      const result = await voiceBasedAISymptomTriage({
        voiceDataUri: audioDataUri,
        language: language,
        transcribedText,
      });
      setAnalysisResult(result);
      const diagnosisResult = `${result.conditionPrediction} (${Math.round(result.confidenceScore * 100)}%)`;
      addActivity({
        type: 'Voice Triage',
        result: diagnosisResult,
        status: 'Completed'
      });
      addAiDiagnosis({
        type: 'Voice Triage',
        result: diagnosisResult,
        imageId: null,
      });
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
        language={language}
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
        <div className='w-full max-w-sm space-y-2'>
            <Label htmlFor='language-select' className='flex items-center gap-2 text-muted-foreground'><Languages size={16}/> {t('Language')}</Label>
            <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger id='language-select' className="w-full md:w-1/2">
                    <SelectValue placeholder={t('Select language')} />
                </SelectTrigger>
                <SelectContent>
                    {languages.map(lang => (
                        <SelectItem key={lang.code} value={lang.code}>{t(lang.name)}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
        <Button size="icon" className="h-20 w-20 rounded-full" variant={isRecording ? 'destructive' : 'default'} onClick={handleToggleRecording}>
          {isRecording ? <Pause className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
        </Button>
        {transcribedText && (
          <div className="w-full p-3 border rounded-md bg-muted text-muted-foreground">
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
