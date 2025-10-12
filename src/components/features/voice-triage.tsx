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

export function VoiceTriage() {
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
            title: 'Media Devices Not Supported',
            description: 'Your browser does not support the Media Devices API.',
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
        title: 'Microphone Access Denied',
        description: 'Please enable microphone permissions in your browser settings.',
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
        title: 'No recording found',
        description: 'Please record your symptoms first.',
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
        title: 'Analysis Failed',
        description: 'Something went wrong. Please try again.',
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
          Speak Symptoms
        </CardTitle>
        <CardDescription>Describe your symptoms in your local language. We'll analyze them for you.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <div className='w-full max-w-sm space-y-2'>
            <Label htmlFor='language-select' className='flex items-center gap-2 text-muted-foreground'><Languages size={16}/> Language</Label>
            <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger id='language-select' className="w-full md:w-1/2">
                    <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="en-US">English (US)</SelectItem>
                    <SelectItem value="as-IN">Assamese</SelectItem>
                    <SelectItem value="bn-IN">Bengali</SelectItem>
                    <SelectItem value="brx-IN">Bodo</SelectItem>
                    <SelectItem value="doi-IN">Dogri</SelectItem>
                    <SelectItem value="gu-IN">Gujarati</SelectItem>
                    <SelectItem value="hi-IN">Hindi</SelectItem>
                    <SelectItem value="kn-IN">Kannada</SelectItem>
                    <SelectItem value="ks-IN">Kashmiri</SelectItem>
                    <SelectItem value="kok-IN">Konkani</SelectItem>
                    <SelectItem value="mai-IN">Maithili</SelectItem>
                    <SelectItem value="ml-IN">Malayalam</SelectItem>
                    <SelectItem value="mni-IN">Manipuri</SelectItem>
                    <SelectItem value="mr-IN">Marathi</SelectItem>
                    <SelectItem value="ne-IN">Nepali</SelectItem>
                    <SelectItem value="or-IN">Odia</SelectItem>
                    <SelectItem value="pa-IN">Punjabi</SelectItem>
                    <SelectItem value="sa-IN">Sanskrit</SelectItem>
                    <SelectItem value="sat-IN">Santali</SelectItem>
                    <SelectItem value="sd-IN">Sindhi</SelectItem>
                    <SelectItem value="ta-IN">Tamil</SelectItem>
                    <SelectItem value="te-IN">Telugu</SelectItem>
                    <SelectItem value="ur-IN">Urdu</SelectItem>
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
          Analyze Voice
        </Button>
      </CardFooter>
    </Card>
  );
}
