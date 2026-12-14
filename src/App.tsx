import {
  BookMarked,
  BookOpen,
  ClipboardCheck,
  Database,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChatWorkspace } from './components/ChatWorkspace';
import { DashboardView } from './components/DashboardView';
import { ImportantQuestionsView } from './components/ImportantQuestionsView';
import { KnowledgeBaseView } from './components/KnowledgeBaseView';
import { PracticeQuizView } from './components/PracticeQuizView';
import { SourceDrawer } from './components/SourceDrawer';
import { SyllabusIndexView } from './components/SyllabusIndexView';
import { SyllabusLogo } from './components/SyllabusLogo';
import {
  fetchDocuments,
  streamChatMessage,
  toggleDocumentEnabled,
} from './lib/api';
import type {
  ActiveView,
  ChatMessage,
  Conversation,
  KnowledgeDocument,
  RetrievedSource,
} from './types';

const STORAGE_KEY_CONVS = 'syllabusgpt_conversations_v1';

function createEmptyConversation(): Conversation {
  const now = new Date().toISOString();
  return {
    id: `conv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: 'New study session',
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
}

function formatTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function loadSavedConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CONVS);
    if (!raw) return [createEmptyConversation()];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Ignore invalid storage
  }
  return [createEmptyConversation()];
}

const SIDEBAR_SECTIONS: Array<{
  id: ActiveView;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'assistant', label: 'AI Chat Assistant', icon: MessageSquare },
  { id: 'modules', label: 'Modules Explorer', icon: BookOpen },
  { id: 'quiz', label: 'Practice Quiz', icon: ClipboardCheck },
  { id: 'important', label: 'Important Questions', icon: HelpCircle },
  { id: 'materials', label: 'Study Materials', icon: FileText },
  { id: 'library', label: 'Knowledge Base', icon: Database },
];

const TOP_NAV_ITEMS: Array<{ id: ActiveView; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'assistant', label: 'AI Assistant' },
  { id: 'modules', label: 'Modules' },
  { id: 'quiz', label: 'Practice Quiz' },
  { id: 'library', label: 'Knowledge Base' },
];

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [indexFilterDocId, setIndexFilterDocId] = useState<string | undefined>(undefined);
  const [documents, setDocuments] = useState<KnowledgeDocument[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>(loadSavedConversations);
  const [activeConvId, setActiveConvId] = useState<string>(() => {
    const initial = loadSavedConversations();
    return initial[0].id;
  });

  const [isStreaming, setIsStreaming] = useState(false);
  const [selectedSource, setSelectedSource] = useState<RetrievedSource | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const isSubmittingRef = useRef<boolean>(false);

  // Persist conversations cleanly
  useEffect(() => {
    try {
      const serializable = conversations.map((c) => ({
        ...c,
        messages: c.messages.map((m) => ({
          ...m,
          isStreaming: false,
          statusNotice: undefined,
        })),
      }));
      localStorage.setItem(STORAGE_KEY_CONVS, JSON.stringify(serializable.slice(0, 25)));
    } catch {
      // Ignore storage quota errors
    }
  }, [conversations]);

  const refreshDocuments = useCallback(async () => {
    try {
      const docs = await fetchDocuments();
      setDocuments(docs);
    } catch {
      // Handled gracefully
    }
  }, []);

  useEffect(() => {
    refreshDocuments();
  }, [refreshDocuments]);

  const activeConversation =
    conversations.find((c) => c.id === activeConvId) || conversations[0];

  const handleNavigate = (view: ActiveView, docId?: string) => {
    if (view === 'modules' || view === 'materials') {
      setIndexFilterDocId(docId);
    }
    setActiveView(view);
    setIsMobileSidebarOpen(false);
  };

  const handleNewConversation = () => {
    if (isStreaming) {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
      isSubmittingRef.current = false;
      setIsStreaming(false);
    }
    const fresh = createEmptyConversation();
    setConversations((prev) => [fresh, ...prev]);
    setActiveConvId(fresh.id);
    setActiveView('assistant');
    setIsMobileSidebarOpen(false);
  };

  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => {
      const remaining = prev.filter((c) => c.id !== id);
      if (remaining.length === 0) {
        const fresh = createEmptyConversation();
        setActiveConvId(fresh.id);
        return [fresh];
      }
      if (activeConvId === id) {
        setActiveConvId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleToggleDocument = async (docId: string, enabled: boolean) => {
    setDocuments((prev) => prev.map((d) => (d.id === docId ? { ...d, enabled } : d)));
    try {
      const updated = await toggleDocumentEnabled(docId, enabled);
      setDocuments((prev) => prev.map((d) => (d.id === docId ? updated : d)));
    } catch {
      refreshDocuments();
    }
  };

  const handleStopStreaming = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    isSubmittingRef.current = false;
    setIsStreaming(false);
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id !== activeConvId
          ? conv
          : {
              ...conv,
              messages: conv.messages.map((m) =>
                m.isStreaming
                  ? {
                      ...m,
                      isStreaming: false,
                      statusNotice: undefined,
                      content:
                        m.content ||
                        'Response generation stopped. You can resend your question anytime.',
                    }
                  : m
              ),
            }
      )
    );
  };

  const executeStreamIntoMessage = async (params: {
    convId: string;
    assistantMsgId: string;
    questionText: string;
    priorHistory: Array<{ role: 'user' | 'assistant'; content: string }>;
  }) => {
    isSubmittingRef.current = true;
    setIsStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const activeDocIds = documents.filter((d) => d.enabled).map((d) => d.id);

    const finish = () => {
      isSubmittingRef.current = false;
      setIsStreaming(false);
      abortControllerRef.current = null;
    };

    try {
      await streamChatMessage({
        message: params.questionText,
        history: params.priorHistory,
        activeDocIds,
        signal: controller.signal,
        onStatus: (notice) => {
          setConversations((prev) =>
            prev.map((conv) =>
              conv.id !== params.convId
                ? conv
                : {
                    ...conv,
                    messages: conv.messages.map((m) =>
                      m.id === params.assistantMsgId ? { ...m, statusNotice: notice } : m
                    ),
                  }
            )
          );
        },
        onDelta: (deltaText) => {
          setConversations((prev) =>
            prev.map((conv) =>
              conv.id !== params.convId
                ? conv
                : {
                    ...conv,
                    messages: conv.messages.map((m) =>
                      m.id === params.assistantMsgId
                        ? { ...m, content: m.content + deltaText, statusNotice: undefined }
                        : m
                    ),
                  }
            )
          );
        },
        onDone: (sources) => {
          setConversations((prev) =>
            prev.map((conv) =>
              conv.id !== params.convId
                ? conv
                : {
                    ...conv,
                    messages: conv.messages.map((m) =>
                      m.id === params.assistantMsgId
                        ? {
                            ...m,
                            isStreaming: false,
                            statusNotice: undefined,
                            sources,
                            retryQuestion: params.questionText,
                          }
                        : m
                    ),
                  }
            )
          );
          finish();
        },
        onError: (errMsg) => {
          setConversations((prev) =>
            prev.map((conv) =>
              conv.id !== params.convId
                ? conv
                : {
                    ...conv,
                    messages: conv.messages.map((m) =>
                      m.id === params.assistantMsgId
                        ? {
                            ...m,
                            isStreaming: false,
                            statusNotice: undefined,
                            error: errMsg,
                            retryQuestion: params.questionText,
                          }
                        : m
                    ),
                  }
            )
          );
          finish();
        },
      });
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        finish();
        return;
      }
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id !== params.convId
            ? conv
            : {
                ...conv,
                messages: conv.messages.map((m) =>
                  m.id === params.assistantMsgId
                    ? {
                        ...m,
                        isStreaming: false,
                        statusNotice: undefined,
                        error:
                          'Unable to reach SyllabusGPT right now. Your question has been saved—click Retry to try again.',
                        retryQuestion: params.questionText,
                      }
                    : m
                ),
              }
        )
      );
      finish();
    }
  };

  const handleSendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming || isSubmittingRef.current) return;

    setActiveView('assistant');
    setIsMobileSidebarOpen(false);

    const targetConvId = activeConversation.id;
    const priorHistory = activeConversation.messages
      .filter((m) => !m.error && m.content.trim().length > 0)
      .map((m) => ({ role: m.role, content: m.content }));

    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: formatTime(),
    };

    const assistantMsgId = `msg-a-${Date.now() + 1}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: formatTime(),
      isStreaming: true,
      retryQuestion: trimmed,
    };

    const derivedTitle =
      activeConversation.messages.length === 0
        ? trimmed.length > 42
          ? `${trimmed.slice(0, 40)}…`
          : trimmed
        : activeConversation.title;

    setConversations((prev) =>
      prev.map((conv) =>
        conv.id !== targetConvId
          ? conv
          : {
              ...conv,
              title: derivedTitle,
              updatedAt: new Date().toISOString(),
              messages: [...conv.messages, userMsg, assistantPlaceholder],
            }
      )
    );

    await executeStreamIntoMessage({
      convId: targetConvId,
      assistantMsgId,
      questionText: trimmed,
      priorHistory,
    });
  };

  const handleRetryMessage = async (assistantMsgId: string, questionText: string) => {
    if (isStreaming || isSubmittingRef.current) return;

    const targetConvId = activeConversation.id;
    const msgIndex = activeConversation.messages.findIndex((m) => m.id === assistantMsgId);
    const sliceEnd = msgIndex >= 1 ? msgIndex - 1 : activeConversation.messages.length;
    const priorHistory = activeConversation.messages
      .slice(0, sliceEnd)
      .filter((m) => !m.error && m.content.trim().length > 0)
      .map((m) => ({ role: m.role, content: m.content }));

    setConversations((prev) =>
      prev.map((conv) =>
        conv.id !== targetConvId
          ? conv
          : {
              ...conv,
              messages: conv.messages.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      content: '',
                      error: undefined,
                      sources: undefined,
                      statusNotice: 'Regenerating grounded response…',
                      isStreaming: true,
                      timestamp: formatTime(),
                    }
                  : m
              ),
            }
      )
    );

    await executeStreamIntoMessage({
      convId: targetConvId,
      assistantMsgId,
      questionText,
      priorHistory,
    });
  };

  const renderSidebar = (collapsed: boolean) => (
    <div className="flex h-full flex-col bg-[#0c0c0e]">
      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-2.5 py-4">
        {!collapsed && (
          <p className="px-2.5 pb-2 text-[11px] font-medium text-zinc-500">Workspace</p>
        )}

        <div className="space-y-1">
          {SIDEBAR_SECTIONS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={collapsed ? item.label : undefined}
                onClick={() => handleNavigate(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-xs font-medium transition-all ${
                  collapsed ? 'justify-center' : ''
                } ${
                  isActive
                    ? 'border border-orange-500/30 bg-orange-500/15 text-orange-300 shadow-[0_0_18px_rgba(255,106,0,0.12)]'
                    : 'border border-transparent text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-orange-400' : ''}`} />
                {!collapsed && <span className="truncate whitespace-nowrap">{item.label}</span>}
              </button>
            );
          })}
        </div>

        {/* Chat History Section */}
        {!collapsed && (
          <div className="mt-6 border-t border-white/[0.06] pt-4">
            <div className="flex items-center justify-between px-2.5 pb-2">
              <p className="text-[11px] font-medium text-zinc-500">Chat History</p>
              <button
                type="button"
                onClick={handleNewConversation}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-orange-400 transition-colors hover:text-orange-300"
              >
                <Plus className="h-3 w-3" />
                <span>New</span>
              </button>
            </div>

            <div className="space-y-0.5">
              {conversations.map((conv) => {
                const isCurrent = conv.id === activeConversation.id && activeView === 'assistant';
                return (
                  <div
                    key={conv.id}
                    className={`group flex items-center justify-between gap-1 rounded-xl px-2.5 py-2 text-xs transition-colors ${
                      isCurrent
                        ? 'bg-white/[0.07] font-medium text-white'
                        : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveConvId(conv.id);
                        setActiveView('assistant');
                        setIsMobileSidebarOpen(false);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <BookMarked className="h-3.5 w-3.5 shrink-0 opacity-60" />
                      <span className="truncate">{conv.title}</span>
                    </button>
                    {conversations.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteConversation(conv.id)}
                        aria-label={`Delete ${conv.title}`}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-zinc-500 opacity-0 transition-opacity hover:text-red-400 group-hover:opacity-100"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Desktop Sidebar Collapse Toggle */}
      <div className="hidden border-t border-white/[0.06] p-3 lg:flex lg:items-center lg:justify-between">
        {!collapsed && (
          <span className="truncate font-mono text-[11px] tabular-nums text-zinc-500">
            {documents.filter((d) => d.enabled).length} / {documents.length} textbooks
          </span>
        )}
        <button
          type="button"
          onClick={() => setIsSidebarCollapsed((v) => !v)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#080808] text-zinc-100">
      {/* Compact 3-Zone Top Bar Contract (Zero PDF Upload Buttons) */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/[0.07] bg-[#0a0a0c]/95 px-3.5 backdrop-blur-md sm:gap-5 sm:px-5 lg:gap-8 lg:px-6">
        {/* Zone 1: Brand Wordmark + Mobile Menu Trigger */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white lg:hidden"
          >
            {isMobileSidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="shrink-0 text-left focus-visible:outline-none"
          >
            <SyllabusLogo />
          </button>
        </div>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-4 text-xs font-medium md:flex lg:gap-7"
        >
          {TOP_NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`relative shrink-0 whitespace-nowrap py-4 transition-colors ${
                  active ? 'text-white' : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-gradient-to-r from-[#FF6A00] to-[#FFB347]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={handleNewConversation}
            className="orange-btn-glow inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold text-white sm:px-3.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Chat</span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Collapsible Desktop Sidebar */}
        <aside
          className={`hidden shrink-0 border-r border-white/[0.07] transition-[width] duration-200 lg:block ${
            isSidebarCollapsed ? 'w-[68px]' : 'w-[258px]'
          }`}
        >
          {renderSidebar(isSidebarCollapsed)}
        </aside>

        {/* Mobile Slide-Out Navigation Drawer */}
        {isMobileSidebarOpen && (
          <div
            className="fixed inset-0 top-14 z-40 flex lg:hidden"
            onClick={() => setIsMobileSidebarOpen(false)}
          >
            <motion.div
              initial={{ x: -24, opacity: 0.7 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="h-full w-72 border-r border-white/10 bg-[#0c0c0e] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {renderSidebar(false)}
            </motion.div>
            <div className="flex-1 bg-black/65 backdrop-blur-[1px]" />
          </div>
        )}

        {/* Active Page Viewport */}
        <main className="min-w-0 flex-1 overflow-hidden bg-[#080808]">
          {activeView === 'dashboard' && (
            <DashboardView
              documents={documents}
              onAskQuestion={handleSendMessage}
              onNavigate={handleNavigate}
            />
          )}

          {activeView === 'assistant' && (
            <ChatWorkspace
              messages={activeConversation.messages}
              documents={documents}
              isStreaming={isStreaming}
              onSendMessage={handleSendMessage}
              onRetryMessage={handleRetryMessage}
              onStopStreaming={handleStopStreaming}
              onSelectSource={setSelectedSource}
            />
          )}

          {(activeView === 'modules' || activeView === 'materials') && (
            <SyllabusIndexView
              mode={activeView}
              documents={documents}
              initialDocId={indexFilterDocId}
              onInspectSource={setSelectedSource}
              onAskQuestion={handleSendMessage}
            />
          )}

          {activeView === 'quiz' && (
            <PracticeQuizView documents={documents} onAskQuestion={handleSendMessage} />
          )}

          {activeView === 'important' && (
            <ImportantQuestionsView documents={documents} onAskQuestion={handleSendMessage} />
          )}

          {activeView === 'library' && (
            <KnowledgeBaseView
              documents={documents}
              onToggleDocument={handleToggleDocument}
              onBrowseSections={(docId) => handleNavigate('modules', docId)}
            />
          )}
        </main>
      </div>

      {/* Contextual Verbatim Source Passage Reader */}
      <SourceDrawer
        source={selectedSource}
        onClose={() => setSelectedSource(null)}
        onAskAboutSource={handleSendMessage}
      />
    </div>
  );
}
