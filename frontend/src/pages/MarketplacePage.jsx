import { useMemo, useState } from 'react';
import { ArrowUpDown, Filter, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { SKILL_CATEGORIES, SKILL_LEVELS } from '../constants/skillOptions';
import SkillCard, { computeAverageRating, getAvailableFutureSlots } from '../components/SkillCard';
import EmptyState from '../components/EmptyState';

export default function MarketplacePage() {
  const { skills, members, activeMember } = useSkillSwap();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [sortBy, setSortBy] = useState('rating-desc');

  const memberMap = useMemo(
    () => Object.fromEntries(members.map((m) => [m.id, m])),
    [members]
  );

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = skills.filter((skill) => {
      const mentorName = (memberMap[skill.mentorId]?.name || '').toLowerCase();
      const matchesQuery =
        !q ||
        skill.title.toLowerCase().includes(q) ||
        mentorName.includes(q) ||
        skill.category.toLowerCase().includes(q);

      const matchesCategory =
        selectedCategory === 'All' || skill.category === selectedCategory;

      const matchesLevel = selectedLevel === 'All' || skill.level === selectedLevel;

      return matchesQuery && matchesCategory && matchesLevel;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'credit-asc') return a.creditCost - b.creditCost;
      if (sortBy === 'credit-desc') return b.creditCost - a.creditCost;
      if (sortBy === 'rating-desc') {
        const diff = computeAverageRating(b.ratings) - computeAverageRating(a.ratings);
        if (diff !== 0) return diff;
        return (b.ratings?.length || 0) - (a.ratings?.length || 0);
      }
      if (sortBy === 'slots-desc') {
        return getAvailableFutureSlots(b.slots).length - getAvailableFutureSlots(a.slots).length;
      }
      return 0;
    });

    return sorted;
  }, [skills, memberMap, searchQuery, selectedCategory, selectedLevel, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedCategory !== 'All' || selectedLevel !== 'All';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-indigo-600">
            <Sparkles className="w-3.5 h-3.5" />
            Peer Skill Marketplace
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1 font-display">
            Explore Skills to Learn
          </h1>
          <p className="text-slate-600 mt-1">
            Browse {skills.length} peer-led sessions across 7 disciplines. Book using your time credits.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm text-slate-600 shadow-xs">
          <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
          Showing <span className="font-bold text-slate-900">{filteredSkills.length}</span> of{' '}
          <span className="font-bold text-slate-900">{skills.length}</span> offers
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill title or mentor name..."
              aria-label="Search skills or mentors"
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Filter */}
          <div className="md:col-span-3 relative">
            <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by category"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="All">All Categories</option>
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Level Filter */}
          <div className="md:col-span-2">
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              aria-label="Filter by level"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="All">All Levels</option>
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-2 relative">
            <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort offers"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="rating-desc">Highest Rated</option>
              <option value="credit-asc">Credits: Low to High</option>
              <option value="credit-desc">Credits: High to Low</option>
              <option value="slots-desc">Most Slots Available</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
            <p className="text-slate-500">
              Filters active:{' '}
              <span className="font-semibold text-slate-700">
                {[
                  searchQuery && `"${searchQuery}"`,
                  selectedCategory !== 'All' && selectedCategory,
                  selectedLevel !== 'All' && selectedLevel,
                ]
                  .filter(Boolean)
                  .join(' • ')}
              </span>
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Grid */}
      {filteredSkills.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching skill offers found"
          description="Try broadening your search keywords or clearing your category and level filters."
          action={
            <button
              type="button"
              onClick={clearFilters}
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
            >
              Reset All Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSkills.map((skill) => (
            <SkillCard
              key={skill.id}
              skill={skill}
              mentorName={memberMap[skill.mentorId]?.name || 'Peer Mentor'}
              isOwnOffer={skill.mentorId === activeMember?.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
