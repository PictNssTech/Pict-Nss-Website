import React, { useState } from 'react';
import { Link, NavLink, useMatch } from 'react-router-dom';
import Icon from './Icon';

const barLink = ({ isActive }) =>
  `relative h-full flex items-center gap-1 px-2.5 xl:px-3 text-[15px] font-medium whitespace-nowrap transition-colors hover:text-heading
   after:absolute after:inset-x-3 after:bottom-3 after:h-0.5 after:bg-mark after:transition-transform after:duration-300 hover:after:scale-x-100 ${
     isActive ? 'text-heading after:scale-x-100' : 'text-muted after:scale-x-0'
   }`;

const listLink = ({ isActive }) =>
  `flex-1 flex items-center gap-3 px-3 py-2.5 rounded-lg ${
    isActive ? 'bg-tile text-heading font-semibold' : 'text-ink hover:bg-tile'
  }`;

/**
 * One item of the website menu, with links to its year pages if it has any.
 *   inList  the phone menu: an arrow button opens the years. In the bar they open under the mouse.
 */
const MenuItem = ({ item: { label, to, icon }, years = [], inList, onChoose }) => {
  const [open, setOpen] = useState(false);
  const current = useMatch(`${to}/:year/*`)?.params.year;

  const choose = () => {
    setOpen(false);
    onChoose?.();
  };

  const link = (
    <NavLink to={to} end={to === '/'} onClick={choose} className={inList ? listLink : barLink}>
      {inList && <Icon name={icon} />}
      {label}
      {!inList && years.length > 0 && (
        <Icon name="chevronDown" className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      )}
    </NavLink>
  );

  if (!years.length) return link;

  const yearLinks = (className) =>
    years.map((year) => (
      <Link
        key={year}
        to={`${to}/${year}`}
        onClick={choose}
        aria-current={String(year) === current ? 'page' : undefined}
        className={`rounded-lg font-medium transition-colors ${className} ${
          String(year) === current ? 'bg-action text-white' : 'text-heading hover:bg-tile'
        }`}
      >
        {year}
      </Link>
    ));

  if (inList) {
    return (
      <div>
        <div className="flex items-center gap-1">
          {link}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label={`Years of ${label}`}
            className="w-11 h-11 flex items-center justify-center rounded-lg text-heading hover:bg-tile"
          >
            <Icon name="chevronDown" className={`w-5 h-5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>
        {open && <div className="ml-11 my-1 flex flex-wrap gap-2">{yearLinks('px-4 py-2 border border-line')}</div>}
      </div>
    );
  }

  return (
    <div
      className="relative h-full"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      {link}
      <div
        className={`absolute left-0 top-full pt-1 transition-all duration-200 ${
          open ? 'visible opacity-100' : 'invisible opacity-0 -translate-y-1.5'
        }`}
      >
        <div className="w-40 p-2 grid gap-1 rounded-xl bg-card border border-line shadow-raised">
          {yearLinks('px-3 py-2 text-[15px]')}
        </div>
      </div>
    </div>
  );
};

export default MenuItem;
