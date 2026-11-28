import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { User, Bell, Smartphone, Lock, LogOut, ChevronRight, Save, Eye, EyeOff } from 'lucide-react';

export default function SettingsPage() {
  const { user, updateSettings, updateUser, logout } = useAuth();
  const settings = user?.settings || {};

  const [phone, setPhone] = useState(user?.phone || '');
  const [name, setName] = useState(user?.name || '');
  const [deadlineAlert, setDeadlineAlert] = useState(settings.notifications?.deadlineAlert || 7);
  const [emailNotif, setEmailNotif] = useState(settings.notifications?.email ?? true);
  const [smsNotif, setSmsNotif] = useState(settings.notifications?.sms ?? true);
  const [language, setLanguage] = useState(settings.language || 'English');

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [saving, setSaving] = useState(false);

  const saveProfile = () => {
    updateUser({ name, phone });
    toast.success('Profile updated successfully!');
  };

  const saveNotifications = () => {
    updateSettings({ notifications: { email: emailNotif, sms: smsNotif, deadlineAlert }, language });
    toast.success('Notification preferences saved!');
  };

  const changePassword = () => {
    if (!newPw || newPw.length < 6) { toast.error('New password must be at least 6 characters'); return; }
    // In prod: verify currentPw against stored hash
    const users = JSON.parse(localStorage.getItem('scholarsense_users') || '[]');
    const idx = users.findIndex(u => u.id === user.id);
    if (idx !== -1 && users[idx].password !== currentPw) { toast.error('Current password is incorrect'); return; }
    if (idx !== -1) { users[idx].password = newPw; localStorage.setItem('scholarsense_users', JSON.stringify(users)); }
    toast.success('Password changed successfully!');
    setCurrentPw(''); setNewPw('');
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div className="page-enter" style={{ maxWidth: 680, margin: '0 auto' }}>
      <div className="topbar" style={{ marginBottom: 28 }}>
        <div>
          <div className="topbar-title">⚙️ Settings</div>
          <div className="topbar-subtitle">Manage your account, notifications, and preferences</div>
        </div>
      </div>

      {/* Avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32, padding: 20, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16 }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, #6C3CE1, #ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: 'white' }}>{initials}</div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 2 }}>{user?.name}</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{user?.email}</div>
          <div style={{ fontSize: 12, marginTop: 4 }}>
            <span className="badge badge-purple">{user?.educationLevel === 'school' ? '🏫 School Student' : '🎓 College Student'}</span>
          </div>
        </div>
      </div>

      {/* ── Account Details ── */}
      <div className="settings-section">
        <div className="settings-section-title">👤 Account Details</div>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-input" value={user?.email} disabled style={{ opacity: 0.5 }} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Phone Number <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(for SMS & call alerts)</span></label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 14 }}>📱</span>
              <input className="form-input" style={{ paddingLeft: 42 }} placeholder="+91 98765 43210" value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>This number will receive scholarship deadline SMS alerts and calls</span>
          </div>
          <button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }} onClick={saveProfile}>
            <Save size={15} /> Save Changes
          </button>
        </div>
      </div>

      {/* ── Notification Preferences ── */}
      <div className="settings-section">
        <div className="settings-section-title">🔔 Notification Preferences</div>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden' }}>
          <div className="settings-item">
            <div className="settings-item-info">
              <div className="settings-item-label">📧 Email Notifications</div>
              <div className="settings-item-desc">Receive scholarship updates and reminders via email</div>
            </div>
            <label className="toggle">
              <input type="checkbox" checked={emailNotif} onChange={e => setEmailNotif(e.target.checked)} />
              <span className="toggle-slider" />
            </label>
          </div>
          <div className="settings-item" style={{ borderTop: '1px solid var(--border)' }}>
            <div className="settings-item-info">
              <div className="settings-item-label">📱 SMS Alerts</div>
              <div className="settings-item-desc">Text message alerts for urgent deadlines to your phone</div>
            </div>
            <label className="toggle">
              <input type="checkbox" checked={smsNotif} onChange={e => setSmsNotif(e.target.checked)} />
              <span className="toggle-slider" />
            </label>
          </div>
          <div className="settings-item" style={{ borderTop: '1px solid var(--border)', flexDirection: 'column', alignItems: 'flex-start', gap: 12 }}>
            <div className="settings-item-info">
              <div className="settings-item-label">⏰ Deadline Alert Timing</div>
              <div className="settings-item-desc">How many days before the deadline to send an alert</div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              {[1, 3, 7, 14].map(d => (
                <button key={d} type="button"
                  onClick={() => setDeadlineAlert(d)}
                  style={{ padding: '8px 16px', borderRadius: 10, border: `1.5px solid ${deadlineAlert === d ? 'var(--purple)' : 'var(--border)'}`, background: deadlineAlert === d ? 'rgba(108,60,225,0.2)' : 'rgba(255,255,255,0.03)', color: deadlineAlert === d ? 'var(--purple-light)' : 'var(--text-secondary)', fontWeight: 600, fontSize: 13, cursor: 'pointer', transition: 'all 0.2s' }}
                >
                  {d} day{d > 1 ? 's' : ''}
                </button>
              ))}
            </div>
          </div>
          <div className="settings-item" style={{ borderTop: '1px solid var(--border)' }}>
            <div className="settings-item-info">
              <div className="settings-item-label">🌐 Language</div>
              <div className="settings-item-desc">Select your preferred language for the app</div>
            </div>
            <select className="form-select" style={{ width: 'auto', padding: '8px 14px', fontSize: 13 }} value={language} onChange={e => setLanguage(e.target.value)}>
              {['English', 'Tamil', 'Hindi', 'Telugu', 'Kannada', 'Malayalam', 'Marathi', 'Bengali'].map(l => <option key={l}>{l}</option>)}
            </select>
          </div>
        </div>
        <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={saveNotifications}>
          <Save size={15} /> Save Notification Settings
        </button>
      </div>

      {/* ── Security ── */}
      <div className="settings-section">
        <div className="settings-section-title">🔒 Security</div>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <div style={{ position: 'relative' }}>
              <input className="form-input" type={showPw ? 'text' : 'password'} placeholder="Enter current password" value={currentPw} onChange={e => setCurrentPw(e.target.value)} style={{ paddingRight: 42 }} />
              <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input className="form-input" type="password" placeholder="Min 6 characters" value={newPw} onChange={e => setNewPw(e.target.value)} />
          </div>
          <button className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }} onClick={changePassword}>
            <Lock size={15} /> Change Password
          </button>
        </div>
      </div>

      {/* ── App Info ── */}
      <div className="settings-section">
        <div className="settings-section-title">ℹ️ App Information</div>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden' }}>
          {[
            { label: 'Version', val: 'ScholarSense v1.0' },
            { label: 'Scholarships in DB', val: '25+ Sources' },
            { label: 'Portals Covered', val: 'NSP · AICTE · UGC · State Portals' },
            { label: 'AI Engine', val: 'Content-Based Weighted Matching' },
          ].map((r, i) => (
            <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 20px', borderTop: i > 0 ? '1px solid var(--border)' : 'none' }}>
              <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{r.label}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{r.val}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Danger zone */}
      <div style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 16, padding: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--red)', marginBottom: 4 }}>Sign Out</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>You'll need to sign in again to access your recommendations</div>
        </div>
        <button className="btn btn-sm" style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: 'var(--red)', flexShrink: 0 }} onClick={logout}>
          <LogOut size={15} /> Sign Out
        </button>
      </div>
    </div>
  );
}
