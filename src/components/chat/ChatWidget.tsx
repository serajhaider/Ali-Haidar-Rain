import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  ExternalLink,
  HeartPulse,
  Info,
  Languages,
  Menu,
  MessageCircle,
  RotateCcw,
  Send,
  ShieldAlert,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import {
  sendChatMessage,
  ChatError,
  type ChatAction,
  type ChatCitation,
  type ChatHistoryEntry,
  type ChatResultType,
  type ChatSource,
} from '../../services/chatService';
import {
  detectUiLanguage,
  isLocallyUrgent,
  type LanguagePreference,
  type UiLanguage,
} from './chatSafety';
import { getChatCopy } from './chatTranslations';
import { AssistantMascot } from './AssistantMascot';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: ChatSource[];
  citations?: ChatCitation[];
  actions?: ChatAction[];
  resultType?: ChatResultType;
  language?: UiLanguage;
  isError?: boolean;
  retryQuestion?: string;
}

const LANGUAGE_OPTIONS: LanguagePreference[] = ['auto', 'en', 'ne', 'roman', 'hi'];

const buildHistory = (items: ChatMessage[], omitLastUser?: string): ChatHistoryEntry[] => {
  const history = items
    .filter((item) => !item.isError && item.role)
    .slice(-8)
    .map((item) => ({ role: item.role, content: item.content }));
  if (omitLastUser && history.length > 0) {
    const last = history[history.length - 1];
    if (last.role === 'user' && last.content.trim() === omitLastUser.trim()) history.pop();
  }
  return history;
};

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  action: () => void;
}

