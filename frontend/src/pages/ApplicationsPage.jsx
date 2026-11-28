import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { SCHOLARSHIPS } from '../data/scholarships';
import { ExternalLink, FileCheck, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const STATUS_CONFIG = {
  Applied: { color: 'var(--purple-light)', bg: 'rgba(108,60,225,0.15)', border: 'rgba(108,60,225,0.3)', dot: 'status-dot-purple', icon: <FileCheck size={14} /> },
  'Under Review': { color: 'var(--amber)', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)', dot: 'status-dot-amber', icon: <Clock size={14} /> },
  Approved: { color: 'var(--green)', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.3)', dot: 'status-dot-green', icon: <CheckCircle size={14} /> },
  Rejected: { color: 'var(--red)', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', dot: 'status-dot-red', icon: <XCircle size={14} /> },
};

export default function ApplicationsPage() {
  const { user, applyScholarship } = useAuth();
  const [activeTab, setActiveTab] = useState('all');

  const applications = user?.applications || [];

  const enriched = useMemo(() => {
    return applications.map(app => {
      const sch = SCHOLARSHIPS.find(s => s.id === app.scholarshipId);
      if (!sch) return null;
      const deadline = new Date(sch.deadline);
      const daysLeft = Math.ceil((deadline - new Date()) / (1000 * 60 * 60 * 24));
      return { ...app, sch, daysLeft, deadlineLabel: daysLeft < 0 ? 'Closed' : `${daysLeft}d left` };
    }).filter(Boolean);
  }, [applications]);

  const filtered = activeTab === 'all' ? enriched : enriched.filter(a => a.status === activeTab);

  const updateStatus = (scholarshipId, status) => {
    applyScholarship(scholarshipId, status);
  };

  const totalAmount = enriched
    .filter(a => a.status === 'Approved')
    .reduce((sum, a) => sum + (a.sch.amount || 0), 0);

  return (
    <div className="page-enter">
      <div className="topbar">
        <div>
          <div className="topbar-title">📋 My Applications</div>
          <div className="topbar-subtitle">Track all your scholarship applications in one place</div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 24 }}>
        {[
          { label: 'Total Applied', val: enriched.length, color: 'var(--purple-light)', icon: '📝' },
          { label: 'Under Review', val: enriched.filter(a => a.status === 'Under Review').length, color: 'var(--amber)', icon: '⏳' },
          { label: 'Approved', val: enriched.filter(a => a.status === 'Approved').length, color: 'var(--green)', icon: '✅' },
          { label: 'Amount Won', val: totalAmount > 0 ? `₹${totalAmount.toLocaleString()}` : '₹0', color: 'var(--cyan)', icon: '💰' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ padding: 16 }}>
            <div style={{ fontSize: 28 }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 900, fontFamily: 'Outfit', color: s.color }}>{s.val}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="tabs">
        {['all', 'Applied', 'Under Review', 'Approved', 'Rejected'].map(t => (
          <button key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
            {t === 'all' ? 'All' : t} {t === 'all' ? `(${enriched.length})` : `(${enriched.filter(a => a.status === t).length})`}
          </button>
        ))}
      </div>

      {applications.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>📭</div>
          <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>No Applications Yet</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, maxWidth: 360, margin: '0 auto 24px' }}>
            Go to Recommendations and mark scholarships as applied when you submit them on their official portals.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-secondary)' }}>
          No applications with status "{activeTab}"
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filtered.map(app => {
            const cfg = STATUS_CONFIG[app.status] || STATUS_CONFIG['Applied'];
            return (
              <div key={app.scholarshipId} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 20, transition: 'all 0.2s' }}
                onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(108,60,225,0.3)'}
                onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                  <div style={{ fontSize: 32, flexShrink: 0 }}>{app.sch.icon}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 2 }}>{app.sch.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--purple-light)' }}>{app.sch.provider}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 100, background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color, fontSize: 12, fontWeight: 600 }}>
                          {cfg.icon} {app.status}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 16, marginTop: 10, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        💰 ₹{app.sch.amount?.toLocaleString()}/yr
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        📅 {app.deadlineLabel}
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        Applied: {new Date(app.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>

                    {/* Update status */}
                    <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', alignSelf: 'center' }}>Update status:</span>
                      {['Applied', 'Under Review', 'Approved', 'Rejected'].filter(s => s !== app.status).map(s => {
                        const c = STATUS_CONFIG[s];
                        return (
                          <button key={s}
                            onClick={() => updateStatus(app.scholarshipId, s)}
                            style={{ padding: '5px 12px', borderRadius: 100, border: `1px solid ${c.border}`, background: c.bg, color: c.color, fontSize: 11, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}
                          >
                            {s}
                          </button>
                        );
                      })}
                      <a href={app.sch.officialLink} target="_blank" rel="noopener noreferrer"
                        className="btn btn-primary btn-sm" style={{ marginLeft: 'auto', fontSize: 12 }}>
                        Open Portal <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
