import React from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import Photo from './Photo';

const pill = 'absolute top-3 px-3 py-1 rounded-full text-xs font-semibold shadow-md';

/**
 * One card for activities, camps, teaching sessions and blogs. All of it is clickable.
 *   label    on the left of the photo, badge on the right. Without a badge an arrow slides in.
 *   outcome  what was learned, in a green box
 *   note     { icon, text } at the bottom, beside "more", such as "Read more"
 * Use heading="h3" where the card sits under a section heading.
 * The texts have a fixed number of lines, so that every group of cards has the same height.
 */
const ContentCard = ({ to, image, title, text, date, label, badge, outcome, note, more, heading: Heading = 'h2' }) => (
  <Link to={to} className="lift group h-full flex flex-col bg-card rounded-xl border-[1.5px] border-edge overflow-hidden">
    <div className="relative aspect-[4/3] overflow-hidden bg-tile">
      <Photo
        src={image}
        loading="lazy"
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
      />
      {label && <span className={`${pill} left-3 bg-white text-secondary`}>{label}</span>}
      {badge ? (
        <span className={`${pill} right-3 bg-secondary text-white`}>{badge}</span>
      ) : (
        // Phones have no mouse, so the arrow is always there
        <span
          className="absolute top-3 right-3 w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-white shadow-md
            translate-x-14 transition-transform duration-300 group-hover:translate-x-0 group-focus-visible:translate-x-0
            [@media(hover:none)]:translate-x-0"
        >
          <Icon name="arrowRight" />
        </span>
      )}
    </div>
    <div className="flex-1 flex flex-col p-5 border-t-[1.5px] border-edge">
      <p className="flex items-center gap-1.5 text-sm text-muted">
        {date && <><Icon name="calendar" className="w-4 h-4 text-heading" /> {date}</>}
      </p>
      <Heading className="font-sans mt-1.5 min-h-[2lh] line-clamp-2 text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-heading">
        {title}
      </Heading>
      {text && <p className="mt-2 min-h-[2lh] line-clamp-2 text-muted text-[15px]">{text}</p>}
      {outcome && (
        <div className="mt-4 p-3 flex gap-2 rounded-lg bg-good-tile text-good">
          <Icon name="checkCircle" className="w-5 h-5" />
          <div className="text-sm">
            <p className="font-semibold">Learning Outcome</p>
            <p className="mt-0.5 min-h-[2lh] line-clamp-2">{outcome}</p>
          </div>
        </div>
      )}
      {(note?.text || more) && (
        <p className="mt-auto pt-4 flex items-center justify-between gap-4 text-sm text-muted">
          <span className="min-w-0 flex items-center gap-1.5">
            {note?.text && (
              <>
                <Icon name={note.icon} className="w-4 h-4 text-heading" />
                <span className="truncate" title={note.text}>{note.text}</span>
              </>
            )}
          </span>
          {more && (
            <span className="flex-shrink-0 flex items-center gap-1 font-semibold text-heading">
              {more} <Icon name="chevronRight" className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          )}
        </p>
      )}
    </div>
  </Link>
);

export const CardGrid = ({ children }) => (
  <div className="rise-in grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{children}</div>
);

export default ContentCard;
