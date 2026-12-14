import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Search,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchChunks } from '../lib/api';
import type { DocumentChunk, KnowledgeDocument, RetrievedSource } from '../types';
import { MermaidDiagram } from './MermaidDiagram';

const PROGRESS_STORAGE_KEY = 'syllabusgpt_reviewed_chunks_v1';

interface SyllabusIndexViewProps {
  mode: 'modules' | 'materials';
  documents: KnowledgeDocument[];
  initialDocId?: string;
  onInspectSource: (source: RetrievedSource) => void;
  onAskQuestion: (prompt: string) => void;
}

function loadReviewedIds(): string[] {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function SyllabusIndexView({
  mode,
  documents,
  initialDocId,
  onInspectSource,
  onAskQuestion,
}: SyllabusIndexViewProps) {
  const [selectedDocId, setSelectedDocId] = useState<string>(initialDocId || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [chunks, setChunks] = useState<DocumentChunk[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [reviewedIds, setReviewedIds] = useState<string[]>(loadReviewedIds);

  useEffect(() => {
    if (initialDocId) {
      setSelectedDocId(initialDocId);
    }
  }, [initialDocId]);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(reviewedIds));
    } catch {
      // Ignore storage error
    }
  }, [reviewedIds]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetchChunks({
          documentId: selectedDocId === 'all' ? undefined : selectedDocId,
          q: searchQuery.trim() || undefined,
        });
        if (!cancelled) {
          setChunks(res.chunks);
          setTotal(res.total);
        }
      } catch {
        if (!cancelled) {
          setChunks([]);
          setTotal(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [selectedDocId, searchQuery, documents]);

  const toggleReviewed = (chunkId: string) => {
    setReviewedIds((prev) =>
      prev.includes(chunkId) ? prev.filter((id) => id !== chunkId) : [...prev, chunkId]
    );
  };

  const markReviewed = (chunkId: string) => {
    setReviewedIds((prev) => (prev.includes(chunkId) ? prev : [...prev, chunkId]));
  };

  const toRetrievedSource = (chunk: DocumentChunk): RetrievedSource => {
    const doc = documents.find((d) => d.id === chunk.documentId);
    return {
      id: chunk.id,
      documentId: chunk.documentId,
      textbook: chunk.textbook,
      authors: chunk.authors,
      chapter: chunk.chapter,
      section: chunk.section,
      topic: chunk.topic,
      pdfPage: chunk.pdfPage,
      excerpt: chunk.content,
      score: 1,
      sourceType: doc?.sourceType || 'core-textbook',
      diagram: chunk.diagram,
    };
  };

  const reviewedInView = chunks.filter((c) => reviewedIds.includes(c.id)).length;
  const progressPct = chunks.length > 0 ? Math.round((reviewedInView / chunks.length) * 100) : 0;

  return (
    <div className="h-full overflow-y-auto bg-[#080808] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="border-b border-white/[0.07] pb-6">
          <p className="text-xs font-semibold text-orange-400">
            {mode === 'modules'
              ? 'Modules Explorer · Indexed Syllabus Chapters'
              : 'Study Materials · Grounded Revision Notes'}
          </p>
          <h1 className="font-display mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {mode === 'modules' ? 'Syllabus Modules & Chapters' : 'Textbook Study Materials'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
            {mode === 'modules'
              ? 'Navigate every indexed chapter across your textbooks, track chapters you have studied, and explore topics with SyllabusGPT.'
              : 'Read structured textbook revision passages, definitions, and formulas directly from your indexed syllabus materials.'}
          </p>

          {/* Filter Tabs + Search Input */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/[0.08] bg-[#111114] p-1">
              <button
                type="button"
                onClick={() => setSelectedDocId('all')}
                className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  selectedDocId === 'all'
                    ? 'bg-orange-500/20 text-orange-300'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                All Textbooks
              </button>
              {documents.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`max-w-[210px] truncate whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    selectedDocId === doc.id
                      ? 'bg-orange-500/20 text-orange-300'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {doc.shortTitle}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-68">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chapters, formulas, topics…"
                aria-label="Search syllabus chapters"
                className="w-full rounded-xl border border-white/[0.09] bg-[#111114] py-2 pr-3.5 pl-9 text-xs text-white placeholder:text-zinc-500 focus:border-orange-500/55 focus:outline-none"
              />
            </div>
          </div>

          {/* Real Study Progress Bar (Only Shown When Sections Exist) */}
          {chunks.length > 0 && (
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span className="font-mono tabular-nums">
                  {chunks.length} of {total} sections shown
                </span>
                <span className="font-mono tabular-nums text-orange-300">
                  Studied: {reviewedInView} / {chunks.length} ({progressPct}%)
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF6A00] to-[#FFB347] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <div className="mt-6 grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-32 animate-pulse rounded-2xl border border-white/[0.06] bg-[#111114]"
              />
            ))}
          </div>
        ) : chunks.length === 0 ? (
          <div className="glass-surface mt-6 rounded-2xl px-6 py-12 text-center">
            <p className="text-sm font-semibold text-white">No matching topics found</p>
            <p className="mt-1 text-xs text-zinc-400">
              Try terms such as "COCOMO", "Critical Path", "Cohesion", "Earned Value", or "Testing".
            </p>
          </div>
        ) : mode === 'modules' ? (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {chunks.map((chunk) => {
              const isReviewed = reviewedIds.includes(chunk.id);
              return (
                <div
                  key={chunk.id}
                  className={`glass-surface glass-surface-hover flex flex-col justify-between rounded-2xl p-5 ${
                    isReviewed ? 'border-orange-500/25' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                      <span className="truncate font-medium text-zinc-300">{chunk.textbook}</span>
                      <span className="shrink-0 font-mono tabular-nums text-orange-400">
                        Sec. {chunk.section}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs text-zinc-400">
                      {chunk.chapter}
                      {chunk.diagram ? (
                        <span className="text-orange-400/90"> · Includes diagram</span>
                      ) : null}
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        markReviewed(chunk.id);
                        onInspectSource(toRetrievedSource(chunk));
                      }}
                      className="font-display mt-2 text-left text-base font-semibold leading-snug text-white transition-colors hover:text-orange-300"
                    >
                      {chunk.topic}
                    </button>

                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-zinc-400">
                      {chunk.content}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5">
                    <button
                      type="button"
                      onClick={() => toggleReviewed(chunk.id)}
                      className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                        isReviewed
                          ? 'text-orange-400 hover:text-orange-300'
                          : 'text-zinc-500 hover:text-zinc-200'
                      }`}
                    >
                      {isReviewed ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Studied</span>
                        </>
                      ) : (
                        <>
                          <Circle className="h-3.5 w-3.5" />
                          <span>Mark studied</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          markReviewed(chunk.id);
                          onInspectSource(toRetrievedSource(chunk));
                        }}
                        className="text-xs font-medium text-zinc-300 transition-colors hover:text-white"
                      >
                        Read
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          markReviewed(chunk.id);
                          onAskQuestion(
                            `Explain "${chunk.topic}" from ${chunk.textbook} (${chunk.chapter}, Section ${chunk.section}).`
                          );
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-orange-500/30 bg-orange-500/10 px-2.5 py-1.5 text-xs font-semibold text-orange-300 transition-colors hover:bg-orange-500/20"
                      >
                        <span>Explore</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Study Materials Expandable Revision Notes View */
          <div className="mt-6 space-y-3">
            {chunks.map((chunk) => {
              const isOpen = expandedId === chunk.id;
              return (
                <div
                  key={chunk.id}
                  className={`glass-surface rounded-2xl transition-colors ${
                    isOpen ? 'border-orange-500/35' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setExpandedId(isOpen ? null : chunk.id);
                      markReviewed(chunk.id);
                    }}
                    className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-400">
                        <BookOpen className="h-3.5 w-3.5 text-orange-400" />
                        <span className="font-medium text-zinc-200">{chunk.textbook}</span>
                        <span aria-hidden="true">·</span>
                        <span>{chunk.chapter}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-orange-400">
                          Sec. {chunk.section}
                        </span>
                        {chunk.diagram && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-orange-300">Includes diagram</span>
                          </>
                        )}
                      </div>
                      <h2 className="font-display mt-1.5 text-base font-semibold text-white">
                        {chunk.topic}
                      </h2>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-orange-400">
                      {isOpen ? 'Collapse' : 'Open notes'}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-white/[0.07] px-5 py-4">
                      <div className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                        {chunk.content}
                      </div>
                      {chunk.diagram && (
                        <div className="mt-4">
                          <MermaidDiagram
                            code={chunk.diagram.mermaid}
                            title={chunk.diagram.title}
                            origin="notes"
                          />
                        </div>
                      )}
                      <div className="mt-4 flex flex-wrap items-center justify-end gap-3 border-t border-white/[0.06] pt-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            onAskQuestion(
                              `Summarize key exam points and formulas from "${chunk.topic}" (${chunk.textbook}, ${chunk.chapter}, Section ${chunk.section}).`
                            )
                          }
                          className="orange-btn-glow inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white"
                        >
                          <span>Ask SyllabusGPT to summarize</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
