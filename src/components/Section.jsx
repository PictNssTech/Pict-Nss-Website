import React from 'react';
import { Link } from 'react-router-dom';
import Icon, { IconTile } from './Icon';

// A block of a page with its heading. "link" adds { label, to } beside the title, "icon" an icon before it.
const Section = ({ id, icon, title, text, link, tinted, children }) => (
  <section id={id} className={`section-padding scroll-mt-24 ${tinted ? 'bg-band' : ''}`}>
    <div className="container-custom">
      {title && (
        <div className="mb-8 md:mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div className="flex gap-4">
            {icon && <IconTile name={icon} />}
            <div>
              <h2 className="text-3xl md:text-4xl text-heading">{title}</h2>
              {text && <p className="mt-2 text-muted max-w-2xl">{text}</p>}
            </div>
          </div>
          {link && (
            <Link to={link.to} className="group inline-flex items-center gap-2 font-semibold text-heading">
              {link.label} <Icon name="arrowRight" className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          )}
        </div>
      )}
      {children}
    </div>
  </section>
);

export default Section;
