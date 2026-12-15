import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Lock,
  MessageSquareQuote,
  Sparkles,
  User,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { computeAverageRating, getAvailableFutureSlots } from '../components/SkillCard';
import RatingStars from '../components/RatingStars';
import { formatShortDate, formatTimeRange } from '../utils/dateUtils';
import { MAX_ACTIVE_BOOKINGS } from '../constants/skillOptions';

export default function SkillDetailsPage() {
  const { id } = useParams();
  const { skills, members, activeMember, bookings, bookSession } = useSkillSwap();

  const skill = useMemo(() => skills.find((s) => s.id === id), [skills, id]);
  const mentor = useMemo(
    () => (skill ? members.find((m) => m.id === skill.mentorId) : null),
    [members, skill]
  );

  if (!skill) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Skill Offer Not Found</h1>
        <p className="text-slate-600 mb-6">
          This skill offer may have been removed or reset.
        </p>
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const avgRating = computeAverageRating(skill.ratings);
  const availableSlots = getAvailableFutureSlots(skill.slots);
  const isOwnOffer = skill.mentorId === activeMember?.id;
  const activeLearnerBookings = bookings.filter(
    (b) => b.learnerId === activeMember?.id && b.status === 'Booked'
  );
  const insufficientCredits = (activeMember?.credits ?? 0) < skill.creditCost;
  const bookingLimitReached = activeLearnerBookings.length >= MAX_ACTIVE_BOOKINGS;

  const sortedSlots = [...skill.slots].sort(
    (a, b) => new Date(a.startTime) - new Date(b.startTime)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/marketplace"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Marketplace
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Skill Overview & Reviews */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <span className="px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold">
                {skill.category}
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                {skill.level}
              </span>
              {availableSlots.length === 0 && (
                <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
                  Fully Booked
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3 font-display">
              {skill.title}
            </h1>

            <div className="flex flex-wrap items-center gap-5 text-sm text-slate-600 mb-6">
              <RatingStars rating={avgRating} count={skill.ratings?.length || 0} size="md" />
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="w-4 h-4 text-slate-400" />
                {skill.durationMinutes} min session
              </span>
              <span className="inline-flex items-center gap-1.5 font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
                <Coins className="w-4 h-4" />
                {skill.creditCost} {skill.creditCost === 1 ? 'credit' : 'credits'}
              </span>
            </div>

            <div className="prose prose-slate max-w-none">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">
                About This Session
              </h2>
              <p className="text-slate-600 leading-relaxed">{skill.description}</p>
            </div>

            {/* Mentor Card */}
            {mentor && (
              <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${mentor.avatarColor} text-white font-bold flex items-center justify-center shrink-0`}
                  >
                    {mentor.initials}
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Peer Mentor
                    </p>
                    <p className="text-base font-bold text-slate-900">{mentor.name}</p>
                    <p className="text-xs text-slate-500">{mentor.department}</p>
                  </div>
                </div>
                <Link
                  to={`/profile/${mentor.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors self-start sm:self-center"
                >
                  <User className="w-3.5 h-3.5" />
                  View Mentor Profile
                </Link>
              </div>
            )}
          </div>

          {/* Ratings & Reviews */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2 font-display">
                <MessageSquareQuote className="w-5 h-5 text-indigo-600" />
                Learner Reviews ({skill.ratings?.length || 0})
              </h2>
              {skill.ratings?.length > 0 && (
                <span className="text-sm font-bold text-slate-700">
                  Average: {avgRating.toFixed(1)} / 5.0
                </span>
              )}
            </div>

            {!skill.ratings?.length ? (
              <p className="text-sm text-slate-500">
                No ratings yet. Be the first learner to complete and rate this session!
              </p>
            ) : (
              <div className="space-y-4">
                {skill.ratings.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">{rev.learnerName}</span>
                      <RatingStars rating={rev.score} />
                    </div>
                    {rev.comment && (
                      <p className="text-sm text-slate-600 leading-relaxed">{rev.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Slot Selection & Booking Panel */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-sm sticky top-24 space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 font-display">
                Available Time Slots
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Select an open slot over the next 7 days. Credits are deducted upon booking.
              </p>
            </div>

            {/* Guardrail Notices */}
            {isOwnOffer && (
              <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-800 text-xs font-medium flex items-start gap-2.5">
                <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  You are the mentor for this skill offer. Self-booking is disabled—manage incoming bookings on your{' '}
                  <Link to="/mentor-desk" className="underline font-bold">
                    Mentor Desk
                  </Link>
                  .
                </span>
              </div>
            )}

            {!isOwnOffer && insufficientCredits && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Insufficient credits ({activeMember?.credits} available, {skill.creditCost} required). Teach a session on Mentor Desk to earn more credits!
                </span>
              </div>
            )}

            {!isOwnOffer && bookingLimitReached && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  You already have {MAX_ACTIVE_BOOKINGS} active bookings (maximum allowed). Complete or cancel one in My Sessions before booking another.
                </span>
              </div>
            )}

            {/* Slots List */}
            <div className="space-y-3">
              {sortedSlots.map((slot) => {
                const isPast = new Date(slot.startTime).getTime() <= Date.now();
                const isSlotClosed = slot.isBooked || isPast;

                return (
                  <div
                    key={slot.id}
                    className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                      isSlotClosed
                        ? 'bg-slate-50 border-slate-200/70 opacity-75'
                        : 'bg-white border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <Calendar className="w-4 h-4 text-indigo-600" />
                        {formatShortDate(slot.startTime)}
                      </div>
                      <p className="text-xs font-medium text-slate-600 pl-6">
                        {formatTimeRange(slot.startTime, slot.endTime)}
                      </p>
                    </div>

                    {slot.isBooked ? (
                      <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-200 text-slate-600">
                        Occupied
                      </span>
                    ) : isPast ? (
                      <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-200 text-slate-500">
                        Past Slot
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={isOwnOffer}
                        onClick={() => bookSession(skill.id, slot.id)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                          isOwnOffer
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm hover:brightness-105'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Book ({skill.creditCost} cr)
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-1.5">
              <p className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                100% credit refund if cancelled 2+ hours before start time.
              </p>
              <p className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                50% credit refund (rounded down) if cancelled under 2 hours.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
