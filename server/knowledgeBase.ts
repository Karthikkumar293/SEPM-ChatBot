import { CORE_CHUNKS, CORE_DOCUMENTS } from './corpus.ts';
import { SYLLABUS_DIAGRAMS } from './diagrams.ts';
import type { DocumentChunk, KnowledgeDocument, RetrievedSource } from '../src/types.ts';

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'being', 'by', 'can', 'could',
  'did', 'do', 'does', 'doing', 'for', 'from', 'give', 'had', 'has', 'have', 'how',
  'i', 'in', 'into', 'is', 'it', 'its', 'me', 'more', 'my', 'of', 'on', 'or', 'our',
  'please', 'should', 'so', 'some', 'tell', 'than', 'that', 'the', 'their', 'them',
  'then', 'there', 'these', 'they', 'this', 'those', 'to', 'us', 'was', 'we', 'were',
  'what', 'when', 'where', 'which', 'who', 'why', 'will', 'with', 'would', 'you',
  'your', 'about', 'explain', 'define', 'describe', 'list', 'compare', 'difference',
  'between', 'simple', 'simpler', 'terms', 'language', 'example', 'examples', 'detail',
  'details', 'briefly', 'summarize', 'summary', 'note', 'notes', 'question', 'answer',
]);

// Domain synonym / acronym expansion for better recall on abbreviations and typos
const DOMAIN_EXPANSIONS: Record<string, string[]> = {
  spm: ['software', 'project', 'management', 'hughes', 'cotterell', 'mall'],
  se: ['software', 'engineering', 'pressman'],
  cpm: ['critical', 'path', 'method', 'float', 'forward', 'backward'],
  pert: ['program', 'evaluation', 'review', 'technique', 'optimistic', 'pessimistic'],
  fpa: ['function', 'point', 'analysis', 'albrecht', 'ufp'],
  fp: ['function', 'point', 'analysis'],
  cocomo: ['cocomo', 'boehm', 'organic', 'semidetached', 'embedded', 'effort', 'estimation'],
  eva: ['earned', 'value', 'analysis', 'bcws', 'bcwp', 'acwp', 'spi', 'cpi'],
  evm: ['earned', 'value', 'analysis', 'bcws', 'bcwp', 'acwp', 'spi', 'cpi'],
  npv: ['net', 'present', 'value', 'discount', 'cash', 'flow'],
  roi: ['return', 'investment', 'profit', 'payback'],
  irr: ['internal', 'rate', 'return', 'npv'],
  cmmi: ['capability', 'maturity', 'model', 'integration', 'levels', 'quality'],
  cmm: ['capability', 'maturity', 'model', 'levels', 'quality'],
  scm: ['software', 'configuration', 'management', 'baseline', 'version', 'change'],
  sqa: ['software', 'quality', 'assurance', 'ftr', 'review', 'reliability'],
  ftr: ['formal', 'technical', 'review', 'walkthrough', 'inspection'],
  srs: ['software', 'requirements', 'specification', 'validation', 'elicitation'],
  dfd: ['data', 'flow', 'diagram', 'context', 'level'],
  erd: ['entity', 'relationship', 'diagram', 'data', 'modeling'],
  uml: ['use', 'case', 'activity', 'sequence', 'state', 'class', 'diagram'],
  crc: ['class', 'responsibility', 'collaborator'],
  bva: ['boundary', 'value', 'analysis', 'black-box', 'equivalence'],
  xp: ['extreme', 'programming', 'agile', 'pair', 'refactoring', 'user', 'stories'],
  qfd: ['quality', 'function', 'deployment', 'normal', 'expected', 'exciting'],
  wbs: ['work', 'breakdown', 'structure', 'bottom-up', 'planning'],
  pbs: ['product', 'breakdown', 'structure', 'step', 'wise'],
  pfd: ['product', 'flow', 'diagram', 'step', 'wise'],
  mtbf: ['mean', 'time', 'between', 'failures', 'mttf', 'mttr', 'reliability', 'availability'],
  ck: ['chidamber', 'kemerer', 'wmc', 'dit', 'noc', 'cbo', 'rfc', 'lcom'],
  solid: ['ocp', 'lsp', 'dip', 'isp', 'component', 'design'],
  atam: ['architecture', 'trade-off', 'analysis', 'method'],
  cots: ['commercial', 'off-the-shelf', 'build', 'buy'],
  dsdm: ['dynamic', 'systems', 'development', 'method', 'agile'],
  sd: ['standard', 'deviation', 'pert'],
  tdd: ['test-driven', 'development', 'extreme', 'programming'],
  bpr: ['business', 'process', 'reengineering', 'maintenance'],
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\-+/().\s]/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, ''))
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 3;
  const m = a.length;
  const n = b.length;
  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }
  return prev[n];
}

