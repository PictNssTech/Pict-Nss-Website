import React from 'react';
import ChoiceBar from '../components/ChoiceBar';
import ContentCard, { CardGrid } from '../components/ContentCard';
import Icon, { IconTile } from '../components/Icon';
import Message from '../components/Message';
import PagedWindow from '../components/PagedWindow';
import PageHeader from '../components/PageHeader';
import PageStatus from '../components/PageStatus';
import Section from '../components/Section';
import useAsync from '../hooks/useAsync';
import useListParams from '../hooks/useListParams';
import usePages, { useCardCount } from '../hooks/usePages';
import { teachingReader } from '../services/content';

const Sessions = ({ year }) => {
  const list = usePages(teachingReader.fetchCards, { year }, useCardCount(3, 6));
  const { items: sessions, ready, error } = list;

  if (error || !ready) return <PageStatus error={error} />;
  if (!sessions.length) return <Message icon="book" title="No Sessions Recorded" text={`We don't have teaching records for ${year} yet.`} />;
  return (
    <PagedWindow list={list} noun="Sessions">
      <CardGrid>
        {sessions.map((session) => (
          <ContentCard
            key={session.id}
            to={`/schoolteaching/${session.id}`}
            image={session.thumbnail}
            date={session.date}
            title={session.title}
            text={session.shortDescription}
            label={session.weekLabel}
            outcome={session.learningOutcome}
            note={{ icon: 'cap', text: session.targetClass }}
            more="Details"
          />
        ))}
      </CardGrid>
    </PagedWindow>
  );
};

const Impact = () => (
  <div className="animate-rise w-full md:w-72 p-6 rounded-2xl bg-white/10 border border-white/20">
    <div className="flex items-center gap-4">
      <IconTile name="book" className="bg-white text-secondary" />
      <p className="text-sm text-white/80"><span className="block text-2xl font-bold text-white">Weekly</span> Consistently</p>
    </div>
    <p className="mt-5 pt-4 flex justify-between gap-4 border-t border-white/20 text-white/80">
      Impact <span className="font-semibold text-white">100+ Students</span>
    </p>
  </div>
);

const SchoolTeaching = () => {
  const { loading, error, data: years = [] } = useAsync(teachingReader.fetchYears);
  const [params, setParams] = useListParams();

  if (loading || error) return <PageStatus error={error} />;

  // The latest year is shown until another is chosen
  const year = years.find((value) => String(value) === params.year) || years[0];

  return (
    <>
      <PageHeader
        title="School Teaching"
        text="Bridging the educational gap by dedicating our weekends to teach, mentor, and inspire students at adopted schools."
        pill={{ icon: 'clock', text: 'Every Saturday Activity' }}
        wave
        side={<Impact />}
      />
      <Section tinted>
        {years.length > 1 && (
          <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="flex items-center gap-2 font-medium text-muted"><Icon name="calendar" /> Select Year:</span>
            <ChoiceBar
              label="Select year"
              options={years.map((value) => ({ value }))}
              selected={year}
              onSelect={(value) => setParams({ year: value })}
            />
          </div>
        )}
        {year ? (
          <Sessions key={year} year={year} />
        ) : (
          <Message icon="book" title="No Sessions Recorded" text="We don't have teaching records yet." />
        )}
      </Section>
    </>
  );
};

export default SchoolTeaching;
