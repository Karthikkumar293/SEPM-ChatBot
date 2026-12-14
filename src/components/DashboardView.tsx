import {
  ArrowRight,
  BookOpen,
  Compass,
  HelpCircle,
  Mic,
  MicOff,
  SendHorizontal,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { isVoiceInputSupported, startVoiceRecognition } from '../lib/voice';
import type { ActiveView, KnowledgeDocument, OrbState } from '../types';
import { AiOrb } from './AiOrb';
import { BookCoverThumb } from './BookCoverThumb';

interface DashboardViewProps {
  documents: KnowledgeDocument[];
  onAskQuestion: (prompt: string) => void;
  onNavigate: (view: ActiveView, docId?: string) => void;
}

export function DashboardView({ documents, onAskQuestion, onNavigate }: DashboardViewProps) {
  const [query, setQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const stopVoiceRef = useRef<(() => void) | null>(null);

  const voiceSupported = isVoiceInputSupported();
  const orbState: OrbState = isListening ? 'listening' : 'idle';

  useEffect(() => {
    return () => {
      stopVoiceRef.current?.();
    };
  }, []);

  const handleToggleVoice = () => {
    setVoiceError(null);
    if (isListening) {
      stopVoiceRef.current?.();
      stopVoiceRef.current = null;
      setIsListening(false);
      return;
    }

    const stopFn = startVoiceRecognition({
      onTranscript: (text, isFinal) => {
        setQuery(text);
        if (isFinal) {
          setIsListening(false);
        }
      },
      onEnd: () => {
        setIsListening(false);
        stopVoiceRef.current = null;
      },
      onError: (msg) => {
        setVoiceError(msg);
        setIsListening(false);
      },
    });

    if (stopFn) {
      stopVoiceRef.current = stopFn;
      setIsListening(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    stopVoiceRef.current?.();
    setIsListening(false);
    setQuery('');
    onAskQuestion(trimmed);
  };

  const quickActions = [
    {
      title: 'Explain Software Engineering',
      subtitle: "Roger S. Pressman · Chapter 1",
      icon: BookOpen,
      action: () =>
        onAskQuestion(
          'Explain Software Engineering, its layered technology, and the generic software process framework from Pressman.'
        ),
    },
    {
      title: 'Explain Software Project Management',
      subtitle: 'Hughes, Cotterell & Mall · Chapter 1',
      icon: Sparkles,
      action: () =>
        onAskQuestion(
          'Explain Software Project Management, its primary activities, and how software projects differ from other engineering projects.'
        ),
    },
    {
      title: 'Explore Chapter Topics',
      subtitle: 'Browse indexed modules & syllabus notes',
      icon: Compass,
      action: () => onNavigate('modules'),
    },
    {
      title: 'Generate Practice Questions',
      subtitle: 'Textbook-grounded MCQ practice studio',
      icon: HelpCircle,
      action: () => onNavigate('quiz'),
    },
  ];

  return (
    <div className="relative h-full overflow-y-auto bg-[#080808] px-4 py-8 sm:px-8 sm:py-12">
      {/* Subtle top warm radial ambient illumination */}
      <div
        className="pointer-events-none fixed inset-x-0 top-14 h-[420px] opacity-65"
        style={{
          background:
            'radial-gradient(ellipse 58% 48% at 50% 8%, rgba(255,106,0,0.16), rgba(160,38,0,0.04) 55%, transparent 78%)',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto flex max-w-4xl flex-col items-center">
        {/* Centered Futuristic Glowing Orange AI Orb */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="mt-2 sm:mt-4"
        >
          <AiOrb state={orbState} size="lg" />
        </motion.div>

        {/* Hero Typography */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="mt-7 max-w-2xl text-center"
        >
          <p className="text-xs font-medium tracking-wide text-orange-400/90">
            SyllabusGPT · Your Intelligent Academic AI Assistant
          </p>
          <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
            Your Knowledge. Your AI.{' '}
            <span className="bg-gradient-to-r from-[#FFC266] via-[#FF7A00] to-[#FF5500] bg-clip-text text-transparent">
              Your Learning.
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-[15px]">
            Explore your academic textbooks, ask intelligent questions and discover knowledge
            through your personal AI study assistant.
          </p>
        </motion.div>

        {/* Large Glassmorphic Conversational Search / Chat Input */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 w-full max-w-2xl"
        >
          <div className="group relative rounded-2xl p-[1px] transition-all duration-200 focus-within:shadow-[0_0_38px_rgba(255,106,0,0.22)]">
            <div
              className="pointer-events-none absolute inset-0 rounded-2xl opacity-75 transition-opacity duration-200 group-focus-within:opacity-100"
              style={{
                background:
                  'linear-gradient(135deg, rgba(255,138,0,0.45), rgba(255,255,255,0.08) 45%, rgba(255,106,0,0.32))',
              }}
            />
            <div className="relative flex items-center gap-2 rounded-2xl bg-[#111114]/95 px-4 py-3 backdrop-blur-xl sm:px-5 sm:py-3.5">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isListening
                    ? 'Listening to your question…'
                    : 'Ask anything about your syllabus...'
                }
                aria-label="Ask anything about your syllabus"
                className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none sm:text-[15px]"
              />

              <button
                type="button"
                onClick={handleToggleVoice}
                disabled={!voiceSupported}
                title={
                  !voiceSupported
                    ? 'Voice input unavailable in this browser'
                    : isListening
                    ? 'Stop voice input'
                    : 'Speak your question'
                }
                aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                  isListening
                    ? 'border-orange-500/70 bg-orange-500/20 text-orange-300'
                    : 'border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:border-orange-500/35 hover:text-orange-300 disabled:opacity-35'
                }`}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>

              <button
                type="submit"
                disabled={!query.trim()}
                aria-label="Send question"
                className="orange-btn-glow flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white disabled:opacity-35 disabled:shadow-none"
              >
                <SendHorizontal className="h-4 w-4" />
              </button>
            </div>
          </div>

          {voiceError && (
            <p className="mt-2 px-1 text-center text-xs text-amber-400">{voiceError}</p>
          )}
        </motion.form>

        {/* Four Attractive Suggested Prompt Cards */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="mt-7 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {quickActions.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.title}
                type="button"
                onClick={card.action}
                className="glass-surface glass-surface-hover group flex items-center justify-between gap-4 rounded-2xl px-4.5 py-4 text-left"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-500/20 bg-orange-500/10 text-orange-400 transition-colors group-hover:border-orange-500/45 group-hover:bg-orange-500/15">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-100 transition-colors group-hover:text-white">
                      {card.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-zinc-400">{card.subtitle}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-zinc-600 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-orange-400" />
              </button>
            );
          })}
        </motion.div>

        {/* Real Indexed Knowledge Base Textbooks Overview */}
        {documents.length > 0 && (
          <div className="mt-12 w-full max-w-3xl border-t border-white/[0.07] pt-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Grounded Knowledge Base
                </h2>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Every answer is retrieved strictly from your indexed academic textbooks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('library')}
                className="whitespace-nowrap text-xs font-medium text-orange-400 transition-colors hover:text-orange-300"
              >
                View Knowledge Base
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {documents.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onNavigate('modules', doc.id)}
                  className="glass-surface glass-surface-hover group flex items-center gap-4 rounded-2xl p-3.5 text-left"
                >
                  <BookCoverThumb variant={doc.coverVariant} title={doc.title} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-zinc-100 transition-colors group-hover:text-orange-300">
                      {doc.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-zinc-400">{doc.authors}</p>
                    <p className="mt-1.5 font-mono text-[11px] tabular-nums text-zinc-500">
                      {doc.chapterCount} chapters · {doc.chunkCount} sections ·{' '}
                      {doc.enabled ? 'Indexed & Active' : 'Paused'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
