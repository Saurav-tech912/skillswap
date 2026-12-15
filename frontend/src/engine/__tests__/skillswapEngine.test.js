import test from 'node:test';
import assert from 'node:assert/strict';
import { ROLL_NUMBER } from '../../constants/skillOptions.js';
import { createInitialSeedData } from '../seedData.js';
import {
  bookSession,
  cancelBooking,
  completeBooking,
  computeAverageRating,
  createSkillOffer,
  rateBooking,
} from '../skillswapEngine.js';
import { computeWalletSummary } from '../ledgerEngine.js';
import { loadLocalState, resetLocalState, saveLocalState } from '../../services/storageService.js';

const FIXED_NOW = new Date('2026-12-15T12:00:00.000Z');

test('Roll number and 4 demo members with 10 credits each', () => {
  assert.equal(ROLL_NUMBER, '2601030089');

  const state = createInitialSeedData(FIXED_NOW);
  assert.ok(state.skills.length >= 12, 'Must have at least 12 skill offers');
  assert.equal(state.members.length, 4, 'Must have exactly 4 demo members');
  assert.deepEqual(
    state.members.map((m) => m.name),
    ['SAURAV KUMAR', 'Maya Lin', "Liam O'Connor", 'Sofia Alvarez']
  );

  for (const member of state.members) {
    assert.equal(member.credits, 10, `${member.name} must start with 10 credits`);
    const summary = computeWalletSummary(member, state.transactions);
    assert.equal(summary.currentBalance, summary.ledgerBalance, `Ledger mismatch for ${member.id}`);
  }
});

test('1. Successful booking by SAURAV KUMAR deducts credits, marks slot occupied, and logs transaction', () => {
  const state = createInitialSeedData(FIXED_NOW);
  const skill = state.skills.find((s) => s.id === 'skill-5'); // cost 2, mentor mem-3

  const { state: next, booking } = bookSession(
    state,
    { learnerId: 'mem-1', skillId: 'skill-5', slotId: 'slot-5-1' },
    FIXED_NOW
  );

  assert.match(booking.id, /^BK-\d+$/);
  assert.equal(booking.learnerName, 'SAURAV KUMAR');
  assert.equal(booking.status, 'Booked');
  const afterMember = next.members.find((m) => m.id === 'mem-1');
  assert.equal(afterMember.credits, 10 - skill.creditCost);

  const updatedSlot = next.skills
    .find((s) => s.id === 'skill-5')
    .slots.find((sl) => sl.id === 'slot-5-1');
  assert.equal(updatedSlot.isBooked, true);
  assert.equal(updatedSlot.bookingId, booking.id);

  const summary = computeWalletSummary(afterMember, next.transactions);
  assert.equal(summary.isReconciled, true);
  assert.equal(next.transactions[0].bookingId, booking.id);
  assert.equal(next.transactions[0].amount, -skill.creditCost);
});

test('2. Insufficient credits booking is rejected', () => {
  const state = createInitialSeedData(FIXED_NOW);
  state.members = state.members.map((m) => (m.id === 'mem-1' ? { ...m, credits: 1 } : m));

  assert.throws(
    () => bookSession(state, { learnerId: 'mem-1', skillId: 'skill-6', slotId: 'slot-6-1' }, FIXED_NOW),
    /Insufficient credits/i
  );
});

test('3. Self-booking is rejected for SAURAV KUMAR', () => {
  const state = createInitialSeedData(FIXED_NOW);
  // mem-1 (SAURAV KUMAR) owns skill-1
  assert.throws(
    () => bookSession(state, { learnerId: 'mem-1', skillId: 'skill-1', slotId: 'slot-1-1' }, FIXED_NOW),
    /cannot book their own/i
  );
});

test('4. Already occupied slot booking is rejected', () => {
  const state = createInitialSeedData(FIXED_NOW);
  const { state: afterFirst } = bookSession(
    state,
    { learnerId: 'mem-1', skillId: 'skill-5', slotId: 'slot-5-1' },
    FIXED_NOW
  );
  assert.throws(
    () => bookSession(afterFirst, { learnerId: 'mem-4', skillId: 'skill-5', slotId: 'slot-5-1' }, FIXED_NOW),
    /already occupied/i
  );
});

test('5. Past slot booking is rejected', () => {
  const state = createInitialSeedData(FIXED_NOW);
  state.skills[2].slots.push({
    id: 'slot-past-unbooked',
    startTime: new Date(FIXED_NOW.getTime() - 3600000).toISOString(),
    endTime: new Date(FIXED_NOW.getTime() - 1800000).toISOString(),
    isBooked: false,
    bookingId: null,
  });

  assert.throws(
    () =>
      bookSession(
        state,
        { learnerId: 'mem-1', skillId: 'skill-3', slotId: 'slot-past-unbooked' },
        FIXED_NOW
      ),
    /Past time slots/i
  );
});

