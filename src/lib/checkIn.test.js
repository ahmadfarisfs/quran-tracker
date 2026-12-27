import test from 'node:test';
import assert from 'node:assert/strict';
import { checkInSummary, toggleCheckIn } from './checkIn.js';

const now = new Date(2026, 2, 2, 9);

test('checking in marks today without moving the bookmark, and can be undone', () => {
  const state = { startPage: 5, checkpoints: [] };
  const checked = toggleCheckIn(state, now);
  assert.deepEqual(checked, { startPage: 5, checkpoints: [], checkIns: ['2026-03-02'] });
  assert.equal(checkInSummary(checked, now).doneToday, true);
  assert.deepEqual(toggleCheckIn(checked, now).checkIns, []);
});

test('streak combines check-ins and reading updates across a month boundary', () => {
  const state = {
    checkIns: ['2026-02-27', '2026-03-01', '2026-03-02'],
    checkpoints: [{ date: '2026-02-28' }, { date: '2026-02-25' }]
  };
  const summary = checkInSummary(state, now);
  assert.equal(summary.streak, 4);
  assert.deepEqual(summary.week.map(d => d.done), [false, true, false, true, true, true, true]);
  assert.equal(summary.week[6].isToday, true);
});

test('streak survives until today ends, then resets after a missed day', () => {
  const state = { checkIns: ['2026-02-28', '2026-03-01'] };
  assert.equal(checkInSummary(state, now).streak, 2);
  assert.equal(checkInSummary(state, new Date(2026, 2, 3, 0, 5)).streak, 0);
});

test('bookmark corrections do not count as reciting', () => {
  const state = { checkpoints: [{ date: '2026-03-02', correction: true }] };
  const summary = checkInSummary(state, now);
  assert.equal(summary.doneToday, false);
  assert.equal(summary.fromReading, false);
});
