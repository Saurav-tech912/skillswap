import Navbar from './Navbar';
import Footer from './Footer';
import { useSkillSwap } from '../context/SkillSwapContext';

export default function Layout({ children }) {
  const { loading } = useSkillSwap();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1">
        {loading ? (
          <div className="max-w-7xl mx-auto px-4 py-20 text-center">
            <div className="inline-block w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-3" />
            <p className="text-sm font-medium text-slate-500">Loading SkillSwap workspace...</p>
          </div>
        ) : (
          children
        )}
      </main>
      <Footer />
    </div>
  );
}
