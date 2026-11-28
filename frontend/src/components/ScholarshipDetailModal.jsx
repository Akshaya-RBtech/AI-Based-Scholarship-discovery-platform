import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import MatchRing from './MatchRing';
import AIAssistantModal from './AIAssistantModal';
import { X, ExternalLink, FileCheck, ChevronDown, ChevronUp, CheckCircle, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ScholarshipDetailModal({ sch, onClose }) {
  const { user, applyScholarship } = useAuth();
  const [docChecked, setDocChecked] = useState({});
  const [showIneligible, setShowIneligible] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);

  const isApplied = user?.applications?.some(a => a.scholarshipId === sch.id);
  const toggleDoc = (doc) => setDocChecked(p => ({ ...p, [doc]: !p[doc] }));
  const checkedCount = Object.values(docChecked).filter(Boolean).length;
  const totalDocs = sch.documents?.length || 0;
  const docsReady = checkedCount === totalDocs;

  const handleApply = () => {
    applyScholarship(sch.id);
    toast.success('Marked as applied! 🎉 Opening official portal...');
    setTimeout(() => window.open(sch.officialLink, '_blank'), 600);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ fontSize: 32 }}>{sch.icon}</div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.3 }}>{sch.name}</div>
              <div style={{ fontSize: 13, color: 'var(--purple-light)', marginTop: 2 }}>{sch.provider}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <MatchRing score={sch.matchScore || 0} size={60} />
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}>
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="modal-body">
          {/* Badges */}
          <div className="info-pills" style={{ marginBottom: 16 }}>
            <span className={`badge ${sch.eligible ? 'badge-green' : 'badge-red'}`}>{sch.eligible ? '✓ Eligible' : '✗ Not Eligible'}</span>
            <span className="badge badge-purple">₹{sch.amount?.toLocaleString()}/yr</span>
            <span className="badge badge-amber">📅 {sch.deadlineLabel}</span>
            <span className="badge badge-cyan">{sch.educationLevel === 'school' ? '🏫 School' : '🎓 College'}</span>
            {sch.gender !== 'any' && <span className="badge badge-pink">{sch.gender === 'female' ? '👩 Girls Only' : '👨 Boys Only'}</span>}
          </div>

          {/* Description */}
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 20 }}>{sch.description}</p>

          {/* Eligibility details */}
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: 'var(--text-primary)' }}>📋 Eligibility Criteria</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { label: 'Education Level', val: sch.educationLevel === 'school' ? 'School (Class ' + (sch.classes?.join(', ') || 'All') + ')' : 'College' },
                ...(sch.courses?.length ? [{ label: 'Courses', val: sch.courses.slice(0, 3).join(', ') + (sch.courses.length > 3 ? '...' : '') }] : []),
                ...(sch.classes?.length && sch.educationLevel === 'school' ? [{ label: 'Class', val: 'Class ' + sch.classes.join(', ') }] : []),
                { label: 'Min. Marks', val: sch.minMarks ? `${sch.minMarks}%` : 'Not specified' },
                { label: 'Income Limit', val: sch.maxIncome ? `₹${sch.maxIncome.toLocaleString()}` : 'No limit' },
                { label: 'Category', val: sch.category?.includes('any') || !sch.category?.length ? 'All Categories' : sch.category.join(', ') },
                { label: 'Gender', val: sch.gender === 'any' ? 'All Genders' : sch.gender === 'female' ? 'Girls Only' : 'Boys Only' },
                { label: 'State', val: sch.states?.length ? sch.states.join(', ') : 'All India' },
                { label: 'Disability', val: sch.disability ? 'Required (40%+)' : 'Not required' },
                { label: 'Source Portal', val: sch.source },
              ].map(r => (
                <div key={r.label}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{r.label}</div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{r.val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Ineligibility reasons */}
          {!sch.eligible && sch.ineligibilityReasons?.length > 0 && (
            <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, padding: 14, marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--red)', marginBottom: 8 }}>⚠️ Why You're Not Eligible:</div>
              {sch.ineligibilityReasons.map((r, i) => (
                <div key={i} style={{ fontSize: 13, color: 'rgba(239,68,68,0.9)', marginBottom: 4, display: 'flex', gap: 8 }}>
                  <span>•</span><span>{r}</span>
                </div>
              ))}
            </div>
          )}

          {/* Documents checklist */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>📄 Documents Required</div>
              <div style={{ fontSize: 12, color: docsReady ? 'var(--green)' : 'var(--text-muted)' }}>
                {checkedCount}/{totalDocs} ready {docsReady && '✓'}
              </div>
            </div>
            {checkedCount > 0 && (
              <div className="progress-bar" style={{ marginBottom: 12 }}>
                <div className="progress-fill" style={{ width: `${(checkedCount / totalDocs) * 100}%` }} />
              </div>
            )}
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>Check each document as you gather it before applying:</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {sch.documents?.map(doc => {
                const checked = !!docChecked[doc];
                return (
                  <label key={doc} className={`doc-item ${checked ? 'checked' : ''}`} style={{ cursor: 'pointer' }}>
                    <input type="checkbox" checked={checked} onChange={() => toggleDoc(doc)} />
                    <span>{doc}</span>
                    {checked && <CheckCircle size={14} color="var(--green)" style={{ marginLeft: 'auto', flexShrink: 0 }} />}
                  </label>
                );
              })}
            </div>
            {docsReady && (
              <div style={{ marginTop: 12, padding: 12, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 10, fontSize: 13, color: 'var(--green)', fontWeight: 600, textAlign: 'center' }}>
                🎉 All documents ready — you can apply now!
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer" style={{ flexWrap: 'wrap' }}>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>Close</button>
          <button
            className="btn btn-sm"
            style={{ background: 'linear-gradient(135deg, rgba(108,60,225,0.2), rgba(236,72,153,0.2))', border: '1px solid rgba(236,72,153,0.4)', color: '#f472b6' }}
            onClick={() => setShowAiModal(true)}
          >
            <Sparkles size={15} /> Write SOP & AI Advice
          </button>
          {sch.eligible && (
            <button
              className="btn btn-sm"
              style={{ background: isApplied ? 'rgba(16,185,129,0.2)' : 'rgba(108,60,225,0.15)', border: `1px solid ${isApplied ? 'rgba(16,185,129,0.4)' : 'rgba(108,60,225,0.4)'}`, color: isApplied ? 'var(--green)' : 'var(--purple-light)' }}
              onClick={() => applyScholarship(sch.id)}
            >
              <FileCheck size={15} /> {isApplied ? '✓ Applied' : 'Mark as Applied'}
            </button>
          )}
          <a href={sch.officialLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
            Apply on Official Portal <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {showAiModal && (
        <AIAssistantModal sch={sch} onClose={() => setShowAiModal(false)} />
      )}
    </div>
  );
}
