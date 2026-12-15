import {
  BOOKING_STATUSES,
  FULL_REFUND_WINDOW_MS,
  MAX_ACTIVE_BOOKINGS,
  MAX_CREDIT_COST,
  MIN_CREDIT_COST,
  SESSION_DURATIONS,
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  TRANSACTION_TYPES,
} from '../constants/skillOptions.js';
import { addMinutes, intervalsOverlap } from '../utils/dateUtils.js';
import { applyWalletTransaction } from './ledgerEngine.js';

export function computeAverageRating(ratings = []) {
  if (!ratings.length) return 0;
  const sum = ratings.reduce((acc, r) => acc + r.score, 0);
  return sum / ratings.length;
}

export function getAvailableFutureSlots(slots = [], now = new Date()) {
  const nowMs = new Date(now).getTime();
  return slots.filter((s) => !s.isBooked && new Date(s.startTime).getTime() > nowMs);
}

/**
 * Books a single slot for a learner, enforcing all SkillSwap domain invariants:
 * - No self-booking
 * - Slot must exist, not be booked, and be in the future
 * - Learner must have enough credits
 * - Learner may have at most 3 active ('Booked') sessions
 * - Learner cannot book overlapping sessions
 * - Credits deducted immediately with matching ledger transaction
 */
export function bookSession(state, { learnerId, skillId, slotId }, now = new Date()) {
  const learner = state.members.find((m) => m.id === learnerId);
  if (!learner) {
    throw new Error('Active learner profile not found.');
  }

  const skill = state.skills.find((s) => s.id === skillId);
  if (!skill) {
    throw new Error('Skill offer not found.');
  }

  if (skill.mentorId === learnerId) {
    throw new Error('Mentors cannot book their own skill offers.');
  }

  const slot = skill.slots.find((sl) => sl.id === slotId);
  if (!slot) {
    throw new Error('Selected time slot does not exist.');
  }

  if (slot.isBooked) {
    throw new Error('This time slot is already occupied.');
  }

  const nowMs = new Date(now).getTime();
  if (new Date(slot.startTime).getTime() <= nowMs) {
    throw new Error('Past time slots cannot be booked.');
  }

  if (learner.credits < skill.creditCost) {
    throw new Error(
      `Insufficient credits. You need ${skill.creditCost} credits, but only have ${learner.credits}.`
    );
  }

  const activeLearnerBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === BOOKING_STATUSES.BOOKED
  );

  if (activeLearnerBookings.length >= MAX_ACTIVE_BOOKINGS) {
    throw new Error(
      `Maximum ${MAX_ACTIVE_BOOKINGS} active bookings allowed per learner. Complete or cancel an existing session first.`
    );
  }

  const overlappingAsLearner = activeLearnerBookings.find((b) =>
    intervalsOverlap(b.startTime, b.endTime, slot.startTime, slot.endTime)
  );
  if (overlappingAsLearner) {
    throw new Error(
      `Overlapping session detected with your booking ${overlappingAsLearner.id} (${overlappingAsLearner.skillTitle}).`
    );
  }

  const overlappingAsMentor = state.bookings.find(
    (b) =>
      b.mentorId === learnerId &&
      b.status === BOOKING_STATUSES.BOOKED &&
      intervalsOverlap(b.startTime, b.endTime, slot.startTime, slot.endTime)
  );
  if (overlappingAsMentor) {
    throw new Error(
      `You are already scheduled to teach "${overlappingAsMentor.skillTitle}" (${overlappingAsMentor.id}) during this time.`
    );
  }

  const mentor = state.members.find((m) => m.id === skill.mentorId);
  const bookingId = `BK-${state.nextBookingSequence}`;
  const createdAt = new Date(now).toISOString();

  const newBooking = {
    id: bookingId,
    skillId: skill.id,
    skillTitle: skill.title,
    mentorId: skill.mentorId,
    mentorName: mentor?.name || 'Peer Mentor',
    learnerId: learner.id,
    learnerName: learner.name,
    slotId: slot.id,
    startTime: slot.startTime,
    endTime: slot.endTime,
    credits: skill.creditCost,
    status: BOOKING_STATUSES.BOOKED,
    rated: false,
    earnedCredited: false,
    createdAt,
  };

  let nextState = applyWalletTransaction(state, {
    memberId: learnerId,
    type: TRANSACTION_TYPES.BOOKING_SPEND,
    amount: -skill.creditCost,
    bookingId,
    description: `Booked ${skill.title}`,
    createdAt,
  });

  nextState = {
    ...nextState,
    nextBookingSequence: state.nextBookingSequence + 1,
    skills: nextState.skills.map((s) =>
      s.id !== skillId
        ? s
        : {
            ...s,
            slots: s.slots.map((sl) =>
              sl.id !== slotId ? sl : { ...sl, isBooked: true, bookingId }
            ),
          }
    ),
    bookings: [newBooking, ...nextState.bookings],
  };

  return { state: nextState, booking: newBooking };
}

