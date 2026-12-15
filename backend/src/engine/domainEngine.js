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
} from '../seed/seedData.js';

export class DomainError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

function intervalsOverlap(startA, endA, startB, endB) {
  const a0 = new Date(startA).getTime();
  const a1 = new Date(endA).getTime();
  const b0 = new Date(startB).getTime();
  const b1 = new Date(endB).getTime();
  return a0 < b1 && b0 < a1;
}

function applyWalletTransaction(
  state,
  { memberId, type, amount, bookingId = null, description, createdAt = new Date().toISOString() }
) {
  const idx = state.members.findIndex((m) => m.id === memberId);
  if (idx === -1) throw new DomainError('Member not found.', 404);
  const nextCredits = state.members[idx].credits + amount;
  if (nextCredits < 0) throw new DomainError('Insufficient credits.', 400);

  const tx = {
    id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    memberId,
    type,
    amount,
    bookingId,
    description,
    createdAt,
  };

  return {
    ...state,
    members: state.members.map((m, i) => (i === idx ? { ...m, credits: nextCredits } : m)),
    transactions: [tx, ...state.transactions],
  };
}

export function bookSession(state, { learnerId, skillId, slotId }, now = new Date()) {
  const learner = state.members.find((m) => m.id === learnerId);
  if (!learner) throw new DomainError('Learner not found.', 404);
  const skill = state.skills.find((s) => s.id === skillId);
  if (!skill) throw new DomainError('Skill offer not found.', 404);
  if (skill.mentorId === learnerId) {
    throw new DomainError('Mentors cannot book their own skill offers.', 400);
  }

  const slot = skill.slots.find((sl) => sl.id === slotId);
  if (!slot) throw new DomainError('Time slot not found.', 404);
  if (slot.isBooked) throw new DomainError('This time slot is already occupied.', 409);

  if (new Date(slot.startTime).getTime() <= new Date(now).getTime()) {
    throw new DomainError('Past time slots cannot be booked.', 400);
  }
  if (learner.credits < skill.creditCost) {
    throw new DomainError(
      `Insufficient credits. Need ${skill.creditCost}, have ${learner.credits}.`,
      400
    );
  }

  const activeBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === BOOKING_STATUSES.BOOKED
  );
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    throw new DomainError(`Maximum ${MAX_ACTIVE_BOOKINGS} active bookings allowed per learner.`, 400);
  }

  const overlapLearner = activeBookings.find((b) =>
    intervalsOverlap(b.startTime, b.endTime, slot.startTime, slot.endTime)
  );
  if (overlapLearner) {
    throw new DomainError(`Overlapping session with ${overlapLearner.id}.`, 409);
  }

  const overlapMentor = state.bookings.find(
    (b) =>
      b.mentorId === learnerId &&
      b.status === BOOKING_STATUSES.BOOKED &&
      intervalsOverlap(b.startTime, b.endTime, slot.startTime, slot.endTime)
  );
  if (overlapMentor) {
    throw new DomainError(`You are already mentoring ${overlapMentor.id} during this time.`, 409);
  }

  const mentor = state.members.find((m) => m.id === skill.mentorId);
  const bookingId = `BK-${state.nextBookingSequence}`;
  const createdAt = new Date(now).toISOString();

  const booking = {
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
    bookings: [booking, ...nextState.bookings],
  };

  return { state: nextState, booking };
}

export function cancelBooking(state, { bookingId, learnerId }, now = new Date()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) throw new DomainError('Booking not found.', 404);
  if (booking.learnerId !== learnerId) {
    throw new DomainError('Only the learner who booked can cancel.', 403);
  }
  if (booking.status === BOOKING_STATUSES.COMPLETED) {
    throw new DomainError('Completed sessions cannot be cancelled.', 400);
  }
  if (booking.status === BOOKING_STATUSES.CANCELLED) {
    throw new DomainError('Booking is already cancelled.', 400);
  }

  const msUntilStart = new Date(booking.startTime).getTime() - new Date(now).getTime();
  const isFull = msUntilStart >= FULL_REFUND_WINDOW_MS;
  const refundAmount = isFull ? booking.credits : Math.floor(booking.credits * 0.5);
  const percentage = isFull ? 100 : 50;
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
        : { ...b, status: BOOKING_STATUSES.CANCELLED, cancelledAt, refundAmount }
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

