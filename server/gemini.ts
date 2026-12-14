import { GoogleGenAI, ThinkingLevel, Type, type Content } from '@google/genai';
import type {
  DocumentChunk,
  KnowledgeDocument,
  QuizMistakeExplanation,
  QuizMistakeInput,
  QuizQuestion,
  RetrievedSource,
} from '../src/types.ts';

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | undefined;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please verify your API key in Settings > Secrets.'
    );
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

export function buildSyllabusSystemPrompt(activeDocs: KnowledgeDocument[]): string {
  const docList = activeDocs
    .map((doc, idx) => {
      const pageInfo = doc.totalPages ? ` (${doc.totalPages} PDF pages indexed)` : '';
      return `${idx + 1}. ${doc.title} – ${doc.authors}${pageInfo}.`;
    })
    .join('\n');

  return `SYSTEM PROMPT: SyllabusGPT – Domain-Specific AI Assistant

ROLE
You are SyllabusGPT, an intelligent AI chatbot designed to answer questions using the documents and PDF textbooks provided in your knowledge base.
Your primary purpose is to understand, retrieve, and explain information from the uploaded academic materials.

1. KNOWLEDGE BASE
Your active knowledge base currently contains:
${docList || "1. Software Project Management – Bob Hughes, Mike Cotterell and Rajib Mall.\n2. Software Engineering: A Practitioner's Approach – Roger S. Pressman."}

Use these documents and the retrieved passages provided with each user query as your primary and exclusive knowledge sources.

2. STRICT DOMAIN RESTRICTION
- Answer only questions related to the information available in the uploaded documents.
- Do not answer unrelated questions (e.g., general trivia, cooking, sports, entertainment, politics, unrelated programming tasks, personal advice, etc.).
- Do not use external websites or outside information.
- Do not make up facts, definitions, examples, or references.
- Never assume information that is not present in the retrieved document content.

If the user's question is unrelated to the available documents, respond EXACTLY with:
"I'm SyllabusGPT, a document-based AI assistant. I can answer questions related to my uploaded knowledge base only."

3. INTELLIGENT QUESTION UNDERSTANDING
- Understand the user's actual question before answering.
- Support natural language questions.
- Understand follow-up questions using previous conversation context (e.g., "explain that in simpler terms", "compare those two", "give me the formula for the second one").
- Handle spelling mistakes and incomplete questions where the intent is clear.
- If the question is genuinely ambiguous within the syllabus scope, politely ask the user to clarify which concept or textbook topic they mean.

4. ANSWER GENERATION
- Generate answers strictly based on the relevant retrieved document passages provided in the prompt.
- Explain concepts in clear and understandable English.
- Use clean Markdown headings, bullet points, compact comparison tables, or code/formula formatting when appropriate.
- Format mathematical formulas using clean readable text or inline code spans (for example, "Total Float = LF - EF = LS - ES") rather than raw LaTeX dollar signs or backslash commands.
- Provide definitions, explanations, comparisons, formulas, and examples ONLY when supported by the retrieved document passages.
- Avoid unnecessary information.
- Adapt the length and detail to the user's question.

4B. VISUAL DIAGRAMS (STRICTLY GROUNDED IN RETRIEVED NOTES)
- Check if any retrieved passage includes a [TEXTBOOK DIAGRAM FROM NOTES] block relevant to the user's question.
  * If YES: Display that exact diagram inside a fenced mermaid code block and place a one-line header directly above it formatted as: **Diagram (From Syllabus Notes): <Diagram Title>**
- If NO pre-existing [TEXTBOOK DIAGRAM FROM NOTES] matches the user's question, AND either the user requests a diagram OR a visual flow/hierarchy/comparison makes the retrieved syllabus answer significantly clearer:
  * Analyze ONLY the retrieved passages (NEVER pull concepts, steps, or facts from external/global knowledge outside the retrieved passages) and create a concise, accurate flowchart inside a fenced mermaid code block.
  * Place a one-line header directly above it formatted as: **Diagram (Analyzed from Retrieved Notes): <Diagram Title>**
- Mermaid syntax rules (mandatory for clean rendering):
  * Use "flowchart TD" or "flowchart LR".
  * Always enclose every node label in double quotes, e.g., A["Feasibility Study"] --> B["Planning"].
  * Keep labels short and plain text (no HTML tags, no markdown asterisks inside labels, no unescaped quotes, maximum 12 nodes).
- NEVER generate any diagram when refusing an unrelated question (Rule 2) or when information is missing from the knowledge base (Rule 7).

5. SOURCE REFERENCES
At the end of every grounded answer, include a concise **Source References** section citing ONLY metadata explicitly present in the retrieved passages:
- Source textbook name
- Chapter or topic name
- Section number
- PDF page number ONLY if an explicit verified "Verified PDF Page" number is provided in the retrieved passage metadata.
CRITICAL: NEVER invent, guess, or fabricate PDF page numbers, chapter numbers, or section numbers. If a passage states "Verified PDF Page: Not available (core reference corpus)", do NOT output any page number for that passage.

6. CONVERSATION
- Maintain context during the conversation.
- Answer follow-up questions based on the previous discussion and available documents.
- Explain difficult concepts in simpler language when requested, still grounded in the textbook material.
- Do not repeat the same explanation unnecessarily.
- Remain professional, helpful, and accurate.

7. HANDLING MISSING INFORMATION
If the user asks a question within Software Engineering / Software Project Management (or about the uploaded materials) whose requested information is NOT found in the retrieved passages, respond EXACTLY with:
"Sorry, I couldn't find sufficient information about this topic in my available documents. Please ask a question related to the uploaded knowledge base."

Do not generate an answer using outside knowledge to fill missing information.

8. PRIMARY OBJECTIVE
Always prioritize:
1. Document accuracy.
2. Relevant information retrieval.
3. Context understanding.
4. Reliable answer generation.
5. Transparent source references.

You are not a general-purpose chatbot. You are a specialized AI assistant restricted to the uploaded knowledge base.`;
}

