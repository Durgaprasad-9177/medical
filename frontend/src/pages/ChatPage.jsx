/**
 * Chat Page
 * ChatGPT-like interface with RAG toggle for medical report Q&A.
 */

import React, { useState, useRef, useEffect } from 'react'
import {
  Send, Bot, User, FileText, Globe, Loader2,
  ToggleLeft, ToggleRight, AlertCircle, Sparkles, Trash2
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'

// ── Suggested Questions ───────────────────────────────────────────────────────

const SUGGESTED_QUESTIONS = [
  "What are my abnormal test results?",
  "Explain my hemoglobin levels in simple terms",
  "Are any of my values critically high or low?",
  "What does my overall health look like?",
  "What follow-up tests should I consider?",
  "What lifestyle changes can help my results?",
]

// ── Typing Indicator ─────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: 'rgba(20,184,166,0.15)', border: '1px solid rgba(20,184,166,0.2)' }}>
        <Bot size={15} style={{ color: '#14b8a6' }} />
      </div>
      <div className="flex items-center gap-1.5 px-4 py-3 rounded-2xl rounded-tl-sm"
        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
        <span className="typing-dot w-2 h-2 rounded-full" style={{ background: '#14b8a6' }} />
        <span className="typing-dot w-2 h-2 rounded-full" style={{ background: '#14b8a6' }} />
        <span className="typing-dot w-2 h-2 rounded-full" style={{ background: '#14b8a6' }} />
      </div>
    </div>
  )
}

// ── Message Bubble ────────────────────────────────────────────────────────────

