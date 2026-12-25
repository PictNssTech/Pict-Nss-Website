import React from 'react';

// Row of buttons for choosing one value, such as a year or a category.
// options: [{ value, text, count }] - text and count are optional
const ChoiceBar = ({ label, options, selected, onSelect }) => (
  <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
    {options.map(({ value, text, count }) => (
      <button
        key={value}
        type="button"
        onClick={() => onSelect(value)}
        aria-pressed={value === selected}
        className={`px-4 py-2 rounded-full text-sm font-semibold border transition duration-200 active:scale-95 ${
          value === selected
            ? 'bg-action border-action text-white shadow-soft'
            : 'bg-card border-line text-muted hover:border-heading hover:text-heading hover:-translate-y-0.5'
        }`}
      >
        {text ?? value}
        {count > 0 && <span className="ml-1.5 text-xs opacity-75">({count})</span>}
      </button>
    ))}
  </div>
);

export default ChoiceBar;
