import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from './Icon';
import MenuItem from './MenuItem';
import ThemeButton from './ThemeButton';
import { MENU } from '../data/navigation';
import useAsync from '../hooks/useAsync';

const iconButton = 'w-10 h-10 flex items-center justify-center rounded-lg text-heading hover:bg-tile transition-colors';

// { '/activities': [2026, 2025], ... }
const loadMenuYears = async () => {
  const withYears = MENU.filter((item) => item.loadYears);
  return Object.fromEntries(await Promise.all(withYears.map(async (item) => [item.to, await item.loadYears()])));
};

// A rounded bar on a blue band. Both stay exactly in place while the page scrolls below them.
// The 1px shadow covers a thin line that scaled screens show under the band.
const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  const { data: years = {} } = useAsync(loadMenuYears);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
      className="sticky top-0 z-50 py-3 px-3 sm:px-6 lg:px-8 bg-hero shadow-[0_1px_0_rgb(var(--hero))]"
    >
      <div className="relative max-w-7xl mx-auto rounded-xl bg-card border border-line">
        <div className="h-16 pl-4 pr-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src="/nss.png" alt="" className="w-10 h-10 rounded-full" />
            <span>
              <span className="block font-heading text-xl leading-tight text-heading">PICT NSS</span>
              <span className="block text-xs text-muted">Not Me, But You</span>
            </span>
          </Link>

          <div className="h-full flex items-center">
            <nav aria-label="Main" className="hidden lg:flex h-full mr-2">
              {MENU.map((item) => <MenuItem key={item.to} item={item} years={years[item.to]} />)}
            </nav>
            <ThemeButton className={iconButton} />
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              className={`lg:hidden ${iconButton}`}
            >
              <Icon name={open ? 'close' : 'menu'} className="w-7 h-7" />
            </button>
          </div>
        </div>

        {open && (
          <nav
            aria-label="Main"
            className="lg:hidden absolute inset-x-0 top-full mt-2 p-3 rounded-xl bg-card border border-line shadow-raised
              max-h-[calc(100vh-100px)] overflow-y-auto"
          >
            {MENU.map((item) => (
              <MenuItem key={item.to} item={item} years={years[item.to]} inList onChoose={() => setOpen(false)} />
            ))}
          </nav>
        )}
      </div>
    </header>
  );
};

export default Navbar;
