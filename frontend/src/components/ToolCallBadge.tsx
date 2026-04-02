import type { FC } from 'react'
import type { ToolCall } from '../hooks/useChat'

const DEPT_COLORS: Record<string, string> = {
  query_crm: 'var(--dept-crm)',
  query_oms: 'var(--dept-oms)',
  query_pms: 'var(--dept-pms)',
  query_finance: 'var(--dept-finance)',
  query_hms: 'var(--dept-hms)',
}

const DEPT_LABELS: Record<string, string> = {
  query_crm: 'CRM',
  query_oms: 'OMS',
  query_pms: 'PMS',
  query_finance: 'Finance',
  query_hms: 'HMS',
}

interface Props {
  toolCalls: ToolCall[]
}

const ToolCallBadge: FC<Props> = ({ toolCalls }) => {
  if (!toolCalls.length) return null

  return (
    <div style={styles.container}>
      {toolCalls.map((tc) => (
        <span
          key={tc.id}
          style={{
            ...styles.badge,
            borderColor: DEPT_COLORS[tc.tool] ?? 'var(--border)',
            color: DEPT_COLORS[tc.tool] ?? 'var(--text-secondary)',
          }}
        >
          {tc.done ? '✓' : <span style={styles.spinner}>◌</span>}
          {' '}
          {tc.tool}
          <span style={styles.dept}>· {DEPT_LABELS[tc.tool] ?? 'DB'}</span>
        </span>
      ))}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    marginBottom: '8px',
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '2px 10px',
    borderRadius: '12px',
    border: '1px solid',
    fontSize: '11px',
    fontFamily: 'monospace',
    background: 'var(--bg-primary)',
  },
  dept: {
    opacity: 0.7,
    marginLeft: '2px',
  },
  spinner: {
    display: 'inline-block',
    animation: 'spin 1s linear infinite',
  },
}

export default ToolCallBadge
