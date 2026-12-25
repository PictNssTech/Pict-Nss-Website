import React from 'react';
import Message from '../components/Message';
import PageHeader from '../components/PageHeader';
import PageStatus from '../components/PageStatus';
import Section from '../components/Section';
import { YearTiles } from '../components/YearLinks';
import useAsync from '../hooks/useAsync';
import { activityReader } from '../services/content';

const Activities = () => {
  const { loading, error, data: years } = useAsync(activityReader.fetchYears);

  if (loading || error) return <PageStatus error={error} />;

  return (
    <>
      <PageHeader
        title="Our Activities"
        text="Explore our diverse range of social service activities organized over the years. Each initiative reflects our commitment to community development."
        icon="activities"
        centered
        wave
      />
      <Section tinted>
        {years.length ? (
          <>
            <YearTiles base="/activities" years={years} label="Activities" />
            <p className="mt-10 text-center text-muted">Click on any year to explore the activities conducted during that period.</p>
          </>
        ) : (
          <Message icon="activities" title="No Activities Found" />
        )}
      </Section>
    </>
  );
};

export default Activities;
