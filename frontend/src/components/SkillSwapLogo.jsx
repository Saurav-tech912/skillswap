import { Sparkles } from 'lucide-react';

export default function SkillSwapLogo({ size = 'md', showTagline = false }) {
  const iconBox = size === 'sm' ? 'w-8 h-8 rounded-lg' : 'w-9 h-9 rounded-xl';
  const iconSz = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
  const textSz = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconBox} bg-gradient-to-br from-indigo-600 via-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/25`}
      >
        <Sparkles className={iconSz} />
      </div>
      <div className="leading-tight">
        <span className={`${textSz} font-extrabold tracking-tight text-slate-900 font-display`}>
          Skill<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Swap</span>
        </span>
        {showTagline && (
          <p className="text-[11px] font-medium text-slate-500 -mt-0.5">Peer Time-Credit Exchange</p>
        )}
      </div>
    </div>
  );
}
