import React from 'react';
import { Link, useParams } from 'react-router-dom';
import ContentCard, { CardGrid } from '../components/ContentCard';
import Icon from '../components/Icon';
import { PageMessage } from '../components/Message';
import PagedWindow from '../components/PagedWindow';
import PageHeader from '../components/PageHeader';
import PageStatus from '../components/PageStatus';
import Section from '../components/Section';
import { YearLinks } from '../components/YearLinks';
import useAsync from '../hooks/useAsync';
import usePages, { useCardCount } from '../hooks/usePages';
import { activityReader } from '../services/content';

const YearActivities = ({ year }) => {
  const list = usePages(activityReader.fetchCards, { year }, useCardCount(3, 6));
  const { data: years = [] } = useAsync(activityReader.fetchYears);
  const { items: activities, total, ready, error } = list;

  if (error || !ready) return <PageStatus error={error} />;
  if (!total) {
    return (
      <PageMessage
        title="Year Not Found"
        text={`We don't have any activities recorded for ${year}.`}
        link={{ label: 'View All Years', to: '/activities' }}
      />
    );
  }

  return (
    <>
      <PageHeader
        title={`Activities ${year}`}
        text={`${total} ${total === 1 ? 'activity' : 'activities'} conducted this year`}
        crumbs={[{ label: 'Activities', to: '/activities' }]}
      >
        <YearLinks base="/activities" years={years} current={Number(year)} />
      </PageHeader>
      <Section tinted>
        <PagedWindow list={list} noun="Activities">
          <CardGrid>
            {activities.map((activity) => (
              <ContentCard
                key={activity.id}
                to={`/activities/${activity.year}/${activity.id}`}
                image={activity.thumbnail}
                date={activity.date}
                title={activity.title}
                text={activity.shortDescription || activity.description}
                badge={activity.year}
                note={{ icon: 'pin', text: activity.location }}
              />
            ))}
          </CardGrid>
        </PagedWindow>
        <p className="mt-8 text-center">
          <Link to="/activities" className="btn-outline group">
            <Icon name="back" className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Back to All Years
          </Link>
        </p>
      </Section>
    </>
  );
};

// Each year starts with a fresh list
const ActivityYear = () => {
  const { year } = useParams();
  return <YearActivities key={year} year={year} />;
};

export default ActivityYear;