export const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);
  const [languagePref, setLanguagePref] = useState<LanguagePreference>('auto');
  const [autoLanguage, setAutoLanguage] = useState<UiLanguage>('en');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showInfoPopover, setShowInfoPopover] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const [infoPopoverAnchor, setInfoPopoverAnchor] = useState<HTMLElement | null>(null);
  const [sourcePopoverMessageId, setSourcePopoverMessageId] = useState<string | null>(null);
  const [sourcePopoverAnchor, setSourcePopoverAnchor] = useState<HTMLElement | null>(null);
  const [showGreeting, setShowGreeting] = useState(false);
  const [greetingDismissed, setGreetingDismissed] = useState(false);
  const reducedMotionRef = useRef(false);

  const location = useLocation();
  const { user } = useAuth();
  const activeLanguage: UiLanguage = languagePref === 'auto' ? autoLanguage : languagePref;
  const copy = getChatCopy(activeLanguage);

  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const composingRef = useRef(false);
  const sendingRef = useRef(false);
  const requestGenerationRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const nextIdRef = useRef(0);
  const stickToBottomRef = useRef(true);
  const copiedTimerRef = useRef<number | null>(null);
  const previousPathRef = useRef(location.pathname);
  const previousUserIdRef = useRef<string | null | undefined>(user?.id);

  const makeId = useCallback((prefix: string) => {
    nextIdRef.current += 1;
    return `${prefix}-${nextIdRef.current}`;
  }, []);

  const cancelPending = useCallback(() => {
    requestGenerationRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    sendingRef.current = false;
    setIsSending(false);
  }, []);

  const clearConversation = useCallback(() => {
    cancelPending();
    setMessages([]);
    setInput('');
    setInputError(null);
    setCopiedId(null);
    setShowQuickActions(true);
    stickToBottomRef.current = true;
  }, [cancelPending]);

  const closePanel = useCallback(
    (restoreFocus = true) => {
      setIsOpen(false);
      setShowInfoPopover(false);
      if (restoreFocus) {
        window.setTimeout(() => launcherRef.current?.focus(), 0);
      }
    },
    []
  );

  // Route change: close the panel, cancel any pending reply and discard the
  // temporary conversation so stale context never carries into a new page.
  useEffect(() => {
    if (previousPathRef.current === location.pathname) return;
    previousPathRef.current = location.pathname;
    clearConversation();
    setIsOpen(false);
  }, [location.pathname, clearConversation]);

  // Sign-out / account change: cancel pending work and discard temporary chat.
  useEffect(() => {
    if (previousUserIdRef.current === user?.id) return;
    previousUserIdRef.current = user?.id;
    clearConversation();
    setIsOpen(false);
  }, [user?.id, clearConversation]);

  // Initialize reduced motion preference and greeting
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mediaQuery.matches;
    const handleChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Show greeting on first visit (once per tab session)
  useEffect(() => {
    if (isOpen) return;
    const hasSeenGreeting = sessionStorage.getItem('assistant-greeting-seen');
    if (!hasSeenGreeting && !greetingDismissed) {
      sessionStorage.setItem('assistant-greeting-seen', 'true');
      setShowGreeting(true);
    }
  }, [greetingDismissed]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 180);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closePanel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closePanel]);

  // Keep the textarea anchored and auto-grown for multiline Devanagari text.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight || 44, 120)}px`;
  }, [input, isOpen]);

  // Scroll only when the visitor is already near the bottom, so reading older
  // messages is never interrupted by a new reply.
  useEffect(() => {
    if (!isOpen) return;
    if (messages.length === 0) {
      if (messagesContainerRef.current) messagesContainerRef.current.scrollTop = 0;
      return;
    }
    if (stickToBottomRef.current) {
      messagesEndRef.current?.scrollIntoView({ block: 'end' });
    }
  }, [messages, isSending, isOpen]);

  useEffect(
    () => () => {
      requestGenerationRef.current += 1;
      abortRef.current?.abort();
      if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
    },
    []
  );

  // Close info popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showInfoPopover && infoPopoverAnchor && !infoPopoverAnchor.contains(event.target as Node)) {
        setShowInfoPopover(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showInfoPopover, infoPopoverAnchor]);

  const handleScroll = () => {
    const el = messagesContainerRef.current;
    if (!el) return;
    stickToBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  };

  const sendQuestion = async (
    rawQuestion: string,
    options: { addUserMessage?: boolean; removeErrorId?: string; historyBase?: ChatMessage[] } = {}
  ) => {
    const question = rawQuestion.trim();
    if (!question || isSending || sendingRef.current) return;
    if (question.length > 500) {
      setInputError(copy.errors.invalid_message);
      return;
    }

    const detected = languagePref === 'auto' ? detectUiLanguage(question, autoLanguage) : null;
    if (languagePref === 'auto' && detected) setAutoLanguage(detected);
    const effectiveLanguage: UiLanguage =
      languagePref === 'auto' ? detected || autoLanguage : languagePref;
    const localCopy = getChatCopy(effectiveLanguage);

    setInputError(null);
    stickToBottomRef.current = true;

    const removeError = options.removeErrorId
      ? (items: ChatMessage[]) => items.filter((item) => item.id !== options.removeErrorId)
      : (items: ChatMessage[]) => items;

    if (options.addUserMessage !== false) {
      const userMessage: ChatMessage = {
        id: makeId('user'),
        role: 'user',
        content: question,
      };
      setMessages((prev) => [...removeError(prev), userMessage]);
      setInput('');
    } else {
      setMessages((prev) => removeError(prev));
    }

    // Hide quick actions after first user message
    if (showQuickActions) {
      setShowQuickActions(false);
    }

    // Immediate local emergency guidance in all four languages. This does not
    // depend on network, provider availability or rate limits; the server
    // repeats the safety check for every request that reaches it.
    if (isLocallyUrgent(question)) {
      const urgentMessage: ChatMessage = {
        id: makeId('assistant-urgent'),
        role: 'assistant',
        content: localCopy.localUrgent,
        resultType: 'urgent',
        language: effectiveLanguage,
      };
      setMessages((prev) => [...prev, urgentMessage]);
      setIsSending(false);
      return;
    }

    const historySource = options.historyBase || messages;
    const history = buildHistory(
      historySource,
      options.addUserMessage === false ? question : undefined
    );

    requestGenerationRef.current += 1;
    const generation = requestGenerationRef.current;
    const controller = new AbortController();
    abortRef.current = controller;
    sendingRef.current = true;
    setIsSending(true);

    try {
      const reply = await sendChatMessage(question, history, {
        language: languagePref,
        signal: controller.signal,
      });
      if (generation !== requestGenerationRef.current) return;
      if (reply.language && languagePref === 'auto') setAutoLanguage(reply.language);
      setMessages((prev) => [
        ...prev,
        {
          id: makeId('assistant'),
          role: 'assistant',
          content: reply.reply,
          sources: reply.sources,
          citations: reply.citations,
          actions: reply.actions,
          resultType: reply.resultType,
          language: reply.language || effectiveLanguage,
        },
      ]);
    } catch (error) {
      if (generation !== requestGenerationRef.current) return;
      const code = error instanceof ChatError ? error.code : 'unavailable';
      const errorCopy = getChatCopy(
        languagePref === 'auto' ? detected || autoLanguage : languagePref
      );
      const message = errorCopy.errors[code] || errorCopy.errors.unavailable;
      setMessages((prev) => [
        ...prev,
        {
          id: makeId('assistant-error'),
          role: 'assistant',
          content: message,
          isError: true,
          retryQuestion: question,
          language: effectiveLanguage,
        },
      ]);
    } finally {
      if (generation === requestGenerationRef.current) {
        sendingRef.current = false;
        setIsSending(false);
        abortRef.current = null;
      }
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (isSending) return;
    void sendQuestion(input);
  };

  const handleRetry = (message: ChatMessage) => {
    if (isSending || !message.retryQuestion) return;
    const question = message.retryQuestion;
    const historyBase = messages.filter((item) => item.id !== message.id);
    void sendQuestion(question, {
      addUserMessage: false,
      removeErrorId: message.id,
      historyBase,
    });
  };

  const handleTextareaKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey) return;
    if (event.nativeEvent.isComposing || composingRef.current) return;
    event.preventDefault();
    if (!isSending) void sendQuestion(input);
  };

  const handleClear = () => {
    clearConversation();
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleLanguageChange = (value: LanguagePreference) => {
    setLanguagePref(value);
    setInputError(null);
  };

  const handleCopy = async (message: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedId(message.id);
      if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const handleInfoButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setShowInfoPopover(!showInfoPopover);
    setInfoPopoverAnchor(event.currentTarget);
  };

  const handleSourceButtonClick = (event: React.MouseEvent<HTMLButtonElement>, messageId: string) => {
    event.stopPropagation();
    if (sourcePopoverMessageId === messageId) {
      setSourcePopoverMessageId(null);
      setSourcePopoverAnchor(null);
    } else {
      setSourcePopoverMessageId(messageId);
      setSourcePopoverAnchor(event.currentTarget);
    }
  };

  const closeSourcePopover = () => {
    setSourcePopoverMessageId(null);
    setSourcePopoverAnchor(null);
  };

  const quickActions: QuickAction[] = [
    {
      id: 'health-question',
      label: copy.quickActionHealth,
      icon: <HeartPulse size={20} />,
      action: () => {
        inputRef.current?.focus();
        setShowQuickActions(false);
      },
    },
    {
      id: 'about-dr-ali',
      label: copy.quickActionAbout,
      icon: <UserRound size={20} />,
      action: () => void sendQuestion(copy.quickActionAboutQuestion),
    },
    {
      id: 'appointment',
      label: copy.quickActionAppointment,
      icon: <CalendarDays size={20} />,
      action: () => {
        closePanel(false);
        // Navigation handled by Link in the quick action card
      },
    },
    {
      id: 'articles',
      label: copy.quickActionArticles,
      icon: <BookOpen size={20} />,
      action: () => {
        closePanel(false);
      },
    },
  ];

  const isUrgentMessage = (message: ChatMessage) =>
    message.resultType === 'urgent' || message.id.startsWith('assistant-urgent');

  const renderCitation = (messageId: string, citation: ChatCitation, index: number) => {
    const isPdf = citation.type === 'pdf';
    return (
      <details key={`${messageId}-cite-${citation.id}-${index}`} className="chat-citation">
        <summary
          className="chat-citation-summary"
          aria-label={`${copy.sourcesUsed}: ${citation.label}`}
        >
          <span className="chat-citation-label">{citation.label}</span>
          <ChevronDown size={14} aria-hidden="true" className="chat-citation-chevron" />
        </summary>
        <div className="chat-citation-body">
          <p className="chat-citation-title">{citation.title}</p>
          {isPdf ? (
            <>
              {typeof citation.page === 'number' && (
                <p className="chat-citation-meta">
                  {copy.physicalPage}: {citation.page}
                </p>
              )}
              {citation.printedPage && (
                <p className="chat-citation-meta">
                  {copy.printedPage}: {citation.printedPage}
                </p>
              )}
            </>
          ) : null}
          {citation.section && (
            <p className="chat-citation-meta">
              {copy.section}: {citation.section}
            </p>
          )}
          {citation.excerpt && (
            <blockquote className="chat-citation-excerpt">{citation.excerpt}</blockquote>
          )}
          {isPdf ? (
            citation.linkAvailable && citation.url ? (
              <a
                className="chat-citation-link"
                href={citation.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {copy.openDocument}
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            ) : (
              <p className="chat-citation-unavailable">{copy.documentLinkUnavailable}</p>
            )
          ) : citation.linkAvailable && citation.route ? (
            <Link
              className="chat-citation-link"
              to={citation.route}
              onClick={() => closePanel(false)}
            >
              {copy.openPage}
            </Link>
          ) : (
            <p className="chat-citation-unavailable">{copy.noSourceLink}</p>
          )}
        </div>
      </details>
    );
  };

  const renderSources = (message: ChatMessage) => {
    const citations = message.citations || [];
    const sources = message.sources || [];
    if (citations.length === 0 && sources.length === 0) return null;
    return (
      <div className="chat-sources" aria-label={copy.sourcesUsed}>
        {citations.length > 0
          ? citations.map((citation, index) => renderCitation(message.id, citation, index))
          : sources.map((source, index) => (
              <span key={`${message.id}-src-${index}`} className="chat-source-chip">
                {source.type === 'pdf' && source.page
                  ? `MoHP Nepal · 2078 · PDF p. ${source.page}`
                  : source.label.replace(/^Website:\s*/, '')}
              </span>
            ))}
      </div>
    );
  };

  return (
    <div className={`chat-widget${isOpen ? ' is-open' : ''}`}>
      <section
        id="site-chat-panel"
        className={`chat-panel${isOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-label={copy.panelLabel}
        aria-hidden={!isOpen}
      >
        <header className="chat-panel-header">
          <div className="chat-panel-title-wrap">
            <span className="chat-panel-avatar" aria-hidden="true">
              <MessageCircle size={18} />
            </span>
            <div className="chat-panel-heading">
              <div className="chat-panel-title-line">
                <h2 className="chat-panel-title">{copy.title}</h2>
                <span className="chat-ai-badge">{copy.aiBadge}</span>
              </div>
            </div>
          </div>
          <div className="chat-panel-actions">
            <button
              type="button"
              className="chat-icon-btn"
              onClick={handleInfoButtonClick}
              aria-label={copy.infoLabel}
              aria-expanded={showInfoPopover}
              title={copy.infoLabel}
            >
              <Info size={18} />
            </button>
            <button
              type="button"
              className="chat-icon-btn"
              onClick={handleClear}
              aria-label={copy.clearChat}
              title={copy.clearChat}
            >
              <Trash2 size={16} />
            </button>
            <button
              type="button"
              className="chat-icon-btn"
              onClick={() => closePanel()}
              aria-label={copy.closeChat}
              title={copy.closeChat}
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Info Popover */}
        {showInfoPopover && (
          <div className="chat-info-popover" role="dialog" aria-label={copy.infoLabel}>
            <div className="chat-info-popover-arrow" />
            <div className="chat-info-popover-content">
              <p>
                <strong>{copy.noticeAi}</strong> {copy.noticeScope} {copy.noticePersonal}{' '}
                <Link to="/appointment" className="inline-link" onClick={() => { closePanel(false); setShowInfoPopover(false); }}>
                  {copy.noticeAppointment}
                </Link>{' '}
                {copy.noticeOr}{' '}
                <Link to="/contact" className="inline-link" onClick={() => { closePanel(false); setShowInfoPopover(false); }}>
                  {copy.noticeContact}
                </Link>
                . {copy.noticeEmergency} <strong>{copy.emergencyNumber}</strong>{' '}
                {copy.noticeEmergencyTail}
              </p>
              <p className="chat-info-popover-privacy">
                {copy.noticePrivacy}
              </p>
            </div>
          </div>
        )}

        {/* Source Popover */}
        {sourcePopoverMessageId && sourcePopoverAnchor && (() => {
          const message = messages.find((m) => m.id === sourcePopoverMessageId);
          if (!message) return null;
          const citations = message.citations || [];
          const sources = message.sources || [];
          if (citations.length === 0 && sources.length === 0) return null;
          return (
            <div className="chat-source-popover" role="dialog" aria-label={copy.sourcesUsed}>
              <div className="chat-source-popover-arrow" />
              <div className="chat-source-popover-content">
                {citations.length > 0 ? (
                  citations.map((citation, index) => (
                    <details key={`${message.id}-cite-${citation.id}-${index}`} className="chat-source-popover-citation">
                      <summary className="chat-source-popover-summary">
                        <span className="chat-source-popover-label">{citation.label}</span>
                        <ChevronDown size={12} aria-hidden="true" />
                      </summary>
                      <div className="chat-source-popover-body">
                        <p className="chat-source-popover-title">{citation.title}</p>
                        {citation.type === 'pdf' ? (
                          <>
                            {typeof citation.page === 'number' && (
                              <p className="chat-source-popover-meta">
                                {copy.physicalPage}: {citation.page}
                              </p>
                            )}
                            {citation.printedPage && (
                              <p className="chat-source-popover-meta">
                                {copy.printedPage}: {citation.printedPage}
                              </p>
                            )}
                          </>
                        ) : null}
                        {citation.section && (
                          <p className="chat-source-popover-meta">
                            {copy.section}: {citation.section}
                          </p>
                        )}
                        {citation.excerpt && (
                          <blockquote className="chat-source-popover-excerpt">{citation.excerpt}</blockquote>
                        )}
                        {citation.type === 'pdf' ? (
                          citation.linkAvailable && citation.url ? (
                            <a
                              className="chat-source-popover-link"
                              href={citation.url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {copy.openDocument}
                              <ExternalLink size={12} aria-hidden="true" />
                            </a>
                          ) : null
                        ) : citation.linkAvailable && citation.route ? (
                          <Link
                            className="chat-source-popover-link"
                            to={citation.route}
                            onClick={() => { closePanel(false); closeSourcePopover(); }}
                          >
                            {copy.openPage}
                          </Link>
                        ) : null}
                      </div>
                    </details>
                  ))
                ) : (
                  sources.map((source, index) => (
                    <div key={`${message.id}-src-${index}`} className="chat-source-popover-chip">
                      {source.type === 'pdf' && source.page
                        ? `MoHP Nepal · 2078 · PDF p. ${source.page}`
                        : source.label.replace(/^Website:\s*/, '')}
                    </div>
                  ))
                )}
                <button
                  type="button"
                  className="chat-source-popover-close"
                  onClick={closeSourcePopover}
                  aria-label={copy.closeSources}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          )})()}

        <div
          className="chat-messages"
          ref={messagesContainerRef}
          onScroll={handleScroll}
          role="log"
          aria-live="polite"
          aria-label={copy.conversationLabel}
        >
          {messages.length === 0 && (
            <>
              <div className="chat-welcome">
                <div className="chat-welcome-avatar" aria-hidden="true">
                  <img
                    src={`${import.meta.env.BASE_URL}images/chatbot/Ali-Assistant.svg`}
                    alt=""
                    className="chat-welcome-robot"
                    draggable={false}
                  />
                </div>
                <div className="chat-welcome-text">
                  <p>{copy.welcome}</p>
                  <p className="chat-welcome-subtext">{copy.welcomeSubtext}</p>
                </div>
              </div>

              {showQuickActions && (
                <div className="chat-quick-actions" aria-label={copy.quickActionsLabel}>
                  {quickActions.map((action) => (
                    <button
                      key={action.id}
                      type="button"
                      className="chat-quick-action"
                      onClick={() => {
                        action.action();
                        if (action.id !== 'health-question') {
                          setShowQuickActions(false);
                        }
                      }}
                    >
                      <span className="chat-quick-action-icon">{action.icon}</span>
                      <span className="chat-quick-action-label">{action.label}</span>
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`chat-message chat-message-${message.role}${
                message.isError ? ' chat-message-error' : ''
              }${isUrgentMessage(message) ? ' chat-message-urgent' : ''}`}
            >
              <span className="sr-only">
                {message.role === 'user' ? copy.you : copy.assistant}:
              </span>
              <div className="chat-bubble">
                {isUrgentMessage(message) && (
                  <span className="chat-urgent-label">
                    <ShieldAlert size={14} aria-hidden="true" />
                    {copy.urgentNotice}
                  </span>
                )}
                <span className="chat-bubble-text">{message.content}</span>
              </div>

              {message.role === 'assistant' && !message.isError && (
                <div className="chat-message-controls">
                  <button
                    type="button"
                    className="chat-copy-btn"
                    onClick={() => void handleCopy(message)}
                    aria-label={
                      copiedId === message.id
                        ? `${copy.copied}: ${copy.copyAnswer}`
                        : copy.copyAnswer
                    }
                  >
                    {copiedId === message.id ? (
                      <Check size={13} aria-hidden="true" />
                    ) : (
                      <Copy size={13} aria-hidden="true" />
                    )}
                    <span className="chat-control-tooltip">{copiedId === message.id ? copy.copied : copy.copyAnswer}</span>
                  </button>
                  {(message.citations && message.citations.length > 0) || (message.sources && message.sources.length > 0) ? (
                    <button
                      type="button"
                      className="chat-source-btn"
                      onClick={(event) => handleSourceButtonClick(event, message.id)}
                      aria-label={sourcePopoverMessageId === message.id ? copy.closeSources : copy.viewSources}
                      aria-expanded={sourcePopoverMessageId === message.id}
                    >
                      <BookOpen size={14} aria-hidden="true" />
                      <span className="chat-control-tooltip">{sourcePopoverMessageId === message.id ? copy.closeSources : copy.viewSources}</span>
                    </button>
                  ) : null}
                </div>
              )}

              {message.isError && message.retryQuestion && (
                <button
                  type="button"
                  className="chat-retry-btn"
                  onClick={() => handleRetry(message)}
                  disabled={isSending}
                  aria-label={copy.errorRetryLabel}
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  <span className="chat-control-tooltip">{copy.retry}</span>
                </button>
              )}

              {!message.isError &&
                message.actions &&
                message.actions.length > 0 &&
                !isUrgentMessage(message) && (
                  <div className="chat-actions">
                    {message.actions.map((action) => (
                      <Link
                        key={`${message.id}-action-${action.href}`}
                        to={action.href}
                        className="chat-action-link"
                        onClick={() => closePanel(false)}
                      >
                        {action.label}
                      </Link>
                    ))}
                  </div>
                )}
            </div>
          ))}

          {isSending && (
            <div className="chat-message chat-message-assistant" role="status">
              <div className="chat-bubble chat-bubble-pending">{copy.pending}</div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {inputError && (
          <p className="chat-input-error" role="alert">
            {inputError}
          </p>
        )}

        <form className="chat-input-form" onSubmit={handleSubmit}>
          <label htmlFor="site-chat-input" className="sr-only">
            {copy.inputLabel}
          </label>
          <textarea
            ref={inputRef}
            id="site-chat-input"
            className="chat-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleTextareaKeyDown}
            onCompositionStart={() => {
              composingRef.current = true;
            }}
            onCompositionEnd={() => {
              composingRef.current = false;
            }}
            placeholder={copy.placeholder}
            maxLength={500}
            rows={1}
            autoComplete="off"
            aria-describedby="site-chat-input-hint"
            lang={activeLanguage === 'ne' ? 'ne' : activeLanguage === 'hi' ? 'hi' : activeLanguage === 'roman' ? 'ne-Latn' : 'en'}
          />
          <button
            type="submit"
            className="chat-send-btn"
            disabled={isSending || !input.trim()}
            aria-label={copy.sendLabel}
          >
            <Send size={18} />
          </button>
          <span id="site-chat-input-hint" className="sr-only">
            {copy.inputHint}
          </span>
        </form>
      </section>

      {!isOpen && (
        <AssistantMascot
          ref={launcherRef}
          size={68}
          onClick={() => {
            setIsOpen(true);
            setShowGreeting(false);
          }}
          aria-label={copy.launcherOpen}
          showGreeting={showGreeting}
          greetingText={copy.greeting}
          onGreetingDismiss={() => setShowGreeting(false)}
          reducedMotion={reducedMotionRef.current}
        />
      )}
    </div>
  );
};

export default ChatWidget;