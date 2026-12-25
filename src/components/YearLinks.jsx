import React from 'react';
import { Link } from 'react-router-dom';
import Icon, { IconTile } from './Icon';
import Photo from './Photo';

// Links to the other year pages, shown in a page header
export const YearLinks = ({ base, years, current }) =>
  years.length > 1 && (
    <nav aria-label="Other years" className="mt-6 flex flex-wrap items-center gap-2 text-sm">
      <span className="text-white/75 mr-1">Jump to:</span>
      {years.map((year) => (
        <Link
          key={year}
          to={`${base}/${year}`}
          aria-current={year === current ? 'page' : undefined}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
            year === current ? 'bg-white text-secondary' : 'border border-white/40 hover:bg-white/10'
          }`}
        >
          {year}
        </Link>
      ))}
    </nav>
  );

const corner = 'absolute transition-transform duration-500 group-hover:scale-150';

/**
 * Large tiles that lead to each year page.
 *   icon, photo  optional, shown above and behind the year
 */
export const YearTiles = ({ base, years, label, icon, photo }) => (
  <div className="rise-in flex flex-wrap justify-center gap-5 sm:gap-7">
    {years.map((year) => (
      <Link
        key={year}
        to={`${base}/${year}`}
        className="lift group relative overflow-hidden w-full max-w-[290px] py-9 px-6 flex flex-col items-center rounded-2xl
          bg-card border border-line hover:border-edge shadow-soft"
      >
        <Photo src={photo} loading="lazy" fallback={null} className="absolute inset-0 w-full h-full object-cover opacity-20" />
        <span className={`${corner} top-0 right-0 w-20 h-20 rounded-bl-full bg-heading/10`} />
        <span className={`${corner} bottom-0 left-0 w-16 h-16 rounded-tr-full bg-heading/[0.07]`} />
        {icon && <IconTile name={icon} className="relative mb-3 bg-tile text-heading" />}
        <span className="relative text-6xl font-bold text-heading transition-transform duration-300 group-hover:scale-105">{year}</span>
        <span className="relative mt-2 text-lg font-medium text-muted">{label}</span>
        <span
          className="relative mt-4 w-11 h-11 flex items-center justify-center rounded-full bg-tile text-heading
            transition-colors duration-300 group-hover:bg-action group-hover:text-white"
        >
          <Icon name="chevronRight" className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-0.5" />
        </span>
      </Link>
    ))}
  </div>
);
