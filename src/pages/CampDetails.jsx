import React from 'react';
import { useParams } from 'react-router-dom';
import CampView from '../components/CampView';
import { PageMessage } from '../components/Message';
import PageStatus from '../components/PageStatus';
import useAsync from '../hooks/useAsync';
import { campReader } from '../services/content';

const CampDetails = () => {
  const { id } = useParams();
  const { loading, error, data: camp } = useAsync(campReader.fetchOne, id);

  if (loading || error) return <PageStatus error={error} />;
  if (!camp) {
    return (
      <PageMessage
        title="Camp Not Found"
        text="The camp you're looking for doesn't exist."
        link={{ label: 'Back to Camps', to: '/camps' }}
      />
    );
  }

  const yearPage = { label: `Camps ${camp.year}`, to: `/camps/${camp.year}` };
  return <CampView camp={camp} crumbs={[{ label: 'NSS Camp', to: '/camps' }, yearPage]} back={yearPage} />;
};

export default CampDetails;
