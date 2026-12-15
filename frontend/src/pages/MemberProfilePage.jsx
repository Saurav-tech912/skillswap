import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CalendarCheck,
  Coins,
  GraduationCap,
  Sparkles,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import SkillCard, { computeAverageRating } from '../components/SkillCard';
import RatingStars from '../components/RatingStars';
import EmptyState from '../components/EmptyState';

export default function MemberProfilePage() {
  const { memberId } = useParams();
  const { members, activeMember, skills, bookings, switchMember } = useSkillSwap();

  const member = useMemo(() => {
    if (memberId) {
      return members.find((m) => m.id === memberId) || activeMember;
    }
    return activeMember;
  }, [memberId, members, activeMember]);

  const isCurrentUser = member?.id === activeMember?.id;

  const memberOffers = useMemo(
    () => skills.filter((s) => s.mentorId === member?.id),
    [skills, member]
  );

  const memberRatings = useMemo(
    () => memberOffers.flatMap((s) => s.ratings || []),
    [memberOffers]
  );

  const avgMentorRating = computeAverageRating(memberRatings);

  const taughtCompleted = useMemo(
    () => bookings.filter((b) => b.mentorId === member?.id && b.status === 'Completed').length,
    [bookings, member]
  );

  const learnedCount = useMemo(
    () => bookings.filter((b) => b.learnerId === member?.id && b.status !== 'Cancelled').length,
    [bookings, member]
  );

  if (!member) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Member Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div
              className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${member.avatarColor} text-white text-2xl font-extrabold flex items-center justify-center shadow-lg shrink-0`}
            >
              {member.initials}
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
                  {member.name}
                </h1>
                {isCurrentUser && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    <UserCheck className="w-3.5 h-3.5" />
                    Active Demo Member
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-indigo-600">{member.department}</p>
              <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">{member.bio}</p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {member.skillsSummary?.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            {!isCurrentUser ? (
              <button
                type="button"
                onClick={() => switchMember(member.id)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 shadow-sm hover:brightness-105 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                Switch to {member.name.split(' ')[0]}
              </button>
            ) : (
              <>
                <Link
                  to="/wallet"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors"
                >
                  <Wallet className="w-4 h-4" />
                  Wallet
                </Link>
                <Link
                  to="/mentor-desk"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
                >
                  <GraduationCap className="w-4 h-4" />
                  Mentor Desk
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-100">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
              <Coins className="w-4 h-4 text-indigo-600" />
              Credit Balance
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{member.credits} cr</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
              <BookOpen className="w-4 h-4 text-purple-600" />
              Skill Offers
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{memberOffers.length}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
              <Award className="w-4 h-4 text-amber-500" />
              Mentor Rating
            </div>
            <div className="pt-1">
              <RatingStars rating={avgMentorRating} count={memberRatings.length} size="md" />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
              <CalendarCheck className="w-4 h-4 text-emerald-600" />
              Sessions (Taught / Learned)
            </div>
            <p className="text-2xl font-extrabold text-slate-900">
              {taughtCompleted} <span className="text-slate-400 font-normal">/</span> {learnedCount}
            </p>
          </div>
        </div>
      </div>

      {/* Directory of all Demo Members */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
          Switch or Inspect Demo Members
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {members.map((m) => {
            const selected = m.id === member.id;
            return (
              <Link
                key={m.id}
                to={`/profile/${m.id}`}
                className={`p-3 rounded-xl border text-left transition-all ${
                  selected
                    ? 'border-indigo-500 bg-indigo-50/70 shadow-xs'
                    : 'border-slate-200 hover:border-indigo-300 bg-white'
                }`}
              >
                <div className="flex items-center gap-2.5 mb-1.5">
                  <span
                    className={`w-7 h-7 rounded-lg bg-gradient-to-br ${m.avatarColor} text-white text-xs font-bold flex items-center justify-center shrink-0`}
                  >
                    {m.initials}
                  </span>
                  <span className="text-xs font-bold text-slate-900 truncate">{m.name}</span>
                </div>
                <p className="text-[11px] text-slate-500">{m.credits} credits</p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Skills Offered by Member */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 mb-5 font-display">
          Skills Taught by {member.name}
        </h2>
        {memberOffers.length === 0 ? (
          <EmptyState
            icon={GraduationCap}
            title="No skill offers published yet"
            description="Visit Mentor Desk to publish a new skill offer and start earning time credits."
            action={
              isCurrentUser && (
                <Link
                  to="/mentor-desk"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  Create Skill Offer
                </Link>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {memberOffers.map((skill) => (
              <SkillCard
                key={skill.id}
                skill={skill}
                mentorName={member.name}
                isOwnOffer={skill.mentorId === activeMember?.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