/**
 * Computes cancellation refund preview for a booking at `now`.
 * >= 2 hours before start: 100% refund
 * <  2 hours before start: 50% refund rounded down
 */
export function calculateRefundAmount(booking, now = new Date()) {
  const msUntilStart = new Date(booking.startTime).getTime() - new Date(now).getTime();
  if (msUntilStart >= FULL_REFUND_WINDOW_MS) {
    return {
      refundAmount: booking.credits,
      percentage: 100,
      isFullRefund: true,
    };
  }
  return {
    refundAmount: Math.floor(booking.credits * 0.5),
    percentage: 50,
    isFullRefund: false,
  };
}

/**
 * Cancels a booked session, reopens the slot, and records the refund transaction.
 */
export function cancelBooking(state, { bookingId, learnerId }, now = new Date()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    throw new Error('Booking not found.');
  }

  if (booking.learnerId !== learnerId) {
    throw new Error('Only the learner who made this booking can cancel it.');
  }

  if (booking.status === BOOKING_STATUSES.COMPLETED) {
    throw new Error('Completed sessions cannot be cancelled.');
  }

  if (booking.status === BOOKING_STATUSES.CANCELLED) {
    throw new Error('This booking has already been cancelled.');
  }

  const { refundAmount, percentage } = calculateRefundAmount(booking, now);
  const cancelledAt = new Date(now).toISOString();

  let nextState = applyWalletTransaction(state, {
    memberId: learnerId,
    type: TRANSACTION_TYPES.CANCELLATION_REFUND,
    amount: refundAmount,
    bookingId: booking.id,
    description: `${percentage}% refund for cancelled "${booking.skillTitle}"`,
    createdAt: cancelledAt,
  });

  nextState = {
    ...nextState,
    bookings: nextState.bookings.map((b) =>
      b.id !== bookingId
        ? b
        : {
            ...b,
            status: BOOKING_STATUSES.CANCELLED,
            cancelledAt,
            refundAmount,
          }
    ),
    skills: nextState.skills.map((s) =>
      s.id !== booking.skillId
        ? s
        : {
            ...s,
            slots: s.slots.map((sl) =>
              sl.id !== booking.slotId ? sl : { ...sl, isBooked: false, bookingId: null }
            ),
          }
    ),
  };

  return { state: nextState, refundAmount, percentage };
}

/**
 * Marks a session Completed by its mentor after start time and credits the mentor.
 */
export function completeBooking(state, { bookingId, mentorId }, now = new Date()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    throw new Error('Booking not found.');
  }

  if (booking.mentorId !== mentorId) {
    throw new Error('Only the assigned mentor can complete this session.');
  }

  if (booking.status === BOOKING_STATUSES.CANCELLED) {
    throw new Error('Cancelled sessions cannot be marked as completed.');
  }

  if (booking.status === BOOKING_STATUSES.COMPLETED || booking.earnedCredited) {
    throw new Error('This session is already completed and credits were already awarded.');
  }

  const nowMs = new Date(now).getTime();
  const startMs = new Date(booking.startTime).getTime();
  if (nowMs < startMs) {
    throw new Error('Cannot mark session Completed before its scheduled start time.');
  }

  const completedAt = new Date(now).toISOString();

  let nextState = applyWalletTransaction(state, {
    memberId: mentorId,
    type: TRANSACTION_TYPES.SESSION_EARNING,
    amount: booking.credits,
    bookingId: booking.id,
    description: `Earned for teaching "${booking.skillTitle}"`,
    createdAt: completedAt,
  });

  nextState = {
    ...nextState,
    bookings: nextState.bookings.map((b) =>
      b.id !== bookingId
        ? b
        : {
            ...b,
            status: BOOKING_STATUSES.COMPLETED,
            earnedCredited: true,
            completedAt,
          }
    ),
  };

  return { state: nextState, creditsEarned: booking.credits };
}

/**
 * Allows the learner of a Completed session to submit a 1–5 star rating once.
 */
