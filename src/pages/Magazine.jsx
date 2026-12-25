import React, { useState } from 'react';
import Icon from '../components/Icon';
import MagazineViewer from '../components/MagazineViewer';
import Photo from '../components/Photo';
import Message from '../components/Message';
import PagedWindow from '../components/PagedWindow';
import PageHeader from '../components/PageHeader';
import PageStatus from '../components/PageStatus';
import Section from '../components/Section';
import usePages, { useCardCount } from '../hooks/usePages';
import { fetchMagazines } from '../services/content';

const MagazineCard = ({ magazine, onRead }) => {
  const { title, subtitle, publishDate, description, year, coverImage, pdfUrl, pages } = magazine;

  return (
    <article className="lift group p-5 flex flex-col rounded-2xl bg-card border border-line border-b-4 border-b-edge shadow-soft">
      <div className="aspect-[3/4] flex items-center justify-center bg-action rounded-lg overflow-hidden shadow-soft">
        <Photo
          src={coverImage}
          loading="lazy"
          fallback={<span className="font-heading text-5xl text-white">{year}</span>}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <p className="mt-4 flex items-center gap-1.5 text-sm text-muted">
        <Icon name="calendar" className="w-4 h-4 text-heading" /> {publishDate}
      </p>
      <h2 className="mt-1 text-2xl text-heading">{title}</h2>
      {subtitle && <p className="text-ink">{subtitle}</p>}
      {description && <p className="mt-2 text-muted text-[15px] line-clamp-3">{description}</p>}
      <div className="mt-auto pt-4 flex flex-wrap gap-3">
        {pages.length > 0 && <button type="button" onClick={onRead} className="btn-primary"><Icon name="book" className="w-4 h-4" /> Read online</button>}
        {pdfUrl && <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="btn-outline"><Icon name="external" className="w-4 h-4" /> Open PDF</a>}
      </div>
    </article>
  );
};

const Magazine = () => {
  const list = usePages(fetchMagazines, {}, useCardCount(2, 4));
  const { items: magazines, ready, error } = list;
  const [reading, setReading] = useState(null);

  if (error || !ready) return <PageStatus error={error} />;

  return (
    <>
      <PageHeader
        title="NSS Magazine"
        text="Explore our annual publications showcasing the journey of service, dedication, and community impact through the years."
        pill={{ icon: 'book', text: 'Digital Yearbooks' }}
        centered
        wave
      />
      <Section tinted>
        {magazines.length ? (
          <PagedWindow list={list} noun="Issues">
            <div className="rise-in grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {magazines.map((magazine) => (
                <MagazineCard key={magazine.id} magazine={magazine} onRead={() => setReading(magazine)} />
              ))}
            </div>
          </PagedWindow>
        ) : (
          <Message
            className="max-w-2xl mx-auto py-12 rounded-2xl bg-card border border-line shadow-soft"
            icon="book"
            title="Coming Soon"
            text="Our NSS magazines are being digitized and will be available here shortly. Stay tuned for our annual publications documenting the journey of service and community impact."
          />
        )}
      </Section>
      {reading && <MagazineViewer magazine={reading} onClose={() => setReading(null)} />}
    </>
  );
};

export default Magazine;
