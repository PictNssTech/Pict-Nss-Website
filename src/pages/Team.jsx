/**
 * Team Page Component
 * Displays team members in ordered sections:
 * 1. Program Officers & Mentors
 * 2. Technical Team
 * 3. Core Team (2026–27) - Symmetrical Line/Row Layout Model
 * 4. Active Volunteers
 * 5. Alumni & Former Leads
 *
 * Supports dynamic real-time updates from Admin Dashboard Store with static fallback
 */

import React, { useState, useEffect } from 'react';
import TeamCard from '../components/TeamCard';
import { teamMembers as staticTeam } from '../data/team';
import { getModuleItems } from './admin/adminStore';

const Team = () => {
  // Direct clean read from src/data/team.js (hardcoded single source of truth, updated once a year)
  const teamState = staticTeam;

  /*
  // Dynamic admin sync kept commented for future reference
  const [teamState, setTeamState] = useState(() => staticTeam);
  useEffect(() => {
    const handleSync = () => {
      try {
        const stored = getModuleItems('team');
        if (stored && stored.length > 0) {
          setTeamState({
            programOfficers: stored.filter((m) => m.section === 'officers' || m.section === 'programOfficers'),
            technicalTeam: stored.filter((m) => m.section === 'technical'),
            coreTeam: stored.filter((m) => m.section === 'core'),
            volunteers: stored.filter((m) => m.section === 'volunteers'),
            alumni: stored.filter((m) => m.section === 'alumni'),
          });
        }
      } catch (e) {}
    };
    window.addEventListener('storage', handleSync);
    return () => window.removeEventListener('storage', handleSync);
  }, []);
  */

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Count active members for stats
  const activeCounts = {
    officers: teamState.programOfficers?.length || 0,
    techTeam: teamState.technicalTeam?.length || 0,
    coreTeam: teamState.coreTeam?.length || 0,
    alumni: teamState.alumni?.length || 0,
    volunteers: teamState.volunteers?.length || 0,
  };

  return (
    <div className="min-h-screen bg-softGrey pt-24 pb-16">
      {/* Page Header */}
      <div className="bg-secondary py-12 md:py-16 mb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 animate-fade-in">
              Our Team
            </h1>
            <p className="text-white/80 text-lg max-w-2xl mx-auto animate-slide-up">
              Meet the dedicated individuals who drive PICT NSS Unit.
              Together, we work towards building a better society.
            </p>

            {/* Team Navigation & Stats - 4 Clickable Options */}
            <div className="mt-8 flex flex-wrap justify-center gap-4 sm:gap-6">
              {/* 1. Program Officers */}
              <button
                type="button"
                onClick={() => scrollToSection('program-officers')}
                className="group flex flex-col items-center justify-center min-w-[140px] sm:min-w-[170px] px-5 py-4 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 border border-white/15 hover:border-primary/60 backdrop-blur-md shadow-lg transition-all duration-300 transform hover:-translate-y-1 text-center cursor-pointer"
                title="Jump to Program Officers"
              >
                <p className="text-3xl sm:text-4xl font-black text-primary group-hover:scale-105 transition-transform">
                  {activeCounts.officers}
                </p>
                <div className="flex items-center gap-1 mt-1 text-white/90 group-hover:text-white text-xs sm:text-sm font-bold">
                  <span>Program Officers</span>
                  <svg className="w-3.5 h-3.5 text-primary opacity-70 group-hover:opacity-100 group-hover:translate-y-0.5 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              {/* 2. Technical Team */}
              <button
                type="button"
                onClick={() => scrollToSection('technical-team')}
                className="group flex flex-col items-center justify-center min-w-[140px] sm:min-w-[170px] px-5 py-4 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 border border-white/15 hover:border-primary/60 backdrop-blur-md shadow-lg transition-all duration-300 transform hover:-translate-y-1 text-center cursor-pointer"
                title="Jump to Technical Team"
              >
                <p className="text-3xl sm:text-4xl font-black text-primary group-hover:scale-105 transition-transform">
                  {activeCounts.techTeam}
                </p>
                <div className="flex items-center gap-1 mt-1 text-white/90 group-hover:text-white text-xs sm:text-sm font-bold">
                  <span>Technical Team</span>
                  <svg className="w-3.5 h-3.5 text-primary opacity-70 group-hover:opacity-100 group-hover:translate-y-0.5 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              {/* 3. Core Team Heads */}
              <button
                type="button"
                onClick={() => scrollToSection('core-team')}
                className="group flex flex-col items-center justify-center min-w-[140px] sm:min-w-[170px] px-5 py-4 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 border border-white/15 hover:border-primary/60 backdrop-blur-md shadow-lg transition-all duration-300 transform hover:-translate-y-1 text-center cursor-pointer"
                title="Jump to Core Team Heads"
              >
                <p className="text-3xl sm:text-4xl font-black text-primary group-hover:scale-105 transition-transform">
                  {activeCounts.coreTeam}
                </p>
                <div className="flex items-center gap-1 mt-1 text-white/90 group-hover:text-white text-xs sm:text-sm font-bold">
                  <span>Core Team Heads</span>
                  <svg className="w-3.5 h-3.5 text-primary opacity-70 group-hover:opacity-100 group-hover:translate-y-0.5 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              {/* 4. Alumni & Leads (No count displayed, fully clickable) */}
              <button
                type="button"
                onClick={() => scrollToSection('alumni')}
                className="group flex flex-col items-center justify-center min-w-[140px] sm:min-w-[170px] px-5 py-4 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 border border-white/15 hover:border-primary/60 backdrop-blur-md shadow-lg transition-all duration-300 transform hover:-translate-y-1 text-center cursor-pointer"
                title="Jump to Alumni & Leads"
              >
                <div className="h-9 sm:h-10 flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-primary/25 border border-primary/40 flex items-center justify-center text-primary group-hover:scale-110 transition-transform shadow-inner">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                    </svg>
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-1 text-white/90 group-hover:text-white text-xs sm:text-sm font-bold">
                  <span>Alumni & Leads</span>
                  <svg className="w-3.5 h-3.5 text-primary opacity-70 group-hover:opacity-100 group-hover:translate-y-0.5 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section 1: Program Officers & Mentors */}
        {teamState.programOfficers && teamState.programOfficers.length > 0 && (
          <section id="program-officers" className="mb-16 scroll-mt-28">
            <div className="text-center mb-16">
              <span className="inline-block bg-primary text-secondary text-sm font-semibold px-4 py-1.5 rounded-full mb-3 shadow-sm">
                Leadership
              </span>
              <h2 className="text-3xl font-bold text-textDark">Program Officers & Mentors</h2>
              <p className="text-gray-600 mt-2 max-w-2xl mx-auto">
                Guiding and mentoring the NSS unit with their experience, dedication, and wisdom
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-8">
              {teamState.programOfficers.map((member, index) => (
                <div
                  key={member.id}
                  className="w-full sm:w-auto animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <TeamCard member={member} variant="large" />
                </div>
              ))}
            </div>
          </section>
        )}


        {/* Section 2: Technical Team */}
        {teamState.technicalTeam && teamState.technicalTeam.length > 0 && (
          <section id="technical-team" className="mb-20 scroll-mt-28">
            <div className="text-center mb-16">
              <span className="inline-block bg-primary text-secondary text-sm font-semibold px-4 py-1.5 rounded-full mb-3 shadow-sm">
                Behind the Scenes
              </span>
              <h2 className="text-3xl font-bold text-textDark">Technical Team</h2>
              <p className="text-gray-600 mt-2 max-w-2xl mx-auto">
                Architecting, building, and maintaining the digital infrastructure and web presence of PICT NSS Unit
              </p>
            </div>

            <div className="flex flex-col items-center gap-10">
              {(() => {
                const lineGroups = {};
                teamState.technicalTeam.forEach((member) => {
                  const ln = member.line || 1;
                  if (!lineGroups[ln]) lineGroups[ln] = [];
                  lineGroups[ln].push(member);
                });
                return Object.keys(lineGroups)
                  .sort((a, b) => Number(a) - Number(b))
                  .map((lineNum) => {
                    const sorted = lineGroups[lineNum].sort((a, b) => (a.orderInLine || 1) - (b.orderInLine || 1));
                    const count  = sorted.length;
                    const cardW  = count === 1 ? 'w-80' : count <= 3 ? 'w-72' : count <= 5 ? 'w-64' : 'w-56';
                    return (
                      <div key={lineNum} className="w-full flex flex-wrap justify-center items-start gap-8 px-2 sm:px-4">
                        {sorted.map((member, index) => (
                          <div key={member.id} className="flex justify-center animate-fade-in" style={{ animationDelay: `${index * 120}ms` }}>
                            <div className={cardW}>
                              <TeamCard member={member} variant={member.variant || (count === 1 ? 'large' : 'default')} />
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  });
              })()}
            </div>
          </section>
        )}

        {/* Section 3: Core Team (2026–27) - Symmetrical Row & Order Layout */}
        {teamState.coreTeam && teamState.coreTeam.length > 0 && (
          <section id="core-team" className="mb-24 scroll-mt-28">
            <div className="text-center mb-16">
              <span className="inline-block bg-primary text-secondary text-sm font-semibold px-4 py-1.5 rounded-full mb-3 shadow-sm">
                Student Leadership 2026–27
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-textDark">Core Team (2026–27)</h2>
              <p className="text-gray-600 mt-2 max-w-2xl mx-auto">
                Passionate student heads leading NSS initiatives, community engagement, and social impact with the spirit of "Not Me But You"
              </p>
            </div>

            <div className="flex flex-col items-center gap-10">
              {(() => {
                const lineGroups = {};
                teamState.coreTeam.forEach((member) => {
                  const ln = member.line || 1;
                  if (!lineGroups[ln]) lineGroups[ln] = [];
                  lineGroups[ln].push(member);
                });
                return Object.keys(lineGroups)
                  .sort((a, b) => Number(a) - Number(b))
                  .map((lineNum) => {
                    const sorted = lineGroups[lineNum].sort((a, b) => (a.orderInLine || 1) - (b.orderInLine || 1));
                    const count  = sorted.length;
                    const cardW  = count === 1 ? 'w-80' : count <= 3 ? 'w-72' : count <= 5 ? 'w-64' : 'w-56';
                    return (
                      <div key={lineNum} className="w-full flex flex-wrap justify-center items-start gap-8 px-2 sm:px-4">
                        {sorted.map((member, index) => (
                          <div key={member.id} className="flex justify-center animate-fade-in" style={{ animationDelay: `${index * 80}ms` }}>
                            <div className={cardW}>
                              <TeamCard member={member} variant={member.variant || (count === 1 ? 'large' : 'default')} />
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  });
              })()}
            </div>
          </section>
        )}


        {/* Section 4: Active Volunteers */}
        {teamState.volunteers && teamState.volunteers.length > 0 && (
          <section className="mb-16">
            <div className="text-center mb-16">
              <span className="inline-block bg-primary text-secondary text-sm font-semibold px-4 py-1.5 rounded-full mb-3 shadow-sm">
                Heart of NSS
              </span>
              <h2 className="text-3xl font-bold text-textDark">Active Volunteers</h2>
              <p className="text-gray-600 mt-2">
                The backbone of our organization - dedicated students making a difference every single day
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {teamState.volunteers.map((member, index) => (
                <div
                  key={member.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <TeamCard member={member} variant="small" />
                </div>
              ))}
            </div>

            <div className="mt-8 text-center">
              <p className="text-gray-500">
                And many more dedicated volunteers working relentlessly on the ground...
              </p>
            </div>
          </section>
        )}

        {/* Section 5: Alumni & Former Leads */}
        {teamState.alumni && teamState.alumni.length > 0 && (
          <section id="alumni" className="mb-20 scroll-mt-28">
            <div className="text-center mb-16">
              <span className="inline-block bg-primary text-secondary text-sm font-semibold px-4 py-1.5 rounded-full mb-3 shadow-sm">
                Legacy & Mentorship
              </span>
              <h2 className="text-3xl font-bold text-textDark">Alumni & Former Leads</h2>
              <p className="text-gray-600 mt-2 max-w-2xl mx-auto">
                Honoring former student leaders whose dedication, guidance, and leadership laid the foundations for the PICT NSS Unit
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-8 px-4 sm:px-8">
              {teamState.alumni.map((member, index) => (
                <div
                  key={member.id}
                  className="w-full sm:w-auto flex justify-center animate-fade-in"
                  style={{ animationDelay: `${index * 150}ms` }}
                >
                  <TeamCard member={member} variant="default" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Join Us CTA */}
        <section className="bg-secondary rounded-2xl p-8 md:p-12 text-center">
          <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">
            Want to Join Our Team?
          </h3>
          <p className="text-white/80 max-w-2xl mx-auto mb-6">
            We're always looking for enthusiastic students who want to make a positive
            impact in society. Join PICT NSS and be part of something meaningful.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="mailto:nss@pict.edu"
              className="inline-flex items-center px-6 py-3 bg-white text-secondary font-semibold 
                rounded-xl hover:bg-accent hover:text-white transform hover:scale-105 transition-all duration-300"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              Contact Us
            </a>
            <a
              href="https://instagram.com/pictnss"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-6 py-3 bg-transparent border-2 border-white 
                text-white font-semibold rounded-xl hover:bg-white hover:text-secondary 
                transform hover:scale-105 transition-all duration-300"
            >
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
              Follow Us
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Team;
