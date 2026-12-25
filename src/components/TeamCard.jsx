import React from 'react';
import Photo from './Photo';

const initials = (name) =>
  name
    .replace(/^(Mr|Ms|Mrs|Dr|Prof)\.?\s+/i, '')
    .split(/\s+/)
    .map((word) => word[0])
    .slice(0, 2)
    .join('');

const LINKEDIN =
  'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z';

// The blue card is the same in the light and dark themes
const TeamCard = ({ member }) => (
  <article
    className="h-full flex flex-col items-center px-2.5 sm:px-4 pt-4 sm:pt-6 pb-5 rounded-2xl text-center text-white shadow-soft
      bg-[linear-gradient(165deg,#1c1e66,#2e3191_55%,#474ccb)] border border-[#474ccb]
      transition duration-200 hover:-translate-y-1 hover:shadow-raised"
  >
    <div className="relative w-[88%] max-w-[230px] aspect-square">
      <div className="w-full h-full rounded-full overflow-hidden border-[3px] sm:border-4 border-white bg-primary flex items-center justify-center">
        <Photo
          src={member.thumbnail}
          alt={member.title}
          loading="lazy"
          fallback={
            <span aria-hidden="true" className="font-heading text-5xl sm:text-7xl text-secondary">{initials(member.title)}</span>
          }
          className="w-full h-full object-cover object-top"
        />
      </div>
      {member.linkedin && (
        <a
          href={member.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${member.title} on LinkedIn`}
          className="absolute -right-1 sm:right-[4%] -bottom-1 sm:bottom-[4%] w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full
            bg-white text-secondary shadow-md hover:bg-primary transition-colors"
        >
          <svg className="w-[18px] h-[18px]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d={LINKEDIN} /></svg>
        </a>
      )}
    </div>
    <h3 className="mt-4 font-heading text-lg sm:text-[22px] leading-tight">{member.title}</h3>
    <p className="mt-2.5 px-3 py-1 rounded-2xl bg-white/15 text-xs sm:text-[13px] leading-snug">{member.role}</p>
    {member.department && <p className="mt-2 text-xs sm:text-sm text-white/85">{member.department}</p>}
    {member.group === 'Alumni' && <p className="mt-2 text-xs sm:text-sm text-white/85">{member.date}</p>}
  </article>
);

export default TeamCard;
