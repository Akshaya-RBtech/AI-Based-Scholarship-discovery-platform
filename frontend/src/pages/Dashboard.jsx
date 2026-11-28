import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRecommendations, getDeadlineAlerts } from '../services/aiEngine';
import { Sparkles, FileCheck, Bell, TrendingUp, ArrowRight, Clock, AlertCircle, Award, BookOpen, Target } from 'lucide-react';
import MatchRing from '../components/MatchRing';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const recommendations = useMemo(() => {
    if (!user?.profile) return [];
    return getRecommendations(user.profile, user.educationLevel);
  }, [user?.profile, user?.educationLevel]);

  const eligible = recommendations.filter(r => r.eligible);
  const deadlineAlerts = useMemo(() => getDeadlineAlerts(eligible, 7), [eligible]);
  const applied = user?.applications?.length || 0;
  const topMatches = eligible.slice(0, 3);

  const hasProfile = !!user?.profile;
  const firstName = user?.name?.split(' ')[0] || 'Student';

  return (
    <div className="page-enter">
      {/* Top bar */}
      <div className="topbar">
        <div>
          <div className="topbar-title">Hello, {firstName}! 👋</div>
          <div className="topbar-subtitle">
            {hasProfile
              ? `${eligible.length} scholarships match your profile`
              : 'Complete your profile to get AI-powered recommendations'}
          </div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => navigate('/recommendations')}>
          <Sparkles size={15} /> View All Matches
        </button>
      </div>

      {/* No profile banner */}
      {!hasProfile && (
        <div style={{ background: 'linear-gradient(135deg, rgba(108,60,225,0.2), rgba(236,72,153,0.1))', border: '1px solid rgba(108,60,225,0.4)', borderRadius: 16, padding: 24, marginBottom: 28, display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ fontSize: 48 }}>🎯</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 6, fontFamily: 'Outfit' }}>Set Up Your Profile to Find Scholarships</div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>Tell us about your academics, income, and background — our AI will match you to the best scholarships from 25+ sources.</div>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/profile')} style={{ flexShrink: 0 }}>
            Complete Profile <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* Stats grid */}
      <div className="stats-grid">
        {[
          { label: 'Eligible Scholarships', val: hasProfile ? eligible.length : '—', icon: <Award size={22} />, color: 'rgba(108,60,225,0.25)', iconColor: 'var(--purple-light)', change: hasProfile ? `Out of ${recommendations.length} total` : 'Set up profile first' },
          { label: 'Deadline Alerts', val: hasProfile ? deadlineAlerts.length : '—', icon: <Bell size={22} />, color: 'rgba(245,158,11,0.2)', iconColor: 'var(--amber)', change: 'Closing within 7 days' },
          { label: 'Applications', val: applied, icon: <FileCheck size={22} />, color: 'rgba(16,185,129,0.2)', iconColor: 'var(--green)', change: applied > 0 ? 'Submitted' : 'None yet — start applying!' },
          { label: 'Top Match Score', val: topMatches[0] ? `${topMatches[0].matchScore}%` : '—', icon: <Target size={22} />, color: 'rgba(236,72,153,0.2)', iconColor: '#f472b6', change: topMatches[0] ? topMatches[0].name.slice(0, 24) + '...' : 'No data yet' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon" style={{ background: s.color }}>
              <span style={{ color: s.iconColor }}>{s.icon}</span>
            </div>
            <div>
              <div className="stat-value" style={{ color: 'var(--text-primary)' }}>{s.val}</div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-change" style={{ color: 'var(--text-muted)', fontWeight: 400 }}>{s.change}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24 }}>
        {/* Top Recommendations */}
        <div>
          <div className="section-header">
            <div>
              <div className="section-title">🏆 Top Recommendations</div>
              <div className="section-subtitle">{hasProfile ? 'AI-ranked by your profile match' : 'Complete profile to see matches'}</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/recommendations')}>
              View all <ArrowRight size={14} />
            </button>
          </div>

          {!hasProfile ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[92, 87, 79].map((score, i) => (
                <div key={i} className="scholarship-card" style={{ opacity: 0.5, filter: 'blur(2px)', pointerEvents: 'none' }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div style={{ width: 44, height: 44, borderRadius: 10, background: 'var(--bg-card)' }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ height: 14, background: 'rgba(255,255,255,0.1)', borderRadius: 4, width: '60%', marginBottom: 6 }} />
                      <div style={{ height: 10, background: 'rgba(255,255,255,0.05)', borderRadius: 4, width: '40%' }} />
                    </div>
                    <div style={{ width: 56, height: 56, borderRadius: '50%', border: '4px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: 'rgba(255,255,255,0.2)' }}>{score}%</div>
                  </div>
                </div>
              ))}
              <div style={{ textAlign: 'center', padding: '12px 0' }}>
                <button className="btn btn-primary btn-sm" onClick={() => navigate('/profile')}>Complete Profile to Unlock →</button>
              </div>
            </div>
          ) : topMatches.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>🔍</div>
              <div>No eligible scholarships found based on your current profile.</div>
              <button className="btn btn-secondary btn-sm" style={{ marginTop: 12 }} onClick={() => navigate('/profile')}>Update Profile</button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {topMatches.map((sch, i) => (
                <ScholarshipMiniCard key={sch.id} sch={sch} rank={i + 1} onApply={() => navigate('/recommendations')} />
              ))}
            </div>
          )}
        </div>

        {/* Right sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Deadline Alerts */}
          <div>
            <div className="section-header">
              <div className="section-title" style={{ fontSize: 15 }}>⏰ Deadline Alerts</div>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/notifications')} style={{ fontSize: 12 }}>All <ArrowRight size={12} /></button>
            </div>

            {deadlineAlerts.length === 0 ? (
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                {hasProfile ? '✅ No urgent deadlines this week' : 'Complete profile to see alerts'}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {deadlineAlerts.slice(0, 4).map(sch => (
                  <div key={sch.id} style={{ background: sch.deadlineUrgency === 'critical' ? 'rgba(239,68,68,0.08)' : 'rgba(245,158,11,0.08)', border: `1px solid ${sch.deadlineUrgency === 'critical' ? 'rgba(239,68,68,0.3)' : 'rgba(245,158,11,0.3)'}`, borderRadius: 12, padding: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                      <Clock size={16} color={sch.deadlineUrgency === 'critical' ? 'var(--red)' : 'var(--amber)'} style={{ marginTop: 1, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 3 }}>{sch.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Closes in <strong style={{ color: sch.deadlineUrgency === 'critical' ? 'var(--red)' : 'var(--amber)' }}>{sch.daysLeft} day{sch.daysLeft !== 1 ? 's' : ''}</strong></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div>
            <div className="section-title" style={{ fontSize: 15, marginBottom: 12 }}>⚡ Quick Actions</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Update My Profile', icon: '✏️', action: '/profile', desc: 'Keep your details current' },
                { label: 'Browse All Scholarships', icon: '🔍', action: '/search', desc: 'Search & filter manually' },
                { label: 'View Applications', icon: '📋', action: '/applications', desc: `${applied} submitted so far` },
              ].map(qa => (
                <button key={qa.label} onClick={() => navigate(qa.action)}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 12, background: 'var(--bg-card)', border: '1px solid var(--border)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', width: '100%' }}
                  onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(108,60,225,0.4)'}
                  onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  <span style={{ fontSize: 20 }}>{qa.icon}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{qa.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{qa.desc}</div>
                  </div>
                  <ArrowRight size={14} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
                </button>
              ))}
            </div>
          </div>

          {/* Profile completeness */}
          {hasProfile && (
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 18 }}>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>📊 Profile Completeness</div>
              {(() => {
                const p = user.profile;
                const fields = [
                  { label: 'Academic Info', done: !!(p.class || p.course) },
                  { label: 'Marks/CGPA', done: !!(p.percentage || p.cgpa) },
                  { label: 'Income', done: !!p.annualIncome },
                  { label: 'Category', done: !!p.category },
                  { label: 'State', done: !!p.state },
                  { label: 'Achievements', done: p.achievements?.length > 0 },
                ];
                const done = fields.filter(f => f.done).length;
                const pct = Math.round((done / fields.length) * 100);
                return (
                  <>
                    <div className="progress-bar" style={{ marginBottom: 10 }}>
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 12 }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{done}/{fields.length} sections filled</span>
                      <span style={{ fontWeight: 700, color: 'var(--purple-light)' }}>{pct}%</span>
                    </div>
                    {fields.map(f => (
                      <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                        <div style={{ width: 16, height: 16, borderRadius: '50%', background: f.done ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.05)', border: `1.5px solid ${f.done ? 'var(--green)' : 'var(--border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, color: 'var(--green)', flexShrink: 0 }}>
                          {f.done ? '✓' : ''}
                        </div>
                        <span style={{ fontSize: 12, color: f.done ? 'var(--text-primary)' : 'var(--text-muted)' }}>{f.label}</span>
                      </div>
                    ))}
                  </>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ScholarshipMiniCard({ sch, rank, onApply }) {
  const rankEmoji = rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉';
  return (
    <div className="scholarship-card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 16 }}>
      <div style={{ fontSize: 24 }}>{rankEmoji}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sch.name}</div>
        <div style={{ fontSize: 12, color: 'var(--purple-light)' }}>{sch.provider}</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 11, background: 'rgba(16,185,129,0.15)', color: 'var(--green)', padding: '2px 8px', borderRadius: 100, fontWeight: 600 }}>✓ Eligible</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>₹{sch.amount.toLocaleString()}/yr</span>
          <span style={{ fontSize: 11, color: sch.deadlineUrgency === 'critical' ? 'var(--red)' : sch.deadlineUrgency === 'urgent' ? 'var(--amber)' : 'var(--text-muted)' }}>📅 {sch.deadlineLabel}</span>
        </div>
      </div>
      <MatchRing score={sch.matchScore} size={56} />
    </div>
  );
}
