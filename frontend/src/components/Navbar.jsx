import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  CalendarCheck,
  ChevronDown,
  Coins,
  Compass,
  GraduationCap,
  Menu,
  RotateCcw,
  User,
  Wallet,
  X,
} from 'lucide-react';
import SkillSwapLogo from './SkillSwapLogo';
import ConfirmModal from './ConfirmModal';
import { useSkillSwap } from '../context/SkillSwapContext';

const NAV_LINKS = [
  { to: '/marketplace', label: 'Marketplace', icon: Compass },
  { to: '/sessions', label: 'My Sessions', icon: CalendarCheck },
  { to: '/mentor-desk', label: 'Mentor Desk', icon: GraduationCap },
  { to: '/wallet', label: 'Credit Wallet', icon: Wallet },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function Navbar() {
  const { activeMember, members, switchMember, resetDemo } = useSkillSwap();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [memberMenuOpen, setMemberMenuOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 glass-nav border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="shrink-0 focus:outline-none">
            <SkillSwapLogo />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {NAV_LINKS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right Controls: Wallet Badge + Demo Member Switcher + Reset */}
          <div className="flex items-center gap-2.5">
            <Link
              to="/wallet"
              title="View Credit Wallet"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200/80 text-indigo-700 hover:border-indigo-300 transition-colors"
            >
              <Coins className="w-4 h-4 text-indigo-600" />
              <span className="text-sm font-bold">{activeMember?.credits ?? 0}</span>
              <span className="hidden sm:inline text-xs font-medium text-indigo-600">credits</span>
            </Link>

            {/* Demo Member Switcher Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMemberMenuOpen((v) => !v)}
                aria-expanded={memberMenuOpen}
                aria-label="Switch demo member"
                className="inline-flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 shadow-xs transition-all text-left"
              >
                <span
                  className={`w-7 h-7 rounded-lg bg-gradient-to-br ${
                    activeMember?.avatarColor || 'from-indigo-600 to-purple-600'
                  } text-white text-xs font-bold flex items-center justify-center shrink-0`}
                >
                  {activeMember?.initials}
                </span>
                <span className="hidden sm:block max-w-[120px] truncate text-sm font-semibold text-slate-800">
                  {activeMember?.name}
                </span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              {memberMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setMemberMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl z-40 py-2 overflow-hidden">
                    <div className="px-3.5 py-2 border-b border-slate-100">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Switch Demo Member
                      </p>
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
                      {members.map((member) => {
                        const isCurrent = member.id === activeMember?.id;
                        return (
                          <button
                            key={member.id}
                            type="button"
                            onClick={() => {
                              switchMember(member.id);
                              setMemberMenuOpen(false);
                            }}
                            className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors ${
                              isCurrent ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`w-8 h-8 rounded-lg bg-gradient-to-br ${member.avatarColor} text-white text-xs font-bold flex items-center justify-center shrink-0`}
                              >
                                {member.initials}
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-900 truncate">
                                  {member.name}
                                </p>
                                <p className="text-xs text-slate-500 truncate">{member.department}</p>
                              </div>
                            </div>
                            <span className="shrink-0 text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                              {member.credits} cr
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Reset Demo Button */}
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              title="Reset Demo Data"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 hover:text-slate-900 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo
            </button>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle mobile menu"
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
            {NAV_LINKS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setConfirmResetOpen(true);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Demo Data
            </button>
          </div>
        )}
      </header>

      <ConfirmModal
        open={confirmResetOpen}
        title="Reset Demo Data?"
        message="This will restore all 4 demo members (with 10 initial credits each), original skill offers, bookings, ratings, and ledger transactions. Any custom edits will be cleared."
        confirmLabel="Reset Demo"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={resetDemo}
        onClose={() => setConfirmResetOpen(false)}
      />
    </>
  );
}
