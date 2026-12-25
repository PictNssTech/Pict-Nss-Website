import React, { useState } from 'react';
import Icon from './Icon';
import { photoUrl, SMALL } from '../utils/photoUrl';

const placeholder = (
  <span className="w-full h-full flex items-center justify-center text-heading/40">
    <Icon name="image" className="w-10 h-10" />
  </span>
);

// A picture in the size it is needed. If that copy fails the original is tried, then the fallback.
const Photo = ({ src, width = SMALL, alt = '', fallback = placeholder, ...props }) => {
  const [failed, setFailed] = useState([]);
  const shown = [photoUrl(src, width), src].find((url) => url && !failed.includes(url));

  if (!shown) return fallback;
  return <img src={shown} alt={alt} onError={() => setFailed([...failed, shown])} {...props} />;
};

export default Photo;
