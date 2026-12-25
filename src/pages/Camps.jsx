import React from 'react';
import Icon from '../components/Icon';
import Message from '../components/Message';
import PageHeader, { HeaderNumbers } from '../components/PageHeader';
import PageStatus from '../components/PageStatus';
import Photo from '../components/Photo';
import Section from '../components/Section';
import { YearTiles } from '../components/YearLinks';
import useAsync from '../hooks/useAsync';
import { campReader } from '../services/content';

const CAMP_PHOTO = 'https://res.cloudinary.com/dvyqclu7y/image/upload/q_auto/f_auto/v1775557176/IMG_20260128_072537_c4zgsd.jpg';
const TILE_PHOTO = 'https://res.cloudinary.com/dvyqclu7y/image/upload/q_auto/f_auto/v1775742214/IMG_20260128_065059_odqse6.jpg';
const STATS = [
  ['7', 'Days of Service'],
  ['100+', 'Volunteers Each Year'],
  ['5+', 'Villages Adopted']
];
const PARTS = [
  'Rural immersion and community living',
  'Infrastructure development projects',
  'Health and education awareness programs',
  'Cultural exchange and team building'
];

const Camps = () => {
  const { loading, error, data: years } = useAsync(campReader.fetchYears);

  if (loading || error) return <PageStatus error={error} />;

  return (
    <>
      <PageHeader
        title="NSS Special Camps"
        text="Experience transformative week-long residential camps where volunteers engage in community development, rural immersion, and holistic learning."
        icon="camp"
        backdrop={CAMP_PHOTO}
        centered
        wave
      >
        <HeaderNumbers items={STATS} />
      </PageHeader>

      <Section tinted>
        {years.length ? (
          <YearTiles base="/camps" years={years} label="NSS Camp" icon="camp" photo={TILE_PHOTO} />
        ) : (
          <Message icon="camp" title="No camps yet" />
        )}
      </Section>

      <Section>
        <div className="p-5 sm:p-8 grid lg:grid-cols-2 gap-10 items-center rounded-2xl bg-card border border-line shadow-soft">
          <div>
            <h2 className="text-3xl md:text-4xl text-heading">What is NSS Special Camp?</h2>
            <p className="mt-5 text-lg leading-relaxed text-ink">
              The NSS Special Camp is an intensive seven-day residential program conducted annually in adopted villages. It
              provides students with hands-on experience in community development and social service.
            </p>
            <ul className="mt-6 space-y-3 text-ink">
              {PARTS.map((part) => (
                <li key={part} className="flex gap-3"><Icon name="checkCircle" className="w-6 h-6 text-heading" /> {part}</li>
              ))}
            </ul>
          </div>
          <div className="relative mb-4 sm:mr-4">
            <Photo src={CAMP_PHOTO} alt="Hills at sunrise near the camp" loading="lazy" className="aspect-[4/3] w-full object-cover rounded-xl" />
            <p className="absolute -bottom-4 right-2 sm:-right-4 px-6 py-3 rounded-xl bg-secondary text-white text-sm shadow-raised">
              <span className="block text-lg font-bold">7 Days</span> of transformation
            </p>
          </div>
        </div>
      </Section>
    </>
  );
};

export default Camps;
