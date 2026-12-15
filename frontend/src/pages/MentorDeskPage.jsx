import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpDown,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  GraduationCap,
  Plus,
  PlusCircle,
  Trash2,
  User,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useSkillSwap } from '../context/SkillSwapContext';
import {
  BOOKING_STATUSES,
  MAX_CREDIT_COST,
  MIN_CREDIT_COST,
  SESSION_DURATIONS,
  SKILL_CATEGORIES,
  SKILL_LEVELS,
} from '../constants/skillOptions';
import {
  addMinutes,
  formatShortDate,
  formatTimeRange,
  intervalsOverlap,
  toLocalDateInputValue,
} from '../utils/dateUtils';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import { getAvailableFutureSlots } from '../components/SkillCard';

export default function MentorDeskPage() {
  const { activeMember, skills, bookings, createSkillOffer, completeBooking } = useSkillSwap();

  // Create Offer Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(SKILL_CATEGORIES[0]);
  const [level, setLevel] = useState(SKILL_LEVELS[0]);
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [creditCost, setCreditCost] = useState(2);

  // Slot builder state
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const [slotDate, setSlotDate] = useState(toLocalDateInputValue(tomorrow));
  const [slotTime, setSlotTime] = useState('16:00');
  const [stagedSlots, setStagedSlots] = useState([]);

  // Bookings sort order
  const [sortOrder, setSortOrder] = useState('asc');

  const myOffers = useMemo(
    () => skills.filter((s) => s.mentorId === activeMember?.id),
    [skills, activeMember]
  );

  const receivedBookings = useMemo(() => {
    const list = bookings.filter((b) => b.mentorId === activeMember?.id);
    return [...list].sort((a, b) => {
      const diff = new Date(a.startTime) - new Date(b.startTime);
      return sortOrder === 'asc' ? diff : -diff;
    });
  }, [bookings, activeMember, sortOrder]);

  const handleAddSlot = () => {
    if (!slotDate || !slotTime) {
      toast.error('Please pick both a date and start time.');
      return;
    }
    const startDate = new Date(`${slotDate}T${slotTime}`);
    const nowMs = Date.now();
    const maxWindowMs = nowMs + 7 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000;
    if (Number.isNaN(startDate.getTime()) || startDate.getTime() <= nowMs) {
      toast.error('Time slot must be in the future.');
      return;
    }
    if (startDate.getTime() > maxWindowMs) {
      toast.error('Time slots must be scheduled within the next 7 days.');
      return;
    }
    const iso = startDate.toISOString();
    const endIso = addMinutes(iso, Number(durationMinutes)).toISOString();
    const overlaps = stagedSlots.some((existingIso) => {
      const existingEnd = addMinutes(existingIso, Number(durationMinutes)).toISOString();
      return intervalsOverlap(existingIso, existingEnd, iso, endIso);
    });
    if (overlaps) {
      toast.error('This slot overlaps with an already added slot.');
      return;
    }
    setStagedSlots((prev) => [...prev, iso].sort((a, b) => new Date(a) - new Date(b)));
  };

  const handleRemoveSlot = (iso) => {
    setStagedSlots((prev) => prev.filter((item) => item !== iso));
  };

  const handleSubmitOffer = async (e) => {
    e.preventDefault();
    const res = await createSkillOffer({
      title,
      description,
      category,
      level,
      durationMinutes: Number(durationMinutes),
      creditCost: Number(creditCost),
      slotStartTimes: stagedSlots,
    });
    if (res?.ok) {
      setTitle('');
      setDescription('');
      setStagedSlots([]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-purple-600">
          <GraduationCap className="w-3.5 h-3.5" />
          Mentor Workspace
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1 font-display">
          Mentor Desk
        </h1>
        <p className="text-slate-600 mt-1">
          Publish skill offers, schedule upcoming time slots, and mark completed sessions to earn credits as{' '}
          <span className="font-semibold text-slate-800">{activeMember?.name}</span>.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Create New Skill Offer */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleSubmitOffer}
            className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-5"
          >
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <PlusCircle className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-extrabold text-slate-900 font-display">
                Create New Skill Offer
              </h2>
            </div>

            <div>
              <label htmlFor="offer-title" className="block text-xs font-bold text-slate-700 mb-1.5">
                Skill Title
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Next.js App Router & Server Actions"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="offer-desc" className="block text-xs font-bold text-slate-700 mb-1.5">
                Description
              </label>
              <textarea
                id="offer-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain what learners will practice or build during the session..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="offer-cat" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Category
                </label>
                <select
                  id="offer-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="offer-level" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Skill Level
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {SKILL_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="offer-dur" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Duration
                </label>
                <select
                  id="offer-dur"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {SESSION_DURATIONS.map((d) => (
                    <option key={d} value={d}>
                      {d} minutes
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="offer-cost" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Credit Cost ({MIN_CREDIT_COST}–{MAX_CREDIT_COST})
                </label>
                <input
                  id="offer-cost"
                  type="number"
                  min={MIN_CREDIT_COST}
                  max={MAX_CREDIT_COST}
                  value={creditCost}
                  onChange={(e) => setCreditCost(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Available Time Slots Builder */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">
                  Available Time Slots (next 7 days)
                </span>
                <span className="text-[11px] font-semibold text-indigo-600">
                  {stagedSlots.length} added
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="date"
                  value={slotDate}
                  onChange={(e) => setSlotDate(e.target.value)}
                  aria-label="Slot date"
                  className="sm:col-span-6 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <input
                  type="time"
                  value={slotTime}
                  onChange={(e) => setSlotTime(e.target.value)}
                  aria-label="Slot start time"
                  className="sm:col-span-4 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>

              {stagedSlots.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {stagedSlots.map((iso) => {
                    const endIso = new Date(
                      new Date(iso).getTime() + Number(durationMinutes) * 60000
                    ).toISOString();
                    return (
                      <div
                        key={iso}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                      >
                        <span className="font-medium text-slate-700">
                          {formatShortDate(iso)} • {formatTimeRange(iso, endIso)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSlot(iso)}
                          aria-label="Remove slot"
                          className="text-rose-500 hover:text-rose-700 p-0.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 shadow-md shadow-indigo-500/20 hover:brightness-105 transition-all"
            >
              Publish Skill Offer
            </button>
          </form>
        </div>

        {/* Right: Bookings Received + My Published Offers */}
        <div className="lg:col-span-7 space-y-8">
          {/* Bookings Received */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 font-display">
                  Bookings Received ({receivedBookings.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Mark sessions Completed after their start time to receive time credits.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSortOrder((s) => (s === 'asc' ? 'desc' : 'asc'))}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:border-indigo-300 self-start sm:self-auto"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-indigo-600" />
                Start Time: {sortOrder === 'asc' ? 'Earliest First' : 'Latest First'}
              </button>
            </div>

            {receivedBookings.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No bookings received yet"
                description="Once learners book one of your skill slots, they will appear here sorted by start time."
              />
            ) : (
              <div className="space-y-3">
                {receivedBookings.map((b) => {
                  const isBooked = b.status === BOOKING_STATUSES.BOOKED;
                  const hasStarted = Date.now() >= new Date(b.startTime).getTime();

                  return (
                    <div
                      key={b.id}
                      className="p-4 rounded-2xl border border-slate-200/80 hover:border-indigo-200 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-xs font-bold">
                            {b.id}
                          </span>
                          <StatusBadge status={b.status} />
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                            <Coins className="w-3 h-3" />+{b.credits} cr
                          </span>
                        </div>

                        <p className="text-sm font-bold text-slate-900">{b.skillTitle}</p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            Learner: <strong className="text-slate-800">{b.learnerName}</strong>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {formatShortDate(b.startTime)} • {formatTimeRange(b.startTime, b.endTime)}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {isBooked ? (
                          <button
                            type="button"
                            onClick={() => completeBooking(b.id)}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                              hasStarted
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Mark Completed
                          </button>
                        ) : b.status === BOOKING_STATUSES.COMPLETED ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                            <CheckCircle2 className="w-4 h-4" />
                            Credited (+{b.credits})
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-slate-400">Cancelled</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* My Published Offers */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 font-display">
              Your Published Offers ({myOffers.length})
            </h2>

            {myOffers.length === 0 ? (
              <p className="text-sm text-slate-500">
                You haven&apos;t published any skill offers yet. Use the form to create your first one!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {myOffers.map((offer) => {
                  const openCount = getAvailableFutureSlots(offer.slots).length;
                  return (
                    <Link
                      key={offer.id}
                      to={`/skills/${offer.id}`}
                      className="p-4 rounded-2xl border border-slate-200 hover:border-indigo-300 transition-all block"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[11px] font-bold text-indigo-600">
                          {offer.category}
                        </span>
                        <span className="text-xs font-bold text-slate-700">
                          {offer.creditCost} cr
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 line-clamp-1 mb-2">
                        {offer.title}
                      </h3>
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>{offer.durationMinutes} min</span>
                        <span
                          className={
                            openCount === 0
                              ? 'text-rose-600 font-semibold'
                              : 'text-emerald-600 font-semibold'
                          }
                        >
                          {openCount} open / {offer.slots.length} total slots
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
