import { ArrowUpRight, BookOpen, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchImportantQuestions } from '../lib/api';
import type { ImportantQuestionItem, KnowledgeDocument } from '../types';

interface ImportantQuestionsViewProps {
  documents: KnowledgeDocument[];
  onAskQuestion: (prompt: string) => void;
}

const CATEGORIES: Array<'All' | ImportantQuestionItem['category']> = [
  'All',
  'Concept',
  'Comparison',
  'Formula & Analysis',
  'Short Note',
];

export function ImportantQuestionsView({
  documents,
  onAskQuestion,
}: ImportantQuestionsViewProps) {
  const [selectedDocId, setSelectedDocId] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | ImportantQuestionItem['category']
  >('All');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<ImportantQuestionItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchImportantQuestions(selectedDocId)
      .then((res) => {
        if (!cancelled) setItems(res);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedDocId]);

  const filtered = items.filter((item) => {
    if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.question.toLowerCase().includes(q) ||
      item.topic.toLowerCase().includes(q) ||
      item.chapter.toLowerCase().includes(q) ||
      item.textbook.toLowerCase().includes(q)
    );
  });

  return (
    <div className="h-full overflow-y-auto bg-[#080808] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="border-b border-white/[0.07] pb-6">
          <p className="text-xs font-semibold text-orange-400">
            Important Questions · Exam Preparation Bank
          </p>
          <h1 className="font-display mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Important Syllabus Questions
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
            High-priority exam questions mapped directly to your indexed chapters. Select any
            question to generate a complete, textbook-grounded answer in the AI Assistant.
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/[0.08] bg-[#111114] p-1">
              <button
                type="button"
                onClick={() => setSelectedDocId('all')}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedDocId === 'all'
                    ? 'bg-orange-500/20 text-orange-300'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                All Textbooks
              </button>
              {documents.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`max-w-[200px] truncate whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    selectedDocId === doc.id
                      ? 'bg-orange-500/20 text-orange-300'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {doc.shortTitle}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter questions…"
                aria-label="Filter important questions"
                className="w-full rounded-xl border border-white/[0.09] bg-[#111114] py-2 pr-3.5 pl-9 text-xs text-white placeholder:text-zinc-500 focus:border-orange-500/55 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-white/[0.1] text-white'
                    : 'text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="py-3 text-xs text-zinc-500">
          <span className="font-mono tabular-nums">{filtered.length} exam questions available</span>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-24 animate-pulse rounded-2xl border border-white/[0.06] bg-[#111114]"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-surface rounded-2xl px-6 py-12 text-center">
            <p className="text-sm font-medium text-white">No matching questions found</p>
            <p className="mt-1 text-xs text-zinc-400">
              Try clearing your search or selecting another category.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item, idx) => (
              <div
                key={item.id}
                className="glass-surface glass-surface-hover flex flex-col justify-between gap-4 rounded-2xl p-4.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-500">
                    <span className="font-mono tabular-nums text-orange-400">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <BookOpen className="h-3.5 w-3.5 text-zinc-500" />
                    <span className="text-zinc-300">{item.textbook}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.chapter}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.category}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-white">
                    {item.question}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onAskQuestion(item.question)}
                  className="inline-flex shrink-0 items-center gap-1.5 self-start whitespace-nowrap rounded-xl border border-orange-500/35 bg-orange-500/10 px-3.5 py-2 text-xs font-semibold text-orange-300 transition-colors hover:bg-orange-500/20 hover:text-orange-200 sm:self-center"
                >
                  <span>Get Answer</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