function detectHeading(pageText: string, pageNum: number): { chapter: string; section: string; topic: string } {
  const lines = pageText
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 2 && l.length < 120);

  let chapter = `Page ${pageNum}`;
  let section = '';
  let topic = `Extracted Passage (PDF p. ${pageNum})`;

  for (const line of lines.slice(0, 8)) {
    const chMatch = line.match(/^(chapter\s+\d+[:.\-\s]*.*)/i);
    if (chMatch) {
      chapter = chMatch[1].slice(0, 90);
      continue;
    }
    const secMatch = line.match(/^(\d+\.\d+(?:\.\d+)?)\s+(.+)/);
    if (secMatch && !section) {
      section = secMatch[1];
      topic = secMatch[2].slice(0, 90);
    }
  }

  if (topic.startsWith('Extracted Passage') && lines.length > 0 && lines[0].length <= 85) {
    topic = lines[0];
  }

  return { chapter, section, topic };
}

class KnowledgeBaseStore {
  private documents: KnowledgeDocument[] = [];
  private chunks: DocumentChunk[] = [];

  constructor() {
    this.documents = CORE_DOCUMENTS.map((d) => ({ ...d }));
    this.chunks = CORE_CHUNKS.map((c) => ({
      ...c,
      diagram: SYLLABUS_DIAGRAMS[c.id],
    }));
  }

  public getDocuments(): KnowledgeDocument[] {
    return this.documents;
  }

  public getChunksByDocument(documentId?: string): DocumentChunk[] {
    if (!documentId) return this.chunks;
    return this.chunks.filter((c) => c.documentId === documentId);
  }

  public getChunkById(chunkId: string): DocumentChunk | undefined {
    return this.chunks.find((c) => c.id === chunkId);
  }

  public toggleDocument(documentId: string, enabled: boolean): KnowledgeDocument | null {
    const doc = this.documents.find((d) => d.id === documentId);
    if (!doc) return null;
    doc.enabled = enabled;
    return doc;
  }

  public deleteDocument(documentId: string): boolean {
    const doc = this.documents.find((d) => d.id === documentId);
    if (!doc || doc.sourceType === 'core-textbook') return false;
    this.documents = this.documents.filter((d) => d.id !== documentId);
    this.chunks = this.chunks.filter((c) => c.documentId !== documentId);
    return true;
  }