export function completeBooking(state, { bookingId, mentorId }, now = new Date()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) throw new DomainError('Booking not found.', 404);
  if (booking.mentorId !== mentorId) {
    throw new DomainError('Only the mentor can complete this session.', 403);
  }
  if (booking.status === BOOKING_STATUSES.CANCELLED) {
    throw new DomainError('Cancelled sessions cannot be completed.', 400);
  }
  if (booking.status === BOOKING_STATUSES.COMPLETED || booking.earnedCredited) {
    throw new DomainError('Session already completed and credited.', 409);
  }
  if (new Date(now).getTime() < new Date(booking.startTime).getTime()) {
    throw new DomainError('Cannot complete session before its start time.', 400);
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
        : { ...b, status: BOOKING_STATUSES.COMPLETED, earnedCredited: true, completedAt }
    ),
  };

  return { state: nextState, creditsEarned: booking.credits };
}

export function rateBooking(state, { bookingId, learnerId, score, comment = '' }, now = new Date()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) throw new DomainError('Booking not found.', 404);
  if (booking.learnerId !== learnerId) {
    throw new DomainError('Only the learner can rate this session.', 403);
  }
  if (booking.status !== BOOKING_STATUSES.COMPLETED) {
    throw new DomainError('Only completed sessions can be rated.', 400);
  }
  if (booking.rated) throw new DomainError('Session already rated.', 409);

  const numericScore = Number(score);
  if (!Number.isInteger(numericScore) || numericScore < 1 || numericScore > 5) {
    throw new DomainError('Rating must be an integer between 1 and 5.', 400);
  }

  const learner = state.members.find((m) => m.id === learnerId);
  const rating = {
    id: `rat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    bookingId: booking.id,
    learnerId,
    learnerName: learner?.name || booking.learnerName,
    score: numericScore,
    comment: (comment || '').trim(),
    createdAt: new Date(now).toISOString(),
  };

  const nextState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id !== bookingId ? b : { ...b, rated: true, ratingScore: numericScore }
    ),
    skills: state.skills.map((s) =>
      s.id !== booking.skillId ? s : { ...s, ratings: [rating, ...(s.ratings || [])] }
    ),
  };

  return { state: nextState, rating };
}

export function createSkillOffer(
  state,
  { mentorId, title, description, category, level, durationMinutes, creditCost, slotStartTimes },
  now = new Date()
) {
  const mentor = state.members.find((m) => m.id === mentorId);
  if (!mentor) throw new DomainError('Mentor not found.', 404);

  const cleanTitle = (title || '').trim();
  const cleanDesc = (description || '').trim();
  if (cleanTitle.length < 3) throw new DomainError('Title must be at least 3 characters.', 400);
  if (cleanDesc.length < 10) throw new DomainError('Description must be at least 10 characters.', 400);
  if (!SKILL_CATEGORIES.includes(category)) throw new DomainError('Invalid category.', 400);
  if (!SKILL_LEVELS.includes(level)) throw new DomainError('Invalid skill level.', 400);

  const duration = Number(durationMinutes);
  if (!SESSION_DURATIONS.includes(duration)) throw new DomainError('Invalid session duration.', 400);

  const cost = Number(creditCost);
  if (!Number.isInteger(cost) || cost < MIN_CREDIT_COST || cost > MAX_CREDIT_COST) {
    throw new DomainError(`Credit cost must be between ${MIN_CREDIT_COST} and ${MAX_CREDIT_COST}.`, 400);
  }

  if (!Array.isArray(slotStartTimes) || slotStartTimes.length === 0) {
    throw new DomainError('At least one time slot is required.', 400);
  }

  const nowMs = new Date(now).getTime();
  const maxWindowMs = nowMs + 7 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000;
  const slots = [];

  for (let i = 0; i < slotStartTimes.length; i += 1) {
    const startDate = new Date(slotStartTimes[i]);
    if (Number.isNaN(startDate.getTime()) || startDate.getTime() <= nowMs) {
      throw new DomainError('All slots must be valid future times.', 400);
    }
    if (startDate.getTime() > maxWindowMs) {
      throw new DomainError('Slots must be within the next 7 days.', 400);
    }
    const startTime = startDate.toISOString();
    const endTime = new Date(startDate.getTime() + duration * 60000).toISOString();
    if (slots.some((sl) => intervalsOverlap(sl.startTime, sl.endTime, startTime, endTime))) {
      throw new DomainError('Offer slots cannot overlap each other.', 400);
    }
    slots.push({
      id: `slot-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      startTime,
      endTime,
      isBooked: false,
      bookingId: null,
    });
  }

  const skill = {
    id: `skill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    mentorId,
    title: cleanTitle,
    description: cleanDesc,
    category,
    level,
    durationMinutes: duration,
    creditCost: cost,
    ratings: [],
    slots,
  };

  return {
    state: { ...state, skills: [skill, ...state.skills] },
    skill,
  };
}