test('6. Maximum 3 active bookings per learner limit is enforced', () => {
  let state = createInitialSeedData(FIXED_NOW);
  state.members = state.members.map((m) => (m.id === 'mem-1' ? { ...m, credits: 20 } : m));

  state = bookSession(state, { learnerId: 'mem-1', skillId: 'skill-3', slotId: 'slot-3-1' }, FIXED_NOW).state;
  state = bookSession(state, { learnerId: 'mem-1', skillId: 'skill-5', slotId: 'slot-5-1' }, FIXED_NOW).state;
  state = bookSession(state, { learnerId: 'mem-1', skillId: 'skill-7', slotId: 'slot-7-4' }, FIXED_NOW).state;

  assert.throws(
    () => bookSession(state, { learnerId: 'mem-1', skillId: 'skill-8', slotId: 'slot-8-3' }, FIXED_NOW),
    /Maximum 3 active bookings/i
  );
});

test('7. Overlapping booking is rejected', () => {
  let state = createInitialSeedData(FIXED_NOW);
  const targetStart = state.skills.find((s) => s.id === 'skill-3').slots.find((sl) => sl.id === 'slot-3-1').startTime;
  const targetEnd = new Date(new Date(targetStart).getTime() + 45 * 60000).toISOString();
  state.skills = state.skills.map((s) =>
    s.id !== 'skill-5'
      ? s
      : {
          ...s,
          slots: [
            ...s.slots,
            { id: 'slot-overlap', startTime: targetStart, endTime: targetEnd, isBooked: false, bookingId: null },
          ],
        }
  );

  state = bookSession(state, { learnerId: 'mem-1', skillId: 'skill-3', slotId: 'slot-3-1' }, FIXED_NOW).state;
  assert.throws(
    () => bookSession(state, { learnerId: 'mem-1', skillId: 'skill-5', slotId: 'slot-overlap' }, FIXED_NOW),
    /Overlapping session/i
  );
});

test('8 & 10. Full refund (>=2h before start) and slot reopening allow re-booking', () => {
  const state = createInitialSeedData(FIXED_NOW);
  const { state: bookedState, booking } = bookSession(
    state,
    { learnerId: 'mem-2', skillId: 'skill-5', slotId: 'slot-5-1' },
    FIXED_NOW
  );
  const balanceAfterBook = bookedState.members.find((m) => m.id === 'mem-2').credits; // 8

  const cancelled = cancelBooking(bookedState, { bookingId: booking.id, learnerId: 'mem-2' }, FIXED_NOW);
  assert.equal(cancelled.refundAmount, 2);
  assert.equal(cancelled.percentage, 100);
  const mem2After = cancelled.state.members.find((m) => m.id === 'mem-2');
  assert.equal(mem2After.credits, balanceAfterBook + 2);
  assert.equal(computeWalletSummary(mem2After, cancelled.state.transactions).isReconciled, true);

  const reopenedSlot = cancelled.state.skills
    .find((s) => s.id === 'skill-5')
    .slots.find((sl) => sl.id === 'slot-5-1');
  assert.equal(reopenedSlot.isBooked, false);
  assert.equal(reopenedSlot.bookingId, null);

  const rebooked = bookSession(
    cancelled.state,
    { learnerId: 'mem-1', skillId: 'skill-5', slotId: 'slot-5-1' },
    FIXED_NOW
  );
  assert.equal(rebooked.booking.status, 'Booked');
});

test('9. 50% refund with rounding down (<2h before start)', () => {
  const state = createInitialSeedData(FIXED_NOW);
  // Book skill-1 (3 credits) as mem-4, then cancel 1 hour before start -> floor(3 * 0.5) = 1
  const { state: bookedState, booking } = bookSession(
    state,
    { learnerId: 'mem-4', skillId: 'skill-1', slotId: 'slot-1-1' },
    FIXED_NOW
  );
  const oneHourBeforeStart = new Date(new Date(booking.startTime).getTime() - 60 * 60 * 1000);

  const cancelled = cancelBooking(
    bookedState,
    { bookingId: booking.id, learnerId: 'mem-4' },
    oneHourBeforeStart
  );
  assert.equal(cancelled.refundAmount, 1);
  assert.equal(cancelled.percentage, 50);
  const mem4After = cancelled.state.members.find((m) => m.id === 'mem-4');
  assert.equal(mem4After.credits, 8); // 10 - 3 + 1
  assert.equal(computeWalletSummary(mem4After, cancelled.state.transactions).isReconciled, true);
});

test('11. Completion before session start time is rejected', () => {
  const state = createInitialSeedData(FIXED_NOW);
  const { state: bookedState, booking } = bookSession(
    state,
    { learnerId: 'mem-3', skillId: 'skill-1', slotId: 'slot-1-1' },
    FIXED_NOW
  );
  assert.throws(
    () => completeBooking(bookedState, { bookingId: booking.id, mentorId: 'mem-1' }, FIXED_NOW),
    /before its scheduled start time/i
  );
});

