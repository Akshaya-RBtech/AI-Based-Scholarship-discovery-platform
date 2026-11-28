import { useState, useMemo } from 'react';
import { SCHOLARSHIPS, STATES, CATEGORIES } from '../data/scholarships';
import { getRecommendations } from '../services/aiEngine';
import { useAuth } from '../context/AuthContext';
import MatchRing from '../components/MatchRing';
import ScholarshipDetailModal from '../components/ScholarshipDetailModal';
import { Search, SlidersHorizontal, X, ExternalLink, ChevronDown } from 'lucide-react';

const SOURCES = ['All Sources', 'National Scholarship Portal', 'AICTE Portal', 'Tamil Nadu e-Services', 'MahaDBT Portal', 'INSPIRE/DST Portal', 'UGC Portal', 'Buddy4Study', 'KVPY', 'IndianOil Foundation', 'Tata Capital Foundation'];

export default function SearchPage() {
  const { user, applyScholarship } = useAuth();
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('All Sources');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selected, setSelected] = useState(null);
  const [sortBy, setSortBy] = useState('match'); // match | deadline | amount

  // Pre-compute recommendations for scoring
  const recommendations = useMemo(() => {
    if (!user?.profile) return [];
    return getRecommendations(user.profile, user.educationLevel);
  }, [user?.profile, user?.educationLevel]);

  const getScore = (id) => recommendations.find(r => r.id === id)?.matchScore || 0;
  const isEligible = (id) => recommendations.find(r => r.id === id)?.eligible || false;

  const filtered = useMemo(() => {
    let result = SCHOLARSHIPS.map(s => {
      const today = new Date();
      const deadline = new Date(s.deadline);
      const daysLeft = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
      return {
        ...s,
        daysLeft,
        deadlineLabel: daysLeft < 0 ? 'Closed' : daysLeft === 0 ? 'Today!' : daysLeft <= 7 ? `${daysLeft}d left` : deadline.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        deadlineUrgency: daysLeft < 0 ? 'closed' : daysLeft <= 3 ? 'critical' : daysLeft <= 7 ? 'urgent' : 'normal',
        matchScore: getScore(s.id),
        eligible: isEligible(s.id),
      };
    });

    if (query) {
      const q = query.toLowerCase();
      result = result.filter(s => s.name.toLowerCase().includes(q) || s.provider.toLowerCase().includes(q) || s.source.toLowerCase().includes(q) || s.description.toLowerCase().includes(q));
    }
    if (levelFilter !== 'all') result = result.filter(s => s.educationLevel === levelFilter);
    if (sourceFilter !== 'All Sources') result = result.filter(s => s.source === sourceFilter);
    if (categoryFilter) result = result.filter(s => !s.category?.length || s.category.includes('any') || s.category.includes(categoryFilter));
    if (stateFilter) result = result.filter(s => !s.states?.length || s.states.includes(stateFilter));
    if (genderFilter) result = result.filter(s => s.gender === 'any' || s.gender === genderFilter);

    result.sort((a, b) => {
      if (sortBy === 'deadline') return a.daysLeft - b.daysLeft;
      if (sortBy === 'amount') return b.amount - a.amount;
      return b.matchScore - a.matchScore;
    });

    return result;
  }, [query, levelFilter, sourceFilter, categoryFilter, stateFilter, genderFilter, sortBy, recommendations]);

  const clearFilters = () => {
    setQuery(''); setLevelFilter('all'); setSourceFilter('All Sources');
    setCategoryFilter(''); setStateFilter(''); setGenderFilter('');
  };
  const hasFilters = query || levelFilter !== 'all' || sourceFilter !== 'All Sources' || categoryFilter || stateFilter || genderFilter;

  return (
    <div className="page-enter">
      <div className="topbar">
        <div>
          <div className="topbar-title">🔍 Scholarship Search</div>
          <div className="topbar-subtitle">Browse all {SCHOLARSHIPS.length} scholarships from multiple portals</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <select className="form-select" style={{ width: 'auto', padding: '8px 16px', fontSize: 13 }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="match">Sort: Match Score</option>
            <option value="deadline">Sort: Deadline</option>
            <option value="amount">Sort: Amount</option>
          </select>
          <button className={`btn btn-sm ${showFilters ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setShowFilters(!showFilters)}>
            <SlidersHorizontal size={14} /> Filters {hasFilters ? '•' : ''}
          </button>
        </div>
      </div>

      {/* Search bar */}
      <div className="search-bar" style={{ marginBottom: 20 }}>
        <Search size={18} color="var(--text-muted)" />
        <input
          placeholder="Search by scholarship name, provider, course..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        {query && <button onClick={() => setQuery('')} style={{ border: 'none', background: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={16} /></button>}
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 20, marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Education Level</label>
              <select className="form-select" value={levelFilter} onChange={e => setLevelFilter(e.target.value)}>
                <option value="all">All Levels</option>
                <option value="school">School</option>
                <option value="college">College</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Source Portal</label>
              <select className="form-select" value={sourceFilter} onChange={e => setSourceFilter(e.target.value)}>
                {SOURCES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                <option value="">All Categories</option>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">State</label>
              <select className="form-select" value={stateFilter} onChange={e => setStateFilter(e.target.value)}>
                <option value="">All States</option>
                {STATES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Gender</label>
              <select className="form-select" value={genderFilter} onChange={e => setGenderFilter(e.target.value)}>
                <option value="">Any Gender</option>
                <option value="female">Girls Only</option>
                <option value="male">Boys Only</option>
              </select>
            </div>
          </div>
          {hasFilters && (
            <button className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} onClick={clearFilters}>
              <X size={14} /> Clear All Filters
            </button>
          )}
        </div>
      )}

      {/* Results count */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
        <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
          <strong style={{ color: 'var(--text-primary)' }}>{filtered.length}</strong> scholarships found
        </span>
        {/* Level tabs */}
        <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
          {['all','school','college'].map(l => (
            <button key={l} className={`chip ${levelFilter === l ? 'active' : ''}`} onClick={() => setLevelFilter(l)}>
              {l === 'all' ? '🎓 All' : l === 'school' ? '🏫 School' : '🎓 College'}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: 16 }}>
        {filtered.map(sch => (
          <SearchCard key={sch.id} sch={sch} hasProfile={!!user?.profile} onViewDetails={() => setSelected(sch)} onApply={() => applyScholarship(sch.id)} isApplied={user?.applications?.some(a => a.scholarshipId === sch.id)} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>😔</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 16 }}>No scholarships match your search. Try different keywords or filters.</p>
          <button className="btn btn-secondary" style={{ marginTop: 12 }} onClick={clearFilters}>Clear Filters</button>
        </div>
      )}

      {selected && <ScholarshipDetailModal sch={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function SearchCard({ sch, hasProfile, onViewDetails, onApply, isApplied }) {
  return (
    <div className="scholarship-card" style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 12 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(108,60,225,0.15)', border: '1px solid rgba(108,60,225,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{sch.icon}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.3, marginBottom: 4 }}>{sch.name}</div>
          <div style={{ fontSize: 12, color: 'var(--purple-light)', fontWeight: 500 }}>{sch.provider}</div>
        </div>
        {hasProfile && <MatchRing score={sch.matchScore} size={52} />}
      </div>

      <div className="info-pills" style={{ marginBottom: 10 }}>
        <span className="badge badge-cyan" style={{ fontSize: 10 }}>{sch.educationLevel === 'school' ? '🏫 School' : '🎓 College'}</span>
        <span className="badge badge-purple" style={{ fontSize: 10 }}>₹{sch.amount.toLocaleString()}</span>
        <span className="badge" style={{ fontSize: 10, background: 'rgba(255,255,255,0.06)', color: sch.deadlineUrgency === 'critical' ? 'var(--red)' : sch.deadlineUrgency === 'urgent' ? 'var(--amber)' : 'var(--text-muted)' }}>📅 {sch.deadlineLabel}</span>
        {hasProfile && sch.eligible && <span className="badge badge-green" style={{ fontSize: 10 }}>✓ Eligible</span>}
      </div>

      <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 14, flex: 1 }}>
        {sch.description.slice(0, 120)}...
      </p>

      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center', fontSize: 12 }} onClick={onViewDetails}>
          Details
        </button>
        {hasProfile && sch.eligible && (
          <button
            className="btn btn-sm"
            style={{ justifyContent: 'center', background: isApplied ? 'rgba(16,185,129,0.2)' : 'rgba(108,60,225,0.15)', border: `1px solid ${isApplied ? 'rgba(16,185,129,0.4)' : 'rgba(108,60,225,0.4)'}`, color: isApplied ? 'var(--green)' : 'var(--purple-light)', fontSize: 12 }}
            onClick={onApply}
          >
            {isApplied ? '✓ Applied' : 'Mark Applied'}
          </button>
        )}
        <a href={sch.officialLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm" style={{ justifyContent: 'center', fontSize: 12 }}>
          Apply <ExternalLink size={12} />
        </a>
      </div>
    </div>
  );
}