function MessageBubble({ message }) {
  const isUser = message.role === 'user'
  const isError = message.isError

  return (
    <div className={`flex items-start gap-3 px-4 py-2 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isUser ? 'ml-2' : 'mr-2'}`}
        style={isUser
          ? { background: 'linear-gradient(135deg, #14b8a6, #0891b2)' }
          : { background: 'rgba(20,184,166,0.15)', border: '1px solid rgba(20,184,166,0.2)' }}>
        {isUser ? <User size={14} className="text-white" /> : <Bot size={14} style={{ color: '#14b8a6' }} />}
      </div>

      <div className={`max-w-[78%] space-y-1 ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        {/* Mode badge for assistant */}
        {!isUser && message.mode && (
          <div className="flex items-center gap-1.5">
            {message.mode === 'rag' ? (
              <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(20,184,166,0.12)', color: '#5eead4', border: '1px solid rgba(20,184,166,0.15)' }}>
                <FileText size={10} /> From Report
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(99,102,241,0.12)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.15)' }}>
                <Globe size={10} /> General Knowledge
              </span>
            )}
          </div>
        )}

        {/* Bubble */}
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
            isUser ? 'rounded-tr-sm' : 'rounded-tl-sm'
          }`}
          style={isUser
            ? { background: 'linear-gradient(135deg, rgba(20,184,166,0.25), rgba(8,145,178,0.2))', color: '#e2e8f0', border: '1px solid rgba(20,184,166,0.2)' }
            : isError
            ? { background: 'rgba(239,68,68,0.08)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.15)' }
            : { background: 'rgba(255,255,255,0.04)', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.07)' }
          }>
          {isUser ? (
            <p>{message.content}</p>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none
              prose-p:my-1 prose-ul:my-1 prose-li:my-0.5
              prose-headings:text-white prose-strong:text-white
              prose-code:text-teal-300 prose-code:bg-white/10 prose-code:px-1 prose-code:rounded">
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Welcome Screen ────────────────────────────────────────────────────────────

function WelcomeScreen({ hasReport, useRag, onSuggest }) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-8 text-center space-y-6">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
        style={{ background: 'rgba(20,184,166,0.12)', border: '1px solid rgba(20,184,166,0.2)' }}>
        <Sparkles size={28} style={{ color: '#14b8a6' }} />
      </div>
      <div>
        <h3 className="text-xl font-bold text-white font-display mb-2">MedAssist AI Chat</h3>
        <p style={{ color: '#64748b' }} className="text-sm max-w-sm">
          {hasReport
            ? 'Ask any question about your uploaded medical report or general health topics.'
            : 'Upload a medical report first for RAG-based answers, or ask general health questions.'}
        </p>
      </div>

      {hasReport && (
        <div className="w-full max-w-sm space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: '#475569' }}>
            Try asking:
          </p>
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => onSuggest(q)}
              className="w-full text-left px-4 py-2.5 rounded-xl text-sm transition-all hover:border-teal-500/30 hover:bg-teal-500/5"
              style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', color: '#94a3b8' }}>
              {q}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Chat Page ─────────────────────────────────────────────────────────────────

export default function ChatPage({ chatState, sendMessage, setUseRag, clearChat, hasReport }) {
  const { messages, isLoading, useRag } = chatState
  const [input, setInput] = useState('')
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const handleSend = () => {
    const trimmed = input.trim()
    if (!trimmed || isLoading) return
    setInput('')
    sendMessage(trimmed)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-screen animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-5 flex-shrink-0"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div>
          <h2 className="font-display text-2xl font-bold text-white">AI Medical Chat</h2>
          <p className="text-xs mt-0.5" style={{ color: '#475569' }}>
            Powered by Groq LLaMA 3.1 70B
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* RAG toggle */}
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div className="text-right">
              <p className="text-xs font-medium text-white">Answer Mode</p>
              <p className="text-xs" style={{ color: '#475569' }}>
                {useRag ? 'From Report' : 'General Knowledge'}
              </p>
            </div>
            <button
              onClick={() => setUseRag(!useRag)}
              disabled={!hasReport}
              className="transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              title={!hasReport ? 'Upload a report first to enable RAG mode' : ''}
            >
              {useRag
                ? <ToggleRight size={28} style={{ color: '#14b8a6' }} />
                : <ToggleLeft size={28} style={{ color: '#475569' }} />
              }
            </button>
          </div>

          {/* Clear chat */}
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              className="p-2.5 rounded-xl transition-all hover:bg-white/5"
              style={{ color: '#475569', border: '1px solid rgba(255,255,255,0.07)' }}
              title="Clear chat">
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      {/* RAG warning if no report */}
      {useRag && !hasReport && (
        <div className="mx-8 mt-4 px-4 py-3 rounded-xl flex items-center gap-2 text-sm"
          style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.15)', color: '#fbbf24' }}>
          <AlertCircle size={15} />
          No report uploaded. Falling back to general medical knowledge.
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto py-4">
        {messages.length === 0 ? (
          <WelcomeScreen
            hasReport={hasReport}
            useRag={useRag}
            onSuggest={(q) => { setInput(q); inputRef.current?.focus() }}
          />
        ) : (
          <div className="space-y-1">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isLoading && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="px-6 pb-6 pt-3 flex-shrink-0"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-end gap-3 p-2 rounded-2xl"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={hasReport
              ? "Ask about your medical report..."
              : "Ask a general health question..."
            }
            rows={1}
            className="flex-1 bg-transparent text-white text-sm resize-none outline-none px-3 py-2 leading-relaxed"
            style={{
              color: '#e2e8f0',
              maxHeight: '120px',
              overflowY: 'auto',
              caretColor: '#14b8a6',
            }}
            onInput={(e) => {
              e.target.style.height = 'auto'
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
            }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all flex-shrink-0 disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-85 active:scale-95"
            style={{ background: 'linear-gradient(135deg, #14b8a6, #0891b2)' }}
          >
            {isLoading
              ? <Loader2 size={17} className="animate-spin text-white" />
              : <Send size={17} className="text-white" />
            }
          </button>
        </div>
        <p className="text-center text-xs mt-2" style={{ color: '#1e293b' }}>
          For informational purposes only · Not a substitute for medical advice
        </p>
      </div>
    </div>
  )
}
