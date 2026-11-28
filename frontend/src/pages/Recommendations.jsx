import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRecommendations } from '../services/aiEngine';
import MatchRing from '../components/MatchRing';
import ScholarshipDetailModal from '../components/ScholarshipDetailModal';
import { Sparkles, Filter, RefreshCw, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';

export default function Recommendations() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showAll, setShowAll] = useState(false);
  const [filterEligible, setFilterEligible] = useState(true);
  const [selected, setSelected] = useState(null);

  const recommendations = useMemo(() => {
    if (!user?.profile) return [];
    return getRecommendations(user.profile, user.educationLevel);
  }, [user?.profile, user?.educationLevel]);

  const filtered = filterEligible ? recommendations.filter(r => r.eligible) : recommendations;
  const visible = showAll ? filtered : filtered.slice(0, 10);

  if (!user?.profile) {
    return (
      <div className="page-enter" style={{ textAlign: 'center', padding: '80px 20px' }}>
        <div style={{ fontSize: 64, marginBottom: 20 }}>🎯</div>
        <h2 style={{ fontFamily: 'Outfit', fontSize: 28, fontWeight: 900, marginBottom: 12 }}>Profile Required</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 16, marginBottom: 28, maxWidth: 400, margin: '0 auto 28px' }}>
          To get personalized scholarship recommendations, you need to complete your academic and personal profile first.
        </p>
        <button className="btn btn-primary btn-lg" onClick={() => navigate('/profile')}>
          <Sparkles size={20} /> Complete My Profile
        </button>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <div className="topbar">
        <div>
          <div className="topbar-title">✨ AI Recommendations</div>
          <div className="topbar-subtitle">
            Ranked by your profile match score from {recommendations.length} scholarships analyzed
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className={`btn btn-sm ${filterEligible ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilterEligible(!filterEligible)}
          >
            <Filter size={14} /> {filterEligible ? 'Eligible Only' : 'Show All'}
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/profile')}>
            <RefreshCw size={14} /> Update Profile
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        {[
          { label: 'Total Analyzed', val: recommendations.length, color: 'var(--purple-light)' },
          { label: 'Eligible', val: recommendations.filter(r => r.eligible).length, color: 'var(--green)' },
          { label: 'Avg Match Score', val: `${Math.round(recommendations.filter(r => r.eligible).reduce((a, r) => a + r.matchScore, 0) / (recommendations.filter(r => r.eligible).length || 1))}%`, color: 'var(--cyan)' },
          { label: 'Closing This Week', val: recommendations.filter(r => r.eligible && r.daysLeft >= 0 && r.daysLeft <= 7).length, color: 'var(--amber)' },
        ].map(s => (
          <div key={s.label} style={{ flex: 1, minWidth: 120, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '12px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 900, fontFamily: 'Outfit', color: s.color }}>{s.val}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Scholarship list */}
      {visible.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 16 }}>No eligible scholarships found. Try updating your profile or showing all scholarships.</p>
          <button className="btn btn-secondary" style={{ marginTop: 16 }} onClick={() => setFilterEligible(false)}>Show All Scholarships</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {visible.map((sch, i) => (
            <ScholarshipCard key={sch.id} sch={sch} rank={i + 1} onViewDetails={() => setSelected(sch)} />
          ))}

          {filtered.length > 10 && (
            <button
              className="btn btn-secondary"
              style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
              onClick={() => setShowAll(!showAll)}
            >
              {showAll ? <><ChevronUp size={16} /> Show Less</> : <><ChevronDown size={16} /> Show {filtered.length - 10} More Scholarships</>}
            </button>
          )}
        </div>
      )}

      {/* Detail modal */}
      {selected && (
        <ScholarshipDetailModal sch={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

function ScholarshipCard({ sch, rank, onViewDetails }) {
  const [expanded, setExpanded] = useState(false);
  const { applyScholarship, user } = useAuth();
  const isApplied = user?.applications?.some(a => a.scholarshipId === sch.id);

  const rankBadge = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank;
  const deadlineColor = sch.deadlineUrgency === 'critical' ? 'var(--red)' : sch.deadlineUrgency === 'urgent' ? 'var(--amber)' : 'var(--text-muted)';

  return (
    <div className="scholarship-card" style={{ opacity: sch.eligible ? 1 : 0.6 }}>
      <div className="scholarship-card-header">
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', flex: 1, minWidth: 0 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(108,60,225,0.15)', border: '1px solid rgba(108,60,225,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
            {typeof rankBadge === 'string' ? rankBadge : <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)' }}>#{rankBadge}</span>}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="scholarship-card-title" style={{ fontSize: 15 }}>{sch.name}</div>
            <div className="scholarship-card-provider">{sch.provider} · <span style={{ color: 'var(--text-muted)' }}>{sch.source}</span></div>
          </div>
        </div>
        <MatchRing score={sch.matchScore} size={64} />
      </div>

      {/* Badges row */}
      <div className="info-pills">
        <span className={`badge ${sch.eligible ? 'badge-green' : 'badge-red'}`}>
          {sch.eligible ? '✓ Eligible' : '✗ Not Eligible'}
        </span>
        <span className="badge badge-purple" style={{ fontSize: 10 }}>
          {sch.icon} {sch.source}
        </span>
        <span className="badge badge-amber" style={{ fontSize: 10 }}>
          ₹{sch.amount.toLocaleString()}/yr
        </span>
        <span className="badge" style={{ fontSize: 10, background: `rgba(${sch.deadlineUrgency === 'critical' ? '239,68,68' : sch.deadlineUrgency === 'urgent' ? '245,158,11' : '255,255,255'},0.1)`, color: deadlineColor }}>
          📅 {sch.deadlineLabel}
        </span>
        {sch.disability && <span className="badge badge-cyan" style={{ fontSize: 10 }}>♿ Disability</span>}
        {sch.gender !== 'any' && <span className="badge badge-pink" style={{ fontSize: 10 }}>{sch.gender === 'female' ? '👩 Girls Only' : '👨 Boys Only'}</span>}
      </div>

      {/* Description */}
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 12 }}>
        {sch.description}
      </p>

      {/* Ineligibility reasons */}
      {!sch.eligible && sch.ineligibilityReasons?.length > 0 && (
        <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, padding: 12, marginBottom: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--red)', marginBottom: 6 }}>⚠️ Ineligibility Reasons:</div>
          {sch.ineligibilityReasons.map((r, i) => (
            <div key={i} style={{ fontSize: 12, color: 'rgba(239,68,68,0.8)', marginBottom: 3 }}>• {r}</div>
          ))}
        </div>
      )}

      {/* Expandable: Documents Required */}
      <button className="expand-btn" onClick={() => setExpanded(!expanded)}>
        {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        Documents Required ({sch.documents?.length || 0})
      </button>

      {expanded && (
        <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
          {sch.documents?.map(doc => (
            <div key={doc} className="doc-item">
              <span style={{ fontSize: 14 }}>📄</span>
              <span>{doc}</span>
            </div>
          ))}
        </div>
      )}

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
        <button className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }} onClick={onViewDetails}>
          View Details
        </button>
        {sch.eligible && (
          <>
            <button
              className="btn btn-sm"
              style={{ flex: 1, justifyContent: 'center', background: isApplied ? 'rgba(16,185,129,0.2)' : 'rgba(108,60,225,0.15)', border: `1px solid ${isApplied ? 'rgba(16,185,129,0.4)' : 'rgba(108,60,225,0.4)'}`, color: isApplied ? 'var(--green)' : 'var(--purple-light)' }}
              onClick={() => { applyScholarship(sch.id); }}
            >
              {isApplied ? '✓ Applied' : 'Mark Applied'}
            </button>
            <a href={sch.officialLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm" style={{ justifyContent: 'center' }}>
              Apply Now <ExternalLink size={14} />
            </a>
          </>
        )}
      </div>
    </div>
  );
}
