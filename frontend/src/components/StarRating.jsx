import React, { useState } from 'react';
import { Star } from 'lucide-react';

export default function StarRating({ value = 0, onChange, readOnly = false, size = 'md' }) {
  const [hoverValue, setHoverValue] = useState(0);

  const starSizes = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8 sm:w-7 sm:h-7',
    lg: 'w-10 h-10 sm:w-9 sm:h-9'
  };

  const handleMouseEnter = (rating) => {
    if (!readOnly) setHoverValue(rating);
  };

  const handleMouseLeave = () => {
    if (!readOnly) setHoverValue(0);
  };

  const handleClick = (rating) => {
    if (!readOnly && onChange) {
      onChange(rating);
    }
  };

  return (
    <div className="flex items-center justify-center gap-1 sm:gap-1.5 py-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const active = (hoverValue || value) >= star;
        return (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            onClick={() => handleClick(star)}
            onMouseEnter={() => handleMouseEnter(star)}
            onMouseLeave={handleMouseLeave}
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            className={`p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition-transform ${
              !readOnly
                ? 'hover:scale-110 active:scale-95 cursor-pointer focus:outline-none focus:ring-2 focus:ring-orange-400'
                : 'cursor-default'
            }`}
          >
            <Star
              className={`${starSizes[size] || starSizes.md} ${
                active
                  ? 'fill-amber-400 text-amber-500'
                  : 'fill-slate-100 text-slate-300'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}