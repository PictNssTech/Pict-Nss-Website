import React from 'react';
import { useParams } from 'react-router-dom';
import DetailLayout, { DetailBlock, OutcomeBlock, Paragraphs } from '../components/DetailLayout';
import { PageMessage } from '../components/Message';
import PageHeader from '../components/PageHeader';
import PageStatus from '../components/PageStatus';
import PhotoAlbum from '../components/PhotoAlbum';
import useAsync from '../hooks/useAsync';
import { teachingReader } from '../services/content';

const SchoolTeachingDetails = () => {
  const { id } = useParams();
  const { loading, error, data: session } = useAsync(teachingReader.fetchOne, id);

  if (loading || error) return <PageStatus error={error} />;
  if (!session) {
    return (
      <PageMessage
        title="Session Not Found"
        text="The teaching session you are looking for does not exist."
        link={{ label: 'Back to School Teaching', to: '/schoolteaching' }}
      />
    );
  }

  const { title, date, weekLabel, schoolName, subject, targetClass, volunteers, learningOutcome, classActivities, description, thumbnail, gallery } = session;

  return (
    <>
      <PageHeader
        title={title}
        image={thumbnail}
        crumbs={[{ label: 'School Teaching', to: '/schoolteaching' }]}
        facts={[{ icon: 'calendar', text: date }, { icon: 'school', text: schoolName }]}
      />
      <DetailLayout
        title={title}
        factsTitle="Session Overview"
        facts={[
          ['Week', weekLabel, 'calendar'],
          ['Class Taught', targetClass, 'cap'],
          ['Subject', subject, 'book'],
          ['Volunteers', volunteers, 'users'],
          ['Photos', gallery.length, 'image']
        ]}
        back={{ label: 'All Sessions', to: '/schoolteaching' }}
      >
        {learningOutcome && <OutcomeBlock title="Learning Outcome" text={learningOutcome} />}
        {classActivities?.length > 0 && (
          <DetailBlock icon="clipboard" title="Session Activity Log">
            <table className="w-full text-left text-[15px]">
              <thead className="text-sm text-muted border-b-2 border-heading">
                <tr>
                  <th scope="col" className="py-3 pr-4 font-semibold">Standard / Batch</th>
                  <th scope="col" className="py-3 font-semibold">Activity Conducted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {classActivities.map(({ standard, activity }, index) => (
                  <tr key={index} className="align-top transition-colors hover:bg-band">
                    <td className="py-3 pr-4 font-semibold">{standard}</td>
                    <td className="py-3 text-ink">{activity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </DetailBlock>
        )}
        {description && <DetailBlock icon="document" title="Detailed Report"><Paragraphs text={description} /></DetailBlock>}
        {gallery.length > 0 && <DetailBlock plain icon="image" title="Session Gallery"><PhotoAlbum links={gallery} title={title} /></DetailBlock>}
      </DetailLayout>
    </>
  );
};

export default SchoolTeachingDetails;
