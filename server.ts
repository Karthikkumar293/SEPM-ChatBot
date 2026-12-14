import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  classifyGeminiError,
  explainQuizMistakes,
  generateGroundedQuiz,
  streamSyllabusAnswer,
  type ChatTurnInput,
} from './server/gemini.ts';
import { knowledgeBase } from './server/knowledgeBase.ts';
import type { ImportantQuestionItem, QuizMistakeInput } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const app = express();
app.use(express.json({ limit: '4mb' }));

// =========================================================================
// API ROUTES
// =========================================================================

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    documents: knowledgeBase.getDocuments().length,
    apiKeyConfigured: Boolean(process.env.GEMINI_API_KEY),
    model: 'gemini-4-hydrogen',
  });
});

// List all documents permanently available in the knowledge base
app.get('/api/documents', (_req, res) => {
  res.json({
    documents: knowledgeBase.getDocuments(),
  });
});

// List indexed chapters/sections (optionally filtered by documentId or search query)
app.get('/api/documents/chunks', (req, res) => {
  const documentId = typeof req.query.documentId === 'string' ? req.query.documentId : undefined;
  const search = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

  let chunks = knowledgeBase.getChunksByDocument(documentId);
  if (search) {
    chunks = chunks.filter(
      (c) =>
        c.chapter.toLowerCase().includes(search) ||
        c.topic.toLowerCase().includes(search) ||
        c.section.toLowerCase().includes(search) ||
        c.textbook.toLowerCase().includes(search) ||
        c.content.toLowerCase().includes(search)
    );
  }

  res.json({
    chunks: chunks.slice(0, 120),
    total: chunks.length,
  });
});

// Enable/disable a textbook in active retrieval scope
app.patch('/api/documents/:id', (req, res) => {
  const { id } = req.params;
  const enabled = Boolean(req.body?.enabled);
  const updated = knowledgeBase.toggleDocument(id, enabled);
  if (!updated) {
    res.status(404).json({ error: 'Document not found.' });
    return;
  }
  res.json({ document: updated });
});

// Textbook-grounded Practice Quiz generator (uses existing knowledgeBase & gemini-4-hydrogen)
app.post('/api/quiz/generate', async (req, res) => {
  try {
    const documentId =
      typeof req.body?.documentId === 'string' && req.body.documentId !== 'all'
        ? req.body.documentId
        : undefined;
    const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : '';
    const count = typeof req.body?.count === 'number' ? req.body.count : 5;

    let selectedChunks = knowledgeBase.getChunksByDocument(documentId);
    if (topic) {
      const retrieved = knowledgeBase.retrieve(
        topic,
        '',
        documentId ? [documentId] : undefined,
        6
      );
      if (retrieved.length > 0) {
        selectedChunks = retrieved
          .map((r) => knowledgeBase.getChunkById(r.id))
          .filter((c): c is NonNullable<typeof c> => Boolean(c));
      }
    } else {
      // Spread evenly across available chapters for balanced exam practice
      const shuffled = [...selectedChunks].sort(() => Math.random() - 0.5);
      selectedChunks = shuffled.slice(0, 7);
    }

    if (selectedChunks.length === 0) {
      res.status(400).json({ error: 'No matching textbook chapters available to generate a quiz.' });
      return;
    }

    const questions = await generateGroundedQuiz({
      chunks: selectedChunks,
      count,
      topicHint: topic || undefined,
    });

    res.json({ questions });
  } catch (err) {
    const classified = classifyGeminiError(err);
    res.status(classified.statusCode >= 400 ? classified.statusCode : 500).json({
      error: classified.friendlyMessage,
      code: classified.statusCode,
      retryable: classified.retryable,
    });
  }
});

