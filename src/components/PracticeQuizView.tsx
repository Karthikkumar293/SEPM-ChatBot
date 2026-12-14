import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Loader2,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { explainQuizMistakes, generatePracticeQuiz } from '../lib/api';
import type {
  KnowledgeDocument,
  QuizMistakeExplanation,
  QuizMistakeInput,
  QuizQuestion,
} from '../types';
import { MermaidDiagram } from './MermaidDiagram';

interface PracticeQuizViewProps {
  documents: KnowledgeDocument[];
  onAskQuestion: (prompt: string) => void;
}

export function PracticeQuizView({ documents, onAskQuestion }: PracticeQuizViewProps) {
  const [selectedDocId, setSelectedDocId] = useState<string>('all');
  const [topicFocus, setTopicFocus] = useState('');
  const [questionCount, setQuestionCount] = useState(5);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showSummary, setShowSummary] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Deep AI coaching state for wrongly answered questions
  const [mistakeExplanations, setMistakeExplanations] = useState<
    Record<string, QuizMistakeExplanation>
  >({});
  const [isExplainingMistakes, setIsExplainingMistakes] = useState(false);
  const [explainError, setExplainError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);
    setShowSummary(false);
    setAnswers({});
    setCurrentIndex(0);
    setMistakeExplanations({});
    setExplainError(null);
    setIsExplainingMistakes(false);

    try {
      const generated = await generatePracticeQuiz({
        documentId: selectedDocId,
        topic: topicFocus.trim() || undefined,
        count: questionCount,
      });
      setQuestions(generated);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to generate practice questions right now. Please click Retry.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const currentQ = questions[currentIndex];
  const selectedOption = currentQ ? answers[currentQ.id] : undefined;
  const hasAnsweredCurrent = selectedOption !== undefined;

  const totalAnswered = Object.keys(answers).length;
  const totalCorrect = questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const wrongQuestions = questions.filter(
    (q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex
  );
  const progressPct =
    questions.length > 0
      ? Math.round(((currentIndex + (hasAnsweredCurrent ? 1 : 0)) / questions.length) * 100)
      : 0;

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQ || hasAnsweredCurrent) return;
    setAnswers((prev) => ({ ...prev, [currentQ.id]: optionIndex }));
  };

  const runMistakeCoaching = async (targetQuestions: QuizQuestion[]) => {
    if (targetQuestions.length === 0 || isExplainingMistakes) return;

    const payload: QuizMistakeInput[] = targetQuestions.map((q) => ({
      questionId: q.id,
      question: q.question,
      options: q.options,
      selectedIndex: answers[q.id] ?? 0,
      correctIndex: q.correctIndex,
      textbook: q.textbook,
      chapter: q.chapter,
      section: q.section,
    }));

    setIsExplainingMistakes(true);
    setExplainError(null);

    try {
      const results = await explainQuizMistakes(payload);
      setMistakeExplanations((prev) => {
        const next = { ...prev };
        for (const item of results) {
          next[item.questionId] = item;
        }
        return next;
      });
    } catch (err) {
      setExplainError(
        err instanceof Error
          ? err.message
          : 'Unable to generate deep explanations right now. Please click Retry.'
      );
    } finally {
      setIsExplainingMistakes(false);
    }
  };

  const handleFinishQuiz = () => {
    setShowSummary(true);
    const missed = questions.filter(
      (q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex
    );
    const unexplained = missed.filter((q) => !mistakeExplanations[q.id]);
    if (unexplained.length > 0) {
      void runMistakeCoaching(unexplained);
    }
  };

  const hasAllMistakesExplained =
    wrongQuestions.length > 0 && wrongQuestions.every((q) => Boolean(mistakeExplanations[q.id]));

  return (
    <div className="h-full overflow-y-auto bg-[#080808] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="border-b border-white/[0.07] pb-6">
          <p className="text-xs font-semibold text-orange-400">
            Practice Quiz · Textbook-Grounded Assessment &amp; AI Coaching
          </p>
          <h1 className="font-display mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Syllabus Practice Quiz
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Generate multiple-choice questions strictly from your indexed chapters in Software
            Project Management and Pressman&apos;s Software Engineering. Any questions you miss
            automatically receive a deep, textbook-grounded AI concept breakdown at the end.
          </p>
        </div>

        {/* Quiz Setup Panel */}
        <div className="glass-surface mt-6 rounded-2xl p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="quiz-textbook" className="block text-xs font-medium text-zinc-400">
                Textbook scope
              </label>
              <select
                id="quiz-textbook"
                value={selectedDocId}
                onChange={(e) => setSelectedDocId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d0d10] px-3 py-2.5 text-xs text-white focus:border-orange-500/60 focus:outline-none"
              >
                <option value="all">Both Syllabus Textbooks</option>
                {documents.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.shortTitle}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="quiz-topic" className="block text-xs font-medium text-zinc-400">
                Optional topic focus
              </label>
              <input
                id="quiz-topic"
                type="text"
                value={topicFocus}
                onChange={(e) => setTopicFocus(e.target.value)}
                placeholder="e.g. COCOMO, CPM, Testing, Cohesion"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d0d10] px-3 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:border-orange-500/60 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="quiz-count" className="block text-xs font-medium text-zinc-400">
                Questions
              </label>
              <select
                id="quiz-count"
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0d0d10] px-3 py-2.5 font-mono text-xs tabular-nums text-white focus:border-orange-500/60 focus:outline-none"
              >
                <option value={4}>4 questions</option>
                <option value={5}>5 questions</option>
                <option value={7}>7 questions</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-zinc-500">
              Every question cites the exact textbook, chapter, and section it was derived from.
            </p>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isLoading}
              className="orange-btn-glow inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Generating grounded quiz…</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{questions.length > 0 ? 'Generate New Quiz' : 'Start Practice Quiz'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Friendly Error Banner with Retry */}
        {error && (
          <div className="mt-5 rounded-2xl border border-amber-500/30 bg-[#1a130b] p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div className="flex-1">
                <p className="text-sm font-medium text-white">{error}</p>
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={isLoading}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-orange-500"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retry</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Active Quiz Stage */}
        {!isLoading && questions.length > 0 && !showSummary && currentQ && (
          <motion.div
            key={currentQ.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6"
          >
            {/* Orange Progress Indicator */}
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="font-mono tabular-nums">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span className="font-mono tabular-nums text-orange-400">
                Score: {totalCorrect} / {totalAnswered}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FF6A00] to-[#FFB347] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Question Card */}
            <div className="glass-surface mt-5 rounded-2xl p-5 sm:p-6">
              <p className="text-xs text-zinc-500">
                {currentQ.textbook} · {currentQ.chapter} ·{' '}
                <span className="font-mono tabular-nums">Sec. {currentQ.section}</span>
              </p>

              <h2 className="font-display mt-2.5 text-lg font-semibold leading-snug text-white sm:text-xl">
                {currentQ.question}
              </h2>

              <div className="mt-5 space-y-2.5">
                {currentQ.options.map((option, optIdx) => {
                  const isSelected = selectedOption === optIdx;
                  const isCorrect = optIdx === currentQ.correctIndex;

                  let optionStyle =
                    'border-white/[0.09] bg-[#101013] text-zinc-200 hover:border-orange-500/45 hover:bg-orange-500/[0.06]';

                  if (hasAnsweredCurrent) {
                    if (isCorrect) {
                      optionStyle =
                        'border-emerald-500/60 bg-emerald-500/12 text-emerald-100 shadow-[0_0_20px_rgba(16,185,129,0.12)]';
                    } else if (isSelected && !isCorrect) {
                      optionStyle = 'border-red-500/55 bg-red-500/12 text-red-100';
                    } else {
                      optionStyle = 'border-white/[0.06] bg-[#0c0c0f] text-zinc-500';
                    }
                  } else if (isSelected) {
                    optionStyle =
                      'border-orange-500 bg-orange-500/15 text-white shadow-[0_0_22px_rgba(255,106,0,0.2)]';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={hasAnsweredCurrent}
                      onClick={() => handleSelectOption(optIdx)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-all ${optionStyle}`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 font-mono text-xs font-medium text-orange-400">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span className="leading-snug">{option}</span>
                      </div>
                      {hasAnsweredCurrent && isCorrect && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      )}
                      {hasAnsweredCurrent && isSelected && !isCorrect && (
                        <XCircle className="h-4 w-4 shrink-0 text-red-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Instant Grounded Explanation */}
              {hasAnsweredCurrent && (
                <div className="mt-5 rounded-xl border border-orange-500/25 bg-[#15110d] p-4">
                  <p className="text-xs font-semibold text-orange-300">
                    {selectedOption === currentQ.correctIndex
                      ? 'Correct — Textbook Explanation'
                      : 'Incorrect — Quick Textbook Note'}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
                    {currentQ.explanation}
                  </p>
                  {selectedOption !== currentQ.correctIndex && (
                    <p className="mt-2 text-xs text-amber-300/90">
                      This missed topic will be included in your detailed AI concept breakdown at
                      the end of the quiz.
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
                    <span>
                      Source: {currentQ.textbook} · {currentQ.chapter} (Sec. {currentQ.section})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onAskQuestion(
                          `Explain the concept behind this quiz question in detail: "${currentQ.question}"`
                        )
                      }
                      className="inline-flex items-center gap-1 font-medium text-orange-400 hover:text-orange-300"
                    >
                      <span>Ask AI Assistant</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Navigation Controls */}
              <div className="mt-5 flex items-center justify-between">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:text-white disabled:opacity-35"
                >
                  Previous
                </button>

                {currentIndex < questions.length - 1 ? (
                  <button
                    type="button"
                    disabled={!hasAnsweredCurrent}
                    onClick={() => setCurrentIndex((i) => i + 1)}
                    className="orange-btn-glow inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-35 disabled:shadow-none"
                  >
                    <span>Next Question</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!hasAnsweredCurrent}
                    onClick={handleFinishQuiz}
                    className="orange-btn-glow inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-35 disabled:shadow-none"
                  >
                    <span>
                      {wrongQuestions.length > 0
                        ? `View Score & Coach (${wrongQuestions.length} to Review)`
                        : 'View Final Score'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Quiz Score Summary + Deep AI Coaching for Wrong Answers */}
        {showSummary && questions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 space-y-6"
          >
            {/* Score Overview Card */}
            <div className="glass-surface rounded-2xl p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold text-orange-400">Quiz Complete</p>
                  <div className="mt-2 flex items-baseline gap-3">
                    <span className="font-display font-mono text-4xl font-bold tabular-nums text-white">
                      {totalCorrect} / {questions.length}
                    </span>
                    <span className="font-mono text-sm font-medium tabular-nums text-zinc-400">
                      {Math.round((totalCorrect / questions.length) * 100)}% accuracy
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-400">
                    <span className="text-emerald-400">{totalCorrect} correct</span>
                    <span aria-hidden="true" className="mx-2 text-zinc-600">
                      ·
                    </span>
                    <span className={wrongQuestions.length > 0 ? 'text-amber-300' : 'text-zinc-400'}>
                      {wrongQuestions.length} wrong{' '}
                      {wrongQuestions.length === 1 ? 'topic to review' : 'topics to review'}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowSummary(false);
                      setCurrentIndex(0);
                    }}
                    className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-orange-500/35 hover:text-white"
                  >
                    Review Questions
                  </button>
                  <button
                    type="button"
                    onClick={handleGenerate}
                    className="orange-btn-glow rounded-xl px-4 py-2 text-xs font-semibold text-white"
                  >
                    Generate New Quiz
                  </button>
                </div>
              </div>

              {/* Compact Question-by-Question Status Strip */}
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4 text-xs">
                {questions.map((q, idx) => {
                  const isRight = answers[q.id] === q.correctIndex;
                  return (
                    <span
                      key={q.id}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono tabular-nums ${
                        isRight
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                          : 'border-red-500/35 bg-red-500/10 text-red-300'
                      }`}
                    >
                      {isRight ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <XCircle className="h-3 w-3" />
                      )}
                      Q{idx + 1}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Perfect Score Celebration */}
            {wrongQuestions.length === 0 ? (
              <div className="glass-surface rounded-2xl border-emerald-500/25 p-6 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-400" />
                <h2 className="font-display mt-3 text-lg font-bold text-white">
                  Perfect Score — All Syllabus Topics Mastered
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-zinc-400">
                  You answered every question accurately. Try focusing on another chapter or
                  generating a fresh set of questions to keep testing your readiness.
                </p>
              </div>
            ) : (
              /* Deep AI Mistake Remediation Section */
              <div className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-orange-400">
                      AI Mistake Coach · Grounded in Your Syllabus Textbooks
                    </p>
                    <h2 className="font-display mt-1 text-xl font-bold text-white">
                      Better Explanations for Your {wrongQuestions.length} Missed{' '}
                      {wrongQuestions.length === 1 ? 'Topic' : 'Topics'}
                    </h2>
                    <p className="mt-1 text-xs text-zinc-400">
                      SyllabusGPT analyzed each wrong answer against the exact textbook chapter to
                      help you fix misconceptions and retain the concept.
                    </p>
                  </div>

                  {!hasAllMistakesExplained && !isExplainingMistakes && (
                    <button
                      type="button"
                      onClick={() =>
                        runMistakeCoaching(
                          wrongQuestions.filter((q) => !mistakeExplanations[q.id])
                        )
                      }
                      className="orange-btn-glow inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Explain Missed Topics</span>
                    </button>
                  )}
                </div>

                {/* Loading indicator while AI prepares deep coaching */}
                {isExplainingMistakes && (
                  <div className="glass-surface flex items-center gap-3 rounded-2xl border-orange-500/25 p-5">
                    <Loader2 className="h-5 w-5 shrink-0 animate-spin text-orange-400" />
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Preparing personalized textbook explanations for {wrongQuestions.length}{' '}
                        missed {wrongQuestions.length === 1 ? 'question' : 'questions'}…
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        Retrieving chapter passages, diagnosing misconceptions, and checking
                        syllabus diagrams.
                      </p>
                    </div>
                  </div>
                )}

                {/* Friendly Retry Banner if AI Explanation Request Failed */}
                {explainError && (
                  <div className="rounded-2xl border border-amber-500/30 bg-[#1a130b] p-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-white">{explainError}</p>
                        <button
                          type="button"
                          onClick={() =>
                            runMistakeCoaching(
                              wrongQuestions.filter((q) => !mistakeExplanations[q.id])
                            )
                          }
                          disabled={isExplainingMistakes}
                          className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-orange-500"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Retry Topic Coaching</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Stacked Deep-Coaching Cards for Every Wrong Question */}
                {wrongQuestions.map((q) => {
                  const qNum = questions.findIndex((item) => item.id === q.id) + 1;
                  const studentIdx = answers[q.id];
                  const studentOptionText =
                    studentIdx !== undefined ? q.options[studentIdx] : 'Not answered';
                  const correctOptionText = q.options[q.correctIndex];
                  const coaching = mistakeExplanations[q.id];

                  return (
                    <div
                      key={q.id}
                      className="glass-surface overflow-hidden rounded-2xl border-orange-500/20"
                    >
                      {/* Missed Question Header */}
                      <div className="border-b border-white/[0.07] bg-[#111115] px-5 py-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                          <span className="flex items-center gap-1.5 font-medium text-orange-400">
                            <BookOpen className="h-3.5 w-3.5" />
                            <span>
                              Question {qNum} · {q.textbook} · {q.chapter} (Sec. {q.section})
                            </span>
                          </span>
                        </div>
                        <h3 className="font-display mt-2 text-base font-semibold leading-snug text-white">
                          {q.question}
                        </h3>

                        {/* Student Choice vs Correct Answer */}
                        <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <div className="rounded-xl border border-red-500/30 bg-red-500/[0.07] px-3.5 py-2.5">
                            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-red-300">
                              <XCircle className="h-3.5 w-3.5 shrink-0" />
                              <span>Your Choice</span>
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-red-100">
                              {studentIdx !== undefined
                                ? `${String.fromCharCode(65 + studentIdx)}. ${studentOptionText}`
                                : studentOptionText}
                            </p>
                          </div>
                          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.07] px-3.5 py-2.5">
                            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                              <span>Correct Textbook Answer</span>
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-emerald-100">
                              {String.fromCharCode(65 + q.correctIndex)}. {correctOptionText}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Deep AI Explanation Body */}
                      <div className="px-5 py-5">
                        {coaching ? (
                          <div className="space-y-4">
                            <div>
                              <p className="text-xs font-semibold text-orange-400">
                                Topic Deep Dive
                              </p>
                              <h4 className="font-display mt-0.5 text-lg font-bold text-white">
                                {coaching.topicTitle}
                              </h4>
                            </div>

                            {/* Misconception Diagnosis */}
                            {coaching.whyYourAnswerWasWrong && (
                              <div className="rounded-xl border border-white/[0.08] bg-[#131114] p-4">
                                <p className="text-xs font-semibold text-amber-300">
                                  Why Your Choice Wasn&apos;t Right
                                </p>
                                <p className="mt-1.5 text-sm leading-relaxed text-zinc-200">
                                  {coaching.whyYourAnswerWasWrong}
                                </p>
                              </div>
                            )}

                            {/* Better Structured Textbook Explanation */}
                            {coaching.deepConceptExplanation && (
                              <div>
                                <p className="text-xs font-semibold text-zinc-300">
                                  Clearer Textbook Explanation
                                </p>
                                <div className="mt-2 space-y-3 text-sm leading-relaxed text-zinc-300">
                                  {coaching.deepConceptExplanation
                                    .split(/\n{2,}/)
                                    .map((para, pIdx) => (
                                      <p key={pIdx} className="whitespace-pre-line">
                                        {para.trim()}
                                      </p>
                                    ))}
                                </div>
                              </div>
                            )}

                            {/* Key Exam Takeaways */}
                            {coaching.keyTakeaways.length > 0 && (
                              <div>
                                <p className="text-xs font-semibold text-zinc-300">
                                  Key Exam Takeaways
                                </p>
                                <ul className="mt-2 space-y-1.5 text-sm text-zinc-300">
                                  {coaching.keyTakeaways.map((point, idx) => (
                                    <li key={idx} className="flex items-start gap-2.5">
                                      <span
                                        aria-hidden="true"
                                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-400"
                                      />
                                      <span className="leading-relaxed">{point}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {/* Grounded Syllabus Diagram (From Notes or Analyzed from Notes) */}
                            {coaching.diagram && (
                              <MermaidDiagram
                                code={coaching.diagram.mermaid}
                                title={coaching.diagram.title}
                                origin={coaching.diagram.origin}
                              />
                            )}

                            {/* Quick Revision Memory Cue */}
                            {coaching.memoryTip && (
                              <div className="flex items-start gap-2.5 rounded-xl border border-orange-500/20 bg-orange-500/[0.06] px-4 py-3">
                                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                                <div className="text-xs leading-relaxed text-zinc-200">
                                  <span className="font-semibold text-orange-300">
                                    Exam Revision Tip:{' '}
                                  </span>
                                  {coaching.memoryTip}
                                </div>
                              </div>
                            )}

                            {/* Continue in AI Chat Footer */}
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5 text-xs">
                              <span className="text-zinc-500">
                                Grounded in {coaching.textbook} · {coaching.chapter} (Sec.{' '}
                                {coaching.section})
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onAskQuestion(
                                    `I missed this practice quiz question on "${coaching.topicTitle}" (${coaching.chapter}, Sec. ${coaching.section}): "${q.question}". Please explain it with an example from the textbook and give me a quick follow-up check question.`
                                  )
                                }
                                className="inline-flex items-center gap-1 font-semibold text-orange-400 transition-colors hover:text-orange-300"
                              >
                                <span>Ask Follow-Up in AI Chat</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ) : isExplainingMistakes ? (
                          <div className="space-y-2.5 py-2">
                            <div className="h-4 w-44 animate-pulse rounded bg-white/[0.06]" />
                            <div className="h-3 w-full animate-pulse rounded bg-white/[0.05]" />
                            <div className="h-3 w-5/6 animate-pulse rounded bg-white/[0.05]" />
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-xs leading-relaxed text-zinc-400">
                              {q.explanation}
                            </p>
                            <button
                              type="button"
                              onClick={() => runMistakeCoaching([q])}
                              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-orange-500/35 bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-300 transition-colors hover:bg-orange-500/20"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                              <span>Explain This Topic Better</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
