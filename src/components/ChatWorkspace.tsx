import {
  AlertCircle,
  BookOpen,
  Check,
  Copy,
  Lightbulb,
  Mic,
  MicOff,
  Network,
  Pencil,
  RefreshCw,
  RotateCcw,
  SendHorizontal,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion } from 'motion/react';
import { isValidElement, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  isTextToSpeechSupported,
  isVoiceInputSupported,
  speakText,
  startVoiceRecognition,
  stopSpeaking,
} from '../lib/voice';
import type { ChatMessage, KnowledgeDocument, OrbState, RetrievedSource } from '../types';
import { AiOrb } from './AiOrb';
import { MermaidDiagram } from './MermaidDiagram';
import { SyllabusLogo } from './SyllabusLogo';

interface ChatWorkspaceProps {
  messages: ChatMessage[];
  documents: KnowledgeDocument[];
  isStreaming: boolean;
  onSendMessage: (text: string) => void;
  onRetryMessage: (assistantMsgId: string, question: string) => void;
  onStopStreaming: () => void;
  onSelectSource: (source: RetrievedSource) => void;
}

const CHAT_SUGGESTIONS = [
  {
    label: 'Compare COCOMO II & Function Point Analysis',
    detail: 'Software Project Management · Ch. 5',
    query:
      'Compare COCOMO II and Albrecht Function Point Analysis for software effort estimation.',
  },
  {
    label: 'Critical Path Method & types of float',
    detail: 'Software Project Management · Ch. 6',
    query:
      'How does the Critical Path Method (CPM) work, and what is the difference between Total Float, Free Float, and Interfering Float?',
  },
  {
    label: 'Cohesion vs. Coupling in Pressman',
    detail: 'Software Engineering · Ch. 10',
    query:
      'Explain the difference between Cohesion and Coupling in Pressman, and list the levels of each from best to worst.',
  },
  {
    label: 'Earned Value Analysis formulas (SPI, CPI)',
    detail: 'Software Project Management · Ch. 9',
    query:
      'Summarize Earned Value Analysis (EVA) metrics and formulas including PV, EV, AC, SV, CV, SPI, and CPI.',
  },
];

