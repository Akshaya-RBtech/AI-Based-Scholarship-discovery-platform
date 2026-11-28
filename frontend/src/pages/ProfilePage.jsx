import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { STATES, CATEGORIES, SCHOOL_CLASSES, COLLEGE_COURSES, BRANCHES } from '../data/scholarships';
import { User, GraduationCap, Banknote, Award, ArrowRight, ArrowLeft, CheckCircle, Save } from 'lucide-react';

const STEPS = [
  { id: 'academic', label: 'Academic', icon: GraduationCap },
  { id: 'personal', label: 'Personal', icon: User },
  { id: 'financial', label: 'Financial', icon: Banknote },
  { id: 'achievements', label: 'Achievements', icon: Award },
];

const SCHOOL_YEARS = ['1','2','3','4'];

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const isSchool = user?.educationLevel === 'school';
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState(user?.profile || {
    // Academic
    class: '', course: '', branch: '', yearOfStudy: '',
    percentage: '', cgpa: '', percentageType: 'percentage',
    schoolType: '', collegeName: '', collegeType: '',
    medium: '',
    // Personal
    age: '', gender: '', state: '', district: '', area: '',
    // Financial
    annualIncome: '', bplStatus: false, parentOccupation: '',
    // Social
    category: '', minority: false, disability: false,
    orphan: false, firstGen: false,
    // Achievements
    achievements: [],
  });

  const update = (key, val) => setProfile(p => ({ ...p, [key]: val }));

  const toggleAchievement = (ach) => {
    setProfile(p => ({
      ...p,
      achievements: p.achievements.includes(ach)
        ? p.achievements.filter(a => a !== ach)
        : [...p.achievements, ach],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      updateProfile(profile);
      toast.success('Profile saved! Getting your personalized recommendations... 🎯');
      setTimeout(() => navigate('/recommendations'), 800);
    } catch (e) {
      toast.error('Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const schoolAchievements = [
    'Merit/Top 10', 'Sports Achievement', 'Cultural Award', 'Olympiad/Quiz Winner',
    'District/State Rank', 'NCC/NSS', 'Science Fair', 'Art/Music Award',
  ];
  const collegeAchievements = [
    'Academic Excellence', 'Research Paper', 'Sports Achievement', 'Hackathon/Competition Winner',
    'Internship/Industry Project', 'Cultural Leadership', 'Social Work/NGO', 'Patent/Innovation',
    'NCC/NSS', 'Campus Leadership',
  ];

  const achievementsList = isSchool ? schoolAchievements : collegeAchievements;

  return (
    <div className="page-enter" style={{ maxWidth: 720, margin: '0 auto' }}>
      {/* Header */}
      <div className="topbar" style={{ marginBottom: 28 }}>
        <div>
          <div className="topbar-title">
            {user?.profile ? 'Edit Profile' : 'Complete Your Profile'}
          </div>
          <div className="topbar-subtitle">
            {user?.profile
              ? 'Update your details to get better recommendations'
              : 'Fill in your details to get AI-powered scholarship recommendations'}
          </div>
        </div>
        {user?.profile && (
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/recommendations')}>
            <ArrowRight size={16} /> View Matches
          </button>
        )}
      </div>

      {/* Step bar */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 32 }}>
        {STEPS.map((s, i) => (
          <div key={s.id} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
            <div
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, cursor: i <= step ? 'pointer' : 'default', flex: 0 }}
              onClick={() => i <= step && setStep(i)}
            >
              <div style={{
                width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: i < step ? 'rgba(16,185,129,0.2)' : i === step ? 'rgba(108,60,225,0.25)' : 'rgba(255,255,255,0.04)',
                border: `2px solid ${i < step ? 'var(--green)' : i === step ? 'var(--purple)' : 'var(--border)'}`,
                transition: 'all 0.3s',
              }}>
                {i < step ? <CheckCircle size={18} color="var(--green)" /> : <s.icon size={18} color={i === step ? 'var(--purple-light)' : 'var(--text-muted)'} />}
              </div>
              <span style={{ fontSize: 11, fontWeight: 600, color: i === step ? 'var(--text-primary)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>{s.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{ flex: 1, height: 2, background: i < step ? 'var(--green)' : 'var(--border)', margin: '0 6px', marginBottom: 18, transition: 'background 0.4s' }} />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="glass-card" style={{ padding: 28 }}>

        {/* STEP 0 — Academic */}
        {step === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ marginBottom: 4 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Academic Details</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Tell us about your current studies</p>
            </div>

            {isSchool ? (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Current Class *</label>
                    <select className="form-select" value={profile.class} onChange={e => update('class', e.target.value)}>
                      <option value="">Select class</option>
                      {SCHOOL_CLASSES.map(c => <option key={c} value={c}>Class {c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">School Type *</label>
                    <select className="form-select" value={profile.schoolType} onChange={e => update('schoolType', e.target.value)}>
                      <option value="">Select type</option>
                      <option>Government</option>
                      <option>Government-Aided</option>
                      <option>Private</option>
                      <option>KV / Navodaya</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Previous Class Marks (%) *</label>
                    <input className="form-input" type="number" min="0" max="100" placeholder="e.g. 85"
                      value={profile.percentage} onChange={e => update('percentage', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Medium of Education</label>
                    <select className="form-select" value={profile.medium} onChange={e => update('medium', e.target.value)}>
                      <option value="">Select</option>
                      {['Tamil','English','Hindi','Telugu','Kannada','Malayalam','Marathi','Bengali','Gujarati','Odia','Other'].map(m => <option key={m}>{m}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">School Name (optional)</label>
                  <input className="form-input" placeholder="Your school name"
                    value={profile.collegeName || ''} onChange={e => update('collegeName', e.target.value)} />
                </div>
              </>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Course *</label>
                    <select className="form-select" value={profile.course} onChange={e => update('course', e.target.value)}>
                      <option value="">Select course</option>
                      {COLLEGE_COURSES.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Branch / Specialization</label>
                    <select className="form-select" value={profile.branch} onChange={e => update('branch', e.target.value)}>
                      <option value="">Select branch</option>
                      {BRANCHES.map(b => <option key={b}>{b}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Year of Study *</label>
                    <select className="form-select" value={profile.yearOfStudy} onChange={e => update('yearOfStudy', e.target.value)}>
                      <option value="">Select year</option>
                      {['1st Year','2nd Year','3rd Year','4th Year','5th Year','6th Year','Lateral Entry 2nd Year'].map(y => <option key={y}>{y}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">College Type *</label>
                    <select className="form-select" value={profile.collegeType} onChange={e => update('collegeType', e.target.value)}>
                      <option value="">Select type</option>
                      <option>Government</option>
                      <option>Government-Aided</option>
                      <option>Private</option>
                      <option>Deemed University</option>
                      <option>IIT/NIT/IIM</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Marks / CGPA *</label>
                    <input className="form-input" type="number" step="0.01" placeholder="e.g. 8.5 or 82"
                      value={profile.cgpa || profile.percentage} onChange={e => update(profile.percentageType === 'cgpa' ? 'cgpa' : 'percentage', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Format</label>
                    <select className="form-select" value={profile.percentageType} onChange={e => update('percentageType', e.target.value)}>
                      <option value="percentage">Percentage (%)</option>
                      <option value="cgpa">CGPA (10-point)</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">College / University Name</label>
                  <input className="form-input" placeholder="Your college/university"
                    value={profile.collegeName} onChange={e => update('collegeName', e.target.value)} />
                </div>
              </>
            )}
          </div>
        )}

        {/* STEP 1 — Personal */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ marginBottom: 4 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Personal Details</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Used to match location and demographic scholarships</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Age</label>
                <input className="form-input" type="number" min="5" max="40" placeholder="Your age"
                  value={profile.age} onChange={e => update('age', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Gender *</label>
                <select className="form-select" value={profile.gender} onChange={e => update('gender', e.target.value)}>
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">State *</label>
                <select className="form-select" value={profile.state} onChange={e => update('state', e.target.value)}>
                  <option value="">Select state</option>
                  {STATES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">District</label>
                <input className="form-input" placeholder="Your district"
                  value={profile.district} onChange={e => update('district', e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Area Type</label>
              <div style={{ display: 'flex', gap: 12 }}>
                {['Rural', 'Urban', 'Semi-Urban'].map(a => (
                  <button key={a} type="button"
                    style={{ flex: 1, padding: '10px 0', borderRadius: 10, border: `1.5px solid ${profile.area === a ? 'var(--purple)' : 'var(--border)'}`, background: profile.area === a ? 'rgba(108,60,225,0.15)' : 'rgba(255,255,255,0.03)', color: profile.area === a ? 'var(--purple-light)' : 'var(--text-secondary)', fontWeight: 600, fontSize: 13, cursor: 'pointer', transition: 'all 0.2s' }}
                    onClick={() => update('area', a)}
                  >{a}</button>
                ))}
              </div>
            </div>

            <div style={{ height: 1, background: 'var(--border)' }} />
            <h4 style={{ fontSize: 15, fontWeight: 600 }}>Social Category</h4>

            <div className="form-group">
              <label className="form-label">Community Category *</label>
              <select className="form-select" value={profile.category} onChange={e => update('category', e.target.value)}>
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                { key: 'minority', label: '✡️ Minority Community', desc: 'Muslim, Sikh, Christian, Buddhist, Jain, Zoroastrian' },
                { key: 'disability', label: '♿ Person with Disability', desc: '40%+ disability certificate required' },
                ...(isSchool ? [{ key: 'orphan', label: '👨‍👧 Orphan / Single Parent', desc: 'Supporting single-parent families' }] : []),
                { key: 'firstGen', label: '🌟 First Gen Learner', desc: 'First in family to pursue this education level' },
              ].map(opt => (
                <button key={opt.key} type="button"
                  onClick={() => update(opt.key, !profile[opt.key])}
                  style={{ padding: 14, borderRadius: 12, border: `1.5px solid ${profile[opt.key] ? 'var(--purple)' : 'var(--border)'}`, background: profile[opt.key] ? 'rgba(108,60,225,0.15)' : 'rgba(255,255,255,0.03)', textAlign: 'left', cursor: 'pointer', transition: 'all 0.2s' }}
                >
                  <div style={{ fontSize: 13, fontWeight: 600, color: profile[opt.key] ? 'var(--purple-light)' : 'var(--text-primary)', marginBottom: 3 }}>{opt.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4 }}>{opt.desc}</div>
                  {profile[opt.key] && <div style={{ marginTop: 6, fontSize: 11, color: 'var(--green)', fontWeight: 600 }}>✓ Selected</div>}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2 — Financial */}
        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ marginBottom: 4 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Financial Details</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Many scholarships have income limits — this helps us filter accurately</p>
            </div>

            <div className="form-group">
              <label className="form-label">Annual Family Income (₹) *</label>
              <input className="form-input" type="number" placeholder="e.g. 150000"
                value={profile.annualIncome} onChange={e => update('annualIncome', e.target.value)} />
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Total income of all family members in one year</span>
            </div>

            {/* Income slider visual */}
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 16, border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12 }}>Income Bracket Scholarships Available</div>
              {[
                { label: 'Under ₹1 Lakh', range: '0–1L', color: '#10b981', count: 12 },
                { label: '₹1–2.5 Lakh', range: '1–2.5L', color: '#6C3CE1', count: 10 },
                { label: '₹2.5–5 Lakh', range: '2.5–5L', color: '#f59e0b', count: 7 },
                { label: '₹5–8 Lakh', range: '5–8L', color: '#ec4899', count: 4 },
              ].map(b => {
                const inc = parseInt(profile.annualIncome || 0);
                const inRange = (b.label === 'Under ₹1 Lakh' && inc <= 100000) ||
                  (b.label === '₹1–2.5 Lakh' && inc > 100000 && inc <= 250000) ||
                  (b.label === '₹2.5–5 Lakh' && inc > 250000 && inc <= 500000) ||
                  (b.label === '₹5–8 Lakh' && inc > 500000 && inc <= 800000);
                return (
                  <div key={b.label} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: b.color, flexShrink: 0, boxShadow: inRange ? `0 0 8px ${b.color}` : 'none' }} />
                    <div style={{ flex: 1, fontSize: 12, color: inRange ? 'var(--text-primary)' : 'var(--text-muted)' }}>{b.label}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: b.color }}>{b.count} scholarships</div>
                    {inRange && <span style={{ fontSize: 10, background: 'rgba(16,185,129,0.2)', color: 'var(--green)', padding: '2px 8px', borderRadius: 100, fontWeight: 600 }}>Your range ✓</span>}
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Parent/Guardian Occupation</label>
                <select className="form-select" value={profile.parentOccupation} onChange={e => update('parentOccupation', e.target.value)}>
                  <option value="">Select</option>
                  {['Daily Wage Worker','Farmer','Private Sector Employee','Government Employee','Self-Employed','Business','Unemployed','Other'].map(o => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">BPL Card</label>
                <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                  {['Yes', 'No'].map(v => (
                    <button key={v} type="button"
                      style={{ flex: 1, padding: '12px 0', borderRadius: 10, border: `1.5px solid ${(profile.bplStatus ? 'Yes' : 'No') === v ? 'var(--purple)' : 'var(--border)'}`, background: (profile.bplStatus ? 'Yes' : 'No') === v ? 'rgba(108,60,225,0.15)' : 'rgba(255,255,255,0.03)', color: (profile.bplStatus ? 'Yes' : 'No') === v ? 'var(--purple-light)' : 'var(--text-secondary)', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
                      onClick={() => update('bplStatus', v === 'Yes')}
                    >{v}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3 — Achievements */}
        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ marginBottom: 4 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Achievements & Extras</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Select all that apply — this boosts your match score</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              {achievementsList.map(ach => {
                const selected = profile.achievements.includes(ach);
                return (
                  <button key={ach} type="button"
                    onClick={() => toggleAchievement(ach)}
                    style={{ padding: '12px 14px', borderRadius: 12, border: `1.5px solid ${selected ? 'var(--purple)' : 'var(--border)'}`, background: selected ? 'rgba(108,60,225,0.15)' : 'rgba(255,255,255,0.03)', color: selected ? 'var(--purple-light)' : 'var(--text-secondary)', fontWeight: 500, fontSize: 13, cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 8 }}
                  >
                    <div style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${selected ? 'var(--purple)' : 'var(--border)'}`, background: selected ? 'var(--purple)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 11, color: 'white' }}>
                      {selected ? '✓' : ''}
                    </div>
                    {ach}
                  </button>
                );
              })}
            </div>

            {profile.achievements.length > 0 && (
              <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 12, padding: 14, display: 'flex', gap: 12, alignItems: 'center' }}>
                <Award size={20} color="var(--green)" />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--green)' }}>Great! {profile.achievements.length} achievement{profile.achievements.length > 1 ? 's' : ''} selected</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Achievements boost your match score by up to 5%</div>
                </div>
              </div>
            )}

            {/* Preview summary */}
            <div style={{ background: 'rgba(108,60,225,0.08)', border: '1px solid rgba(108,60,225,0.2)', borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--purple-light)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.8 }}>Profile Summary</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[
                  { label: 'Education', val: user?.educationLevel === 'school' ? `Class ${profile.class}` : profile.course },
                  { label: 'Marks', val: profile.percentage || profile.cgpa ? `${profile.percentage || profile.cgpa}${profile.percentageType === 'cgpa' ? ' CGPA' : '%'}` : '—' },
                  { label: 'Income', val: profile.annualIncome ? `₹${parseInt(profile.annualIncome).toLocaleString()}` : '—' },
                  { label: 'Category', val: profile.category || '—' },
                  { label: 'State', val: profile.state || '—' },
                  { label: 'Gender', val: profile.gender || '—' },
                ].map(r => (
                  <div key={r.label}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{r.label}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginTop: 1 }}>{r.val}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Navigation buttons */}
        <div style={{ display: 'flex', gap: 12, marginTop: 28 }}>
          {step > 0 && (
            <button className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setStep(s => s - 1)}>
              <ArrowLeft size={16} /> Back
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button className="btn btn-primary" style={{ flex: 2, justifyContent: 'center' }} onClick={() => setStep(s => s + 1)}>
              Next <ArrowRight size={16} />
            </button>
          ) : (
            <button className="btn btn-primary" style={{ flex: 2, justifyContent: 'center' }} onClick={handleSave} disabled={saving}>
              {saving ? <><span className="spinner" /> Saving...</> : <><Save size={16} /> Save & Get Recommendations</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
