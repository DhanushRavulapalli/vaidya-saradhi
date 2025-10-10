'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { textToSpeech } from '@/ai/flows/text-to-speech';
import { ArrowLeft, Loader2, Stethoscope, Volume2 } from 'lucide-react';
import { useState, useRef } from 'react';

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
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleSpeakAll = async () => {
    if (isSpeaking) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setIsSpeaking(false);
      return;
    }

    const textToSpeak = [howToHandle, medicationSuggestion, precautions].filter(Boolean).join('. ');
    if (!textToSpeak) return;

    setIsSpeaking(true);
    try {
      const result = await textToSpeech(textToSpeak);
      if (result.media) {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const audio = new Audio(result.media);
        audioRef.current = audio;
        audio.play();
        audio.onended = () => {
          setIsSpeaking(false);
        };
        audio.onerror = () => {
          setIsSpeaking(false);
        }
      } else {
        setIsSpeaking(false);
      }
    } catch (error) {
      console.error('TTS failed:', error);
      setIsSpeaking(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>This is a preliminary analysis. Always consult a doctor for a final diagnosis.</CardDescription>
        </div>
        <Button variant="outline" size="icon" onClick={handleSpeakAll} className="h-10 w-10 shrink-0">
          {isSpeaking ? <Loader2 className="animate-spin" /> : <Volume2 />}
          <span className="sr-only">Speak all recommendations</span>
        </Button>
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
