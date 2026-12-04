import { useState, useEffect } from 'react';
import { Volume2, Square } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';
import './ReadAloudButton.css';

export default function ReadAloudButton({ text, label, compact = false, className = '' }) {
  const { lang, t } = useLang();
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (window.speechSynthesis && speaking) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speaking]);

  function handleToggle(e) {
    e?.stopPropagation();
    if (!text) return;

    if (speaking) {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const langMap = { en: 'en-US', am: 'am-ET', so: 'so-SO', om: 'om-ET' };
      utterance.lang = langMap[lang] || 'en-US';
      utterance.rate = 0.94;
      utterance.pitch = 1.02;

      const voices = window.speechSynthesis.getVoices();
      const matched = voices.find(v => v.lang.toLowerCase().startsWith(lang));
      if (matched) utterance.voice = matched;

      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);

      setSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } else {
      // Visual audio indicator fallback if speechSynthesis is unavailable
      setSpeaking(true);
      setTimeout(() => setSpeaking(false), 4500);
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
