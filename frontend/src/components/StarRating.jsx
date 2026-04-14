import React, { useState } from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ value = 0, onChange, max = 10, readonly = false, size = 20 }) => {
  const [hover, setHover] = useState(0);
  const display = hover || value;

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }, (_, i) => {
        const star = i + 1;
        const filled = star <= display;
        return (
          <button
            key={star}
            type="button"
            disabled={readonly}
            onClick={() => !readonly && onChange && onChange(star)}
            onMouseEnter={() => !readonly && setHover(star)}
            onMouseLeave={() => !readonly && setHover(0)}
            className={`transition-all duration-100 ${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'}`}
          >
            <Star
              size={size}
              className={`transition-colors duration-100 ${
                filled
                  ? 'text-yellow-400 fill-yellow-400'
                  : 'text-surface-500 fill-none'
              }`}
            />
          </button>
        );
      })}
      {value > 0 && (
        <span className="ml-2 text-text-secondary text-sm font-mono font-medium">
          {value}<span className="text-text-muted">/10</span>
        </span>
      )}
    </div>
  );
};

export default StarRating;