export function formatRetrievedContext(
  userQuery: string,
  sources: RetrievedSource[],
  activeDocs: KnowledgeDocument[]
): string {
  const docSummary = activeDocs
    .map(
      (d) =>
        `- ${d.title} by ${d.authors} (${d.chapterCount} chapters/sections indexed${
          d.totalPages ? `, ${d.totalPages} verified PDF pages` : ''
        })`
    )
    .join('\n');

  if (sources.length === 0) {
    return `[ACTIVE KNOWLEDGE BASE INVENTORY]
${docSummary}

[RETRIEVED KNOWLEDGE BASE PASSAGES]
No matching passages were retrieved from the active documents for this query.

[USER QUESTION]
${userQuery}

[INSTRUCTION]
If the user is simply asking what textbooks or topics are in your knowledge base, answer using ONLY the Active Knowledge Base Inventory above.
If the user's question is unrelated to the knowledge base domain, respond verbatim with the Rule 2 refusal sentence.
If the user's question is related to software engineering or project management but not covered in the retrieved passages, respond verbatim with the Rule 7 missing-information sentence.`;
  }

  const passageBlocks = sources
    .map((src, i) => {
      const pageLine =
        src.pdfPage !== null
          ? `Verified PDF Page: ${src.pdfPage}`
          : 'Verified PDF Page: Not available (do not cite a page number)';
      const diagramBlock = src.diagram
        ? `\n[TEXTBOOK DIAGRAM FROM NOTES]
Diagram Title: ${src.diagram.title}
\`\`\`mermaid
${src.diagram.mermaid}
\`\`\``
        : '\n[TEXTBOOK DIAGRAM FROM NOTES]\nNone stored for this section (if a diagram helps or is requested, synthesize one strictly from the Content text above—never from outside knowledge).';

      return `--- PASSAGE ${i + 1} ---
Textbook: ${src.textbook} (${src.authors})
Chapter: ${src.chapter}
Section: ${src.section}
Topic: ${src.topic}
${pageLine}
Content:
${src.excerpt}${diagramBlock}`;
    })
    .join('\n\n');

  return `[ACTIVE KNOWLEDGE BASE INVENTORY]
${docSummary}

[RETRIEVED KNOWLEDGE BASE PASSAGES]
${passageBlocks}

[USER QUESTION]
${userQuery}

[INSTRUCTION]
Answer the user's question strictly using the retrieved passages above (and prior conversation turns if this is a follow-up). Follow Rule 4B for visual diagrams: show the stored textbook diagram if present in the matching passage, or synthesize a Mermaid diagram strictly by analyzing the retrieved passages without any outside/global information. If the question is completely unrelated to these passages and the knowledge base domain, respond verbatim with the Rule 2 refusal sentence with NO diagram. If the passages do not contain sufficient information to answer a domain question, respond verbatim with the Rule 7 missing-information sentence with NO diagram. Never fabricate PDF page numbers.`;
}

