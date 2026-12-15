export const SKILL_CATEGORIES = [
  'Programming & Tech',
  'UI/UX & Design',
  'Data Science & AI',
  'Languages',
  'Music & Audio',
  'Career & Academics',
  'Productivity & Writing',
];

export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const SESSION_DURATIONS = [30, 45, 60, 90];

export const MIN_CREDIT_COST = 1;
export const MAX_CREDIT_COST = 5;
export const INITIAL_DEMO_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const FULL_REFUND_WINDOW_MS = 2 * 60 * 60 * 1000; // 2 hours
export const ROLL_NUMBER = '2601030089';

export const TRANSACTION_TYPES = {
  INITIAL_GRANT: 'Initial Grant',
  BOOKING_SPEND: 'Booking Spend',
  CANCELLATION_REFUND: 'Cancellation Refund',
  SESSION_EARNING: 'Session Earning',
};

export const BOOKING_STATUSES = {
  BOOKED: 'Booked',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};
