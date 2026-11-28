import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  Eye, EyeOff, Mail, Lock, User, Phone,
  ArrowRight, ArrowLeft, GraduationCap, School, CheckCircle
} from 'lucide-react';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [step, setStep] = useState(1);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '',
    educationLevel: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const update = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    setErrors(e => ({ ...e, [key]: '' }));
  };

  const validateStep1 = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email address';
    if (form.phone && !/^\+?[0-9\s-]{10,15}$/.test(form.phone)) e.phone = 'Enter a valid phone number';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back! 🎓');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Complete your profile to get scholarship matches 🎯');
      navigate('/profile');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const stepLabels = ['Account', 'Education', 'Confirm'];

  const inputRow = (icon, field, type, placeholder, opts = {}) => (
    <div className="form-group">
      <label className="form-label">{opts.label || field.charAt(0).toUpperCase() + field.slice(1)}{opts.required !== false ? ' *' : ''} {opts.hint && <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: 11 }}>{opts.hint}</span>}</label>
      <div style={{ position: 'relative' }}>
        <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}>{icon}</span>
        <input
          className="form-input"
          style={{ paddingLeft: 42, ...(type === 'password' ? { paddingRight: 42 } : {}) }}
          type={type === 'password' ? (showPw ? 'text' : 'password') : type}
          placeholder={placeholder}
          value={form[field]}
          onChange={e => update(field, e.target.value)}
          onKeyDown={e => e.key === 'Enter' && opts.onEnter?.()}
          autoComplete={opts.autoComplete}
        />
        {type === 'password' && (
          <button type="button" onClick={() => setShowPw(!showPw)}
            style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {errors[field] && <span style={{ fontSize: 12, color: 'var(--red)', marginTop: 2 }}>{errors[field]}</span>}
    </div>
  );

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--gradient-bg)',
      padding: '20px 16px',
    }}>
      {/* Decorative blobs */}
      <div style={{ position: 'fixed', width: 400, height: 400, background: 'rgba(108,60,225,0.15)', borderRadius: '50%', filter: 'blur(80px)', top: -100, right: -100, pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', width: 300, height: 300, background: 'rgba(236,72,153,0.1)', borderRadius: '50%', filter: 'blur(80px)', bottom: 50, left: -50, pointerEvents: 'none', zIndex: 0 }} />

      <div style={{ width: '100%', maxWidth: 460, position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 64, height: 64, background: 'linear-gradient(135deg, #6C3CE1, #ec4899)', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, margin: '0 auto 16px', boxShadow: '0 8px 32px rgba(108,60,225,0.5)' }}>🎓</div>
          <div style={{ fontFamily: 'Outfit', fontSize: 28, fontWeight: 900, background: 'linear-gradient(135deg, #a78bfa, #f472b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>ScholarSense</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>AI-Powered Scholarship Finder</div>
        </div>

        {/* Card */}
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(40px)', borderRadius: 24, padding: '36px 32px' }}>
          {/* Mode tabs */}
          <div className="tabs" style={{ marginBottom: 28 }}>
            <button className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => { setMode('login'); setStep(1); setErrors({}); }}>Sign In</button>
            <button className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => { setMode('register'); setStep(1); setErrors({}); }}>Create Account</button>
          </div>

          {/* ── LOGIN ── */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ textAlign: 'center', marginBottom: 4 }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>👋</div>
                <h2 style={{ fontFamily: 'Outfit', fontSize: 20, fontWeight: 800 }}>Welcome back!</h2>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Sign in to see your scholarship matches</p>
              </div>

              {inputRow(<Mail size={16} />, 'email', 'email', 'you@example.com', { label: 'Email Address', autoComplete: 'email' })}
              {inputRow(<Lock size={16} />, 'password', 'password', '••••••••', { label: 'Password', autoComplete: 'current-password' })}

              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }} disabled={loading}>
                {loading ? <><span className="spinner" /> Signing in...</> : <>Sign In <ArrowRight size={16} /></>}
              </button>

              <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                No account yet?{' '}
                <button type="button" onClick={() => setMode('register')} style={{ background: 'none', border: 'none', color: 'var(--purple-light)', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>
                  Create one free →
                </button>
              </p>
            </form>
          )}

          {/* ── REGISTER ── */}
          {mode === 'register' && (
            <div>
              {/* Step indicator */}
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 28 }}>
                {stepLabels.map((label, i) => {
                  const sn = i + 1;
                  const isDone = step > sn;
                  const isActive = step === sn;
                  return (
                    <div key={sn} style={{ display: 'flex', alignItems: 'center', flex: sn < stepLabels.length ? 1 : 'none' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                        <div style={{
                          width: 30, height: 30, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 12, fontWeight: 700,
                          background: isDone ? 'rgba(16,185,129,0.2)' : isActive ? 'rgba(108,60,225,0.25)' : 'rgba(255,255,255,0.04)',
                          border: `2px solid ${isDone ? 'var(--green)' : isActive ? 'var(--purple)' : 'var(--border)'}`,
                          color: isDone ? 'var(--green)' : isActive ? 'var(--purple-light)' : 'var(--text-muted)',
                          transition: 'all 0.3s',
                        }}>
                          {isDone ? <CheckCircle size={14} /> : sn}
                        </div>
                        <span style={{ fontSize: 10, fontWeight: 600, color: isActive ? 'var(--text-primary)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>{label}</span>
                      </div>
                      {sn < stepLabels.length && (
                        <div style={{ flex: 1, height: 2, background: isDone ? 'var(--green)' : 'var(--border)', margin: '0 6px', marginBottom: 16, transition: 'background 0.3s' }} />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Step 1 — credentials */}
              {step === 1 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ marginBottom: 4 }}>
                    <h2 style={{ fontFamily: 'Outfit', fontSize: 20, fontWeight: 800 }}>Create your account</h2>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Get personalized scholarship recommendations in minutes</p>
                  </div>

                  {inputRow(<User size={16} />, 'name', 'text', 'Your full name', { label: 'Full Name', autoComplete: 'name' })}
                  {inputRow(<Mail size={16} />, 'email', 'email', 'you@example.com', { label: 'Email Address', autoComplete: 'email' })}
                  {inputRow(<Phone size={16} />, 'phone', 'tel', '+91 98765 43210', { label: 'Phone Number', hint: '(for SMS alerts)', required: false, autoComplete: 'tel' })}
                  {inputRow(<Lock size={16} />, 'password', 'password', 'At least 6 characters', { label: 'Password', autoComplete: 'new-password' })}
                  {inputRow(<Lock size={16} />, 'confirmPassword', 'password', 'Re-enter password', { label: 'Confirm Password', autoComplete: 'new-password' })}

                  <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
                    onClick={() => { if (validateStep1()) setStep(2); }}>
                    Continue <ArrowRight size={16} />
                  </button>

                  <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)' }}>
                    Already have an account?{' '}
                    <button type="button" onClick={() => setMode('login')} style={{ background: 'none', border: 'none', color: 'var(--purple-light)', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>Sign in</button>
                  </p>
                </div>
              )}

              {/* Step 2 — education level */}
              {step === 2 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ marginBottom: 4 }}>
                    <h2 style={{ fontFamily: 'Outfit', fontSize: 20, fontWeight: 800 }}>What are you studying?</h2>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>We show only the scholarships relevant to your level</p>
                  </div>

                  {[
                    { val: 'school', icon: School, label: 'School Student', desc: 'Class 1 – 12 · Pre-matric & state scholarships · NSP portal' },
                    { val: 'college', icon: GraduationCap, label: 'College / University Student', desc: 'Degree · Diploma · PG · AICTE · UGC · NSP post-matric' },
                  ].map(opt => {
                    const selected = form.educationLevel === opt.val;
                    return (
                      <button key={opt.val} type="button"
                        onClick={() => update('educationLevel', opt.val)}
                        style={{
                          display: 'flex', alignItems: 'flex-start', gap: 14, padding: 18, borderRadius: 14,
                          border: `2px solid ${selected ? 'var(--purple)' : 'var(--border)'}`,
                          background: selected ? 'rgba(108,60,225,0.15)' : 'rgba(255,255,255,0.03)',
                          cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', width: '100%',
                          boxShadow: selected ? '0 0 0 3px rgba(108,60,225,0.2)' : 'none',
                        }}>
                        <div style={{
                          width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                          background: selected ? 'rgba(108,60,225,0.25)' : 'rgba(255,255,255,0.05)',
                          border: `1px solid ${selected ? 'rgba(108,60,225,0.4)' : 'var(--border)'}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <opt.icon size={22} color={selected ? 'var(--purple-light)' : 'var(--text-muted)'} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4, color: selected ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{opt.label}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{opt.desc}</div>
                        </div>
                        {selected && <CheckCircle size={20} color="var(--purple-light)" style={{ flexShrink: 0, marginTop: 2 }} />}
                      </button>
                    );
                  })}

                  {!form.educationLevel && <p style={{ fontSize: 12, color: 'var(--amber)', textAlign: 'center' }}>Please select your education level to continue</p>}

                  <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                    <button className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setStep(1)}>
                      <ArrowLeft size={16} /> Back
                    </button>
                    <button className="btn btn-primary" style={{ flex: 2, justifyContent: 'center' }}
                      onClick={() => { if (form.educationLevel) setStep(3); }}
                      disabled={!form.educationLevel}>
                      Continue <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3 — confirm */}
              {step === 3 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center', textAlign: 'center' }}>
                  <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, rgba(108,60,225,0.3), rgba(236,72,153,0.2))', border: '2px solid rgba(108,60,225,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>
                    🎉
                  </div>
                  <div>
                    <h2 style={{ fontFamily: 'Outfit', fontSize: 20, fontWeight: 800, marginBottom: 8 }}>Almost there, {form.name.split(' ')[0]}!</h2>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                      After signing up, you'll fill in your academic profile so we can recommend scholarships specifically for you.
                    </p>
                  </div>

                  {/* Summary */}
                  <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, width: '100%', textAlign: 'left' }}>
                    {[
                      { label: 'Name', val: form.name },
                      { label: 'Email', val: form.email },
                      { label: 'Phone', val: form.phone || '(not provided)' },
                      { label: 'Level', val: form.educationLevel === 'school' ? '🏫 School Student' : '🎓 College Student' },
                    ].map((r, i) => (
                      <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '8px 0', borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>{r.label}</span>
                        <span style={{ fontWeight: 500 }}>{r.val}</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: 12, width: '100%' }}>
                    <button className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setStep(2)}>
                      <ArrowLeft size={16} /> Back
                    </button>
                    <button className="btn btn-primary" style={{ flex: 2, justifyContent: 'center' }}
                      onClick={handleRegister} disabled={loading}>
                      {loading ? <><span className="spinner" /> Creating account...</> : <>Create Account 🎓</>}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer note */}
        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', marginTop: 20 }}>
          ScholarSense · AI Scholarship Finder · Free for all students
        </p>
      </div>
    </div>
  );
}
