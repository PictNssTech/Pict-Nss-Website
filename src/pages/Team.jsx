import React, { useState } from 'react';
import ChoiceBar from '../components/ChoiceBar';
import Icon from '../components/Icon';
import PageHeader from '../components/PageHeader';
import PageStatus from '../components/PageStatus';
import Section from '../components/Section';
import TeamCard from '../components/TeamCard';
import useAsync from '../hooks/useAsync';
import { fetchTeam } from '../services/content';

const byOrder = (a, b) => a.order - b.order;

// Boxes under the page title that lead to each group. Alumni are shown without a number.
const GroupLinks = ({ groups }) => (
  <div className="mt-8 grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center gap-3 sm:gap-4">
    {groups
      .filter(({ members }) => members.length)
      .map(({ id, icon, label, members, uncounted }) => (
        <button
          key={id}
          type="button"
          onClick={() => document.getElementById(id).scrollIntoView()}
          className="group sm:min-w-[170px] px-3 py-4 flex flex-col items-center rounded-2xl bg-white/10 border border-white/20
            transition duration-300 hover:-translate-y-1 hover:bg-white/20 active:scale-95"
        >
          <span className="h-10 flex items-center gap-2.5 text-3xl font-bold">
            <Icon name={icon} className="w-7 h-7 transition-transform duration-300 group-hover:scale-110" />
            {!uncounted && members.length}
          </span>
          <span className="mt-1 flex items-center gap-1 text-sm font-medium text-white/90">
            {label} <Icon name="chevronDown" className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
          </span>
        </button>
      ))}
  </div>
);

const Group = ({ id, icon, title, text, members, tinted }) =>
  members.length > 0 && (
    <Section id={id} icon={icon} title={title} text={text} tinted={tinted}>
      <div className="rise-in grid auto-rows-fr grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
        {members.map((member) => <TeamCard key={member.id} member={member} />)}
      </div>
    </Section>
  );

const Team = () => {
  const { loading, error, data: members } = useAsync(fetchTeam);
  const [chosenYear, setChosenYear] = useState(null);

  if (loading || error) return <PageStatus error={error} />;

  const inGroup = (group) => members.filter((member) => member.group === group).sort(byOrder);
  const students = [...inGroup('Core Team'), ...inGroup('Technical Team')];
  // The newest team is shown first; earlier ones stay available as past teams
  const years = [...new Map(students.map(({ year, date }) => [year, date]))].sort(([a], [b]) => b - a);
  const year = chosenYear ?? years[0]?.[0];
  const ofYear = (group) => inGroup(group).filter((member) => member.year === year);

  return (
    <>
      <PageHeader
        title="Our Team"
        text="Meet the dedicated individuals who drive PICT NSS Unit. Together, we work towards building a better society."
        centered
      >
        <GroupLinks
          groups={[
            { id: 'program-officers', icon: 'cap', label: 'Program Officers', members: inGroup('Program Officers') },
            { id: 'core-team', icon: 'users', label: 'Core Team Heads', members: ofYear('Core Team') },
            { id: 'technical-team', icon: 'code', label: 'Technical Team', members: ofYear('Technical Team') },
            { id: 'alumni', icon: 'heart', label: 'Alumni & Leads', members: inGroup('Alumni'), uncounted: true }
          ]}
        />
      </PageHeader>
      <Group
        id="program-officers"
        icon="cap"
        title="Program Officers & Mentors"
        text="Guiding and mentoring the NSS unit with their experience, dedication, and wisdom"
        members={inGroup('Program Officers')}
      />
      {years.length > 1 && (
        <div className="container-custom pb-10">
          <ChoiceBar
            label="Team year"
            options={years.map(([value, text]) => ({ value, text }))}
            selected={year}
            onSelect={setChosenYear}
          />
        </div>
      )}
      <Group
        tinted
        id="core-team"
        icon="users"
        title={`Core Team (${new Map(years).get(year)})`}
        text='Passionate student heads leading NSS initiatives, community engagement, and social impact with the spirit of "Not Me But You"'
        members={ofYear('Core Team')}
      />
      <Group
        id="technical-team"
        icon="code"
        title="Technical Team"
        text="Architecting, building, and maintaining the digital infrastructure and web presence of PICT NSS Unit"
        members={ofYear('Technical Team')}
      />
      <Group
        tinted
        id="alumni"
        icon="heart"
        title="Alumni & Former Leads"
        text="Honoring former student leaders whose dedication, guidance, and leadership laid the foundations for the PICT NSS Unit"
        members={inGroup('Alumni')}
      />
      <Section
        icon="chat"
        title="Want to Join Our Team?"
        text="We're always looking for enthusiastic students who want to make a positive impact in society. Join PICT NSS and be part of something meaningful."
      >
        <div className="flex flex-wrap gap-3">
          <a href="mailto:nss@pict.edu" className="btn-primary"><Icon name="mail" className="w-4 h-4" /> Contact Us</a>
          <a href="https://www.instagram.com/pictnss/" target="_blank" rel="noopener noreferrer" className="btn-outline"><Icon name="external" className="w-4 h-4" /> Follow Us</a>
        </div>
      </Section>
    </>
  );
};

export default Team;
