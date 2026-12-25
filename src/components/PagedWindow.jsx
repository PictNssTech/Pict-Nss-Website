import React, { useEffect, useRef, useState } from 'react';
import Icon from './Icon';

const turnClass = `btn border border-line text-heading hover:border-heading px-3 sm:px-4
  group disabled:opacity-40 disabled:hover:border-line`;

/**
 * A frame that shows one group of a list at a time, so the page does not grow and only
 * what is in view is loaded. A list that fits in one group needs no frame.
 *   list   { page, perPage, total, setPage, loading } from usePages
 *   noun   what the list holds, for the buttons: "Earlier Activities"
 */
const PagedWindow = ({ list: { page, perPage, total, setPage, loading }, noun, older = 'Earlier', newer = 'Newer', children }) => {
  const frame = useRef(null);
  const content = useRef(null);
  const [height, setHeight] = useState(0);
  const pages = Math.ceil(total / perPage);
  const first = (page - 1) * perPage + 1;

  // Another screen width needs another height
  useEffect(() => {
    let { innerWidth } = window;
    const onResize = () => {
      if (window.innerWidth !== innerWidth) setHeight(0);
      innerWidth = window.innerWidth;
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const turnTo = (number) => {
    setHeight(content.current.offsetHeight); // a shorter group keeps the frame as it is
    setPage(number);
    if (frame.current.getBoundingClientRect().top < 0) frame.current.scrollIntoView();
  };

  if (pages < 2) return children;

  const label = (word) => (
    <>
      {word} {noun && <span className="hidden sm:inline">{noun}</span>}
    </>
  );

  return (
    <div ref={frame} className="scroll-mt-28 p-3 sm:p-4 rounded-2xl bg-card border-[1.5px] border-edge shadow-soft">
      <div
        ref={content}
        aria-busy={loading}
        style={{ minHeight: height }}
        className={`transition-opacity duration-300 ${loading ? 'opacity-40' : ''}`}
      >
        {children}
      </div>
      <div className="mt-3 sm:mt-4 grid grid-cols-[1fr,auto,1fr] items-center gap-2">
        <button type="button" onClick={() => turnTo(page - 1)} disabled={page === 1} className={`${turnClass} justify-self-start`}>
          <Icon name="chevronLeft" className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" /> {label(newer)}
        </button>
        <p role="status" className="text-center text-xs sm:text-sm text-muted tabular-nums">
          {first}–{Math.min(first + perPage - 1, total)} of {total}
        </p>
        <button type="button" onClick={() => turnTo(page + 1)} disabled={page === pages} className={`${turnClass} justify-self-end`}>
          {label(older)} <Icon name="chevronRight" className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
};

export default PagedWindow;
