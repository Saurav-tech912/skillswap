import { Link } from 'react-router-dom';
import { Compass, Home, SearchX } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-6">
        <SearchX className="w-8 h-8" />
      </div>
      <p className="text-sm font-bold uppercase tracking-widest text-indigo-600 mb-2">404 Error</p>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3 font-display">
        Page Not Found
      </h1>
      <p className="text-slate-600 mb-8">
        The SkillSwap page you are looking for does not exist or may have been moved.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          to="/"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </Link>
        <Link
          to="/marketplace"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-slate-700 bg-white border border-slate-200 hover:border-indigo-300 transition-colors"
        >
          <Compass className="w-4 h-4" />
          Explore Marketplace
        </Link>
      </div>
    </div>
  );
}
