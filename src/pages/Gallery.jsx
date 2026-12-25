import React from 'react';
import ChoiceBar from '../components/ChoiceBar';
import Message from '../components/Message';
import PagedWindow from '../components/PagedWindow';
import PageHeader, { HeaderNumbers } from '../components/PageHeader';
import PageStatus from '../components/PageStatus';
import PhotoGrid from '../components/PhotoGrid';
import Section from '../components/Section';
import useAsync from '../hooks/useAsync';
import useListParams from '../hooks/useListParams';
import usePages from '../hooks/usePages';
import { fetchGalleryFilters, fetchGalleryPage } from '../services/content';

const ALL = 'All';
const PER_PAGE = 8;

const Gallery = () => {
  const [params, setParams] = useListParams();
  const { category, year } = params;
  const choices = useAsync(fetchGalleryFilters);
  const photos = usePages(fetchGalleryPage, { ...(category && { category }), ...(year && { year }) }, PER_PAGE);

  if (photos.error || choices.loading || !photos.ready) return <PageStatus error={photos.error} />;

  // Without the list of filters the photos can still be viewed
  const { category: categories = [], year: years = [], total, counts } = choices.data || {};

  // A new choice starts again at the first group
  const choose = (chosen) => setParams({ category, year, ...chosen });

  return (
    <>
      <PageHeader
        title="Photo Gallery"
        text="Capturing moments of service, dedication, and community spirit. Browse through our collection of memories."
        centered
        wave
      >
        {total > 0 && <HeaderNumbers items={[[total, 'Photos'], [categories.length, 'Categories']]} />}
      </PageHeader>
      <Section tinted>
        <div className="mb-6 flex flex-wrap justify-center gap-x-8 gap-y-3">
          {categories.length > 0 && (
            <ChoiceBar
              label="Category"
              options={[ALL, ...categories].map((value) => ({ value, count: counts?.category[value] }))}
              selected={category || ALL}
              onSelect={(value) => choose({ category: value !== ALL && value })}
            />
          )}
          {years.length > 1 && (
            <ChoiceBar
              label="Year"
              options={[{ value: ALL, text: 'All years' }, ...years.map((value) => ({ value: String(value) }))]}
              selected={year || ALL}
              onSelect={(value) => choose({ year: value !== ALL && value })}
            />
          )}
        </div>
        {photos.total ? (
          <PagedWindow list={photos} noun="Moments">
            <PhotoGrid key={photos.items[0]?.src} photos={photos.items} columns="grid-cols-2 md:grid-cols-4" />
          </PagedWindow>
        ) : (
          <Message icon="image" title="No Photos Found" text="There are no photos for this selection yet." />
        )}
      </Section>
    </>
  );
};

export default Gallery;
