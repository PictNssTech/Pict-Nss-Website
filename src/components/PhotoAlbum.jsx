import React, { useState } from 'react';
import PagedWindow from './PagedWindow';
import PhotoGrid from './PhotoGrid';

const PER_PAGE = 6;

// The photos of one record, given as links
const PhotoAlbum = ({ links, title }) => {
  const [page, setPage] = useState(1);
  const photos = links.map((src, index) => ({ src, title: `${title} - Image ${index + 1}` }));

  return (
    <PagedWindow list={{ page, setPage, perPage: PER_PAGE, total: photos.length }} older="More Photos" newer="Back">
      <PhotoGrid photos={photos} from={(page - 1) * PER_PAGE} count={PER_PAGE} />
    </PagedWindow>
  );
};

export default PhotoAlbum;
