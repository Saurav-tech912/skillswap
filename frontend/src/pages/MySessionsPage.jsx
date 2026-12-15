import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CalendarCheck,
  Clock,
  Coins,
  Compass,
  Star,
  User,
  XCircle,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { calculateRefundAmount } from '../engine/skillswapEngine';
import { BOOKING_STATUSES } from '../constants/skillOptions';
import { formatShortDate, formatTimeRange } from '../utils/dateUtils';
import StatusBadge from '../components/StatusBadge';
import RatingStars from '../components/RatingStars';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';

export default function MySessionsPage() {
  const { activeMember, bookings, cancelBooking, rateBooking } = useSkillSwap();
  const [statusFilter, setStatusFilter] = useState('All');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [ratingTarget, setRatingTarget] = useState(null);
  const [ratingScore, setRatingScore] = useState(5);
  const [ratingComment, setRatingComment] = useState('');

  const myBookings = useMemo(() => {
    return bookings
      .filter((b) => b.learnerId === activeMember?.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [bookings, activeMember]);

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return myBookings;
    return myBookings.filter((b) => b.status === statusFilter);
  }, [myBookings, statusFilter]);

  const counts = useMemo(() => {
    return {
      All: myBookings.length,
      Booked: myBookings.filter((b) => b.status === BOOKING_STATUSES.BOOKED).length,
      Completed: myBookings.filter((b) => b.status === BOOKING_STATUSES.COMPLETED).length,
      Cancelled: myBookings.filter((b) => b.status === BOOKING_STATUSES.CANCELLED).length,
    };
  }, [myBookings]);

  const refundPreview = cancelTarget ? calculateRefundAmount(cancelTarget) : null;

  const handleOpenRating = (booking) => {
    setRatingTarget(booking);
    setRatingScore(5);
    setRatingComment('');
  };

  const handleSubmitRating = async (e) => {
    e.preventDefault();
    if (!ratingTarget) return;
    const res = await rateBooking(ratingTarget.id, ratingScore, ratingComment);
    if (res?.ok) {
      setRatingTarget(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-indigo-600">
            <CalendarCheck className="w-3.5 h-3.5" />
            Learner Schedule
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1 font-display">
            My Sessions
          </h1>
          <p className="text-slate-600 mt-1">
            Manage upcoming bookings, cancellations, and mentor ratings for{' '}
            <span className="font-semibold text-slate-800">{activeMember?.name}</span> ({counts.Booked}/3 active bookings).
          </p>
        </div>

        <Link
          to="/marketplace"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 shadow-sm hover:brightness-105 transition-all self-start sm:self-auto"
        >
          <Compass className="w-4 h-4" />
          Book Another Skill
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {['All', BOOKING_STATUSES.BOOKED, BOOKING_STATUSES.COMPLETED, BOOKING_STATUSES.CANCELLED].map(
          (tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                statusFilter === tab
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300'
              }`}
            >
              {tab} ({counts[tab]})
            </button>
          )
        )}
      </div>

      {/* Sessions List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title={
            statusFilter === 'All'
              ? 'You have no booked sessions yet'
              : `No ${statusFilter.toLowerCase()} sessions`
          }
          description="Explore the SkillSwap Marketplace to book a 1-on-1 peer session using your time credits."
          action={
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700"
            >
              Browse Marketplace
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((booking) => {
            const isBooked = booking.status === BOOKING_STATUSES.BOOKED;
            const isCompleted = booking.status === BOOKING_STATUSES.COMPLETED;

            return (
              <div
                key={booking.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs hover:border-indigo-200 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-mono text-xs font-bold">
                      {booking.id}
                    </span>
                    <StatusBadge status={booking.status} />
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold">
                      <Coins className="w-3.5 h-3.5" />
                      {booking.credits} {booking.credits === 1 ? 'credit' : 'credits'}
                    </span>
                    {booking.status === BOOKING_STATUSES.CANCELLED &&
                      typeof booking.refundAmount === 'number' && (
                        <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                          Refunded {booking.refundAmount} cr
                        </span>
                      )}
                  </div>

                  <Link
                    to={`/skills/${booking.skillId}`}
                    className="block text-lg font-extrabold text-slate-900 hover:text-indigo-600 transition-colors font-display"
                  >
                    {booking.skillTitle}
                  </Link>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <User className="w-4 h-4 text-slate-400" />
                      Mentor:{' '}
                      <Link
                        to={`/profile/${booking.mentorId}`}
                        className="font-semibold text-slate-800 hover:text-indigo-600"
                      >
                        {booking.mentorName}
                      </Link>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      {formatShortDate(booking.startTime)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-slate-400" />
                      {formatTimeRange(booking.startTime, booking.endTime)}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {isBooked && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(booking)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
                    >
                      <XCircle className="w-4 h-4" />
                      Cancel Session
                    </button>
                  )}

                  {isCompleted && !booking.rated && (
                    <button
                      type="button"
                      onClick={() => handleOpenRating(booking)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 shadow-sm hover:brightness-105 transition-all"
                    >
                      <Star className="w-4 h-4" />
                      Rate Mentor
                    </button>
                  )}

                  {isCompleted && booking.rated && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200">
                      <span className="text-xs font-bold text-amber-800">Rated:</span>
                      <RatingStars rating={booking.ratingScore || 5} />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <ConfirmModal
        open={Boolean(cancelTarget)}
        title={`Cancel ${cancelTarget?.id}?`}
        message={
          cancelTarget && refundPreview
            ? `You are cancelling "${cancelTarget.skillTitle}". Under SkillSwap policy (${
                refundPreview.isFullRefund ? '2+ hours before start' : 'less than 2 hours before start'
              }), you will receive a ${refundPreview.percentage}% refund (${refundPreview.refundAmount} credit${
                refundPreview.refundAmount === 1 ? '' : 's'
              }), and the time slot will reopen immediately.`
            : ''
        }
        confirmLabel="Confirm Cancellation"
        cancelLabel="Keep Session"
        variant="danger"
        onConfirm={() => {
          if (cancelTarget) cancelBooking(cancelTarget.id);
        }}
        onClose={() => setCancelTarget(null)}
      />

      {/* Rating Modal */}
      {ratingTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSubmitRating}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-5"
          >
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 font-display">
                Rate Your Session
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                {ratingTarget.skillTitle} with{' '}
                <span className="font-semibold text-slate-700">{ratingTarget.mentorName}</span>
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Star Rating (1–5)
              </label>
              <RatingStars
                rating={ratingScore}
                interactive
                onChange={setRatingScore}
                size="lg"
              />
            </div>

            <div>
              <label
                htmlFor="rating-comment"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2"
              >
                Optional Feedback
              </label>
              <textarea
                id="rating-comment"
                rows={3}
                value={ratingComment}
                onChange={(e) => setRatingComment(e.target.value)}
                placeholder="Share what helped you most in this session..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRatingTarget(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 shadow-sm hover:brightness-105"
              >
                Submit Rating
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
