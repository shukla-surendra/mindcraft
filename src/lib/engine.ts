import { ALL, CONCEPTS, dimsFor, ExType, Exercise, getExercise, trackOf, TYPES, typeMeta, ENGLISH_SKILLS, englishDrills } from './content';

export type Attempt = {
  date: string;
  answer: string;
  replies: string[]; // answers to the Socratic follow-ups
  covered: number[]; // indexes of key points the learner says they covered
  ratings: Record<string, number>; // self-rating per rubric dimension, 1-10
  score: number;
  elapsed: number; // seconds
};

export type Session = {
  date: string;
  day: number;
  level: number;
  ids: string[]; // six exercise ids, A to F
  done: boolean;
  summary?: { avg: number; levelBefore: number; levelAfter: number; note: string };
};

export type State = {
  version: 1;
  level: number;
  streak: number;
  lastDate: string | null;
  sessions: Session[];
  attempts: Record<string, Attempt[]>;
  review: Record<string, { due: string; interval: number }>;
  drafts: Record<string, string>;
};

export const emptyState = (): State => ({ version: 1, level: 1, streak: 0, lastDate: null, sessions: [], attempts: {}, review: {}, drafts: {} });

/* ---------- dates (local, never UTC) ---------- */
export function today(d = new Date()) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
const noon = (s: string) => new Date(s + 'T12:00:00');
export const dayDiff = (a: string, b: string) => Math.round((noon(b).getTime() - noon(a).getTime()) / 864e5);
export const addDays = (s: string, n: number) => { const d = noon(s); d.setDate(d.getDate() + n); return today(d); };
export const fmtDate = (s: string) => noon(s).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

/* ---------- scoring ---------- */
// The checklist is weighted above self-ratings, which people tend to inflate.
export function scoreAttempt(ex: Exercise, covered: number[], ratings: Record<string, number>) {
  const dims = dimsFor(ex);
  const cov = ex.keyPoints.length ? covered.length / ex.keyPoints.length : 0;
  const rated = dims.map((d) => ratings[d]).filter((v) => v != null) as number[];
  const self = rated.length ? rated.reduce((a, b) => a + b, 0) / rated.length : cov * 10;
  return Math.round((cov * 10 * 0.6 + self * 0.4) * 10) / 10;
}

export const lastAttempt = (s: State, id: string) => { const a = s.attempts[id]; return a && a.length ? a[a.length - 1] : undefined; };
export const attemptOn = (s: State, id: string, date: string) => (s.attempts[id] || []).filter((a) => a.date === date).pop();

