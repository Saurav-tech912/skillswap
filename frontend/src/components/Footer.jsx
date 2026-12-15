import { Link } from 'react-router-dom';
import SkillSwapLogo from './SkillSwapLogo';
import { ROLL_NUMBER } from '../constants/skillOptions';
import { Compass, Wallet, CalendarCheck, GraduationCap, User } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-4">
            <div className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold">
                S
              </div>
              <span className="text-xl font-extrabold text-white font-display">SkillSwap</span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              A peer-to-peer student skill exchange powered by fair time credits instead of money.
              Teach what you know, earn time credits, and learn new skills from fellow students.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-indigo-300">
              <span className="text-slate-400">Student Roll Number:</span>
              <span className="font-bold text-white">{ROLL_NUMBER}</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/marketplace" className="inline-flex items-center gap-2 hover:text-white transition-colors">
                  <Compass className="w-4 h-4 text-indigo-400" />
                  Marketplace
                </Link>
              </li>
              <li>
                <Link to="/wallet" className="inline-flex items-center gap-2 hover:text-white transition-colors">
                  <Wallet className="w-4 h-4 text-indigo-400" />
                  Credit Wallet
                </Link>
              </li>
              <li>
                <Link to="/sessions" className="inline-flex items-center gap-2 hover:text-white transition-colors">
                  <CalendarCheck className="w-4 h-4 text-indigo-400" />
                  My Sessions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
              Mentoring
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/mentor-desk" className="inline-flex items-center gap-2 hover:text-white transition-colors">
                  <GraduationCap className="w-4 h-4 text-purple-400" />
                  Mentor Desk
                </Link>
              </li>
              <li>
                <Link to="/profile" className="inline-flex items-center gap-2 hover:text-white transition-colors">
                  <User className="w-4 h-4 text-purple-400" />
                  Member Profile
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  How Time Credits Work
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} SkillSwap — Peer Skill Exchange &amp; Time-Credit Platform.</p>
          <p>
            Student Roll Number: <span className="text-slate-300 font-semibold">{ROLL_NUMBER}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