export function rateBooking(state, { bookingId, learnerId, score, comment = '' }, now = new Date()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    throw new Error('Booking not found.');
  }

  if (booking.learnerId !== learnerId) {
    throw new Error('Only the learner who attended this session can rate it.');
  }

  if (booking.status !== BOOKING_STATUSES.COMPLETED) {
    throw new Error('Only completed sessions can be rated.');
  }

  if (booking.rated) {
    throw new Error('You have already rated this session.');
  }

  const numericScore = Number(score);
  if (!Number.isInteger(numericScore) || numericScore < 1 || numericScore > 5) {
    throw new Error('Rating must be a whole number between 1 and 5 stars.');
  }

  const learner = state.members.find((m) => m.id === learnerId);
  const createdAt = new Date(now).toISOString();

  const newRating = {
    id: `rat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    bookingId: booking.id,
    learnerId,
    learnerName: learner?.name || booking.learnerName,
    score: numericScore,
    comment: comment.trim(),
    createdAt,
  };

  const nextState = {
    ...state,
    bookings: nextStateBookings(state.bookings, bookingId, numericScore),
    skills: state.skills.map((s) =>
      s.id !== booking.skillId
        ? s
        : {
            ...s,
            ratings: [newRating, ...(s.ratings || [])],
          }
    ),
  };

  return { state: nextState, rating: newRating };
}

function nextStateBookings(bookings, bookingId, score) {
  return bookings.map((b) => (b.id !== bookingId ? b : { ...b, rated: true, ratingScore: score }));
}

/**
 * Validates and creates a new skill offer with at least one future time slot.
 */
export function createSkillOffer(
  state,
  { mentorId, title, description, category, level, durationMinutes, creditCost, slotStartTimes },
  now = new Date()
) {
  const mentor = state.members.find((m) => m.id === mentorId);
  if (!mentor) {
    throw new Error('Mentor profile not found.');
  }

  const cleanTitle = (title || '').trim();
  const cleanDescription = (description || '').trim();

  if (cleanTitle.length < 3) {
    throw new Error('Skill title must be at least 3 characters long.');
  }

  if (cleanDescription.length < 10) {
    throw new Error('Skill description must be at least 10 characters long.');
  }

  if (!SKILL_CATEGORIES.includes(category)) {
    throw new Error('Please select a valid skill category.');
  }

  if (!SKILL_LEVELS.includes(level)) {
    throw new Error('Please select a valid skill level.');
  }

  const duration = Number(durationMinutes);
  if (!SESSION_DURATIONS.includes(duration)) {
    throw new Error('Please select a valid session duration (30, 45, 60, or 90 minutes).');
  }

  const cost = Number(creditCost);
  if (!Number.isInteger(cost) || cost < MIN_CREDIT_COST || cost > MAX_CREDIT_COST) {
    throw new Error(`Credit cost must be an integer between ${MIN_CREDIT_COST} and ${MAX_CREDIT_COST}.`);
  }

  if (!Array.isArray(slotStartTimes) || slotStartTimes.length === 0) {
    throw new Error('Please add at least one available time slot.');
  }

  const nowMs = new Date(now).getTime();
  const maxWindowMs = nowMs + 7 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000;
  const parsedSlots = [];

  for (let i = 0; i < slotStartTimes.length; i += 1) {
    const startDate = new Date(slotStartTimes[i]);
    if (Number.isNaN(startDate.getTime())) {
      throw new Error('One or more time slots have an invalid date/time.');
    }
    if (startDate.getTime() <= nowMs) {
      throw new Error('All offer time slots must be in the future.');
    }
    if (startDate.getTime() > maxWindowMs) {
      throw new Error('Time slots must be scheduled within the next 7 days.');
    }
    const startTime = startDate.toISOString();
    const endTime = addMinutes(startTime, duration).toISOString();

    const overlapsOwn = parsedSlots.some((existing) =>
      intervalsOverlap(existing.startTime, existing.endTime, startTime, endTime)
    );
    if (overlapsOwn) {
      throw new Error('Time slots for the same offer cannot overlap each other.');
    }

    parsedSlots.push({
      id: `slot-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      startTime,
      endTime,
      isBooked: false,
      bookingId: null,
    });
  }

  const newSkill = {
    id: `skill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    mentorId,
    title: cleanTitle,
    description: cleanDescription,
    category,
    level,
    durationMinutes: duration,
    creditCost: cost,
    ratings: [],
    slots: parsedSlots,
  };

  const nextState = {
    ...state,
    skills: [newSkill, ...state.skills],
  };

  return { state: nextState, skill: newSkill };
}