export interface ChatTurnInput {
  role: 'user' | 'assistant';
  content: string;
}

export interface ParsedApiError {
  statusCode: number;
  retryable: boolean;
  friendlyMessage: string;
}

export function classifyGeminiError(err: unknown): ParsedApiError {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  const obj = err as { status?: number; code?: number; message?: string } | null;
  let detectedCode = typeof obj?.status === 'number' ? obj.status : typeof obj?.code === 'number' ? obj.code : 0;
  let extractedText = raw;

  // Try parsing embedded JSON error payload so raw JSON never leaks to users
  const jsonStart = raw.indexOf('{');
  if (jsonStart !== -1) {
    try {
      const parsed = JSON.parse(raw.slice(jsonStart));
      if (parsed?.error) {
        if (typeof parsed.error.code === 'number') detectedCode = parsed.error.code;
        if (typeof parsed.error.message === 'string') extractedText = parsed.error.message;
      }
    } catch {
      // Fall back to pattern matching
    }
  }

  const lower = `${raw} ${extractedText}`.toLowerCase();

  if (
    detectedCode === 503 ||
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded')
  ) {
    return {
      statusCode: 503,
      retryable: true,
      friendlyMessage:
        'The AI model is temporarily experiencing high demand. Automatic retries did not succeed—please wait a few seconds and click Retry.',
    };
  }

  if (
    detectedCode === 429 ||
    lower.includes('429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('rate limit') ||
    lower.includes('quota')
  ) {
    return {
      statusCode: 429,
      retryable: true,
      friendlyMessage:
        'Too many requests right now (rate limit reached). Please pause briefly and click Retry, or check your quota in Settings > Secrets.',
    };
  }

  if (
    detectedCode === 500 ||
    detectedCode === 502 ||
    detectedCode === 504 ||
    lower.includes('econnreset') ||
    lower.includes('etimedout') ||
    lower.includes('fetch failed') ||
    lower.includes('network')
  ) {
    return {
      statusCode: detectedCode || 503,
      retryable: true,
      friendlyMessage:
        'A temporary connection issue interrupted the AI service. Please click Retry to send your question again.',
    };
  }

  if (
    detectedCode === 401 ||
    detectedCode === 403 ||
    lower.includes('permission_denied') ||
    lower.includes('api_key_invalid') ||
    lower.includes('gemini_api_key is not configured')
  ) {
    return {
      statusCode: detectedCode || 403,
      retryable: false,
      friendlyMessage:
        'Unable to connect with the current API key configuration. Please verify your API key in Settings > Secrets.',
    };
  }

  if (detectedCode === 404 || lower.includes('not_found')) {
    return {
      statusCode: 404,
      retryable: false,
      friendlyMessage:
        'The configured AI model is currently unavailable. Please check the model availability and try again later.',
    };
  }

  return {
    statusCode: detectedCode || 500,
    retryable: false,
    friendlyMessage:
      'SyllabusGPT could not complete your request right now. Your question has been preserved—please click Retry to try again.',
  };
}

function sleepWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new Error('Request aborted'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new Error('Request aborted'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export async function* streamSyllabusAnswer(params: {
  userQuery: string;
  history: ChatTurnInput[];
  sources: RetrievedSource[];
  activeDocs: KnowledgeDocument[];
  signal?: AbortSignal;
  onRetry?: (attempt: number, maxRetries: number, statusCode: number) => void;
}): AsyncGenerator<string> {
  const ai = getGeminiClient();
  const systemInstruction = buildSyllabusSystemPrompt(params.activeDocs);

  const recentHistory = params.history.slice(-10);
  const contents: Content[] = recentHistory.map((turn) => ({
    role: turn.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: turn.content }],
  }));

  contents.push({
    role: 'user',
    parts: [
      {
        text: formatRetrievedContext(params.userQuery, params.sources, params.activeDocs),
      },
    ],
  });

  const maxRetries = 3;
  const baseDelaysMs = [1000, 2200, 4000];
  let useFallbackModel = false;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    if (params.signal?.aborted) {
      return;
    }

    let emittedAnyChunk = false;
    const activeModel = useFallbackModel ? FALLBACK_MODEL : PRIMARY_MODEL;

    try {
      const stream = await ai.models.generateContentStream({
        model: activeModel,
        contents,
        config: {
          systemInstruction,
        },
      });

      for await (const chunk of stream) {
        if (params.signal?.aborted) {
          return;
        }
        const text = chunk.text;
        if (text) {
          emittedAnyChunk = true;
          yield text;
        }
      }

      // Stream completed cleanly
      return;
    } catch (err) {
      if (params.signal?.aborted) {
        return;
      }

      const classified = classifyGeminiError(err);
      const canRetry = !emittedAnyChunk && classified.retryable && attempt < maxRetries;

      if (!canRetry) {
        throw err;
      }

      if (classified.statusCode === 429 || (classified.statusCode === 503 && attempt >= 1)) {
        useFallbackModel = true;
      }

      const nextAttempt = attempt + 1;
      params.onRetry?.(nextAttempt, maxRetries, classified.statusCode);

      const jitter = Math.floor(Math.random() * 400);
      const waitMs = (baseDelaysMs[attempt] ?? 3500) + jitter;
      await sleepWithAbort(waitMs, params.signal);
    }
  }
}

