import { useCallback, useEffect, useRef, useState } from "react";

import type { Language } from "@/lib/samvaad";

type SpeechResult = { transcript: string };
type SpeechError = { error?: string };
type RecognitionEvent = Event & { results: ArrayLike<ArrayLike<SpeechResult>> };
type RecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: SpeechError) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => RecognitionLike;
  webkitSpeechRecognition?: new () => RecognitionLike;
};

const languageTag: Record<Language, string> = { hi: "hi-IN", hinglish: "hi-IN", en: "en-IN" };

export function useSpeech() {
  const recognition = useRef<RecognitionLike | null>(null);
  const [voiceSupported, setVoiceSupported] = useState(false);

  useEffect(() => {
    const speechWindow = window as SpeechWindow;
    setVoiceSupported(Boolean(speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition));
  }, []);

  const startListening = useCallback((language: Language, onText: (text: string) => void, onError: (message: string) => void) => {
    const speechWindow = window as SpeechWindow;
    const Constructor = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Constructor) {
      onError("Is browser mein voice input available nahi hai. Aap yahan type kar sakte hain.");
      return false;
    }

    const instance = new Constructor();
    recognition.current = instance;
    let receivedText = false;
    let receivedError = false;
    instance.lang = languageTag[language];
    instance.interimResults = false;
    instance.maxAlternatives = 1;
    instance.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim();
      if (transcript) {
        receivedText = true;
        onText(transcript);
      }
    };
    instance.onerror = (event) => onError(
      event.error === "not-allowed"
        ? "Microphone permission nahi mili. Aap text se bhi baat kar sakte hain."
        : "Awaaz saaf nahi sunai di. Aap dobara koshish karein ya type karein.",
    );
    instance.onerror = (event) => {
      receivedError = true;
      onError(
        event.error === "not-allowed"
          ? "Microphone permission nahi mili. Aap text se bhi baat kar sakte hain."
          : "Awaaz saaf nahi sunai di. Aap dobara koshish karein ya type karein.",
      );
    };
    instance.onend = () => {
      if (!receivedText && !receivedError) onError("Awaaz sunai nahi di. Aap dobara koshish karein ya type karein.");
    };
    try {
      instance.start();
      return true;
    } catch {
      onError("Microphone abhi taiyaar nahi hai. Thodi der baad koshish karein.");
      return false;
    }
  }, []);

  const stopListening = useCallback(() => {
    recognition.current?.stop();
    recognition.current = null;
  }, []);

  const speak = useCallback((text: string, language: Language, onEnd?: () => void) => {
    if (!("speechSynthesis" in window)) return false;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = languageTag[language];
    utterance.rate = 0.92;
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
    return true;
  }, []);

  const stopSpeaking = useCallback(() => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  return { voiceSupported, startListening, stopListening, speak, stopSpeaking };
}