  public async ingestPdfBuffer(
    buffer: Buffer,
    filename: string,
    customTitle?: string,
    customAuthors?: string
  ): Promise<KnowledgeDocument> {
    // Dynamically import pdfjs-dist legacy build for Node ESM compatibility
    const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const uint8 = new Uint8Array(buffer);
    const loadingTask = pdfjsLib.getDocument({
      data: uint8,
      useSystemFonts: true,
      disableFontFace: true,
    });
    const pdf = await loadingTask.promise;
    const totalPages = pdf.numPages;

    const cleanName = filename.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
    const title = (customTitle && customTitle.trim()) || cleanName || 'Uploaded Textbook PDF';
    const authors = (customAuthors && customAuthors.trim()) || 'Uploaded Document';
    const docId = `upload-pdf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const newChunks: DocumentChunk[] = [];
    const chapterSet = new Set<string>();
    let lastChapter = 'Document Content';

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const rawItems = textContent.items as Array<{ str?: string; hasEOL?: boolean }>;
      let pageText = '';
      for (const item of rawItems) {
        if (typeof item.str === 'string') {
          pageText += item.str + (item.hasEOL ? '\n' : ' ');
        }
      }
      pageText = pageText
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

      if (pageText.length < 30) continue;

      const detected = detectHeading(pageText, pageNum);
      if (detected.chapter.toLowerCase().startsWith('chapter')) {
        lastChapter = detected.chapter;
      }
      const resolvedChapter = detected.chapter.startsWith('Page ') ? lastChapter : detected.chapter;
      chapterSet.add(resolvedChapter);

      // Split long pages into ~1100-char overlapping chunks while preserving verified pdfPage
      const maxChunkSize = 1200;
      const overlap = 180;
      if (pageText.length <= maxChunkSize) {
        const keywords = Array.from(new Set(tokenize(pageText))).slice(0, 20);
        newChunks.push({
          id: `${docId}-p${pageNum}-c1`,
          documentId: docId,
          textbook: title,
          authors,
          chapter: resolvedChapter,
          section: detected.section || `PDF Page ${pageNum}`,
          topic: detected.topic,
          pdfPage: pageNum,
          content: pageText,
          keywords,
        });
      } else {
        let start = 0;
        let part = 1;
        while (start < pageText.length) {
          const end = Math.min(pageText.length, start + maxChunkSize);
          const slice = pageText.slice(start, end).trim();
          if (slice.length >= 40) {
            const keywords = Array.from(new Set(tokenize(slice))).slice(0, 20);
            newChunks.push({
              id: `${docId}-p${pageNum}-c${part}`,
              documentId: docId,
              textbook: title,
              authors,
              chapter: resolvedChapter,
              section: detected.section ? `${detected.section} (Part ${part})` : `PDF Page ${pageNum}`,
              topic: detected.topic,
              pdfPage: pageNum,
              content: slice,
              keywords,
            });
            part++;
          }
          if (end >= pageText.length) break;
          start = end - overlap;
        }
      }
    }

    if (newChunks.length === 0) {
      throw new Error(
        'No extractable text was found in this PDF. Scanned image-only PDFs require OCR before indexing.'
      );
    }

    const doc: KnowledgeDocument = {
      id: docId,
      title,
      shortTitle: title.length > 36 ? title.slice(0, 34) + '…' : title,
      authors,
      edition: `Uploaded PDF · ${totalPages} pages`,
      sourceType: 'uploaded-pdf',
      filename,
      totalPages,
      chunkCount: newChunks.length,
      chapterCount: Math.max(1, chapterSet.size),
      uploadedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      enabled: true,
      coverVariant: 'custom',
    };

    this.documents.push(doc);
    this.chunks.push(...newChunks);
    return doc;
  }

  public ingestTextDocument(
    rawText: string,
    filename: string,
    customTitle?: string,
    customAuthors?: string
  ): KnowledgeDocument {
    const cleanText = rawText.replace(/\r\n/g, '\n').trim();
    if (cleanText.length < 30) {
      throw new Error('The uploaded text file is too short to index.');
    }

    const cleanName = filename.replace(/\.(txt|md|markdown)$/i, '').replace(/[_-]+/g, ' ').trim();
    const title = (customTitle && customTitle.trim()) || cleanName || 'Uploaded Study Notes';
    const authors = (customAuthors && customAuthors.trim()) || 'Uploaded Notes';
    const docId = `upload-txt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const paragraphs = cleanText.split(/\n{2,}/);
    const newChunks: DocumentChunk[] = [];
    let currentBuffer = '';
    let currentChapter = 'Uploaded Notes';
    let part = 1;

    const flush = () => {
      const content = currentBuffer.trim();
      if (content.length < 30) return;
      const firstLine = content.split('\n')[0].replace(/^#+\s*/, '').trim();
      const keywords = Array.from(new Set(tokenize(content))).slice(0, 20);
      newChunks.push({
        id: `${docId}-c${part}`,
        documentId: docId,
        textbook: title,
        authors,
        chapter: currentChapter,
        section: `Section ${part}`,
        topic: firstLine.slice(0, 85) || `Note Excerpt ${part}`,
        pdfPage: null,
        content,
        keywords,
      });
      part++;
      currentBuffer = '';
    };

    for (const para of paragraphs) {
      const trimmed = para.trim();
      if (/^#{1,3}\s+/.test(trimmed) || /^chapter\s+\d+/i.test(trimmed)) {
        if (currentBuffer.length > 200) flush();
        currentChapter = trimmed.replace(/^#+\s*/, '').slice(0, 85);
      }
      if (currentBuffer.length + trimmed.length > 1100 && currentBuffer.length > 250) {
        flush();
      }
      currentBuffer += (currentBuffer ? '\n\n' : '') + trimmed;
    }
    flush();

    const doc: KnowledgeDocument = {
      id: docId,
      title,
      shortTitle: title.length > 36 ? title.slice(0, 34) + '…' : title,
      authors,
      edition: 'Uploaded Text Notes',
      sourceType: 'uploaded-text',
      filename,
      totalPages: null,
      chunkCount: newChunks.length,
      chapterCount: Math.max(1, new Set(newChunks.map((c) => c.chapter)).size),
      uploadedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      enabled: true,
      coverVariant: 'custom',
    };

    this.documents.push(doc);
    this.chunks.push(...newChunks);
    return doc;
  }

  public retrieve(
    query: string,
    conversationContext = '',
    activeDocIds?: string[],
    topK = 7
  ): RetrievedSource[] {
    const enabledIds = new Set(
      activeDocIds && activeDocIds.length > 0
        ? activeDocIds
        : this.documents.filter((d) => d.enabled).map((d) => d.id)
    );

    const candidateChunks = this.chunks.filter((c) => enabledIds.has(c.documentId));
    if (candidateChunks.length === 0) return [];

    const docMap = new Map(this.documents.map((d) => [d.id, d]));

    const rawQueryTokens = tokenize(query);
    const contextTokens = tokenize(conversationContext).slice(-25);

    // Expand abbreviations and domain acronyms
    const expandedQueryTokens = new Set<string>(rawQueryTokens);
    for (const tok of rawQueryTokens) {
      const exp = DOMAIN_EXPANSIONS[tok];
      if (exp) exp.forEach((e) => expandedQueryTokens.add(e));
    }

    // Also include context tokens for follow-up queries (e.g., "explain that more simply")
    const isShortFollowUp = rawQueryTokens.length <= 4 && contextTokens.length > 0;
    const allQueryTokens = Array.from(expandedQueryTokens);
    const queryLower = query.toLowerCase();

    // Compute IDF across candidate chunks
    const docFreq = new Map<string, number>();
    const chunkTokenCache = new Map<string, { tokens: Set<string>; textLower: string; headingLower: string }>();

    for (const chunk of candidateChunks) {
      const textLower = `${chunk.textbook} ${chunk.chapter} ${chunk.section} ${chunk.topic} ${chunk.content}`.toLowerCase();
      const headingLower = `${chunk.textbook} ${chunk.chapter} ${chunk.topic} ${chunk.keywords.join(' ')}`.toLowerCase();
      const tokenSet = new Set(tokenize(textLower));
      chunk.keywords.forEach((k) => tokenSet.add(k.toLowerCase()));
      chunkTokenCache.set(chunk.id, { tokens: tokenSet, textLower, headingLower });

      for (const tok of tokenSet) {
        docFreq.set(tok, (docFreq.get(tok) || 0) + 1);
      }
    }

    const N = candidateChunks.length;
    const scored: RetrievedSource[] = [];

    for (const chunk of candidateChunks) {
      const cached = chunkTokenCache.get(chunk.id)!;
      const doc = docMap.get(chunk.documentId);
      let score = 0;

      // Exact phrase match bonus
      if (queryLower.length >= 5 && cached.textLower.includes(queryLower)) {
        score += 8;
      }

      // Score primary query tokens with IDF + heading boost + typo-tolerant fuzzy match
      for (const qTok of allQueryTokens) {
        const isDirect = rawQueryTokens.includes(qTok);
        const weight = isDirect ? 1.0 : 0.45;
        const df = docFreq.get(qTok) || 0;
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));

        if (cached.tokens.has(qTok)) {
          score += (1.8 + idf) * weight;
          if (cached.headingLower.includes(qTok)) {
            score += 2.2 * weight;
          }
          // Count term frequency lightly
          const occurrences = cached.textLower.split(qTok).length - 1;
          score += Math.min(occurrences, 4) * 0.35 * weight;
        } else if (isDirect && qTok.length >= 4) {
          // Fuzzy match for spelling mistakes (Rule 3)
          let bestDist = 3;
          for (const cTok of cached.tokens) {
            if (Math.abs(cTok.length - qTok.length) > 2) continue;
            if (cTok.startsWith(qTok) || qTok.startsWith(cTok)) {
              bestDist = 1;
              break;
            }
            const d = levenshtein(qTok, cTok);
            if (d < bestDist) bestDist = d;
            if (bestDist === 1) break;
          }
          if (bestDist <= 1 || (bestDist === 2 && qTok.length >= 7)) {
            score += 1.4 * weight;
          }
        }
      }

      // Context boost for follow-up continuity
      if (contextTokens.length > 0) {
        const ctxWeight = isShortFollowUp ? 0.65 : 0.18;
        for (const cTok of new Set(contextTokens)) {
          if (cached.tokens.has(cTok)) {
            score += ctxWeight;
            if (cached.headingLower.includes(cTok)) {
              score += ctxWeight * 0.8;
            }
          }
        }
      }

      // Slight priority boost for user-uploaded PDFs when they genuinely match
      if (score > 2.2 && doc?.sourceType === 'uploaded-pdf') {
        score *= 1.15;
      }

      if (score > 1.2) {
        scored.push({
          id: chunk.id,
          documentId: chunk.documentId,
          textbook: chunk.textbook,
          authors: chunk.authors,
          chapter: chunk.chapter,
          section: chunk.section,
          topic: chunk.topic,
          pdfPage: chunk.pdfPage,
          excerpt: chunk.content,
          score: Number(score.toFixed(2)),
          sourceType: doc?.sourceType || 'core-textbook',
          diagram: chunk.diagram,
        });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK);
  }
}

export const knowledgeBase = new KnowledgeBaseStore();
