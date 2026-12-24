// Identifies an image from its first bytes. The file name and type sent by the
// browser can be anything, so they are not trusted.
const detectImageType = (buffer) => {
  const hex = buffer.subarray(0, 8).toString('hex');
  if (hex.startsWith('ffd8ff')) return 'jpg';
  if (hex === '89504e470d0a1a0a') return 'png';
  if (buffer.toString('latin1', 0, 4) === 'RIFF' && buffer.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return null;
};

module.exports = detectImageType;
