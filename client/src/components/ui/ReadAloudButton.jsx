import { useState, useEffect, useRef, useCallback } from 'react';
import { Volume2, Square } from 'lucide-react';
import api from '../../services/api';
import { useLang } from '../../context/LanguageContext';
import './ReadAloudButton.css';

// Global coordinator so only one ReadAloudButton plays at a time
let activeStopFn = null;

function stopAnyActiveSpeech() {
  if (activeStopFn) {
    const fn = activeStopFn;
    activeStopFn = null;
    fn();
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export default function ReadAloudButton({ text, label, compact = false, className = '' }) {
  const { lang, t } = useLang();
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef(null);
  const objectUrlRef = useRef(null);
  const abortRef = useRef(null);
  const timerRef = useRef(null);

  const cleanupPlayback = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current = null;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  // Stop speaking if language changes or component unmounts
  useEffect(() => {
    return () => {
      if (activeStopFn === cleanupPlayback) activeStopFn = null;
      cleanupPlayback();
    };
  }, [lang, cleanupPlayback]);

  function fallbackBrowserSpeech(speechText) {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(speechText);
      const langMap = { en: 'en-US', am: 'am-ET', so: 'so-SO', om: 'om-ET' };
      utterance.lang = langMap[lang] || 'en-US';
      utterance.rate = 0.94;
      utterance.pitch = 1.02;

      const voices = window.speechSynthesis.getVoices();
      const matched =
        voices.find(v => v.lang.toLowerCase().startsWith(lang)) ||
        voices.find(v => v.lang.toLowerCase().startsWith('en'));
      if (matched) utterance.voice = matched;

      utterance.onend = () => {
        if (activeStopFn === cleanupPlayback) activeStopFn = null;
        setSpeaking(false);
      };
      utterance.onerror = () => {
        if (activeStopFn === cleanupPlayback) activeStopFn = null;
        setSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    } else {
      timerRef.current = setTimeout(() => {
        if (activeStopFn === cleanupPlayback) activeStopFn = null;
        setSpeaking(false);
      }, 4500);
    }
  }

  async function handleToggle(e) {
    e?.stopPropagation();
    if (!text) return;

    if (speaking) {
      if (activeStopFn === cleanupPlayback) activeStopFn = null;
      cleanupPlayback();
      return;
    }

    stopAnyActiveSpeech();
    activeStopFn = cleanupPlayback;
    setSpeaking(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await api.post(
        '/tts',
        { text, lang },
        { responseType: 'blob', signal: controller.signal }
      );
      if (controller.signal.aborted) return;

      const url = URL.createObjectURL(res.data);
      objectUrlRef.current = url;
      const audio = new Audio(url);
      audioRef.current = audio;

      audio.onended = () => {
        if (activeStopFn === cleanupPlayback) activeStopFn = null;
        cleanupPlayback();
      };
      audio.onerror = () => {
        if (controller.signal.aborted) return;
        cleanupPlayback();
        setSpeaking(true);
        activeStopFn = cleanupPlayback;
        fallbackBrowserSpeech(text);
      };

      await audio.play();
    } catch (err) {
      if (controller.signal.aborted || err?.name === 'CanceledError') return;
      fallbackBrowserSpeech(text);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={`read-aloud-btn ${speaking ? 'speaking' : ''} ${compact ? 'compact' : ''} ${className}`}
      aria-label={speaking ? t('stopListening') : (label || t('listenAloud'))}
      title={speaking ? t('stopListening') : (label || t('listenAloud'))}
    >
      {speaking ? <Square size={14} fill="currentColor" /> : <Volume2 size={15} />}
      <span>{speaking ? t('listeningNow') : (label || t('listenAloud'))}</span>
      {speaking && (
        <span className="sound-wave" aria-hidden="true">
          <i /><i /><i />
        </span>
      )}
    </button>
  );
}
