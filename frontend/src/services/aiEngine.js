import { SCHOLARSHIPS } from '../data/scholarships';

/**
 * AI matching engine — weighted content-based scholarship recommendation
 * @param {object} profile        - student's saved profile (user.profile)
 * @param {string} educationLevel - 'school' | 'college'  (user.educationLevel)
 */

function norm(s) {
  return (s || '').toString().toLowerCase().trim();
}

function courseMatch(profileCourse, schCourses) {
  if (!schCourses?.length) return true;
  if (!profileCourse) return false; // course not filled yet — don't block
  const pc = norm(profileCourse);
  return schCourses.some(c => {
    const sc = norm(c);
    return pc.includes(sc) || sc.includes(pc) ||
      (pc.includes('b.tech') && sc.includes('b.e')) ||
      (pc.includes('b.e') && sc.includes('b.tech'));
  });
}

export function getRecommendations(profile, educationLevel) {
  if (!profile) return [];

  // FIX: educationLevel lives on user object, NOT inside user.profile
  // Callers must pass it as: getRecommendations(user.profile, user.educationLevel)
  const level = educationLevel || profile.educationLevel || 'college';
  const isSchool = level === 'school';

  const results = [];

  for (const sch of SCHOLARSHIPS) {
    // Must match student's education level
    if (sch.educationLevel !== level) continue;

    const reasons = [];
    let eligible = true;

    // ── Class (school only) ──
    if (isSchool && sch.classes?.length && profile.class) {
      if (!sch.classes.includes(String(profile.class))) {
        eligible = false;
        reasons.push(`Requires Class: ${sch.classes.join(', ')}`);
      }
    }

    // ── Course (college only) ──
    if (!isSchool && sch.courses?.length && profile.course) {
      if (!courseMatch(profile.course, sch.courses)) {
        eligible = false;
        reasons.push(`Requires course: ${sch.courses.slice(0, 4).join(', ')}${sch.courses.length > 4 ? ' ...' : ''}`);
      }
    }

    // ── Marks ──
    const rawMarks = parseFloat(profile.percentage || profile.cgpa || 0);
    const marksVal = rawMarks > 0
      ? (!isSchool && profile.percentageType === 'cgpa' ? rawMarks * 9.5 : rawMarks)
      : 0;
    if (sch.minMarks > 0 && rawMarks > 0 && marksVal < sch.minMarks) {
      eligible = false;
      reasons.push(`Needs ${sch.minMarks}% minimum — you have ${marksVal.toFixed(1)}%`);
    }

    // ── Income ──
    const income = parseInt(profile.annualIncome || 0);
    if (sch.maxIncome > 0 && income > 0 && income > sch.maxIncome) {
      eligible = false;
      reasons.push(`Income limit ₹${sch.maxIncome.toLocaleString()} — yours: ₹${income.toLocaleString()}`);
    }

    // ── Category ──
    if (sch.category?.length && !sch.category.includes('any') && profile.category) {
      if (!sch.category.includes(profile.category)) {
        eligible = false;
        reasons.push(`Reserved for: ${sch.category.join(' / ')}`);
      }
    }

    // ── Gender ──
    if (sch.gender && sch.gender !== 'any' && profile.gender) {
      if (norm(profile.gender) !== norm(sch.gender)) {
        eligible = false;
        reasons.push(`Open to ${sch.gender === 'female' ? 'girl' : 'boy'} students only`);
      }
    }

    // ── State ──
    if (sch.states?.length && profile.state) {
      if (!sch.states.includes(profile.state)) {
        eligible = false;
        reasons.push(`Only for students from: ${sch.states.join(', ')}`);
      }
    }

    // ── School type ──
    if (isSchool && sch.schoolTypes?.length && !sch.schoolTypes.includes('any') && profile.schoolType) {
      if (!sch.schoolTypes.includes(profile.schoolType)) {
        eligible = false;
        reasons.push(`Requires ${sch.schoolTypes.join(' / ')} school`);
      }
    }

    // ── Match Scoring ──
    let score = 25; // Education level match base

    // Marks score (20 pts)
    if (sch.minMarks === 0) {
      score += 20;
    } else if (marksVal >= sch.minMarks) {
      const excess = Math.min((marksVal - sch.minMarks) / Math.max(100 - sch.minMarks, 1), 1);
      score += 20 * (0.5 + excess * 0.5);
    } else if (rawMarks === 0) {
      score += 10; // marks not filled
    }

    // Income relevance (15 pts) — lower income = better match
    if (sch.maxIncome === 0) {
      score += 15;
    } else if (income > 0 && income <= sch.maxIncome) {
      const ratio = 1 - income / sch.maxIncome;
      score += 15 * (0.4 + ratio * 0.6);
    } else if (income === 0) {
      score += 8;
    }

    // Category (15 pts)
    if (!sch.category?.length || sch.category.includes('any')) {
      score += 15;
    } else if (profile.category && sch.category.includes(profile.category)) {
      score += 15;
    } else if (!profile.category) {
      score += 5;
    }

    // State (10 pts)
    if (!sch.states?.length) score += 10;
    else if (profile.state && sch.states.includes(profile.state)) score += 10;

    // Gender (5 pts)
    if (!sch.gender || sch.gender === 'any') score += 5;
    else if (profile.gender && norm(sch.gender) === norm(profile.gender)) score += 5;

    // School type (5 pts)
    if (!sch.schoolTypes?.length || sch.schoolTypes.includes('any')) score += 5;
    else if (profile.schoolType && sch.schoolTypes.includes(profile.schoolType)) score += 5;

    // Achievements (5 pts)
    if (profile.achievements?.length > 0) score += 5;

    // Disability bonus
    if (sch.disability && profile.disability) score += 5;

    // Minority bonus
    if (profile.minority && sch.tags?.includes('minority')) score += 3;

    // First-gen learner bonus
    if (profile.firstGen) score += 2;

    const matchScore = Math.min(Math.round(score), 100);

    const today = new Date();
    const deadline = new Date(sch.deadline);
    const daysLeft = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));

    results.push({
      ...sch,
      eligible,
      ineligibilityReasons: reasons,
      matchScore,
      daysLeft,
      deadlineLabel: daysLeft < 0 ? 'Closed'
        : daysLeft === 0 ? 'Today!'
        : daysLeft <= 7 ? `${daysLeft}d left`
        : deadline.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      deadlineUrgency: daysLeft < 0 ? 'closed'
        : daysLeft <= 3 ? 'critical'
        : daysLeft <= 7 ? 'urgent'
        : 'normal',
    });
  }

  return results.sort((a, b) => {
    if (a.eligible && !b.eligible) return -1;
    if (!a.eligible && b.eligible) return 1;
    return b.matchScore - a.matchScore;
  });
}

export function getDeadlineAlerts(scholarships, daysThreshold = 7) {
  return scholarships.filter(s => s.eligible && s.daysLeft >= 0 && s.daysLeft <= daysThreshold);
}
