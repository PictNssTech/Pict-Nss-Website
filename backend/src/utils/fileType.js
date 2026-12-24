const MP4_BRAND = /^(isom|iso\d|mp4\d|avc1|M4V|MSNV|dash)/;

// Identifies a file from its first bytes. The name and type sent by the browser
// can be anything, so they are not trusted.
const detectFileType = (buffer) => {
  const hex = buffer.subarray(0, 8).toString('hex');
  const text = (start, end) => buffer.toString('latin1', start, end);
  if (hex.startsWith('ffd8ff')) return { kind: 'image', format: 'jpg' };
  if (hex === '89504e470d0a1a0a') return { kind: 'image', format: 'png' };
  if (text(0, 4) === 'RIFF' && text(8, 12) === 'WEBP') return { kind: 'image', format: 'webp' };
  if (text(0, 5) === '%PDF-') return { kind: 'pdf', format: 'pdf' };
  if (text(4, 8) === 'ftyp' && MP4_BRAND.test(text(8, 12))) return { kind: 'video', format: 'mp4' };
  return null;
};

module.exports = detectFileType;
