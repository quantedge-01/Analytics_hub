import { useEffect, useRef, useState, type FC, type FormEvent, type KeyboardEvent } from 'react'
import type { Message as IMessage } from '../hooks/useChat'
import Message from './Message'

const SUGGESTIONS = [
  'How many customers do we have in CRM?',
  'Show me the top 10 pending orders',
  'What are our active projects in PMS?',
  'Summarize this month\'s transactions from Finance',
  'How many employees are currently on leave?',
]

interface Props {
  messages: IMessage[]
  isLoading: boolean
  error: string | null
  onSend: (text: string) => void
  onStop: () => void
}

const ChatArea: FC<Props> = ({ messages, isLoading, error, onSend, onStop }) => {
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = (e?: FormEvent) => {
    e?.preventDefault()
    if (!input.trim() || isLoading) return
    onSend(input.trim())
    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handleInput = () => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = Math.min(ta.scrollHeight, 160) + 'px'
  }

  return (
    <div style={styles.container}>
      {/* Messages */}
      <div style={styles.messages}>
        {messages.length === 0 && (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>⬡</div>
            <div style={styles.emptyTitle}>Ask Nexus anything</div>
            <div style={styles.emptyDesc}>Query your business databases in plain English</div>
            <div style={styles.suggestions}>
              {SUGGESTIONS.map((s) => (
                <button key={s} style={styles.suggestion} onClick={() => { setInput(s); textareaRef.current?.focus() }}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((msg) => (
          <Message key={msg.id} message={msg} />
        ))}
        {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
          <div style={styles.thinking}>
            <div style={styles.dot} /> <div style={styles.dot} /> <div style={styles.dot} />
          </div>
        )}
        {error && <div style={styles.error}>{error}</div>}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={styles.inputArea}>
        <form onSubmit={handleSubmit} style={styles.form}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onInput={handleInput}
            placeholder="Ask about your CRM, OMS, Finance, PMS or HMS data..."
            rows={1}
            maxLength={2000}
            style={styles.textarea}
          />
          <div style={styles.inputFooter}>
            <span style={styles.charCount}>{input.length}/2000</span>
            {isLoading ? (
              <button type="button" onClick={onStop} style={{ ...styles.sendBtn, background: 'var(--red)' }}>
                Stop
              </button>
            ) : (
              <button type="submit" disabled={!input.trim()} style={styles.sendBtn}>
                Send ↑
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    overflow: 'hidden',
  },
  messages: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  empty: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    padding: '60px 20px',
    gap: '12px',
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: '48px',
    color: 'var(--accent)',
    marginBottom: '8px',
  },
  emptyTitle: {
    fontSize: '20px',
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  emptyDesc: {
    color: 'var(--text-secondary)',
    fontSize: '14px',
  },
  suggestions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    justifyContent: 'center',
    marginTop: '16px',
    maxWidth: '600px',
  },
  suggestion: {
    padding: '7px 14px',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    color: 'var(--text-secondary)',
    fontSize: '12px',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'border-color 0.15s ease',
  },
  thinking: {
    display: 'flex',
    gap: '4px',
    padding: '12px 0',
    paddingLeft: '38px',
  },
  dot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: 'var(--text-muted)',
    animation: 'pulse 1.2s ease-in-out infinite',
  },
  error: {
    padding: '8px 14px',
    background: '#2d1116',
    border: '1px solid var(--red)',
    borderRadius: '8px',
    color: 'var(--red)',
    fontSize: '13px',
    margin: '8px 0',
  },
  inputArea: {
    padding: '12px 24px 20px',
    borderTop: '1px solid var(--border)',
    background: 'var(--bg-primary)',
  },
  form: {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: '10px',
    overflow: 'hidden',
    transition: 'border-color 0.15s ease',
  },
  textarea: {
    width: '100%',
    padding: '12px 16px 4px',
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: 'var(--text-primary)',
    fontSize: '14px',
    resize: 'none',
    lineHeight: '1.6',
    fontFamily: 'inherit',
    minHeight: '44px',
    maxHeight: '160px',
  },
  inputFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '6px 12px 10px',
  },
  charCount: {
    fontSize: '11px',
    color: 'var(--text-muted)',
  },
  sendBtn: {
    padding: '5px 16px',
    background: 'var(--accent)',
    border: 'none',
    borderRadius: '6px',
    color: '#000',
    fontWeight: 600,
    fontSize: '12px',
    cursor: 'pointer',
  },
}

export default ChatArea
