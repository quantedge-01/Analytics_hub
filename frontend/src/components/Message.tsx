import type { FC } from 'react'
import ReactMarkdown from 'react-markdown'
import type { Message as IMessage } from '../hooks/useChat'
import ToolCallBadge from './ToolCallBadge'

interface Props {
  message: IMessage
}

const Message: FC<Props> = ({ message }) => {
  const isUser = message.role === 'user'

  return (
    <div style={{ ...styles.wrapper, justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
      {!isUser && (
        <div style={styles.avatar}>N</div>
      )}
      <div style={{ maxWidth: '75%' }}>
        {!isUser && message.toolCalls && message.toolCalls.length > 0 && (
          <ToolCallBadge toolCalls={message.toolCalls} />
        )}
        <div
          style={{
            ...styles.bubble,
            background: isUser ? 'var(--accent-dim)' : 'var(--bg-secondary)',
            border: `1px solid ${isUser ? 'var(--accent)' : 'var(--border)'}`,
            borderRadius: isUser ? '16px 16px 4px 16px' : '4px 16px 16px 16px',
          }}
        >
          {isUser ? (
            <span style={styles.userText}>{message.content}</span>
          ) : (
            <div style={styles.markdownWrap}>
              <ReactMarkdown>{message.content || (message.isStreaming ? '▋' : '')}</ReactMarkdown>
            </div>
          )}
          {message.isStreaming && !isUser && message.content && (
            <span style={styles.cursor}>▋</span>
          )}
        </div>
      </div>
      {isUser && (
        <div style={{ ...styles.avatar, background: 'var(--accent-dim)', color: 'var(--accent)' }}>
          U
        </div>
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    padding: '6px 0',
  },
  avatar: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '11px',
    fontWeight: 700,
    color: 'var(--accent)',
    flexShrink: 0,
    marginTop: '4px',
  },
  bubble: {
    padding: '10px 14px',
    fontSize: '14px',
    lineHeight: '1.6',
  },
  userText: {
    color: 'var(--text-primary)',
  },
  markdownWrap: {
    color: 'var(--text-primary)',
  },
  cursor: {
    display: 'inline',
    animation: 'blink 1s step-end infinite',
    color: 'var(--accent)',
  },
}

export default Message
