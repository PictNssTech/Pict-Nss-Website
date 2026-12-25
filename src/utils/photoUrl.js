/**
 * Asks Cloudinary for a smaller copy of a photo. An original can be 5 MB, while the
 * copy on a card is about 50 KB. The stored photo is not changed.
 * Keep to these two sizes: Cloudinary counts every new size of every photo.
 */
export const SMALL = 640; // cards and photo grids
export const LARGE = 1600; // full screen and page headers

const CLOUDINARY = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/)(image|video)(\/upload\/)(?:.*?\/)?(v\d+\/.+)$/;

// Links from anywhere else are returned as they are
export const photoUrl = (src, width = SMALL) => {
  const [, account, type, upload, file] = src?.match(CLOUDINARY) || [];
  return type === 'image' ? `${account}image${upload}f_auto,q_auto,c_limit,w_${width}/${file}` : src;
};

// A still picture of a video, so that the video itself loads only when it is opened
export const videoPoster = (src) => {
  const [, account, type, upload, file] = src?.match(CLOUDINARY) || [];
  return type === 'video' ? `${account}video${upload}so_0,f_auto,q_auto,c_limit,w_${SMALL}/${file.replace(/\.\w+$/, '.jpg')}` : null;
};
