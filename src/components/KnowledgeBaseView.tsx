import { ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { KnowledgeDocument } from '../types';
import { BookCoverThumb } from './BookCoverThumb';

interface KnowledgeBaseViewProps {
  documents: KnowledgeDocument[];
  onToggleDocument: (docId: string, enabled: boolean) => void;
  onBrowseSections: (docId: string) => void;
}

export function KnowledgeBaseView({
  documents,
  onToggleDocument,
  onBrowseSections,
}: KnowledgeBaseViewProps) {
  const totalPassages = documents.reduce((acc, d) => acc + d.chunkCount, 0);
  const totalChapters = documents.reduce((acc, d) => acc + d.chapterCount, 0);
  const activeCount = documents.filter((d) => d.enabled).length;

  return (
    <div className="h-full overflow-y-auto bg-[#080808] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="border-b border-white/[0.07] pb-6">
          <p className="text-xs font-semibold text-orange-400">
            Knowledge Base · Permanently Indexed Textbooks
          </p>
          <h1 className="font-display mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Academic Knowledge Base
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
            SyllabusGPT retrieves and verifies answers exclusively from the two indexed syllabus
            textbooks below. Toggle either textbook to focus your study session.
          </p>
        </div>

        {/* Real Tabular Metrics Row (No Fake Scorecards) */}
        <div className="grid grid-cols-3 gap-6 border-b border-white/[0.07] py-5">
          <div>
            <p className="text-xs text-zinc-500">Active textbooks</p>
            <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-white">
              {activeCount} / {documents.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Available chapters</p>
            <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-white">
              {totalChapters}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Indexed reference sections</p>
            <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-white">
              {totalPassages}
            </p>
          </div>
        </div>

        {/* Premium Dark Glassmorphism Book Cards */}
        <section className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {documents.map((doc, idx) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="glass-surface glass-surface-hover flex flex-col justify-between rounded-2xl p-5 sm:p-6"
            >
              <div className="flex items-start gap-4 sm:gap-5">
                <BookCoverThumb variant={doc.coverVariant} title={doc.title} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs text-orange-400">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{doc.enabled ? 'Indexed · Active in RAG' : 'Indexed · Paused'}</span>
                  </div>

                  <h2 className="font-display mt-2 text-lg font-bold leading-snug text-white">
                    {doc.title}
                  </h2>
                  <p className="mt-1 text-sm text-zinc-400">{doc.authors}</p>

                  <p className="mt-3 font-mono text-xs tabular-nums text-zinc-500">
                    {doc.chapterCount} chapters · {doc.chunkCount} indexed sections
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-zinc-300">
                  <input
                    type="checkbox"
                    checked={doc.enabled}
                    onChange={(e) => onToggleDocument(doc.id, e.target.checked)}
                    className="h-4 w-4 rounded border-zinc-600 bg-zinc-900 accent-[#FF6A00]"
                  />
                  <span>Include in AI retrieval</span>
                </label>

                <button
                  type="button"
                  onClick={() => onBrowseSections(doc.id)}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-orange-500/35 bg-orange-500/10 px-3.5 py-2 text-xs font-semibold text-orange-300 transition-colors hover:bg-orange-500/20 hover:text-orange-200"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Explore</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </section>
      </div>
    </div>
  );
}