export function sessionAvg(s: State, ses: Session) {
  const v = ses.ids.slice(0, 5).map((id) => attemptOn(s, id, ses.date)?.score).filter((x) => x != null) as number[];
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

/* ---------- spaced repetition ---------- */
function schedule(s: State, id: string, score: number, date: string) {
  const r = s.review[id];
  if (score < 6) s.review[id] = { due: addDays(date, 3), interval: 3 };
  else if (r) {
    if (score >= 8 && r.interval >= 14) delete s.review[id];
    else if (score >= 7) { const n = Math.min(r.interval * 2 + 1, 30); s.review[id] = { due: addDays(date, n), interval: n }; }
    else s.review[id] = { due: addDays(date, 3), interval: 3 };
  }
}

/* ---------- building a session ---------- */
// Slots with several tracks take turns: the preferred track moves on by one each session.
export function preferredTrack(s: State, t: ExType, n = s.sessions.length) {
  const { tracks, rotation } = typeMeta(t);
  const order = rotation || tracks.map((x) => x.id);
  return order[n % order.length];
}

function pickFor(s: State, t: ExType, level: number, date: string, taken: Set<string>): string {
  const pool = ALL.filter((e) => e.type === t && !taken.has(e.id));
  if (t === 'F') {
    // Reflections fit every level: take the one shown longest ago, starting with the preferred track.
    const shown = (e: Exercise) => s.sessions.findLastIndex((x) => x.ids.includes(e.id));
    const mine = preferredTrack(s, t);
    return [...pool].sort((a, b) => shown(a) - shown(b) || Number(trackOf(b) === mine) - Number(trackOf(a) === mine))[0].id;
  }
  // 1. Reviews that are due come first, whatever their track.
  const due = pool.filter((e) => e.level <= level && s.review[e.id] && s.review[e.id].due <= date)
    .sort((a, b) => s.review[a.id].due.localeCompare(s.review[b.id].due));
  if (due.length) return due[0].id;
  // 2. Something new, near the learner's level, trying the preferred track first.
  const tracks = typeMeta(t).tracks.map((x) => x.id);
  const start = tracks.indexOf(preferredTrack(s, t));
  const order = tracks.map((_, i) => tracks[(start + i) % tracks.length]);
  const unseen = (e: Exercise) => !s.attempts[e.id]?.length;
  for (const tr of order) {
    const near = pool.filter((e) => trackOf(e) === tr && unseen(e) && (e.level === level || e.level === level - 1))
      .sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level));
    if (near.length) return near[0].id;
  }
  for (const l of [level + 1, level - 2, level + 2, level - 3, level + 3]) {
    for (const tr of order) {
      const any = pool.filter((e) => e.level === l && trackOf(e) === tr && unseen(e));
      if (any.length) return any[0].id;
    }
  }
  // 3. Everything has been seen: repeat the one attempted longest ago.
  const atLevel = pool.filter((e) => e.level === level);
  const oldest = [...(atLevel.length ? atLevel : pool)].sort((a, b) => (lastAttempt(s, a.id)?.date || '').localeCompare(lastAttempt(s, b.id)?.date || ''));
  return oldest[0].id;
}

export function buildSession(s: State, date = today()): Session {
  const taken = new Set<string>();
  const ids = TYPES.map((t) => { const id = pickFor(s, t.id, s.level, date, taken); taken.add(id); return id; });
  return { date, day: s.sessions.filter((x) => x.done).length + 1, level: s.level, ids, done: false };
}

export const todaysSession = (s: State, date = today()) => s.sessions.find((x) => x.date === date);

/* ---------- state transitions (pure: return a new State) ---------- */
const clone = (s: State): State => JSON.parse(JSON.stringify(s));

export function startSession(s: State): State {
  if (todaysSession(s)) return s;
  const n = clone(s);
  n.sessions.push(buildSession(n));
  return n;
}

export function saveAttempt(s: State, id: string, a: Omit<Attempt, 'score' | 'date'>, date = today()): State {
  const ex = getExercise(id)!;
  const n = clone(s);
  const score = scoreAttempt(ex, a.covered, a.ratings);
  const list = (n.attempts[id] = n.attempts[id] || []);
  const i = list.findIndex((x) => x.date === date);
  const att = { ...a, date, score };
  if (i >= 0) list[i] = att; else list.push(att);
  if (ex.type !== 'F') schedule(n, id, score, date);
  delete n.drafts[id];
  return n;
}

export function setDraft(s: State, id: string, text: string): State {
  return { ...s, drafts: { ...s.drafts, [id]: text } };
}

