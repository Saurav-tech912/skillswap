import { Link } from 'react-router-dom';
import { Calendar, Clock, Coins, Sparkles, UserCheck } from 'lucide-react';
import RatingStars from './RatingStars';
import { computeAverageRating, getAvailableFutureSlots } from '../engine/skillswapEngine';

const LEVEL_STYLES = {
  Beginner: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Intermediate: 'bg-amber-50 text-amber-700 border-amber-200',
  Advanced: 'bg-purple-50 text-purple-700 border-purple-200',
};

export { computeAverageRating, getAvailableFutureSlots };

export default function SkillCard({ skill, mentorName, isOwnOffer = false }) {
  const availableSlots = getAvailableFutureSlots(skill.slots);
  const avgRating = computeAverageRating(skill.ratings);
  const isFullyBooked = availableSlots.length === 0;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-xl hover:shadow-indigo-500/5 hover:border-indigo-200 transition-all duration-200 flex flex-col justify-between">
      <div>
        {/* Top Metadata Row */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700">
            {skill.category}
          </span>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
              LEVEL_STYLES[skill.level] || LEVEL_STYLES.Beginner
            }`}
          >
            {skill.level}
          </span>
        </div>

        {/* Title & Mentor */}
        <Link to={`/skills/${skill.id}`} className="block group-hover:text-indigo-600 transition-colors">
          <h3 className="text-lg font-bold text-slate-900 leading-snug mb-1.5 line-clamp-2">
            {skill.title}
          </h3>
        </Link>

        <div className="flex items-center justify-between gap-2 mb-3">
          <p className="text-sm text-slate-600 font-medium inline-flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold inline-flex items-center justify-center">
              {mentorName?.slice(0, 2).toUpperCase()}
            </span>
            {mentorName}
          </p>
          {isOwnOffer && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200">
              <UserCheck className="w-3 h-3" />
              Your Offer
            </span>
          )}
        </div>

        <p className="text-sm text-slate-500 line-clamp-2 mb-4 leading-relaxed">
          {skill.description}
        </p>
      </div>

      <div className="space-y-4 pt-3 border-t border-slate-100">
        {/* Rating & Slot Availability */}
        <div className="flex items-center justify-between gap-2">
          <RatingStars rating={avgRating} count={skill.ratings?.length || 0} />
          {isFullyBooked ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
              Fully Booked
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <Calendar className="w-3.5 h-3.5" />
              {availableSlots.length} {availableSlots.length === 1 ? 'slot' : 'slots'}
            </span>
          )}
        </div>

        {/* Duration, Cost & Action */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {skill.durationMinutes} min
            </span>
            <span className="inline-flex items-center gap-1 text-indigo-700 bg-indigo-50 px-2 py-1 rounded-lg">
              <Coins className="w-3.5 h-3.5" />
              {skill.creditCost} {skill.creditCost === 1 ? 'credit' : 'credits'}
            </span>
          </div>

          <Link
            to={`/skills/${skill.id}`}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              isOwnOffer
                ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                : isFullyBooked
                ? 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm shadow-indigo-500/20 hover:shadow-md hover:brightness-105'
            }`}
          >
            {isOwnOffer ? 'Manage' : isFullyBooked ? 'View Slots' : 'Book Session'}
            {!isOwnOffer && !isFullyBooked && <Sparkles className="w-3.5 h-3.5" />}
          </Link>
        </div>
      </div>
    </div>
  );
}
