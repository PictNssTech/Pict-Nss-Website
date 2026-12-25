import React, { useState } from 'react';
import Icon from './Icon';
import Lightbox, { isVideo } from './Lightbox';
import Photo from './Photo';
import { videoPoster } from '../utils/photoUrl';

/**
 * Even grid of photos and videos that open full screen. photos: [{ src, title, category }]
 *   from, count  show only this many, starting here. All photos can still be viewed full screen.
 */
const PhotoGrid = ({ photos, from = 0, count = photos.length, columns = 'grid-cols-2 md:grid-cols-3' }) => {
  const [openIndex, setOpenIndex] = useState(null);
  const shown = photos.slice(from, from + count);

  return (
    <>
      <div className={`grid gap-2 sm:gap-3 ${columns}`}>
        {shown.map(({ src, title }, index) => (
          <button
            key={`${src}-${index}`}
            type="button"
            onClick={() => setOpenIndex(from + index)}
            aria-label={`Open ${title}`}
            className="group relative aspect-[4/3] rounded-lg overflow-hidden bg-tile"
          >
            <Photo
              src={isVideo(src) ? videoPoster(src) : src}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            {isVideo(src) && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-white">
                <Icon name="play" className="w-12 h-12" />
              </span>
            )}
          </button>
        ))}
      </div>
      {openIndex !== null && (
        <Lightbox photos={photos} index={openIndex} onChange={setOpenIndex} onClose={() => setOpenIndex(null)} />
      )}
    </>
  );
};

export default PhotoGrid;
