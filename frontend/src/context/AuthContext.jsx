import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

const USERS_KEY = 'scholarsense_users_v2';  // versioned key to avoid stale data
const SESSION_KEY = 'scholarsense_session_v2';

function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); }
  catch { return []; }
}
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Build a clean session object (no password)
function makeSession(u) {
  const { password, ...session } = u;
  return session;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On app start — restore session from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        const session = JSON.parse(raw);
        if (session?.id) {
          // Re-read from users store to get latest profile/settings
          const users = getUsers();
          const fresh = users.find(u => u.id === session.id);
          if (fresh) {
            setUser(makeSession(fresh));
          } else {
            setUser(session); // fallback
          }
        }
      }
    } catch (e) {
      console.error('Session restore error:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  const persistSession = useCallback((userObj) => {
    const session = makeSession(userObj);
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setUser(session);
    return session;
  }, []);

  const register = useCallback(async (data) => {
    const users = getUsers();
    if (users.find(u => u.email?.toLowerCase() === data.email?.toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }
    const newUser = {
      id: `u_${Date.now()}`,
      name: data.name,
      email: data.email.toLowerCase().trim(),
      phone: data.phone || '',
      password: data.password,
      educationLevel: data.educationLevel || 'college',
      profile: null,
      applications: [],
      settings: {
        notifications: { email: true, sms: true, deadlineAlert: 7 },
        theme: 'dark',
        language: 'English',
      },
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    saveUsers(users);
    return persistSession(newUser);
  }, [persistSession]);

  const login = useCallback(async (email, password) => {
    const users = getUsers();
    const found = users.find(
      u => u.email?.toLowerCase() === email?.toLowerCase().trim() && u.password === password
    );
    if (!found) throw new Error('Invalid email or password. Please try again.');
    return persistSession(found);
  }, [persistSession]);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const updateProfile = useCallback((profile) => {
    const users = getUsers();
    const idx = users.findIndex(u => u.id === user?.id);
    if (idx !== -1) {
      users[idx].profile = profile;
      saveUsers(users);
      persistSession(users[idx]);
    }
  }, [user?.id, persistSession]);

  const updateSettings = useCallback((newSettings) => {
    const users = getUsers();
    const idx = users.findIndex(u => u.id === user?.id);
    if (idx !== -1) {
      users[idx].settings = { ...users[idx].settings, ...newSettings };
      saveUsers(users);
      persistSession(users[idx]);
    }
  }, [user?.id, persistSession]);

  const applyScholarship = useCallback((scholarshipId, status = 'Applied') => {
    const users = getUsers();
    const idx = users.findIndex(u => u.id === user?.id);
    if (idx !== -1) {
      const apps = users[idx].applications || [];
      const appIdx = apps.findIndex(a => a.scholarshipId === scholarshipId);
      const now = new Date().toISOString();
      if (appIdx !== -1) {
        apps[appIdx] = { ...apps[appIdx], status, updatedAt: now };
      } else {
        apps.push({ scholarshipId, status, appliedAt: now, updatedAt: now });
      }
      users[idx].applications = apps;
      saveUsers(users);
      persistSession(users[idx]);
    }
  }, [user?.id, persistSession]);

  const updateUser = useCallback((fields) => {
    const users = getUsers();
    const idx = users.findIndex(u => u.id === user?.id);
    if (idx !== -1) {
      Object.assign(users[idx], fields);
      saveUsers(users);
      persistSession(users[idx]);
    }
  }, [user?.id, persistSession]);

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout, updateProfile, updateSettings, applyScholarship, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
