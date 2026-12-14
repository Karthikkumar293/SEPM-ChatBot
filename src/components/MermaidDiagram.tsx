import { Download, Loader2, Maximize2, Network, X } from 'lucide-react';
import mermaid from 'mermaid';
import { useEffect, useId, useState } from 'react';

let mermaidInitialized = false;

function ensureMermaidInit() {
  if (mermaidInitialized) return;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
    flowchart: {
      htmlLabels: false,
      curve: 'basis',
      nodeSpacing: 36,
      rankSpacing: 44,
      padding: 14,
      useMaxWidth: true,
    },
    themeVariables: {
      darkMode: true,
      background: '#0e0e12',
      primaryColor: '#1f150d',
      primaryTextColor: '#f4f4f5',
      primaryBorderColor: '#ff7a1a',
      secondaryColor: '#16161b',
      secondaryTextColor: '#e4e4e7',
      secondaryBorderColor: '#52525b',
      tertiaryColor: '#121216',
      tertiaryTextColor: '#e4e4e7',
      tertiaryBorderColor: '#3f3f46',
      lineColor: '#ff8a2a',
      textColor: '#f4f4f5',
      edgeLabelBackground: '#15151a',
      clusterBkg: '#121216',
      clusterBorder: 'rgba(255, 122, 26, 0.38)',
      fontSize: '13px',
    },
  });
  mermaidInitialized = true;
}

function sanitizeMermaid(raw: string): string {
  let cleaned = raw
    .replace(/\r\n/g, '\n')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/<br\s*\/?>/gi, ' ')
    .trim();

  // Strip accidental markdown fence wrappers if nested
  cleaned = cleaned.replace(/^```(?:mermaid)?\s*/i, '').replace(/```\s*$/, '').trim();

  // Ensure unquoted bracket labels with parentheses/colons/slashes get safely quoted
  cleaned = cleaned.replace(
    /(\b[A-Za-z0-9_]+)\[([^"\[\]\n]+)\]/g,
    (_m, id: string, label: string) => {
      const safeLabel = label.replace(/"/g, "'").trim();
      return `${id}["${safeLabel}"]`;
    }
  );

  // Ensure unquoted diamond labels get safely quoted
  cleaned = cleaned.replace(
    /(\b[A-Za-z0-9_]+)\{([^"\{\}\n]+)\}/g,
    (_m, id: string, label: string) => {
      const safeLabel = label.replace(/"/g, "'").trim();
      return `${id}{"${safeLabel}"}`;
    }
  );

  return cleaned;
}

interface MermaidDiagramProps {
  code: string;
  title?: string;
  origin?: 'notes' | 'analyzed';
  isStreaming?: boolean;
}

export function MermaidDiagram({
  code,
  title,
  origin = 'analyzed',
  isStreaming = false,
}: MermaidDiagramProps) {
  const reactId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [renderFailed, setRenderFailed] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (isStreaming) return;
    let cancelled = false;
    const cleaned = sanitizeMermaid(code);
    if (!cleaned) return;

    ensureMermaidInit();

    const renderId = `sgpt-mmd-${reactId}-${Date.now()}`;
    mermaid
      .render(renderId, cleaned)
      .then(({ svg }) => {
        if (!cancelled) {
          setSvgMarkup(svg);
          setRenderFailed(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSvgMarkup('');
          setRenderFailed(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [code, isStreaming, reactId]);

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName = (title || 'syllabusgpt-diagram')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    a.download = `${safeName || 'syllabusgpt-diagram'}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const originLabel =
    origin === 'notes' ? 'From Syllabus Notes' : 'Analyzed from Retrieved Notes';

  return (
    <>
      <div className="my-4 overflow-hidden rounded-2xl border border-orange-500/20 bg-[#0d0d11] shadow-[0_8px_28px_rgba(0,0,0,0.38)]">
        {/* Clean unboxed header metadata + functional controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#121216] px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2 text-xs">
            <Network className="h-3.5 w-3.5 shrink-0 text-orange-400" />
            <span className="truncate font-medium text-zinc-200">
              {title || 'Syllabus Concept Diagram'}
            </span>
            <span aria-hidden="true" className="text-zinc-600">
              ·
            </span>
            <span className="whitespace-nowrap text-zinc-400">{originLabel}</span>
          </div>

          {svgMarkup && !isStreaming && (
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadSvg}
                title="Download SVG diagram"
                aria-label="Download SVG diagram"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">SVG</span>
              </button>
              <button
                type="button"
                onClick={() => setIsExpanded(true)}
                title="Expand diagram"
                aria-label="Expand diagram"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-orange-300"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Expand</span>
              </button>
            </div>
          )}
        </div>

        {/* Diagram Viewport */}
        <div className="overflow-x-auto px-4 py-5">
          {isStreaming ? (
            <div className="flex items-center justify-center gap-2.5 py-6 text-xs text-zinc-400">
              <Loader2 className="h-4 w-4 animate-spin text-orange-400" />
              <span>Building syllabus diagram from retrieved notes…</span>
            </div>
          ) : svgMarkup ? (
            <div
              className="flex min-w-0 justify-center [&_svg]:h-auto [&_svg]:max-w-full"
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
          ) : renderFailed ? (
            <div className="rounded-xl border border-white/[0.06] bg-[#131317] p-3.5">
              <p className="text-xs font-medium text-zinc-400">
                Structured diagram outline (grounded in retrieved notes):
              </p>
              <pre className="mt-2 overflow-x-auto font-mono text-xs leading-relaxed text-zinc-300">
                {code.trim()}
              </pre>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2.5 py-6 text-xs text-zinc-400">
              <Loader2 className="h-4 w-4 animate-spin text-orange-400" />
              <span>Rendering diagram…</span>
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {isExpanded && svgMarkup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setIsExpanded(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Expanded syllabus diagram"
        >
          <div
            className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-orange-500/25 bg-[#0c0c10] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-3.5">
              <div className="flex min-w-0 items-center gap-2 text-xs">
                <Network className="h-4 w-4 shrink-0 text-orange-400" />
                <span className="truncate font-semibold text-white">
                  {title || 'Syllabus Concept Diagram'}
                </span>
                <span aria-hidden="true" className="text-zinc-600">
                  ·
                </span>
                <span className="whitespace-nowrap text-zinc-400">{originLabel}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-orange-500/35 hover:text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download SVG</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                  aria-label="Close expanded diagram"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-6">
              <div
                className="flex min-h-[280px] items-center justify-center [&_svg]:h-auto [&_svg]:max-w-full"
                dangerouslySetInnerHTML={{ __html: svgMarkup }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
