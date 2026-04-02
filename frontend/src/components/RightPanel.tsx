import { useEffect, useState, type FC } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts'
import { fetchStats, type Stats } from '../api/client'

const PALETTE = [
  'var(--dept-crm)',
  'var(--dept-oms)',
  'var(--dept-pms)',
  'var(--dept-finance)',
  'var(--dept-hms)',
]

const RightPanel: FC = () => {
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    fetchStats().then(setStats).catch(() => null)
  }, [])

  const chartData = stats
    ? [
        { name: 'Customers', value: typeof stats.crm.customers === 'number' ? stats.crm.customers : 0 },
        { name: 'Orders', value: typeof stats.oms.pending_orders === 'number' ? stats.oms.pending_orders : 0 },
        { name: 'Projects', value: typeof stats.pms.active_projects === 'number' ? stats.pms.active_projects : 0 },
        { name: 'Invoices', value: typeof stats.finance.unpaid_invoices === 'number' ? stats.finance.unpaid_invoices : 0 },
        { name: 'Employees', value: typeof stats.hms.active_employees === 'number' ? stats.hms.active_employees : 0 },
      ]
    : []

  return (
    <aside style={styles.panel}>
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Overview Chart</div>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={chartData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#6e7681' }} />
              <YAxis tick={{ fontSize: 9, fill: '#6e7681' }} />
              <Tooltip
                contentStyle={{ background: '#161b22', border: '1px solid #30363d', fontSize: '11px' }}
                labelStyle={{ color: '#e6edf3' }}
                itemStyle={{ color: '#8b949e' }}
              />
              <Bar dataKey="value" radius={[3, 3, 0, 0]}>
                {chartData.map((_, i) => (
                  <Cell key={i} fill={PALETTE[i % PALETTE.length]} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div style={styles.placeholder}>Chart loads after DBs connect</div>
        )}
      </div>

      <div style={styles.divider} />

      <div style={styles.section}>
        <div style={styles.sectionTitle}>DB Status</div>
        {(['CRM', 'OMS', 'PMS', 'Finance', 'HMS'] as const).map((dept, i) => (
          <div key={dept} style={styles.dbRow}>
            <span style={{ ...styles.statusDot, background: stats ? PALETTE[i] : '#6e7681' }} />
            <span style={styles.dbName}>{dept}</span>
            <span style={{ ...styles.dbStatus, color: stats ? 'var(--green)' : 'var(--text-muted)' }}>
              {stats ? 'connected' : 'pending'}
            </span>
          </div>
        ))}
      </div>

      <div style={styles.divider} />

      <div style={styles.section}>
        <div style={styles.sectionTitle}>Tips</div>
        <div style={styles.tip}>Use natural language — "show top 5 deals closed this quarter"</div>
        <div style={styles.tip}>Ask for exports — "give me this as a table"</div>
        <div style={styles.tip}>Cross-dept questions work — "compare orders to leads"</div>
      </div>
    </aside>
  )
}

const styles: Record<string, React.CSSProperties> = {
  panel: {
    width: '220px',
    flexShrink: 0,
    background: 'var(--bg-secondary)',
    borderLeft: '1px solid var(--border)',
    overflowY: 'auto',
    padding: '16px 0',
    display: 'flex',
    flexDirection: 'column',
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
    marginBottom: '10px',
    paddingLeft: '4px',
  },
  placeholder: {
    fontSize: '11px',
    color: 'var(--text-muted)',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: '20px 0',
  },
  divider: {
    height: '1px',
    background: 'var(--border)',
    margin: '4px 12px 16px',
  },
  dbRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '4px 0',
  },
  statusDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    flexShrink: 0,
  },
  dbName: {
    flex: 1,
    fontSize: '11px',
    color: 'var(--text-secondary)',
  },
  dbStatus: {
    fontSize: '10px',
    fontWeight: 500,
  },
  tip: {
    fontSize: '11px',
    color: 'var(--text-muted)',
    padding: '4px 0',
    lineHeight: '1.5',
    borderBottom: '1px solid var(--bg-tertiary)',
    marginBottom: '4px',
  },
}

export default RightPanel
