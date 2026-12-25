import React from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import { MENU } from '../data/navigation';

const SOCIAL = [
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/pictnss/',
    path: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z'
  },
  {
    name: 'X',
    href: 'https://x.com/pictnss',
    path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z'
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/company/pictnss/',
    path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@PICTNSS',
    path: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z'
  }
];

const PLACE = encodeURIComponent('Pune Institute of Computer Technology, Dhankawadi, Pune 411043');

const linkClass = 'text-white/85 hover:text-white hover:underline';

const Footer = () => (
  <footer className="bg-foot text-white">
    <div className="container-custom py-12 grid sm:grid-cols-2 lg:grid-cols-[1.2fr,1fr,2fr] gap-10 lg:gap-12">
      <div className="sm:col-span-2 lg:col-span-1">
        <div className="flex items-center gap-4">
          <img src="/nss.png" alt="" className="w-14 h-14 rounded-full" />
          <p className="font-heading text-2xl">PICT NSS Unit</p>
        </div>
        <p className="mt-5 max-w-md text-white/85 leading-relaxed">
          The National Service Scheme (NSS) at PICT aims to develop student personality through community service. We
          believe in learning through serving and building responsible citizens.
        </p>
        <div className="mt-6 pl-4 border-l-2 border-accent">
          <p className="text-sm text-white/75">NSS Motto</p>
          <p className="font-heading text-xl">“Not Me, But You”</p>
          <p className="mt-1 text-sm text-white/75">Expressing the essence of democratic living</p>
        </div>
      </div>

      <nav aria-label="Footer">
        <h2 className="text-xl mb-4">Quick Links</h2>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 whitespace-nowrap">
          {MENU.map(({ label, to }) => (
            <li key={to}>
              <Link to={to} className="group inline-flex items-center gap-1.5 text-white/85 hover:text-white">
                <Icon name="chevronRight" className="w-4 h-4 text-white/60 transition-transform group-hover:translate-x-1" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sm:col-span-2 lg:col-span-1 grid content-start sm:grid-cols-[1.2fr,1fr] gap-x-6">
        <h2 className="text-xl mb-4 sm:col-span-2">Contact Us</h2>
        <div>
          <address className="not-italic text-white/85 space-y-2.5">
            <p className="flex gap-3">
              <Icon name="pin" className="w-5 h-5 mt-0.5" />
              <span>
                PICT, Survey No. 27, Near Trimurti Chowk,
                <br />
                Dhankawadi, Pune - 411043
              </span>
            </p>
            <p className="flex items-center gap-3">
              <Icon name="mail" /> <a href="mailto:nss@pict.edu" className={linkClass}>nss@pict.edu</a>
            </p>
            <p className="flex items-center gap-3">
              <Icon name="phone" /> <a href="tel:+912024371101" className={linkClass}>+91 20 2437 1101</a>
            </p>
          </address>
          <ul className="mt-5 flex gap-3">
            {SOCIAL.map(({ name, href, path }) => (
              <li key={name}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`PICT NSS on ${name}`}
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white hover:text-secondary hover:scale-110 transition duration-200"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d={path} /></svg>
                </a>
              </li>
            ))}
          </ul>
        </div>
        {/* The whole map is one link: it opens the college in Google Maps */}
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${PLACE}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group block mt-6 sm:mt-0 self-start rounded-xl overflow-hidden border border-white/20 bg-white/10 hover:border-white/60 transition-colors"
        >
          <span className="relative block h-44">
            {/* Seen while the map loads, or if it cannot */}
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-white/75">
              <Icon name="pin" className="w-7 h-7" /> PICT, Dhankawadi
            </span>
            <iframe
              title="Map showing PICT, Dhankawadi"
              src={`https://www.google.com/maps?q=${PLACE}&z=15&output=embed`}
              loading="lazy"
              tabIndex={-1}
              className="relative block w-full h-full border-0 pointer-events-none"
            />
          </span>
          <span className="flex items-center justify-center gap-2 py-2.5 text-sm font-medium group-hover:underline">
            <Icon name="pin" className="w-4 h-4" /> Open in Google Maps
          </span>
        </a>
      </div>
    </div>

    <div className="border-t border-white/15">
      <div className="container-custom py-5 grid md:grid-cols-[1fr,auto,1fr] items-center gap-x-6 gap-y-2 text-center text-sm text-white/75">
        <p className="md:text-left">© {new Date().getFullYear()} PICT NSS Unit. All rights reserved.</p>
        <p>Made with <span className="text-[#ff4d55]">❤</span> by NSS Volunteers</p>
        <Link to="/admin/login" className="inline-flex items-center gap-1.5 justify-self-center md:justify-self-end text-xs text-white/60 hover:text-white">
          <Icon name="lock" className="w-3.5 h-3.5" /> Admin
        </Link>
      </div>
    </div>
  </footer>
);

export default Footer;
