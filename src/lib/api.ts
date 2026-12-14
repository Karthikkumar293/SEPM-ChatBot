import type {
  DocumentChunk,
  ImportantQuestionItem,
  KnowledgeDocument,
  QuizMistakeExplanation,
  QuizMistakeInput,
  QuizQuestion,
  RetrievedSource,
} from '../types';

export async function fetchDocuments(): Promise<KnowledgeDocument[]> {
  const res = await fetch('/api/documents');
  if (!res.ok) {
    throw new Error('Failed to load knowledge base documents.');
  }
  const data = await res.json();
  return data.documents || [];
}

export async function fetchChunks(params?: {
  documentId?: string;
  q?: string;
}): Promise<{ chunks: DocumentChunk[]; total: number }> {
  const query = new URLSearchParams();
  if (params?.documentId) query.set('documentId', params.documentId);
  if (params?.q) query.set('q', params.q);
  const qs = query.toString();
  const res = await fetch(`/api/documents/chunks${qs ? `?${qs}` : ''}`);
  if (!res.ok) {
    throw new Error('Failed to load indexed sections.');
  }
  return res.json();
}

export async function toggleDocumentEnabled(
  documentId: string,
  enabled: boolean
): Promise<KnowledgeDocument> {
  const res = await fetch(`/api/documents/${encodeURIComponent(documentId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ enabled }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update textbook status.');
  }
  const data = await res.json();
  return data.document;
}

export async function generatePracticeQuiz(params: {
  documentId?: string;
  topic?: string;
  count?: number;
}): Promise<QuizQuestion[]> {
  const res = await fetch('/api/quiz/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      typeof data?.error === 'string'
        ? data.error
        : 'Unable to generate practice quiz right now. Please click Retry.'
    );
  }
  return Array.isArray(data.questions) ? data.questions : [];
}

export async function explainQuizMistakes(
  mistakes: QuizMistakeInput[]
): Promise<QuizMistakeExplanation[]> {
  const res = await fetch('/api/quiz/explain-mistakes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mistakes }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      typeof data?.error === 'string'
        ? data.error
        : 'Unable to explain the missed quiz topics right now. Please click Retry.'
    );
  }
  return Array.isArray(data.explanations) ? data.explanations : [];
}

export async function fetchImportantQuestions(
  documentId?: string
): Promise<ImportantQuestionItem[]> {
  const qs = documentId && documentId !== 'all' ? `?documentId=${encodeURIComponent(documentId)}` : '';
  const res = await fetch(`/api/study/important-questions${qs}`);
  if (!res.ok) {
    throw new Error('Failed to load important questions.');
  }
  const data = await res.json();
  return Array.isArray(data.questions) ? data.questions : [];
}

export interface StreamChatOptions {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  activeDocIds: string[];
  signal?: AbortSignal;
  onStatus?: (notice: string) => void;
  onDelta: (chunk: string) => void;
  onDone: (sources: RetrievedSource[]) => void;
  onError: (errorMessage: string) => void;
}

export async function streamChatMessage(options: StreamChatOptions): Promise<void> {
  let res: Response;
  try {
    res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: options.message,
        history: options.history,
        activeDocIds: options.activeDocIds,
      }),
      signal: options.signal,
    });
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') return;
    options.onError(
      'Unable to reach SyllabusGPT right now. Check your connection and click Retry.'
    );
    return;
  }

  if (!res.ok || !res.body) {
    const err = await res.json().catch(() => ({}));
    const friendly =
      typeof err?.error === 'string' && !err.error.trim().startsWith('{')
        ? err.error
        : 'The AI service is temporarily unavailable. Please click Retry in a moment.';
    options.onError(friendly);
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let receivedTerminal = false;

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let boundaryIndex = buffer.indexOf('\n\n');
    while (boundaryIndex !== -1) {
      const rawEvent = buffer.slice(0, boundaryIndex);
      buffer = buffer.slice(boundaryIndex + 2);
      boundaryIndex = buffer.indexOf('\n\n');

      const lines = rawEvent.split('\n');
      let eventType = 'message';
      let dataStr = '';

      for (const line of lines) {
        if (line.startsWith('event:')) {
          eventType = line.slice(6).trim();
        } else if (line.startsWith('data:')) {
          dataStr += line.slice(5).trim();
        }
      }

      if (!dataStr) continue;
      try {
        const parsed = JSON.parse(dataStr);
        if (eventType === 'status' && typeof parsed.message === 'string') {
          options.onStatus?.(parsed.message);
        } else if (eventType === 'delta' && typeof parsed.text === 'string') {
          options.onDelta(parsed.text);
        } else if (eventType === 'done') {
          receivedTerminal = true;
          options.onDone(Array.isArray(parsed.sources) ? parsed.sources : []);
        } else if (eventType === 'error') {
          receivedTerminal = true;
          options.onError(
            parsed.error || 'The AI service encountered an issue. Please click Retry.'
          );
        }
      } catch {
        // Ignore partial chunk JSON
      }
    }
  }

  if (!receivedTerminal) {
    options.onDone([]);
  }
}
