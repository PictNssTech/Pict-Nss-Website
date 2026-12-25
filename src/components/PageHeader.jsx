import React from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import Photo from './Photo';
import usePageTitle from '../hooks/usePageTitle';
import { LARGE } from '../utils/photoUrl';

const glow = 'absolute rounded-full bg-[radial-gradient(circle,white,transparent_70%)]';

/**
 * The blue heading at the top of a page, with an optional photo above it.
 *   crumbs    [{ label, to }] pages above this one
 *   facts     [{ icon, text }] short details under the title; empty ones are left out
 *   pill      { icon, text } above the title
 *   centered  for the first page of a section
 *   backdrop  photo behind the text
 *   wave      curved lower edge, for pages that go on with a tinted section
 *   side      box on the right
 */
const PageHeader = ({ title, text, image, crumbs = [], facts = [], pill, icon, centered, backdrop, wave, side, children }) => {
  usePageTitle(title);

  return (
    <div className={`relative overflow-hidden text-white ${wave ? 'bg-band' : 'bg-hero'}`}>
      {/* The blue ends a little above the wave's lower edge, or scaled screens show a thin line there */}
      {wave && <div className="absolute inset-x-0 top-0 bottom-1 bg-hero" />}
      {backdrop && (
        <Photo src={backdrop} width={LARGE} fallback={null} className="absolute inset-x-0 top-0 w-full h-[calc(100%-4px)] object-cover opacity-30" />
      )}
      {!image && (
        <div aria-hidden="true">
          <span className={`${glow} opacity-[0.12] w-80 h-80 -left-24 top-4`} />
          <span className={`${glow} opacity-[0.14] w-[28rem] h-[28rem] -right-32 -bottom-48`} />
        </div>
      )}
      <Photo
        src={image}
        width={LARGE}
        fallback={null}
        className="relative w-full h-56 sm:h-80 lg:h-[440px] object-cover border-b-4 border-accent"
      />
      <div
        className={`relative container-custom ${image ? 'py-8 md:py-10' : 'py-12 md:py-16'} ${wave ? '!pb-20 md:!pb-28' : ''} ${
          side ? 'grid md:grid-cols-[1fr,auto] items-center gap-8' : ''
        }`}
      >
        <div className={`rise-in ${centered ? 'text-center' : ''}`}>
          {crumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-x-2 text-sm text-white/75">
              {[{ label: 'Home', to: '/' }, ...crumbs].map(({ label, to }) => (
                <React.Fragment key={to}>
                  <Link to={to} className="hover:text-white hover:underline">{label}</Link>
                  <span aria-hidden="true" className="last:hidden">/</span>
                </React.Fragment>
              ))}
            </nav>
          )}
          {icon && (
            <span className="w-16 h-16 mb-5 inline-flex items-center justify-center rounded-full bg-white/15">
              <Icon name={icon} className="w-9 h-9" />
            </span>
          )}
          {pill && (
            <p className={`w-fit mb-5 px-4 py-1.5 flex items-center gap-2 rounded-full bg-white/15 text-sm font-medium ${centered ? 'mx-auto' : ''}`}>
              <Icon name={pill.icon} className="w-4 h-4" /> {pill.text}
            </p>
          )}
          <h1 className={`text-4xl md:text-5xl leading-tight max-w-4xl ${centered ? 'mx-auto' : ''}`}>{title}</h1>
          {text && <p className={`mt-4 text-lg text-white/85 max-w-2xl ${centered ? 'mx-auto' : ''}`}>{text}</p>}
          {facts.some((fact) => fact.text) && (
            <ul className="mt-5 flex flex-wrap gap-x-7 gap-y-2 text-white/90">
              {facts.filter((fact) => fact.text).map((fact) => (
                <li key={fact.icon} className="flex items-center gap-2">
                  <Icon name={fact.icon} /> {fact.text}
                </li>
              ))}
            </ul>
          )}
          {children}
        </div>
        {side}
      </div>
      {wave && (
        <svg viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 -bottom-px w-full h-8 md:h-14 fill-band">
          <path d="M0 60C48 54 192 36 288 30s192-6 288-2 192 12 288 14 192-2 288-8 192-14 240-18l48-4v48z" />
        </svg>
      )}
    </div>
  );
};

// Large numbers in a page header. items: [[value, label]]
export const HeaderNumbers = ({ items }) => (
  <dl className="mt-8 flex justify-center divide-x divide-white/25">
    {items.map(([value, label]) => (
      <div key={label} className="px-5 sm:px-10 flex flex-col-reverse">
        <dt className="mt-1 text-sm text-white/80">{label}</dt>
        <dd className="text-3xl sm:text-4xl font-bold">{value}</dd>
      </div>
    ))}
  </dl>
);

export default PageHeader;
