import React from 'react';
import { useParams, Link } from 'react-router-dom';
import CampView from '../components/CampView';
import { DetailBlock } from '../components/DetailLayout';
import { PageMessage } from '../components/Message';
import PageStatus from '../components/PageStatus';
import { YearLinks } from '../components/YearLinks';
import useAsync from '../hooks/useAsync';
import { campReader } from '../services/content';

const loadYear = (year) => Promise.all([campReader.fetchByYear(year), campReader.fetchYears()]);

// Shows the newest camp of the year in full, and links to any others
const CampYear = () => {
  const { year } = useParams();
  const { loading, error, data } = useAsync(loadYear, year);

  if (loading || error) return <PageStatus error={error} />;

  const [[camp, ...otherCamps], years] = data;
  if (!camp) {
    return (
      <PageMessage
        title="Year Not Found"
        text={`We don't have any camp records for ${year}.`}
        link={{ label: 'View All Camps', to: '/camps' }}
      />
    );
  }

  return (
    <CampView
      camp={camp}
      crumbs={[{ label: 'NSS Camp', to: '/camps' }]}
      back={{ label: 'All Camps', to: '/camps' }}
      headerExtra={<YearLinks base="/camps" years={years} current={Number(year)} />}
    >
      {otherCamps.length > 0 && (
        <DetailBlock icon="camp" title={`Other camps in ${year}`}>
          <div className="flex flex-wrap gap-3">
            {otherCamps.map(({ id, title }) => (
              <Link key={id} to={`/camps/${year}/${id}`} className="btn-outline">{title}</Link>
            ))}
          </div>
        </DetailBlock>
      )}
    </CampView>
  );
};

export default CampYear;
