import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, count, interactive = false, onChange, size = 'sm' }) {
  const iconSize = size === 'lg' ? 'w-6 h-6' : size === 'md' ? 'w-5 h-5' : 'w-4 h-4';
  const rounded = Math.round(rating);

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="inline-flex items-center gap-0.5" role={interactive ? 'radiogroup' : undefined}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = interactive ? star <= rating : star <= rounded;
          if (interactive) {
            return (
              <button
                key={star}
                type="button"
                onClick={() => onChange?.(star)}
                aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                className="p-0.5 rounded transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <Star
                  className={`${iconSize} transition-colors ${
                    filled ? 'fill-amber-400 text-amber-400' : 'text-slate-300 hover:text-amber-300'
                  }`}
                />
              </button>
            );
          }
          return (
            <Star
              key={star}
              className={`${iconSize} ${filled ? 'fill-amber-400 text-amber-400' : 'text-slate-200 fill-slate-200'}`}
            />
          );
        })}
      </div>
      {!interactive && (
        <span className="text-xs font-medium text-slate-600">
          {rating > 0 ? rating.toFixed(1) : 'New'}
          {typeof count === 'number' && count > 0 ? ` (${count})` : ''}
        </span>
      )}
    </div>
  );
}
