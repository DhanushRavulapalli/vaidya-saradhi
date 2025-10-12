'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Loader2, Stethoscope, Volume2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

interface AIResultCardProps {
  title: string;
  diagnosis: string;
  confidence: number;
  howToHandle?: string;
  homeRemedy?: string;
  medicationSuggestion?: string;
  precautions?: string;
  language?: string;
  onReset: () => void;
}

export function AIResultCard({ title, diagnosis, confidence, howToHandle, homeRemedy, medicationSuggestion, precautions, language = 'en-US', onReset }: AIResultCardProps) {
  const { t } = useTranslation();
  const confidencePercent = Math.round(confidence * 100);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const handleSpeakAll = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToSpeak = [howToHandle, homeRemedy, medicationSuggestion, precautions].filter(Boolean).join('. ');
    if (!textToSpeak || !('speechSynthesis' in window)) {
        console.error("Speech Synthesis not supported.");
        return;
    }

    setIsSpeaking(true);
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utteranceRef.current = utterance;

    const voices = window.speechSynthesis.getVoices();
    const selectedVoice = voices.find(voice => voice.lang === language);
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    } else {
      console.warn(`Voice for language '${language}' not found. Using default.`);
    }
    
    utterance.onend = () => {
        setIsSpeaking(false);
    };
    utterance.onerror = (event) => {
        console.error('SpeechSynthesisUtterance.onerror', event);
        setIsSpeaking(false);
    };

    // Ensure voices are loaded before speaking
    if (voices.length > 0) {
        window.speechSynthesis.speak(utterance);
    } else {
        window.speechSynthesis.onvoiceschanged = () => {
            const updatedVoices = window.speechSynthesis.getVoices();
            const updatedSelectedVoice = updatedVoices.find(voice => voice.lang === language);
            if (updatedSelectedVoice) {
                utterance.voice = updatedSelectedVoice;
            }
            window.speechSynthesis.speak(utterance);
        };
    }
  };
  
  useEffect(() => {
    // Cleanup on component unmount
    return () => {
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
    };
  }, []);


  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle>{t(title)}</CardTitle>
          <CardDescription>{t('AI Preliminary Analysis')}</CardDescription>
        </div>
        <Button variant="outline" size="icon" onClick={handleSpeakAll} className="h-10 w-10 shrink-0">
          {isSpeaking ? <Loader2 className="animate-spin" /> : <Volume2 />}
          <span className="sr-only">{t('Speak all recommendations')}</span>
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="font-semibold text-lg">{t('Potential Condition')}</h3>
          <p className="text-xl text-primary font-bold">{diagnosis}</p>
        </div>
        <div>
          <div className="flex justify-between text-sm mb-1">
            <h3 className="font-semibold">{t('Confidence Score')}</h3>
            <span className="font-bold text-primary">{confidencePercent}%</span>
          </div>
          <Progress value={confidencePercent} />
        </div>
        {howToHandle && (
          <div>
            <h3 className="font-semibold text-lg">{t('How to Handle')}</h3>
            <p>{howToHandle}</p>
          </div>
        )}
        {homeRemedy && (
            <div>
              <h3 className="font-semibold text-lg">{t('Home Remedy')}</h3>
              <p>{homeRemedy}</p>
            </div>
        )}
        {medicationSuggestion && (
          <div>
            <h3 className="font-semibold text-lg">{t('Medication Suggestion')}</h3>
            <p>{medicationSuggestion}</p>
          </div>
        )}
        {precautions && (
            <div>
              <h3 className="font-semibold text-lg">{t('Precautions & Next Steps')}</h3>
              <p>{precautions}</p>
            </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col sm:flex-row gap-2">
        <Button onClick={onReset} variant="outline" className="w-full sm:w-auto">
          <ArrowLeft />
          {t('New Analysis')}
        </Button>
        <Link href="/consultation" className="w-full sm:w-auto">
          <Button className="w-full">
            <Stethoscope />
            {t('Consult a Doctor')}
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
