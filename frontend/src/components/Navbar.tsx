import type { FC } from 'react'

const DEPTS = [
  { id: 'crm', label: 'CRM', color: 'var(--dept-crm)' },
  { id: 'oms', label: 'OMS', color: 'var(--dept-oms)' },
  { id: 'pms', label: 'PMS', color: 'var(--dept-pms)' },
  { id: 'finance', label: 'Finance', color: 'var(--dept-finance)' },
  { id: 'hms', label: 'HMS', color: 'var(--dept-hms)' },
]

interface NavbarProps {
  activeDept: string | null
  onDeptChange: (dept: string | null) => void
  onClear: () => void
}

const Navbar: FC<NavbarProps> = ({ activeDept, onDeptChange, onClear }) => {
  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>
        <span style={styles.logo}>⬡</span>
        <span style={styles.name}>Nexus</span>
        <span style={styles.tagline}>Analytics Hub</span>
      </div>

      <div style={styles.depts}>
        {DEPTS.map((d) => (
          <button
            key={d.id}
            onClick={() => onDeptChange(activeDept === d.id ? null : d.id)}
            style={{
              ...styles.pill,
              borderColor: activeDept === d.id ? d.color : 'transparent',
              background: activeDept === d.id ? `${d.color}22` : 'var(--bg-tertiary)',
              color: activeDept === d.id ? d.color : 'var(--text-secondary)',
            }}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div style={styles.actions}>
        <button onClick={onClear} style={styles.clearBtn} title="Clear conversation">
          Clear
        </button>
      </div>
    </nav>
  )
}

const styles: Record<string, React.CSSProperties> = {
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '0 20px',
    height: '52px',
    background: 'var(--bg-secondary)',
    borderBottom: '1px solid var(--border)',
    flexShrink: 0,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginRight: '8px',
  },
  logo: {
    fontSize: '20px',
    color: 'var(--accent)',
  },
  name: {
    fontWeight: 700,
    fontSize: '16px',
    color: 'var(--text-primary)',
    letterSpacing: '-0.3px',
  },
  tagline: {
    fontSize: '11px',
    color: 'var(--text-muted)',
    paddingLeft: '4px',
    borderLeft: '1px solid var(--border)',
    marginLeft: '4px',
  },
  depts: {
    display: 'flex',
    gap: '6px',
    flex: 1,
  },
  pill: {
    padding: '3px 12px',
    borderRadius: '20px',
    border: '1px solid transparent',
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  actions: {
    display: 'flex',
    gap: '8px',
  },
  clearBtn: {
    padding: '4px 12px',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--border)',
    borderRadius: '6px',
    color: 'var(--text-secondary)',
    fontSize: '12px',
    cursor: 'pointer',
  },
}

export default Navbar
