import { startOfLocalDay, todayKey } from './utils.js';

function shiftDay(date, days) {
  const d = startOfLocalDay(date);
  d.setDate(d.getDate() + days);
  return d;
}

// Saving reading progress counts as reciting; moving the bookmark back does not.
export function hasReadingUpdate(state, dateKey) {
  return (state?.checkpoints || []).some(cp => cp.date === dateKey && !cp.correction);
}

export function recitedDays(state) {
  return new Set([
    ...(state?.checkIns || []),
    ...(state?.checkpoints || []).filter(cp => !cp.correction).map(cp => cp.date)
  ]);
}

export function toggleCheckIn(state, now = new Date()) {
  if (!state) return state;
  const key = todayKey(now);
  const checkIns = state.checkIns || [];
  return {
    ...state,
    checkIns: checkIns.includes(key) ? checkIns.filter(date => date !== key) : [...checkIns, key]
  };
}

export function checkInSummary(state, now = new Date()) {
  const days = recitedDays(state);
  const today = todayKey(now);
  const doneToday = days.has(today);

  // Until today ends, yesterday's streak is still alive.
  let streak = 0;
  let cursor = doneToday ? startOfLocalDay(now) : shiftDay(now, -1);
  while (days.has(todayKey(cursor))) {
    streak++;
    cursor = shiftDay(cursor, -1);
  }

  const week = Array.from({ length: 7 }, (_, i) => {
    const date = shiftDay(now, i - 6);
    const key = todayKey(date);
    return {
      key,
      letter: date.toLocaleDateString('en-US', { weekday: 'narrow' }),
      name: date.toLocaleDateString('en-US', { weekday: 'long' }),
      done: days.has(key),
      isToday: key === today
    };
  });

  return { doneToday, fromReading: hasReadingUpdate(state, today), streak, week };
}