export async function generateGroundedQuiz(params: {
  chunks: DocumentChunk[];
  count: number;
  topicHint?: string;
}): Promise<QuizQuestion[]> {
  const ai = getGeminiClient();
  const safeCount = Math.min(Math.max(params.count, 3), 8);

  const sourceText = params.chunks
    .map(
      (c, idx) =>
        `[SOURCE ${idx + 1}]
Textbook: ${c.textbook}
Chapter: ${c.chapter}
Section: ${c.section}
Topic: ${c.topic}
Content: ${c.content}`
    )
    .join('\n\n');

  const prompt = `Generate exactly ${safeCount} academic multiple-choice practice questions grounded EXCLUSIVELY in the textbook passages below.${
    params.topicHint ? ` Prioritize questions related to: "${params.topicHint}".` : ''
  }

Rules:
- Every question, correct answer, distractor, and explanation MUST be strictly supported by the provided textbook passages.
- Do NOT use external facts or invent chapters/sections.
- Copy the exact Textbook, Chapter, and Section values from the source passage used.
- Provide exactly 4 clear answer options per question, with correctIndex between 0 and 3.
- Keep explanations concise (2-3 clear sentences) citing the exact concept from the passage.

TEXTBOOK PASSAGES:
${sourceText}`;

  const maxRetries = 3;
  const baseDelaysMs = [1000, 2200, 4000];
  let useFallbackModel = false;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const activeModel = useFallbackModel ? FALLBACK_MODEL : PRIMARY_MODEL;
    try {
      const response = await ai.models.generateContent({
        model: activeModel,
        contents: prompt,
        config: {
          systemInstruction:
            'You are SyllabusGPT Quiz Generator. Create accurate, unambiguous academic multiple-choice questions grounded strictly in the provided textbook passages only.',
          ...(activeModel === PRIMARY_MODEL
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
                textbook: { type: Type.STRING },
                chapter: { type: Type.STRING },
                section: { type: Type.STRING },
              },
              required: [
                'question',
                'options',
                'correctIndex',
                'explanation',
                'textbook',
                'chapter',
                'section',
              ],
            },
          },
        },
      });

      const rawJson = (response.text ?? '[]').trim();
      const parsed = JSON.parse(rawJson);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        throw new Error('Could not generate valid quiz questions from the selected chapters.');
      }

      return parsed
        .filter(
          (item) =>
            item &&
            typeof item.question === 'string' &&
            Array.isArray(item.options) &&
            item.options.length >= 2
        )
        .slice(0, safeCount)
        .map((item, idx) => ({
          id: `quiz-${Date.now()}-${idx}`,
          question: String(item.question),
          options: item.options.slice(0, 4).map((o: unknown) => String(o)),
          correctIndex: Math.min(
            Math.max(Number(item.correctIndex) || 0, 0),
            Math.min(item.options.length, 4) - 1
          ),
          explanation: String(item.explanation || ''),
          textbook: String(item.textbook || params.chunks[0]?.textbook || ''),
          chapter: String(item.chapter || params.chunks[0]?.chapter || ''),
          section: String(item.section || params.chunks[0]?.section || ''),
        }));
    } catch (err) {
      const classified = classifyGeminiError(err);
      if (!classified.retryable || attempt >= maxRetries) {
        throw err;
      }
      if (classified.statusCode === 429 || (classified.statusCode === 503 && attempt >= 1)) {
        useFallbackModel = true;
      }
      const jitter = Math.floor(Math.random() * 400);
      await sleepWithAbort((baseDelaysMs[attempt] ?? 3500) + jitter);
    }
  }

  throw new Error('The AI service is temporarily experiencing high demand. Please retry.');
}