function inferDiagramMeta(
  markdown: string,
  mermaidCode: string,
  sources?: RetrievedSource[]
): { origin: 'notes' | 'analyzed'; title?: string } {
  const snippet = mermaidCode.trim().slice(0, 40);
  const idx = snippet ? markdown.indexOf(snippet) : -1;
  const before = idx >= 0 ? markdown.slice(Math.max(0, idx - 260), idx) : markdown;

  const headingMatches = [
    ...before.matchAll(
      /(?:^|\n)\s*(?:#{1,4}\s*|\*\*)?Diagram\s*\((From Syllabus Notes|Analyzed from Retrieved Notes)\)\s*:\s*([^\n*]+?)(?:\*\*)?\s*(?:\n|$)/gi
    ),
  ];
  const lastMatch = headingMatches[headingMatches.length - 1];
  if (lastMatch) {
    const rawOrigin = lastMatch[1].toLowerCase();
    const rawTitle = lastMatch[2].replace(/\*+$/g, '').trim();
    return {
      origin: rawOrigin.includes('syllabus notes') ? 'notes' : 'analyzed',
      title: rawTitle || undefined,
    };
  }

  if (sources && sources.length > 0) {
    const normalizedCode = mermaidCode.replace(/\s+/g, '');
    const matchingSource = sources.find(
      (s) =>
        s.diagram &&
        normalizedCode.length > 16 &&
        s.diagram.mermaid.replace(/\s+/g, '').includes(normalizedCode.slice(0, 32))
    );
    if (matchingSource?.diagram) {
      return {
        origin: 'notes',
        title: matchingSource.diagram.title,
      };
    }
  }

  return {
    origin: /from syllabus notes/i.test(before) ? 'notes' : 'analyzed',
    title: undefined,
  };
}

export function ChatWorkspace({
  messages,
  documents,
  isStreaming,
  onSendMessage,
  onRetryMessage,
  onStopStreaming,
  onSelectSource,
}: ChatWorkspaceProps) {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const stopVoiceRef = useRef<(() => void) | null>(null);

  const activeDocs = documents.filter((d) => d.enabled);
  const voiceSupported = isVoiceInputSupported();
  const ttsSupported = isTextToSpeechSupported();

  const orbState: OrbState = isListening
    ? 'listening'
    : isStreaming
    ? 'thinking'
    : speakingId
    ? 'speaking'
    : 'idle';

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, messages[messages.length - 1]?.content, messages[messages.length - 1]?.error]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 152)}px`;
  }, [input]);

  useEffect(() => {
    return () => {
      stopVoiceRef.current?.();
      stopSpeaking();
    };
  }, []);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;
    stopVoiceRef.current?.();
    setIsListening(false);
    setInput('');
    onSendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleToggleVoice = () => {
    setVoiceError(null);
    if (isListening) {
      stopVoiceRef.current?.();
      stopVoiceRef.current = null;
      setIsListening(false);
      return;
    }

    stopSpeaking();
    setSpeakingId(null);

    const stopFn = startVoiceRecognition({
      onTranscript: (text, isFinal) => {
        setInput(text);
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

  const handleToggleSpeak = (msgId: string, content: string) => {
    if (speakingId === msgId) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }

    const started = speakText(content, {
      onStart: () => setSpeakingId(msgId),
      onEnd: () => setSpeakingId((curr) => (curr === msgId ? null : curr)),
    });

    if (started) {
      setSpeakingId(msgId);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleEditQuestion = (question: string) => {
    setInput(question);
    setTimeout(() => textareaRef.current?.focus(), 0);
  };

  const findPrecedingUserQuestion = (assistantIndex: number): string | null => {
    for (let i = assistantIndex - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        return messages[i].content;
      }
    }
    return null;
  };

  return (
    <div className="relative flex h-full min-h-0 flex-col bg-[#080808]">
      {/* Subtle warm top glow */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-56 opacity-45"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(255,106,0,0.14), transparent 72%)',
        }}
        aria-hidden="true"
      />

      {/* Scrollable Chat Viewport */}
      <div className="relative flex-1 overflow-y-auto px-3.5 sm:px-8">
        {messages.length === 0 ? (
          <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center py-8 text-center sm:py-12">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <AiOrb state={orbState} size="md" />
            </motion.div>

            <h1 className="font-display mt-6 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Hello! How can I help you today?
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-zinc-400">
              Ask any question from your indexed textbooks. SyllabusGPT retrieves verified chapter
              and section references and never fabricates outside facts.
            </p>

            {/* Quick Suggested Prompts */}
            <div className="mt-7 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
              {CHAT_SUGGESTIONS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  disabled={isStreaming}
                  onClick={() => onSendMessage(item.query)}
                  className="glass-surface glass-surface-hover flex flex-col justify-between rounded-2xl px-4 py-3.5 text-left disabled:opacity-50"
                >
                  <span className="text-sm font-medium leading-snug text-zinc-100">
                    {item.label}
                  </span>
                  <span className="mt-1.5 text-xs text-zinc-500">{item.detail}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-6 py-5 sm:py-7">
            {/* Compact Live Orb Status Strip */}
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
              <div className="flex items-center gap-3">
                <AiOrb state={orbState} size="sm" />
                <div>
                  <p className="font-display text-sm font-semibold text-white">
                    SyllabusGPT Assistant
                  </p>
                  <p className="text-xs text-zinc-400">
                    {orbState === 'listening'
                      ? 'Listening to voice input…'
                      : orbState === 'thinking'
                      ? 'Retrieving textbook passages & generating…'
                      : orbState === 'speaking'
                      ? 'Reading answer aloud…'
                      : `Grounded in ${activeDocs.length} active ${
                          activeDocs.length === 1 ? 'textbook' : 'textbooks'
                        }`}
                  </p>
                </div>
              </div>

              {speakingId && (
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setSpeakingId(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-orange-500/35 bg-orange-500/10 px-3 py-1.5 text-xs font-medium text-orange-300 transition-colors hover:bg-orange-500/20"
                >
                  <VolumeX className="h-3.5 w-3.5" />
                  <span>Stop audio</span>
                </button>
              )}
            </div>

            {/* Messages Thread */}
            {messages.map((msg, idx) => {
              const sourceQuestion =
                msg.retryQuestion || findPrecedingUserQuestion(idx);

              return (
                <motion.article
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  {msg.role === 'user' ? (
                    <div className="flex flex-col items-end">
                      <div className="max-w-[88%] rounded-2xl rounded-br-sm border border-orange-500/25 bg-gradient-to-br from-[#23150c] to-[#17110e] px-4 py-3 text-[15px] leading-relaxed text-zinc-50 shadow-[0_6px_22px_rgba(0,0,0,0.35)] sm:max-w-[82%]">
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                      <span className="mt-1.5 px-1 font-mono text-[11px] tabular-nums text-zinc-500">
                        You · {msg.timestamp}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 hidden sm:block">
                        <SyllabusLogo compact />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="mb-1.5 flex items-center gap-2 text-xs text-zinc-500">
                          <span className="font-display text-sm font-semibold text-white">
                            SyllabusGPT
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{msg.timestamp}</span>
                        </div>

                        {msg.error ? (
                          <div className="rounded-2xl border border-amber-500/30 bg-[#1a130b] p-4">
                            <div className="flex items-start gap-3">
                              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-white">
                                  Unable to complete request right now
                                </p>
                                <p className="mt-1 text-sm leading-relaxed text-zinc-300">
                                  {msg.error}
                                </p>
                                {sourceQuestion && (
                                  <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                                    <button
                                      type="button"
                                      disabled={isStreaming}
                                      onClick={() => onRetryMessage(msg.id, sourceQuestion)}
                                      className="orange-btn-glow inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-45"
                                    >
                                      <RotateCcw className="h-3.5 w-3.5" />
                                      <span>Retry question</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isStreaming}
                                      onClick={() => handleEditQuestion(sourceQuestion)}
                                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-orange-500/35 hover:text-white disabled:opacity-45"
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                      <span>Edit question</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="academic-prose">
                            {msg.content ? (
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                  pre({ children, ...props }) {
                                    if (isValidElement(children)) {
                                      const childProps = children.props as {
                                        className?: string;
                                        children?: unknown;
                                      };
                                      const className = childProps.className || '';
                                      if (/language-mermaid\b/i.test(className)) {
                                        const rawCode = String(childProps.children ?? '').replace(
                                          /\n$/,
                                          ''
                                        );
                                        const meta = inferDiagramMeta(
                                          msg.content,
                                          rawCode,
                                          msg.sources
                                        );
                                        return (
                                          <MermaidDiagram
                                            code={rawCode}
                                            title={meta.title}
                                            origin={meta.origin}
                                            isStreaming={Boolean(msg.isStreaming)}
                                          />
                                        );
                                      }
                                    }
                                    return <pre {...props}>{children}</pre>;
                                  },
                                }}
                              >
                                {msg.content}
                              </ReactMarkdown>
                            ) : (
                              <div
                                className="glass-surface inline-flex items-center gap-3 rounded-2xl px-4 py-3"
                                aria-live="polite"
                              >
                                <div className="flex items-center gap-1.5" aria-hidden="true">
                                  <span className="typing-dot h-2 w-2 rounded-full bg-[#FF7A00] shadow-[0_0_8px_#FF6A00]" />
                                  <span className="typing-dot h-2 w-2 rounded-full bg-[#FF9A00] shadow-[0_0_8px_#FF9A00]" />
                                  <span className="typing-dot h-2 w-2 rounded-full bg-[#FF7A00] shadow-[0_0_8px_#FF6A00]" />
                                </div>
                                <span className="text-xs font-medium text-zinc-300">
                                  {msg.statusNotice ||
                                    'Retrieving relevant textbook sections…'}
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Grounded Textbook Source Citations */}
                        {!msg.isStreaming && msg.sources && msg.sources.length > 0 && (
                          <div className="mt-5 border-t border-white/[0.07] pt-3.5">
                            <p className="text-xs font-medium text-zinc-400">
                              Textbook references ({msg.sources.length}) — click to inspect verbatim
                              passage
                            </p>
                            <div className="mt-2 divide-y divide-white/[0.06] rounded-xl border border-white/[0.08] bg-[#101013]">
                              {msg.sources.map((src) => (
                                <button
                                  key={src.id}
                                  type="button"
                                  onClick={() => onSelectSource(src)}
                                  className="flex w-full items-center justify-between gap-4 px-3.5 py-2.5 text-left transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-orange-500/[0.07]"
                                >
                                  <div className="flex min-w-0 items-center gap-2.5">
                                    <BookOpen className="h-3.5 w-3.5 shrink-0 text-orange-400" />
                                    <div className="min-w-0">
                                      <p className="truncate text-xs font-medium text-zinc-200">
                                        {src.textbook} · {src.chapter}
                                      </p>
                                      <p className="truncate text-xs text-zinc-500">
                                        {src.topic}
                                        {src.diagram ? (
                                          <span className="text-orange-400/90"> · Diagram</span>
                                        ) : null}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="shrink-0 whitespace-nowrap font-mono text-[11px] tabular-nums text-orange-400">
                                    {src.pdfPage !== null
                                      ? `PDF p. ${src.pdfPage}`
                                      : `Sec. ${src.section}`}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Compact AI Message Action Bar: Copy, Regenerate, Read Aloud, Explain Simpler */}
                        {!msg.isStreaming && msg.content && !msg.error && (
                          <div className="mt-3.5 flex flex-wrap items-center gap-4 text-xs text-zinc-400">
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.id, msg.content)}
                              className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                                  <span className="text-emerald-400">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>

                            {sourceQuestion && (
                              <button
                                type="button"
                                disabled={isStreaming}
                                onClick={() => onRetryMessage(msg.id, sourceQuestion)}
                                className="inline-flex items-center gap-1.5 transition-colors hover:text-orange-300 disabled:opacity-45"
                              >
                                <RefreshCw className="h-3.5 w-3.5" />
                                <span>Regenerate</span>
                              </button>
                            )}

                            {ttsSupported && (
                              <button
                                type="button"
                                onClick={() => handleToggleSpeak(msg.id, msg.content)}
                                className={`inline-flex items-center gap-1.5 transition-colors ${
                                  speakingId === msg.id
                                    ? 'text-orange-400 hover:text-orange-300'
                                    : 'hover:text-orange-300'
                                }`}
                              >
                                {speakingId === msg.id ? (
                                  <>
                                    <VolumeX className="h-3.5 w-3.5" />
                                    <span>Stop reading</span>
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="h-3.5 w-3.5" />
                                    <span>Read aloud</span>
                                  </>
                                )}
                              </button>
                            )}

                            {msg.sources && msg.sources.length > 0 && (
                              <>
                                {!msg.content.includes('```mermaid') && (
                                  <button
                                    type="button"
                                    disabled={isStreaming}
                                    onClick={() =>
                                      onSendMessage(
                                        'Show the diagram from the syllabus notes for your previous answer. If the syllabus notes do not contain a diagram, analyze only the retrieved textbook notes and create a diagram without using outside information.'
                                      )
                                    }
                                    className="inline-flex items-center gap-1.5 transition-colors hover:text-orange-300 disabled:opacity-45"
                                  >
                                    <Network className="h-3.5 w-3.5" />
                                    <span>Draw diagram</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  disabled={isStreaming}
                                  onClick={() =>
                                    onSendMessage(
                                      'Could you explain your previous answer in simpler language using only the textbook material?'
                                    )
                                  }
                                  className="inline-flex items-center gap-1.5 transition-colors hover:text-orange-300 disabled:opacity-45"
                                >
                                  <Lightbulb className="h-3.5 w-3.5" />
                                  <span>Explain simpler</span>
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </motion.article>
              );
            })}
            <div ref={scrollEndRef} />
          </div>
        )}
      </div>

      {/* Mobile-Safe Bottom Fixed Glassmorphic Composer */}
      <div className="shrink-0 border-t border-white/[0.07] bg-[#080808]/95 px-3.5 py-3 backdrop-blur-xl sm:px-8 sm:py-4">
        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
          <div className="flex items-end gap-2 rounded-2xl border border-white/[0.1] bg-[#121215]/95 px-3.5 py-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.45)] transition-all focus-within:border-orange-500/55 focus-within:shadow-[0_0_28px_rgba(255,106,0,0.16)] sm:px-4">
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              disabled={isStreaming}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                isListening
                  ? 'Listening… speak your syllabus question'
                  : 'Ask anything about your syllabus...'
              }
              aria-label="Ask SyllabusGPT a question"
              className="max-h-36 min-h-[28px] flex-1 resize-none bg-transparent py-1 text-[15px] leading-relaxed text-white placeholder:text-zinc-500 focus:outline-none disabled:opacity-55"
            />

            <button
              type="button"
              onClick={handleToggleVoice}
              disabled={!voiceSupported || isStreaming}
              aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
              title={
                !voiceSupported
                  ? 'Voice input unavailable in this browser'
                  : isListening
                  ? 'Stop listening'
                  : 'Voice input'
              }
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                isListening
                  ? 'border-orange-500/70 bg-orange-500/20 text-orange-300'
                  : 'border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:border-orange-500/35 hover:text-orange-300 disabled:opacity-35'
              }`}
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>

            {isStreaming ? (
              <button
                type="button"
                onClick={onStopStreaming}
                aria-label="Stop generating"
                title="Stop generating"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-500/40 bg-orange-500/15 text-orange-300 transition-colors hover:bg-orange-500/25"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim() || isStreaming}
                aria-label="Send question"
                title="Send question"
                className="orange-btn-glow flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white disabled:opacity-35 disabled:shadow-none"
              >
                <SendHorizontal className="h-4 w-4" />
              </button>
            )}
          </div>

          {voiceError && (
            <p className="mt-1.5 px-1 text-xs text-amber-400">{voiceError}</p>
          )}

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-zinc-500">
            <span className="truncate">
              Active scope:{' '}
              <span className="font-mono tabular-nums text-zinc-300">{activeDocs.length}</span>{' '}
              {activeDocs.length === 1 ? 'textbook' : 'textbooks'}
              {activeDocs.length > 0
                ? ` · ${activeDocs.map((d) => d.shortTitle).join(' · ')}`
                : ' · Enable a textbook in Knowledge Base'}
            </span>
            <span className="hidden sm:inline">Enter to send · Shift + Enter for newline</span>
          </div>
        </form>
      </div>
    </div>
  );
}
