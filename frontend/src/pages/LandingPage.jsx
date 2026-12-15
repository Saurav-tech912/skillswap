import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Coins,
  Compass,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { ROLL_NUMBER } from '../constants/skillOptions';
import SkillCard from '../components/SkillCard';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Start with 10 Time Credits',
    description:
      'Every student joins with 10 free time credits—no credit cards or cash needed. Your time and knowledge are the currency.',
    icon: Coins,
  },
  {
    step: '02',
    title: 'Book 1-on-1 Peer Sessions',
    description:
      'Browse student mentors across coding, design, data, languages, and career prep. Pick a slot over the next 7 days.',
    icon: CalendarClock,
  },
  {
    step: '03',
    title: 'Teach to Earn & Rate Mentors',
    description:
      'Publish your own skill offers on Mentor Desk, complete sessions to earn credits into your wallet ledger, and rate mentors.',
    icon: GraduationCap,
  },
];

const BENEFITS = [
  {
    title: 'Zero Money Barrier',
    description: 'Students exchange expertise equitably using time credits instead of expensive tutoring fees.',
    icon: ShieldCheck,
  },
  {
    title: 'Transparent Credit Ledger',
    description: 'Every booking spend, cancellation refund, and teaching earning is permanently recorded.',
    icon: BookOpen,
  },
  {
    title: 'Fair Cancellation Protection',
    description: 'Cancel 2+ hours early for a 100% refund, or receive a 50% credit refund within 2 hours.',
    icon: CheckCircle2,
  },
  {
    title: 'Verified Peer Ratings',
    description: 'Learners rate completed sessions from 1 to 5 stars, surfacing the highest-impact student mentors.',
    icon: Award,
  },
];

export default function LandingPage() {
  const { skills, members, bookings, activeMember } = useSkillSwap();

  const memberMap = Object.fromEntries(members.map((m) => [m.id, m]));
  const featuredSkills = skills.slice(0, 3);
  const totalSlots = skills.reduce(
    (acc, s) => acc + s.slots.filter((sl) => !sl.isBooked && new Date(sl.startTime) > new Date()).length,
    0
  );
  const completedCount = bookings.filter((b) => b.status === 'Completed').length + 24;

  const stats = [
    { label: 'Active Skill Offers', value: `${skills.length}+`, icon: BookOpen },
    { label: 'Peer Mentors', value: `${members.length}`, icon: Users },
    { label: 'Open Time Slots', value: `${totalSlots}`, icon: CalendarClock },
    { label: 'Sessions Exchanged', value: `${completedCount}+`, icon: Sparkles },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/80 via-white to-slate-50 border-b border-slate-200/70">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-purple-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-200/40 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl mx-auto text-center">
            {/* Prominent Roll Number Badge */}
            <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-full bg-white border border-indigo-200 shadow-sm mb-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
                <Sparkles className="w-3.5 h-3.5" />
                Student Roll Number:
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-extrabold tracking-wide font-mono">
                {ROLL_NUMBER}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1] mb-6 font-display">
              Teach What You Know.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600">
                Learn What You Love.
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-600 leading-relaxed mb-8 max-w-2xl mx-auto">
              SkillSwap is a peer-to-peer student skill exchange where knowledge flows through time
              credits instead of money. Share your strengths as a mentor, earn credits for every
              session taught, and invest them into learning new skills from fellow students.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/marketplace"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl text-base font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:brightness-105 transition-all"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/marketplace"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl text-base font-bold text-slate-700 bg-white border border-slate-200 hover:border-indigo-300 hover:text-indigo-700 shadow-xs transition-all"
              >
                <Compass className="w-4 h-4 text-indigo-600" />
                Explore Skills
              </Link>
            </div>

            <p className="mt-5 text-xs font-medium text-slate-500">
              Currently exploring as <span className="font-bold text-slate-700">{activeMember?.name}</span>{' '}
              ({activeMember?.credits} time credits available) — switch demo members anytime in the top bar.
            </p>
          </div>
        </div>
      </section>

      {/* Platform Statistics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-900 font-display">{value}</p>
                <p className="text-xs font-medium text-slate-500">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            How SkillSwap Works
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2 mb-3 font-display">
            A Fair Time-Credit Economy for Students
          </h2>
          <p className="text-slate-600">
            No fees, no subscriptions—just structured 1-on-1 peer mentoring backed by a transparent credit ledger.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HOW_IT_WORKS.map(({ step, title, description, icon: Icon }) => (
            <div
              key={step}
              className="bg-white rounded-2xl border border-slate-200/80 p-7 shadow-xs hover:shadow-lg transition-shadow relative overflow-hidden"
            >
              <span className="absolute top-4 right-5 text-4xl font-black text-slate-100 select-none font-display">
                {step}
              </span>
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center mb-5 shadow-md shadow-indigo-500/20">
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Skills */}
      <section className="bg-white border-y border-slate-200/80 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-purple-600">
                Featured Skills
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-1 font-display">
                Popular Peer Sessions This Week
              </h2>
            </div>
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700"
            >
              Browse all {skills.length} skills
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredSkills.map((skill) => (
              <SkillCard
                key={skill.id}
                skill={skill}
                mentorName={memberMap[skill.mentorId]?.name || 'Peer Mentor'}
                isOwnOffer={skill.mentorId === activeMember?.id}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Why Students Love SkillSwap
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-display">
              Built Around Trust, Clarity, and Mutual Growth
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Every session booking, overlap check, cancellation refund, and mentor payout is governed
              by clear rules so both learners and mentors can focus on learning.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/mentor-desk"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
              >
                Become a Mentor
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/wallet"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-slate-700 bg-white border border-slate-200 hover:border-indigo-300 transition-colors"
              >
                Inspect Credit Ledger
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {BENEFITS.map(({ title, description, icon: Icon }) => (
              <div
                key={title}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:border-indigo-200 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-1.5">{title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
