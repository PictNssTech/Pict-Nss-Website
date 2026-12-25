import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon, { IconTile } from './Icon';

// Text with an empty line between paragraphs
export const Paragraphs = ({ text }) => (
  <div className="space-y-4 text-[17px] leading-relaxed text-ink">
    {text.split(/\n\s*\n/).map((paragraph, index) => (
      <p key={index} className="whitespace-pre-line">{paragraph.trim()}</p>
    ))}
  </div>
);

// One part of the text, in a rounded box. "plain" leaves the box out, for content with a frame of its own.
export const DetailBlock = ({ icon, title, plain, children }) => (
  <section className={plain ? '' : 'p-5 sm:p-7 rounded-2xl bg-card border border-line shadow-soft'}>
    {title && (
      <h2 className="mb-5 flex items-center gap-4 text-2xl md:text-3xl text-heading">
        <IconTile name={icon} /> {title}
      </h2>
    )}
    {children}
  </section>
);

// What a teaching session or an activity achieved
export const OutcomeBlock = ({ title, text }) => (
  <section className="p-5 sm:p-7 flex gap-4 rounded-2xl bg-good-tile text-good border border-good/20">
    <Icon name="idea" className="w-8 h-8" />
    <div>
      <h2 className="mb-1.5 text-xl md:text-2xl">{title}</h2>
      <p className="whitespace-pre-line leading-relaxed">{text}</p>
    </div>
  </section>
);

const ShareButton = ({ title }) => {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
      }
    } catch (err) {
      // The visitor closed the share window
    }
  };

  return (
    <button type="button" onClick={share} className="btn-outline w-full">
      <Icon name={copied ? 'check' : 'share'} className="w-4 h-4" />
      <span aria-live="polite">{copied ? 'Link copied' : 'Share'}</span>
    </button>
  );
};

/**
 * Body of a page about one record: the text on the left, key facts on the right.
 *   facts  [[label, value, icon]]; empty values are left out
 *   back   { label, to }
 */
const DetailLayout = ({ title, factsTitle, facts, back, children }) => (
  <div className="container-custom section-padding grid lg:grid-cols-[minmax(0,1fr),300px] gap-8 xl:gap-10 items-start">
    <div className="rise-in min-w-0 space-y-8">{children}</div>
    <aside className="lg:sticky lg:top-28 p-6 bg-band rounded-2xl border border-line">
      <h2 className="text-xl text-heading">{factsTitle}</h2>
      <dl className="my-4 divide-y divide-line">
        {facts
          .filter(([, value]) => value)
          .map(([label, value, icon]) => (
            <div key={label} className="py-3 flex justify-between gap-4 text-[15px]">
              <dt className="flex items-center gap-2 text-muted"><Icon name={icon} className="w-4 h-4 text-heading" /> {label}</dt>
              <dd className="font-semibold text-right min-w-0 break-words">{value}</dd>
            </div>
          ))}
      </dl>
      <div className="space-y-3">
        <ShareButton title={title} />
        <Link to={back.to} className="btn-primary group w-full">
          <Icon name="back" className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> {back.label}
        </Link>
      </div>
    </aside>
  </div>
);

export default DetailLayout;