// Deep textbook-grounded topic coaching for wrongly answered quiz questions
app.post('/api/quiz/explain-mistakes', async (req, res) => {
  try {
    const rawMistakes = Array.isArray(req.body?.mistakes) ? req.body.mistakes : [];
    const mistakes: QuizMistakeInput[] = rawMistakes
      .filter(
        (m: unknown): m is QuizMistakeInput =>
          typeof m === 'object' &&
          m !== null &&
          typeof (m as QuizMistakeInput).questionId === 'string' &&
          typeof (m as QuizMistakeInput).question === 'string' &&
          Array.isArray((m as QuizMistakeInput).options) &&
          typeof (m as QuizMistakeInput).selectedIndex === 'number' &&
          typeof (m as QuizMistakeInput).correctIndex === 'number'
      )
      .slice(0, 8);

    if (mistakes.length === 0) {
      res.status(400).json({ error: 'No wrongly answered questions were provided to explain.' });
      return;
    }

    const allChunks = knowledgeBase.getChunksByDocument();

    const items = mistakes.map((mistake) => {
      const matchedMap = new Map<string, (typeof allChunks)[number]>();

      // 1. Prioritize direct chapter/section match from the quiz citation
      const normSection = (mistake.section || '').trim().toLowerCase();
      const normChapter = (mistake.chapter || '').trim().toLowerCase();
      for (const chunk of allChunks) {
        const sectionHit = normSection && chunk.section.toLowerCase() === normSection;
        const chapterHit =
          normChapter &&
          (chunk.chapter.toLowerCase().includes(normChapter) ||
            normChapter.includes(chunk.chapter.toLowerCase()));
        if (sectionHit && chapterHit) {
          matchedMap.set(chunk.id, chunk);
        } else if (sectionHit && matchedMap.size < 2) {
          matchedMap.set(chunk.id, chunk);
        }
      }

      // 2. Supplement with RAG retrieval using the question + correct option
      const correctOption = mistake.options[mistake.correctIndex] || '';
      const retrieved = knowledgeBase.retrieve(
        `${mistake.question} ${mistake.chapter} ${correctOption}`,
        '',
        undefined,
        3
      );
      for (const src of retrieved) {
        const chunk = knowledgeBase.getChunkById(src.id);
        if (chunk && !matchedMap.has(chunk.id)) {
          matchedMap.set(chunk.id, chunk);
        }
      }

      return {
        mistake,
        passages: Array.from(matchedMap.values()).slice(0, 3),
      };
    });

    const explanations = await explainQuizMistakes({ items });
    res.json({ explanations });
  } catch (err) {
    const classified = classifyGeminiError(err);
    res.status(classified.statusCode >= 400 ? classified.statusCode : 500).json({
      error: classified.friendlyMessage,
      code: classified.statusCode,
      retryable: classified.retryable,
    });
  }
});

// Important Exam Questions derived directly from indexed textbook chapters
app.get('/api/study/important-questions', (req, res) => {
  const documentId =
    typeof req.query.documentId === 'string' && req.query.documentId !== 'all'
      ? req.query.documentId
      : undefined;

  const chunks = knowledgeBase.getChunksByDocument(documentId);
  const items: ImportantQuestionItem[] = chunks.map((chunk, idx) => {
    const lowerTopic = chunk.topic.toLowerCase();
    let category: ImportantQuestionItem['category'] = 'Concept';
    let question = `Explain ${chunk.topic} in detail as presented in ${chunk.textbook} (${chunk.chapter}).`;

    if (
      lowerTopic.includes('formula') ||
      lowerTopic.includes('cocomo') ||
      lowerTopic.includes('earned value') ||
      lowerTopic.includes('cost-benefit') ||
      lowerTopic.includes('cpm') ||
      lowerTopic.includes('cyclomatic') ||
      lowerTopic.includes('pert') ||
      lowerTopic.includes('metrics')
    ) {
      category = 'Formula & Analysis';
      question = `Explain the key formulas, steps, and analytical techniques in "${chunk.topic}" (${chunk.chapter}, Sec. ${chunk.section}).`;
    } else if (
      lowerTopic.includes('vs.') ||
      lowerTopic.includes('versus') ||
      lowerTopic.includes('types') ||
      lowerTopic.includes('models') ||
      lowerTopic.includes('styles') ||
      lowerTopic.includes('cohesion')
    ) {
      category = 'Comparison';
      question = `Compare and contrast the main models, categories, or principles covered under "${chunk.topic}" in ${chunk.chapter}.`;
    } else if (idx % 3 === 2) {
      category = 'Short Note';
      question = `Write a structured exam short note on "${chunk.topic}" with key definitions and points from ${chunk.chapter} (Sec. ${chunk.section}).`;
    }

    return {
      id: `imp-${chunk.id}`,
      documentId: chunk.documentId,
      textbook: chunk.textbook,
      chapter: chunk.chapter,
      section: chunk.section,
      topic: chunk.topic,
      category,
      question,
    };
  });

  res.json({ questions: items });
});