test('12 & 13. Mentor earning on completion (SAURAV KUMAR) and duplicate completion rejection', () => {
  const state = createInitialSeedData(FIXED_NOW);
  const { state: bookedState, booking } = bookSession(
    state,
    { learnerId: 'mem-3', skillId: 'skill-1', slotId: 'slot-1-1' },
    FIXED_NOW
  );
  const afterStart = new Date(new Date(booking.startTime).getTime() + 10 * 60 * 1000);
  const completed = completeBooking(
    bookedState,
    { bookingId: booking.id, mentorId: 'mem-1' },
    afterStart
  );

  assert.equal(completed.creditsEarned, 3);
  const mem1After = completed.state.members.find((m) => m.id === 'mem-1');
  assert.equal(mem1After.credits, 13);
  assert.equal(computeWalletSummary(mem1After, completed.state.transactions).isReconciled, true);

  assert.throws(
    () => cancelBooking(completed.state, { bookingId: booking.id, learnerId: 'mem-3' }, afterStart),
    /Completed sessions cannot be cancelled/i
  );

  assert.throws(
    () => completeBooking(completed.state, { bookingId: booking.id, mentorId: 'mem-1' }, afterStart),
    /already completed/i
  );
});

test('14. Rating updates offer average and duplicate rating is rejected', () => {
  const state = createInitialSeedData(FIXED_NOW);
  const { state: bookedState, booking } = bookSession(
    state,
    { learnerId: 'mem-1', skillId: 'skill-3', slotId: 'slot-3-1' },
    FIXED_NOW
  );
  const afterStart = new Date(new Date(booking.startTime).getTime() + 5 * 60 * 1000);
  const completed = completeBooking(
    bookedState,
    { bookingId: booking.id, mentorId: 'mem-2' },
    afterStart
  );

  // skill-3 has 1 existing rating of 5 -> adding 3 gives average 4
  const rated = rateBooking(
    completed.state,
    { bookingId: booking.id, learnerId: 'mem-1', score: 3, comment: 'Good session' },
    afterStart
  );
  const skill3 = rated.state.skills.find((s) => s.id === 'skill-3');
  assert.equal(skill3.ratings.length, 2);
  assert.equal(computeAverageRating(skill3.ratings), 4);

  assert.throws(
    () =>
      rateBooking(
        rated.state,
        { bookingId: booking.id, learnerId: 'mem-1', score: 5, comment: 'Again' },
        afterStart
      ),
    /already rated/i
  );
});

test('15. Invalid skill offers are rejected', () => {
  const state = createInitialSeedData(FIXED_NOW);
  const futureSlot = new Date(FIXED_NOW.getTime() + 86400000).toISOString();

  assert.throws(
    () =>
      createSkillOffer(
        state,
        {
          mentorId: 'mem-1',
          title: 'Advanced Rust',
          description: 'Deep dive into lifetimes and async runtimes.',
          category: 'Programming & Tech',
          level: 'Advanced',
          durationMinutes: 60,
          creditCost: 6,
          slotStartTimes: [futureSlot],
        },
        FIXED_NOW
      ),
    /Credit cost must be/i
  );

  assert.throws(
    () =>
      createSkillOffer(
        state,
        {
          mentorId: 'mem-1',
          title: 'Advanced Rust',
          description: 'Deep dive into lifetimes and async runtimes.',
          category: 'Programming & Tech',
          level: 'Advanced',
          durationMinutes: 60,
          creditCost: 3,
          slotStartTimes: [],
        },
        FIXED_NOW
      ),
    /at least one available time slot/i
  );

  assert.throws(
    () =>
      createSkillOffer(
        state,
        {
          mentorId: 'mem-1',
          title: 'Advanced Rust',
          description: 'Deep dive into lifetimes and async runtimes.',
          category: 'Programming & Tech',
          level: 'Advanced',
          durationMinutes: 60,
          creditCost: 3,
          slotStartTimes: [new Date(FIXED_NOW.getTime() - 3600000).toISOString()],
        },
        FIXED_NOW
      ),
    /must be in the future/i
  );
});

test('16. Data persistence across refresh & Reset Demo restoration', () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };

  const initial = loadLocalState();
  const { state: bookedState, booking } = bookSession(initial, {
    learnerId: 'mem-1',
    skillId: 'skill-5',
    slotId: 'slot-5-1',
  });
  saveLocalState(bookedState);

  const reloaded = loadLocalState();
  assert.ok(reloaded.bookings.some((b) => b.id === booking.id));
  assert.equal(reloaded.members.find((m) => m.id === 'mem-1').credits, 8);

  const restored = resetLocalState();
  assert.equal(restored.members.find((m) => m.id === 'mem-1').credits, 10);
  assert.equal(restored.bookings.some((b) => b.id === booking.id), false);
});
