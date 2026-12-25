import React from 'react';
import { useParams } from 'react-router-dom';
import DetailLayout, { DetailBlock, OutcomeBlock, Paragraphs } from '../components/DetailLayout';
import { PageMessage } from '../components/Message';
import PageHeader from '../components/PageHeader';
import PageStatus from '../components/PageStatus';
import PhotoAlbum from '../components/PhotoAlbum';
import useAsync from '../hooks/useAsync';
import { activityReader } from '../services/content';

const ActivityDetails = () => {
  const { id } = useParams();
  const { loading, error, data: activity } = useAsync(activityReader.fetchOne, id);

  if (loading || error) return <PageStatus error={error} />;
  if (!activity) {
    return (
      <PageMessage
        title="Activity Not Found"
        text="The activity you're looking for doesn't exist."
        link={{ label: 'Back to Activities', to: '/activities' }}
      />
    );
  }

  const { title, year, date, location, volunteers, objective, description, outcome, thumbnail, gallery } = activity;
  const yearPage = `/activities/${year}`;

  return (
    <>
      <PageHeader
        title={title}
        image={thumbnail}
        crumbs={[{ label: 'Activities', to: '/activities' }, { label: year, to: yearPage }]}
        facts={[
          { icon: 'calendar', text: date },
          { icon: 'pin', text: location },
          { icon: 'users', text: volunteers ? `${volunteers} Volunteers` : '' }
        ]}
      />
      <DetailLayout
        title={title}
        factsTitle="Quick Stats"
        facts={[['Year', year, 'calendar'], ['Volunteers', volunteers, 'users'], ['Photos', gallery.length, 'image']]}
        back={{ label: `Activities ${year}`, to: yearPage }}
      >
        {objective && <DetailBlock icon="clipboard" title="Objective"><Paragraphs text={objective} /></DetailBlock>}
        {description && <DetailBlock icon="document" title="About This Activity"><Paragraphs text={description} /></DetailBlock>}
        {outcome && <OutcomeBlock title="Outcome" text={outcome} />}
        {gallery.length > 0 && <DetailBlock plain icon="image" title="Photo Gallery"><PhotoAlbum links={gallery} title={title} /></DetailBlock>}
      </DetailLayout>
    </>
  );
};

export default ActivityDetails;
