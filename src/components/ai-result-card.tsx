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
  const [speakingSection, setSpeakingSection] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleSpeak = async (text: string, section: string) => {
    if (speakingSection === section) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setSpeakingSection(null);
      return;
    }

    setSpeakingSection(section);
    try {
      const result = await textToSpeech(text);
      if (result.media) {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const audio = new Audio(result.media);
        audioRef.current = audio;
        audio.play();
        audio.onended = () => {
          setSpeakingSection(null);
        };
      } else {
        setSpeakingSection(null);
      }
    } catch (error) {
      console.error('TTS failed:', error);
      setSpeakingSection(null);
    }
  };
  
  const SpeakButton = ({ text, section }: { text: string; section: string }) => (
    <Button variant="ghost" size="icon" onClick={() => handleSpeak(text, section)} className="h-6 w-6">
      {speakingSection === section ? <Loader2 className="animate-spin" /> : <Volume2 />}
    </Button>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>This is a preliminary analysis. Always consult a doctor for a final diagnosis.</CardDescription>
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
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-lg">How to Handle</h3>
              <SpeakButton text={howToHandle} section="howToHandle" />
            </div>
            <p>{howToHandle}</p>
          </div>
        )}
        {medicationSuggestion && (
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-lg">Medication Suggestion</h3>
              <SpeakButton text={medicationSuggestion} section="medicationSuggestion" />
            </div>
            <p>{medicationSuggestion}</p>
          </div>
        )}
        {precautions && (
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-lg">Precautions & Next Steps</h3>
                <SpeakButton text={precautions} section="precautions" />
              </div>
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
