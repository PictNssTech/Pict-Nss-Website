import React, { useEffect, useRef } from 'react';
import Icon from './Icon';
import Photo from './Photo';
import { LARGE } from '../utils/photoUrl';

export const isVideo = (src) => /\.mp4$/i.test(src);

const buttonClass = 'flex items-center justify-center w-11 h-11 rounded-full text-white bg-white/10 hover:bg-white/25 transition-colors';

// Full-screen view of one photo or video, with arrows, arrow keys and Escape
const Lightbox = ({ photos, index, onChange, onClose }) => {
  const dialog = useRef(null);
  const { src, title, category } = photos[index];
  const move = (step) => onChange((index + step + photos.length) % photos.length);

  const onKeyDown = (e) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowLeft') move(-1);
    if (e.key === 'ArrowRight') move(1);
    if (e.key === 'Tab') {
      // Keep the keyboard inside the viewer
      const buttons = [...dialog.current.querySelectorAll('button')];
      const edge = e.shiftKey ? buttons[0] : buttons[buttons.length - 1];
      if (document.activeElement === edge || document.activeElement === dialog.current) {
        e.preventDefault();
        (e.shiftKey ? buttons[buttons.length - 1] : buttons[0]).focus();
      }
    }
  };

  // Take the keyboard while open, and give it back to the photo that was clicked
  useEffect(() => {
    const opener = document.activeElement;
    dialog.current.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      opener?.focus();
    };
  }, []);

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-[60] flex flex-col bg-black/95 text-white focus-visible:ring-0"
    >
      <div className="flex items-center justify-between p-4">
        <span className="text-sm">{index + 1} / {photos.length}</span>
        <button type="button" onClick={onClose} aria-label="Close" className={buttonClass}><Icon name="close" /></button>
      </div>
      <div className="flex-1 min-h-0 px-4 flex items-center justify-center" onClick={(e) => e.target === e.currentTarget && onClose()}>
        {isVideo(src) ? (
          <video key={src} src={src} controls autoPlay className="max-w-full max-h-full" />
        ) : (
          <Photo key={src} src={src} width={LARGE} alt={title} className="max-w-full max-h-full object-contain" />
        )}
      </div>
      <div className="p-4 flex items-center justify-between gap-4">
        <button type="button" onClick={() => move(-1)} aria-label="Previous" className={buttonClass}><Icon name="chevronLeft" /></button>
        <p className="text-center text-sm">
          {title}
          {category && category !== title && <span className="block text-white/70">{category}</span>}
        </p>
        <button type="button" onClick={() => move(1)} aria-label="Next" className={buttonClass}><Icon name="chevronRight" /></button>
      </div>
    </div>
  );
};

export default Lightbox;