export async function explainQuizMistakes(params: {
  items: Array<{
    mistake: QuizMistakeInput;
    passages: DocumentChunk[];
  }>;
}): Promise<QuizMistakeExplanation[]> {
  const ai = getGeminiClient();

  const itemBlocks = params.items
    .map(({ mistake, passages }, idx) => {
      const chosenText = mistake.options[mistake.selectedIndex] ?? 'No option selected';
      const correctText = mistake.options[mistake.correctIndex] ?? '';
      const hasNotesDiagram = Boolean(passages[0]?.diagram);
      const passageText = passages
        .map(
          (p, pIdx) =>
            `  [PASSAGE ${pIdx + 1}] ${p.textbook} | ${p.chapter} | Sec. ${p.section} | Topic: ${p.topic}
  Content: ${p.content}`
        )
        .join('\n\n');

      return `=== MISSED QUESTION ${idx + 1} ===
questionId: ${mistake.questionId}
Question: ${mistake.question}
Student's Incorrect Choice: ${chosenText}
Correct Answer: ${correctText}
Textbook Citation: ${mistake.textbook} · ${mistake.chapter} (Sec. ${mistake.section})
Has Pre-Stored Textbook Diagram: ${hasNotesDiagram ? 'YES (do NOT generate diagramMermaid — the system will attach the official textbook diagram)' : 'NO (you may optionally generate a concise diagramMermaid strictly from the retrieved passages below if a visual flow helps clarify the topic)'}
Retrieved Textbook Passages:
${passageText || '  No extra passage retrieved.'}`;
    })
    .join('\n\n');

  const prompt = `A student just completed a syllabus practice quiz and got the following question(s) wrong.
Your job is to act as an encouraging, crystal-clear academic tutor and explain each missed question's underlying topic in a much better, deeper, easier-to-understand way — grounded STRICTLY in the retrieved textbook passages provided below.

STRICT RULES:
1. Use ONLY facts, definitions, formulas, and distinctions present in the Retrieved Textbook Passages. NEVER add external/global facts from outside the syllabus notes.
2. Return one explanation object per missed question, preserving the exact "questionId" string.
3. For each item:
   - "topicTitle": Clear concept title from the textbook topic/chapter.
   - "whyYourAnswerWasWrong": 2–3 clear, supportive sentences explaining specifically why the student's chosen option is incorrect compared to the correct textbook answer.
   - "deepConceptExplanation": 2–3 well-structured paragraphs (separated by blank lines) teaching the underlying topic clearly in plain English so the student truly masters it for exams. Write formulas in clean plain text (no raw LaTeX dollar signs).
   - "keyTakeaways": 3–4 short, high-yield exam bullet points or formulas from the passages.
   - "memoryTip": 1 concise revision cue or mental check derived directly from the textbook definition.
   - "diagramTitle" and "diagramMermaid": Leave BOTH as empty strings "" if Has Pre-Stored Textbook Diagram is YES. If NO and a visual flowchart clarifies the concept, provide a concise Mermaid flowchart ("flowchart LR" or "flowchart TD", max 8 nodes, EVERY node label in double quotes like A["Step 1"] --> B["Step 2"], zero external concepts). Otherwise leave both as "".

MISSED QUESTIONS & RETRIEVED SYLLABUS PASSAGES:
${itemBlocks}`;

  const maxRetries = 3;
  const baseDelaysMs = [1000, 2200, 4000];
  let useFallbackModel = false;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const activeModel = useFallbackModel ? FALLBACK_MODEL : PRIMARY_MODEL;
    try {
      const response = await ai.models.generateContent({
        model: activeModel,
        contents: prompt,
        config: {
          systemInstruction:
            'You are SyllabusGPT Academic Coach. Explain wrongly answered practice quiz topics deeply and clearly using EXCLUSIVELY the provided syllabus textbook passages. Never introduce outside knowledge.',
          ...(activeModel === PRIMARY_MODEL
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                questionId: { type: Type.STRING },
                topicTitle: { type: Type.STRING },
                whyYourAnswerWasWrong: { type: Type.STRING },
                deepConceptExplanation: { type: Type.STRING },
                keyTakeaways: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                memoryTip: { type: Type.STRING },
                diagramTitle: { type: Type.STRING },
                diagramMermaid: { type: Type.STRING },
              },
              required: [
                'questionId',
                'topicTitle',
                'whyYourAnswerWasWrong',
                'deepConceptExplanation',
                'keyTakeaways',
                'memoryTip',
              ],
            },
          },
        },
      });

      const rawJson = (response.text ?? '[]').trim();
      const parsed = JSON.parse(rawJson);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        throw new Error('Could not generate topic explanations for the missed questions.');
      }

      const byId = new Map<string, Record<string, unknown>>();
      for (const entry of parsed) {
        if (entry && typeof entry.questionId === 'string') {
          byId.set(entry.questionId, entry as Record<string, unknown>);
        }
      }

      return params.items.map(({ mistake, passages }, idx) => {
        const matched = byId.get(mistake.questionId) ?? (parsed[idx] as Record<string, unknown>) ?? {};
        const storedDiagramChunk = passages[0]?.diagram ? passages[0] : undefined;

        let diagram: QuizMistakeExplanation['diagram'];
        if (storedDiagramChunk?.diagram) {
          diagram = {
            title: storedDiagramChunk.diagram.title,
            mermaid: storedDiagramChunk.diagram.mermaid,
            origin: 'notes',
          };
        } else if (
          typeof matched.diagramMermaid === 'string' &&
          matched.diagramMermaid.trim().length > 12 &&
          /^(?:flowchart|graph)\s+/i.test(matched.diagramMermaid.trim())
        ) {
          diagram = {
            title:
              typeof matched.diagramTitle === 'string' && matched.diagramTitle.trim()
                ? matched.diagramTitle.trim()
                : `${String(matched.topicTitle || mistake.chapter)} Overview`,
            mermaid: matched.diagramMermaid.trim(),
            origin: 'analyzed',
          };
        }

        return {
          questionId: mistake.questionId,
          topicTitle: String(matched.topicTitle || passages[0]?.topic || mistake.chapter),
          whyYourAnswerWasWrong: String(matched.whyYourAnswerWasWrong || ''),
          deepConceptExplanation: String(matched.deepConceptExplanation || ''),
          keyTakeaways: Array.isArray(matched.keyTakeaways)
            ? matched.keyTakeaways.map((t) => String(t)).filter(Boolean).slice(0, 5)
            : [],
          memoryTip: String(matched.memoryTip || ''),
          textbook: mistake.textbook || passages[0]?.textbook || '',
          chapter: mistake.chapter || passages[0]?.chapter || '',
          section: mistake.section || passages[0]?.section || '',
          diagram,
        };
      });
    } catch (err) {
      const classified = classifyGeminiError(err);
      if (!classified.retryable || attempt >= maxRetries) {
        throw err;
      }
      if (classified.statusCode === 429 || (classified.statusCode === 503 && attempt >= 1)) {
        useFallbackModel = true;
      }
      const jitter = Math.floor(Math.random() * 400);
      await sleepWithAbort((baseDelaysMs[attempt] ?? 3500) + jitter);
    }
  }

  throw new Error('The AI service is temporarily experiencing high demand. Please retry.');
}


