import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageCircle, X, Send, ShieldAlert, Trash2 } from 'lucide-react';
import {
  sendChatMessage,
  ChatError,
  CHAT_ERROR_FALLBACK,
  type ChatHistoryEntry,
  type ChatSource,
} from '../../services/chatService';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: ChatSource[];
  isError?: boolean;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hello. I can answer questions using Dr. Ali Haidar Rain's website and the attached Nepal Ministry of Health and Population emergency care protocol PDF. How can I help?",
};

const SUGGESTED_QUESTIONS = [
  'Tell me about Dr. Ali Haidar Rain',
  'How do I submit an appointment enquiry?',
  'What are the danger signs of dengue?',
];

export const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const location = useLocation();

  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(0);

  const makeId = (prefix: string) => {
    nextIdRef.current += 1;
    return `${prefix}-${nextIdRef.current}`;
  };

  // Close on route change so the widget never covers a new page's content.
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 180);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (messages.length <= 1) {
      const container = document.querySelector<HTMLElement>('.chat-messages');
      if (container) container.scrollTop = 0;
      return;
    }
    messagesEndRef.current?.scrollIntoView({ block: 'end' });
  }, [messages, isSending, errorText, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const buildHistory = (items: ChatMessage[]): ChatHistoryEntry[] =>
    items
      .filter((item) => !item.isError && item.id !== 'welcome')
      .slice(-8)
      .map((item) => ({ role: item.role, content: item.content }));

  const submitQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || isSending) return;
    if (question.length > 500) {
      setErrorText('Please keep your question to 500 characters or fewer.');
      return;
    }

    const history = buildHistory(messages);
    const userMessage: ChatMessage = {
      id: makeId('user'),
      role: 'user',
      content: question,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setErrorText(null);
    setIsSending(true);

    try {
      const reply = await sendChatMessage(question, history);
      setMessages((prev) => [
        ...prev,
        {
          id: makeId('assistant'),
          role: 'assistant',
          content: reply.reply,
          sources: reply.sources,
        },
      ]);
    } catch (error) {
      const message =
        error instanceof ChatError ? error.message : CHAT_ERROR_FALLBACK;
      setMessages((prev) => [
        ...prev,
        {
          id: makeId('assistant-error'),
          role: 'assistant',
          content: message,
          isError: true,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void submitQuestion(input);
  };

  const handleReset = () => {
    if (isSending) return;
    setMessages([WELCOME_MESSAGE]);
    setInput('');
    setErrorText(null);
    inputRef.current?.focus();
  };

  return (
    <div className={`chat-widget${isOpen ? ' is-open' : ''}`}>
      <section
        id="site-chat-panel"
        className={`chat-panel${isOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-label="Website and protocol PDF assistant"
        aria-hidden={!isOpen}
      >
        <header className="chat-panel-header">
          <div className="chat-panel-title-wrap">
            <span className="chat-panel-avatar" aria-hidden="true">
              <MessageCircle size={18} />
            </span>
            <div>
              <h2 className="chat-panel-title">Website &amp; PDF Assistant</h2>
              <p className="chat-panel-subtitle">Grounded in this site and the MoHP protocol</p>
            </div>
          </div>
          <div className="chat-panel-actions">
            <button
              type="button"
              className="chat-icon-btn"
              onClick={handleReset}
              disabled={isSending}
              aria-label="Clear chat history"
              title="Clear chat"
            >
              <Trash2 size={16} />
            </button>
            <button
              type="button"
              className="chat-icon-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              title="Close"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="chat-disclaimer" role="note">
          <ShieldAlert size={16} aria-hidden="true" />
          <p>
            Answers are limited to this website and the attached Nepal MoHP emergency care protocol
            PDF, with no diagnosis or personal medical advice. For personal concerns, use{' '}
            <Link to="/appointment" className="inline-link" onClick={() => setIsOpen(false)}>
              Appointment
            </Link>{' '}
            or{' '}
            <Link to="/contact" className="inline-link" onClick={() => setIsOpen(false)}>
              Contact
            </Link>
            . In an emergency, call <strong>102</strong> in Nepal or go to the nearest emergency
            department.
          </p>
        </div>

        <div className="chat-messages" aria-live="polite">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`chat-message chat-message-${message.role}${
                message.isError ? ' chat-message-error' : ''
              }`}
            >
              <div className="chat-bubble">{message.content}</div>
              {message.sources && message.sources.length > 0 && (
                <ul className="chat-sources" aria-label="Sources used">
                  {message.sources.map((source, idx) => (
                    <li key={`${message.id}-src-${idx}`} className="chat-source-chip">
                      {source.type === 'pdf' && source.page
                        ? `PDF p. ${source.page}`
                        : source.label.replace(/^Website:\s*/, '')}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {messages.length <= 1 && !isSending && (
            <div className="chat-suggestions" aria-label="Suggested questions">
              {SUGGESTED_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  className="chat-suggestion"
                  onClick={() => void submitQuestion(question)}
                >
                  {question}
                </button>
              ))}
            </div>
          )}

          {isSending && (
            <div className="chat-message chat-message-assistant">
              <div className="chat-bubble chat-bubble-pending">Searching the website and PDF...</div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {errorText && (
          <p className="chat-input-error" role="alert">
            {errorText}
          </p>
        )}

        <form className="chat-input-form" onSubmit={handleSubmit}>
          <label htmlFor="site-chat-input" className="sr-only">
            Ask a question about the website or the PDF
          </label>
          <input
            ref={inputRef}
            id="site-chat-input"
            className="chat-input"
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about this site or the PDF..."
            maxLength={500}
            autoComplete="off"
            disabled={isSending}
          />
          <button
            type="submit"
            className="chat-send-btn"
            disabled={isSending || !input.trim()}
            aria-label="Send question"
          >
            <Send size={18} />
          </button>
        </form>
      </section>

      <button
        type="button"
        className="chat-launcher"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="site-chat-panel"
        aria-label={isOpen ? 'Close website assistant' : 'Open website assistant'}
        title="Ask the website assistant"
      >
        {isOpen ? <X size={22} /> : <MessageCircle size={22} />}
        <span className="chat-launcher-label">{isOpen ? 'Close' : 'Ask'}</span>
      </button>
    </div>
  );
};

export default ChatWidget;
