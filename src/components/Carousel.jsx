import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';

const SLIDES = [
  { src: '/corosal/pict nss (main image).jpg', title: 'PICT NSS', motto: 'Not Me, But You', text: 'Empowering communities through selfless service' },
  { src: '/corosal/blood donation.jpg', title: 'Gift of Life', text: 'Every drop counts. Join our blood donation drives' },
  { src: '/corosal/treeplantation.jpg', title: 'Green Tomorrow', text: 'Planting seeds of hope for a sustainable future' },
  { src: '/corosal/cleanliness drive.jpg', title: 'Swachh Bharat', text: 'Building cleaner, healthier communities for all' },
  { src: '/corosal/wtih nakshatra.jpeg', title: 'Stronger Together', text: '100+ volunteers dedicated to social change' },
  { src: '/corosal/rakhi celebration.jpg', title: 'Rakhi Celebration', text: 'Celebrating traditions and bonds' },
  { src: '/corosal/tree_conservation.jpg', title: 'Tree Conservation', text: 'Preserving nature for future generations' },
  { src: '/corosal/school_teaching.jpeg', title: 'Education for All', text: 'Empowering students through quality education' }
];

const SLIDE_MS = 6000;
const wrap = (index) => (index + SLIDES.length) % SLIDES.length;
const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const controlClass = 'w-10 h-10 flex items-center justify-center rounded-full text-white hover:bg-white/15 transition-colors';

const Carousel = () => {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(() => !prefersStill());
  const [held, setHeld] = useState(false); // paused while the pointer or keyboard is on the banner

  useEffect(() => {
    if (!playing || held) return undefined;
    const timer = setTimeout(() => setCurrent(wrap(current + 1)), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [current, playing, held]);

  const { title, motto, text } = SLIDES[current];
  // Photos are loaded one ahead, and kept once they have been shown
  const loaded = useRef(new Set());
  loaded.current.add(current).add(wrap(current + 1));

  return (
    <section
      aria-roledescription="carousel"
      aria-label="PICT NSS in pictures"
      className="bg-hero text-white"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div className="container-custom pt-5 pb-8 lg:py-8 grid gap-6 lg:gap-12 lg:grid-cols-[minmax(0,1fr),auto] items-center">
        <div className="order-2 lg:order-1">
          <div className="min-h-[168px] sm:min-h-0 lg:min-h-[270px] flex flex-col lg:justify-end">
            <p className="hidden sm:block border-l-[3px] border-mark pl-3 text-sm text-white/85">National Service Scheme</p>
            <h1 className="sm:mt-4 text-4xl sm:text-5xl xl:text-6xl leading-tight">{title}</h1>
            {motto && <p className="mt-1 font-heading text-2xl xl:text-3xl text-primary">{motto}</p>}
            <p className="mt-3 text-lg text-white/85 max-w-md">{text}</p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link to="/activities" className="btn bg-white text-secondary hover:bg-primary">Explore Activities</Link>
            <div className="flex items-center -ml-2.5">
              <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause slides' : 'Play slides'} className={controlClass}>
                <Icon name={playing ? 'pause' : 'play'} />
              </button>
              <button type="button" onClick={() => setCurrent(wrap(current - 1))} aria-label="Previous slide" className={controlClass}>
                <Icon name="chevronLeft" />
              </button>
              <span className="w-12 whitespace-nowrap text-center text-sm tabular-nums">{current + 1} / {SLIDES.length}</span>
              <button type="button" onClick={() => setCurrent(wrap(current + 1))} aria-label="Next slide" className={controlClass}>
                <Icon name="chevronRight" />
              </button>
            </div>
          </div>
        </div>

        {/* Sized so that the whole photo fits on the screen next to the text */}
        <div
          className="order-1 lg:order-2 relative w-full lg:w-[clamp(24rem,min(56vw,calc((100vh-160px)*4/3)),52rem)] aspect-[4/3]
            rounded-xl overflow-hidden border-4 border-line bg-foot"
        >
          {SLIDES.map(({ src }, index) =>
            loaded.current.has(index) ? (
              <div
                key={src}
                className={`absolute inset-0 transition-opacity duration-1000 ${index === current ? 'opacity-100' : 'opacity-0'}`}
              >
                {/* Wide photos leave space above and below, filled with a soft copy of the same photo */}
                <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-60" />
                <img src={src} alt="" className="relative w-full h-full object-contain" />
              </div>
            ) : null
          )}
        </div>
      </div>
    </section>
  );
};

export default Carousel;
