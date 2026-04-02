import { useEffect, useState, type FC } from 'react'
import { fetchStats, type Stats } from '../api/client'

const DEPT_LABELS: Record<string, string> = {
  crm: 'CRM',
  oms: 'OMS',
  pms: 'PMS',
  finance: 'Finance',
  hms: 'HMS',
}

const DEPT_COLORS: Record<string, string> = {
  crm: 'var(--dept-crm)',
  oms: 'var(--dept-oms)',
  pms: 'var(--dept-pms)',
  finance: 'var(--dept-finance)',
  hms: 'var(--dept-hms)',
}

const KPI_LABELS: Record<string, Record<string, string>> = {
  crm: { customers: 'Customers', open_leads: 'Open Leads' },
  oms: { pending_orders: 'Pending Orders', shipped_orders: 'Shipped' },
  pms: { active_projects: 'Active Projects', open_tasks: 'Open Tasks' },
  finance: { total_revenue: 'Total Revenue', unpaid_invoices: 'Unpaid Invoices' },
  hms: { active_employees: 'Employees', on_leave: 'On Leave' },
}

const SHORTCUTS = [
  { label: 'Top customers', query: 'Show me the top 10 customers by value' },
  { label: 'Pending orders', query: 'How many orders are currently pending?' },
  { label: 'Active projects', query: 'List all active projects with their status' },
  { label: 'Revenue MTD', query: 'What is total revenue for this month?' },
  { label: 'Attendance today', query: 'How many employees are on leave today?' },
]

interface Props {
  onQuery: (query: string) => void
}

const Sidebar: FC<Props> = ({ onQuery }) => {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
      .then(setStats)
      .catch(() => setStats(null))
      .finally(() => setLoading(false))
  }, [])

  return (
    <aside style={styles.sidebar}>
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Quick Queries</div>
        {SHORTCUTS.map((s) => (
          <button key={s.label} style={styles.shortcut} onClick={() => onQuery(s.query)}>
            <span style={styles.arrow}>›</span> {s.label}
          </button>
        ))}
      </div>

      <div style={styles.divider} />

      <div style={styles.section}>
        <div style={styles.sectionTitle}>KPI Overview</div>
        {loading && <div style={styles.loadingText}>Loading stats...</div>}
        {stats && Object.entries(DEPT_LABELS).map(([dept, label]) => (
          <div key={dept} style={styles.deptBlock}>
            <div style={{ ...styles.deptLabel, color: DEPT_COLORS[dept] }}>
              <span style={styles.deptDot} /> {label}
            </div>
            {Object.entries(KPI_LABELS[dept] ?? {}).map(([key, name]) => (
              <div key={key} style={styles.kpiRow}>
                <span style={styles.kpiName}>{name}</span>
                <span style={styles.kpiVal}>
                  {typeof stats[dept as keyof Stats]?.[key] === 'number'
                    ? (stats[dept as keyof Stats][key] as number).toLocaleString()
                    : stats[dept as keyof Stats]?.[key] ?? '—'}
                </span>
              </div>
            ))}
          </div>
        ))}
        {!loading && !stats && (
          <div style={styles.loadingText}>Could not load stats</div>
        )}
      </div>
    </aside>
  )
}

const styles: Record<string, React.CSSProperties> = {
  sidebar: {
    width: '220px',
    flexShrink: 0,
    background: 'var(--bg-secondary)',
    borderRight: '1px solid var(--border)',
    overflowY: 'auto',
    padding: '16px 0',
    display: 'flex',
    flexDirection: 'column',
    gap: '0',
  },
  section: {
    padding: '0 12px 16px',
  },
  sectionTitle: {
    fontSize: '10px',
    fontWeight: 600,
    letterSpacing: '0.8px',
    textTransform: 'uppercase',
    color: 'var(--text-muted)',
    marginBottom: '8px',
    paddingLeft: '4px',
  },
  shortcut: {
    display: 'block',
    width: '100%',
    textAlign: 'left',
    padding: '6px 8px',
    background: 'transparent',
    border: 'none',
    borderRadius: '6px',
    color: 'var(--text-secondary)',
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'background 0.1s ease',
    marginBottom: '2px',
  },
  arrow: {
    color: 'var(--text-muted)',
  },
  divider: {
    height: '1px',
    background: 'var(--border)',
    margin: '4px 12px 16px',
  },
  loadingText: {
    fontSize: '11px',
    color: 'var(--text-muted)',
    padding: '4px',
  },
  deptBlock: {
    marginBottom: '12px',
  },
  deptLabel: {
    fontSize: '11px',
    fontWeight: 600,
    marginBottom: '4px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  deptDot: {
    display: 'inline-block',
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: 'currentColor',
  },
  kpiRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '2px 0 2px 12px',
  },
  kpiName: {
    fontSize: '11px',
    color: 'var(--text-muted)',
  },
  kpiVal: {
    fontSize: '11px',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    fontVariantNumeric: 'tabular-nums',
  },
}

export default Sidebar
