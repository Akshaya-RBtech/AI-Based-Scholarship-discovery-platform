import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getRecommendations, getDeadlineAlerts } from '../services/aiEngine';
import { SCHOLARSHIPS } from '../data/scholarships';
import { Bell, Phone, MessageSquare, Clock, CheckCircle, AlertTriangle, ExternalLink, Send } from 'lucide-react';
import toast from 'react-hot-toast';

export default function NotificationsPage() {
  const { user } = useAuth();
  const [sentAlerts, setSentAlerts] = useState({});

  const recommendations = useMemo(() => {
    if (!user?.profile) return [];
    return getRecommendations(user.profile, user.educationLevel);
  }, [user?.profile, user?.educationLevel]);

  const eligible = recommendations.filter(r => r.eligible);
  const urgentAlerts = getDeadlineAlerts(eligible, 7);
  const closingSoon = getDeadlineAlerts(eligible, 14).filter(a => a.daysLeft > 7);

  const simulateSMS = (sch) => {
    const phone = user?.phone || '+91 98765 43210 (not set)';
    const msg = `🔔 ScholarSense Alert\nDear ${user?.name?.split(' ')[0]},\n\n"${sch.name}" application deadline is in ${sch.daysLeft} day${sch.daysLeft !== 1 ? 's' : ''}!\n\nAmount: ₹${sch.amount?.toLocaleString()}\nApply at: ${sch.officialLink}\n\n- Team ScholarSense`;
    setSentAlerts(p => ({ ...p, [sch.id + '_sms']: msg }));
    toast.success(`📱 SMS sent to ${phone}`, { duration: 4000 });
  };

  const simulateCall = (sch) => {
    setSentAlerts(p => ({ ...p, [sch.id + '_call']: true }));
    toast(`📞 Call scheduled to ${user?.phone || 'your number'} for "${sch.name}" reminder`, {
      icon: '📞',
      duration: 4000,
      style: { background: '#1a1a3e' }
    });
  };

  return (
    <div className="page-enter">
      <div className="topbar">
        <div>
          <div className="topbar-title">🔔 Notifications & Alerts</div>
          <div className="topbar-subtitle">Deadline reminders and smart alerts for your scholarships</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>
            <div>Phone: {user?.phone || <span style={{ color: 'var(--amber)' }}>Not set</span>}</div>
            {!user?.phone && <a href="/settings" style={{ color: 'var(--purple-light)', fontSize: 11 }}>Add in Settings →</a>}
          </div>
        </div>
      </div>

      {!user?.profile ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔔</div>
          <p style={{ color: 'var(--text-secondary)' }}>Complete your profile to receive personalized deadline alerts.</p>
        </div>
      ) : (
        <>
          {/* Urgent Alerts */}
          {urgentAlerts.length > 0 && (
            <div style={{ marginBottom: 32 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <AlertTriangle size={18} color="var(--red)" />
                <h3 style={{ fontSize: 16, fontWeight: 700 }}>🚨 Urgent — Closing Within 7 Days</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {urgentAlerts.map(sch => (
                  <AlertCard key={sch.id} sch={sch} urgent
                    sentSMS={sentAlerts[sch.id + '_sms']}
                    sentCall={sentAlerts[sch.id + '_call']}
                    onSMS={() => simulateSMS(sch)}
                    onCall={() => simulateCall(sch)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* SMS Preview */}
          {Object.entries(sentAlerts).filter(([k]) => k.endsWith('_sms')).map(([key, msg]) => {
            const schId = key.replace('_sms', '');
            const sch = eligible.find(s => s.id === schId);
            return (
              <div key={key} style={{ background: 'rgba(22, 163, 74, 0.08)', border: '1px solid rgba(22,163,74,0.25)', borderRadius: 14, padding: 18, marginBottom: 20 }}>
                <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                  <MessageSquare size={16} color="var(--green)" />
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--green)' }}>SMS Preview — Sent to {user?.phone || '+91 XXXXXXXXXX'}</span>
                </div>
                <pre style={{ fontFamily: 'Inter', fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', lineHeight: 1.6, margin: 0, background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: 12 }}>{msg}</pre>
              </div>
            );
          })}

          {/* Closing in 14 days */}
          {closingSoon.length > 0 && (
            <div style={{ marginBottom: 32 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <Clock size={18} color="var(--amber)" />
                <h3 style={{ fontSize: 16, fontWeight: 700 }}>⏰ Closing in 8–14 Days</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {closingSoon.map(sch => (
                  <AlertCard key={sch.id} sch={sch}
                    sentSMS={sentAlerts[sch.id + '_sms']}
                    sentCall={sentAlerts[sch.id + '_call']}
                    onSMS={() => simulateSMS(sch)}
                    onCall={() => simulateCall(sch)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* All upcoming */}
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>📅 All Upcoming Deadlines</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {eligible.filter(s => s.daysLeft >= 0).sort((a, b) => a.daysLeft - b.daysLeft).map(sch => (
                <div key={sch.id} className="notification-item">
                  <div style={{ fontSize: 28 }}>{sch.icon}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{sch.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{sch.provider}</div>
                    <div style={{ fontSize: 12, marginTop: 4, color: sch.daysLeft <= 7 ? (sch.daysLeft <= 3 ? 'var(--red)' : 'var(--amber)') : 'var(--text-muted)' }}>
                      📅 {new Date(sch.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} — <strong>{sch.deadlineLabel}</strong>
                    </div>
                  </div>
                  <a href={sch.officialLink} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm" style={{ fontSize: 12 }}>
                    Apply <ExternalLink size={12} />
                  </a>
                </div>
              ))}
            </div>
          </div>

          {urgentAlerts.length === 0 && closingSoon.length === 0 && eligible.filter(s => s.daysLeft >= 0).length === 0 && (
            <div style={{ textAlign: 'center', padding: 60 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
              <p style={{ color: 'var(--text-secondary)' }}>No urgent deadline alerts right now. You're all caught up!</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function AlertCard({ sch, urgent, sentSMS, sentCall, onSMS, onCall }) {
  return (
    <div style={{
      background: urgent ? 'rgba(239,68,68,0.06)' : 'rgba(245,158,11,0.06)',
      border: `1px solid ${urgent ? 'rgba(239,68,68,0.25)' : 'rgba(245,158,11,0.25)'}`,
      borderRadius: 16, padding: 20,
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        <div style={{ fontSize: 32 }}>{sch.icon}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{sch.name}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{sch.provider} · ₹{sch.amount?.toLocaleString()}/yr</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ padding: '4px 10px', borderRadius: 100, background: urgent ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)', color: urgent ? 'var(--red)' : 'var(--amber)', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={12} /> {sch.daysLeft === 0 ? 'Closing TODAY!' : `${sch.daysLeft} day${sch.daysLeft !== 1 ? 's' : ''} left`}
            </span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(sch.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
        <button
          onClick={onSMS}
          className="btn btn-sm"
          style={{ background: sentSMS ? 'rgba(16,185,129,0.15)' : 'rgba(34,211,238,0.1)', border: `1px solid ${sentSMS ? 'rgba(16,185,129,0.3)' : 'rgba(34,211,238,0.3)'}`, color: sentSMS ? 'var(--green)' : 'var(--cyan)' }}
        >
          {sentSMS ? <><CheckCircle size={14} /> SMS Sent</> : <><MessageSquare size={14} /> Send SMS Alert</>}
        </button>
        <button
          onClick={onCall}
          className="btn btn-sm"
          style={{ background: sentCall ? 'rgba(16,185,129,0.15)' : 'rgba(108,60,225,0.1)', border: `1px solid ${sentCall ? 'rgba(16,185,129,0.3)' : 'rgba(108,60,225,0.3)'}`, color: sentCall ? 'var(--green)' : 'var(--purple-light)' }}
        >
          {sentCall ? <><CheckCircle size={14} /> Call Scheduled</> : <><Phone size={14} /> Schedule Call</>}
        </button>
        <a href={sch.officialLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm" style={{ marginLeft: 'auto' }}>
          Apply Now <ExternalLink size={14} />
        </a>
      </div>
    </div>
  );
}
