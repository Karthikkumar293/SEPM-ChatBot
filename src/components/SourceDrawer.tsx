import { ArrowUpRight, BookOpen, X } from 'lucide-react';
import type { RetrievedSource } from '../types';
import { MermaidDiagram } from './MermaidDiagram';

interface SourceDrawerProps {
  source: RetrievedSource | null;
  onClose: () => void;
  onAskAboutSource: (prompt: string) => void;
}

export function SourceDrawer({ source, onClose, onAskAboutSource }: SourceDrawerProps) {
  if (!source) return null;

  const handleAsk = () => {
    const pageNote = source.pdfPage !== null ? ` (PDF page ${source.pdfPage})` : '';
    onAskAboutSource(
      `Explain "${source.topic}" from ${source.textbook}, ${source.chapter}, Section ${source.section}${pageNote} in clear structured points.`
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Source passage reader"
    >
      <div
        className="flex h-full w-full max-w-lg flex-col border-l border-white/10 bg-[#0d0d10] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-orange-400">
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate font-medium">{source.textbook}</span>
            </div>
            <h2 className="font-display mt-1.5 text-lg font-bold leading-snug text-white">
              {source.topic}
            </h2>
            <p className="mt-1 text-xs text-zinc-400">{source.authors}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close source reader"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-white/[0.07] bg-[#121216] px-6 py-3 text-xs text-zinc-400">
          <span>{source.chapter}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-orange-400">Section {source.section}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            {source.pdfPage !== null
              ? `Verified PDF p. ${source.pdfPage}`
              : 'Syllabus textbook reference'}
          </span>
          {source.diagram && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-orange-300">Includes diagram</span>
            </>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {source.diagram && (
            <div className="mb-5">
              <MermaidDiagram
                code={source.diagram.mermaid}
                title={source.diagram.title}
                origin="notes"
              />
            </div>
          )}
          <div className="whitespace-pre-line text-[15px] leading-relaxed text-zinc-200">
            {source.excerpt}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-white/[0.08] px-6 py-4">
          <p className="text-xs text-zinc-500">
            {source.pdfPage !== null
              ? `Verified PDF page ${source.pdfPage}`
              : 'Grounded textbook syllabus passage'}
          </p>
          <button
            type="button"
            onClick={handleAsk}
            className="orange-btn-glow inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold text-white"
          >
            <span>Ask about section</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