// Difficulty moves on demonstrated performance, not on days completed.
export function finishSession(s: State, date = today()): State {
  const n = clone(s);
  const ses = n.sessions.find((x) => x.date === date);
  if (!ses || ses.done) return n;
  ses.done = true;
  const avg = sessionAvg(n, ses) ?? 0;
  const atLevel = n.sessions.filter((x) => x.done && x.level === n.level).slice(-3);
  const avgs = atLevel.map((x) => sessionAvg(n, x) ?? 0);
  const mins = atLevel.map((x) => Math.min(...x.ids.slice(0, 5).map((id) => attemptOn(n, id, x.date)?.score ?? 0)));
  const before = n.level;
  let note = 'Level stays the same.';
  if (atLevel.length >= 3 && avgs.every((a) => a >= 7.5) && mins.every((m) => m >= 6) && n.level < 4) {
    n.level++; note = 'Three strong sessions in a row: moving up to the next level.';
  } else {
    const last2 = n.sessions.filter((x) => x.done).slice(-2).map((x) => sessionAvg(n, x) ?? 0);
    if (last2.length === 2 && last2.every((a) => a < 4.5) && n.level > 1) { n.level--; note = 'Two difficult sessions in a row: stepping back a level to rebuild foundations.'; }
    else if (n.level < 4) note = `Level stays the same. To move up: three sessions in a row at this level averaging 7.5 or more, with no exercise below 6 (${atLevel.filter((_, i) => avgs[i] >= 7.5 && mins[i] >= 6).length} of 3 so far).`;
  }
  ses.summary = { avg, levelBefore: before, levelAfter: n.level, note };
  if (n.lastDate !== date) { n.streak = n.lastDate && dayDiff(n.lastDate, date) === 1 ? n.streak + 1 : 1; n.lastDate = date; }
  return n;
}

export function setLevel(s: State, level: number): State {
  return { ...s, level: Math.max(1, Math.min(4, level)) };
}

/* ---------- analytics ---------- */
export function dimensionAverages(s: State, recent = 12) {
  const acc: Record<string, { sum: number; n: number }> = {};
  Object.values(s.attempts).flat().sort((a, b) => b.date.localeCompare(a.date)).slice(0, recent * 6)
    .forEach((a) => Object.entries(a.ratings).forEach(([d, v]) => { const o = (acc[d] = acc[d] || { sum: 0, n: 0 }); o.sum += v; o.n++; }));
  return Object.entries(acc).map(([dim, o]) => ({ dim, avg: o.sum / o.n, n: o.n })).sort((a, b) => a.avg - b.avg);
}

export function typeAverages(s: State) {
  return TYPES.map((t) => {
    const v = ALL.filter((e) => e.type === t.id).flatMap((e) => s.attempts[e.id] || []).map((a) => a.score);
    return { type: t, avg: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null, n: v.length };
  });
}

// Per concept: the average of the latest score on each linked exercise the learner has tried.
export function conceptStats(s: State) {
  return CONCEPTS.map((c) => {
    const v = ALL.filter((e) => e.concepts?.includes(c.id)).map((e) => lastAttempt(s, e.id)?.score).filter((x) => x != null) as number[];
    return { concept: c, avg: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null, n: v.length };
  });
}

export function englishProgress(s: State, track?: string) {
  const list = englishDrills(track);
  const v = list.map((e) => lastAttempt(s, e.id)?.score).filter((x) => x != null) as number[];
  return { total: list.length, done: v.length, avg: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null };
}

// What to practise next in English: anything due for review, then an untried drill near the
// learner's level from the least-practised skill, then the lowest score.
export function nextEnglish(s: State, date = today(), exclude?: string): Exercise {
  const pool = englishDrills().filter((e) => e.id !== exclude);
  const due = pool.filter((e) => s.review[e.id] && s.review[e.id].due <= date);
  if (due.length) return due[0];
  const done = new Map(ENGLISH_SKILLS.map((k) => [k.track as string, englishProgress(s, k.track).done]));
  const fresh = pool.filter((e) => !lastAttempt(s, e.id));
  if (fresh.length) return fresh.sort((a, b) => Math.abs(a.level - s.level) - Math.abs(b.level - s.level) || a.level - b.level || done.get(trackOf(a))! - done.get(trackOf(b))!)[0];
  return pool.sort((a, b) => lastAttempt(s, a.id)!.score - lastAttempt(s, b.id)!.score)[0];
}

export const displayStreak = (s: State, date = today()) => (s.lastDate && dayDiff(s.lastDate, date) <= 1 ? s.streak : 0);