// Streaming domain-grounded chat endpoint (SSE) with automatic 503/429 retry
app.post('/api/chat', async (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  const history: ChatTurnInput[] = Array.isArray(req.body?.history)
    ? req.body.history
        .filter(
          (m: unknown): m is ChatTurnInput =>
            typeof m === 'object' &&
            m !== null &&
            ((m as ChatTurnInput).role === 'user' || (m as ChatTurnInput).role === 'assistant') &&
            typeof (m as ChatTurnInput).content === 'string'
        )
        .slice(-12)
    : [];

  const activeDocIds: string[] | undefined = Array.isArray(req.body?.activeDocIds)
    ? req.body.activeDocIds.filter((id: unknown): id is string => typeof id === 'string')
    : undefined;

  if (!message) {
    res.status(400).json({ error: 'Please enter a question before sending.' });
    return;
  }

  // Configure Server-Sent Events
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const abortController = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) {
      abortController.abort();
    }
  });

  const sendEvent = (event: string, data: unknown) => {
    if (!res.writableEnded) {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    }
  };

  try {
    const allDocs = knowledgeBase.getDocuments();
    const activeDocs =
      activeDocIds && activeDocIds.length > 0
        ? allDocs.filter((d) => activeDocIds.includes(d.id))
        : allDocs.filter((d) => d.enabled);

    if (activeDocs.length === 0) {
      sendEvent('delta', {
        text: 'No textbooks are currently enabled in your active knowledge base. Please enable at least one textbook in the Knowledge Base tab or sidebar.',
      });
      sendEvent('done', { sources: [] });
      res.end();
      return;
    }

    const recentContext = history
      .slice(-4)
      .map((h) => h.content)
      .join(' ');

    const retrievedSources = knowledgeBase.retrieve(
      message,
      recentContext,
      activeDocs.map((d) => d.id),
      7
    );

    let fullText = '';
    for await (const chunkText of streamSyllabusAnswer({
      userQuery: message,
      history,
      sources: retrievedSources,
      activeDocs,
      signal: abortController.signal,
      onRetry: (attempt, maxRetries, statusCode) => {
        sendEvent('status', {
          phase: 'retrying',
          attempt,
          maxRetries,
          statusCode,
          message:
            statusCode === 503
              ? `AI service is busy — retrying automatically (${attempt}/${maxRetries})…`
              : `Temporary delay — retrying automatically (${attempt}/${maxRetries})…`,
        });
      },
    })) {
      fullText += chunkText;
      sendEvent('delta', { text: chunkText });
    }

    if (abortController.signal.aborted) {
      res.end();
      return;
    }

    const normalized = fullText.trim().toLowerCase();
    const isRefusal =
      normalized.startsWith("i'm syllabusgpt, a document-based ai assistant") ||
      normalized.startsWith('i am syllabusgpt, a document-based ai assistant') ||
      normalized.startsWith("sorry, i couldn't find sufficient information");

    const finalSources = isRefusal ? [] : retrievedSources.slice(0, 5);
    sendEvent('done', { sources: finalSources });
    res.end();
  } catch (err) {
    if (abortController.signal.aborted) {
      res.end();
      return;
    }
    const classified = classifyGeminiError(err);
    sendEvent('error', {
      error: classified.friendlyMessage,
      code: classified.statusCode,
      retryable: classified.retryable,
    });
    res.end();
  }
});

// =========================================================================
// VITE MIDDLEWARE (DEV) OR STATIC ASSETS (PROD)
// =========================================================================

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SyllabusGPT server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
