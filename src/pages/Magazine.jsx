/**
 * Magazine Page
 * Displays year-wise magazine cards styled like thin booklets
 * Uses NSS Blue and Red accents
 */

import React, { useState } from 'react';
import MagazineViewer from '../components/MagazineViewer';
import PageStatus from '../components/PageStatus';
import useAsync from '../hooks/useAsync';
import { fetchMagazines } from '../services/content';

const LINK_CLASS = 'text-secondary text-sm font-semibold hover:underline';

const Magazine = () => {
  const [selectedMagazine, setSelectedMagazine] = useState(null);
  const { loading, error, data: magazines } = useAsync(fetchMagazines);

  if (loading || error) return <PageStatus error={error} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-softGrey via-white to-primary/20 pt-28 pb-20">
      {/* Header Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 md:mb-16">
        <div className="text-center animate-fadeIn">
          {/* Title Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary rounded-full mb-6">
            <svg className="w-5 h-5 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <span className="text-secondary font-medium text-sm">Digital Yearbooks</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-textDark mb-4">
            NSS <span className="text-secondary">Magazine</span>
          </h1>
          <p className="text-gray-600 text-lg md:text-xl max-w-2xl mx-auto mb-6">
            Explore our annual publications showcasing the journey of service, 
            dedication, and community impact through the years.
          </p>
          
          {/* Decorative Line */}
          <div className="flex items-center justify-center gap-3">
            <div className="w-12 h-1 bg-secondary rounded-full"></div>
            <div className="w-3 h-3 bg-accent rounded-full"></div>
            <div className="w-12 h-1 bg-secondary rounded-full"></div>
          </div>
        </div>
      </div>

      {magazines.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {magazines.map((magazine) => {
            const hasPages = magazine.pages.length > 0;
            const cover = (
              <>
                <div className="aspect-[3/4] overflow-hidden rounded-xl shadow-lg" style={{ background: magazine.accentColor }}>
                  {magazine.coverImage ? (
                    <img src={magazine.coverImage} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <span className="h-full flex items-center justify-center text-white text-5xl font-bold">{magazine.year}</span>
                  )}
                </div>
                <h2 className="mt-4 text-xl font-bold text-textDark group-hover:text-secondary">{magazine.title}</h2>
              </>
            );
            return (
              <div key={magazine.id} className="bg-white rounded-2xl p-5 shadow-card border-b-4" style={{ borderColor: magazine.secondaryAccent }}>
                {hasPages ? (
                  <button type="button" onClick={() => setSelectedMagazine(magazine)} className="group w-full text-left">{cover}</button>
                ) : (
                  <a href={magazine.pdfUrl} target="_blank" rel="noopener noreferrer" className="group block">{cover}</a>
                )}
                {magazine.subtitle && <p className="text-secondary text-sm">{magazine.subtitle}</p>}
                <p className="text-gray-500 text-xs mt-1">{magazine.publishDate}</p>
                {magazine.description && <p className="text-gray-600 text-sm mt-2 line-clamp-3">{magazine.description}</p>}
                <div className="mt-3 flex gap-4">
                  {hasPages && (
                    <button type="button" onClick={() => setSelectedMagazine(magazine)} className={LINK_CLASS}>Read online</button>
                  )}
                  {magazine.pdfUrl && (
                    <a href={magazine.pdfUrl} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>Open PDF</a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedMagazine && (
        <MagazineViewer magazine={selectedMagazine} onClose={() => setSelectedMagazine(null)} />
      )}

      {/* Shown until the first magazine is published */}
      {magazines.length === 0 && <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100 text-center animate-fadeIn">
          {/* Icon */}
          <div className="w-20 h-20 bg-gradient-to-br from-secondary to-[#3d40a8] 
            rounded-2xl flex items-center justify-center shadow-lg shadow-secondary/30 mx-auto mb-6">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          
          <h2 className="text-3xl md:text-4xl font-bold text-textDark mb-4">
            Coming Soon
          </h2>
          <p className="text-gray-600 text-lg max-w-xl mx-auto mb-6">
            Our NSS magazines are being digitized and will be available here shortly. 
            Stay tuned for our annual publications documenting the journey of service and community impact.
          </p>
          
          {/* Decorative dots */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="w-2 h-2 bg-secondary rounded-full animate-pulse"></div>
            <div className="w-2 h-2 bg-secondary/60 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-2 h-2 bg-secondary/30 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
          </div>

          <p className="text-gray-400 text-sm">
            📖 Check back soon for our complete magazine archive
          </p>
        </div>
      </div>}

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes shine {
          0% {
            transform: translateX(-100%) skewX(-15deg);
          }
          100% {
            transform: translateX(200%) skewX(-15deg);
          }
        }
      `}</style>
    </div>
  );
};

export default Magazine;
