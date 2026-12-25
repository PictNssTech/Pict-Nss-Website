import React from 'react';
import DetailLayout, { DetailBlock, Paragraphs } from './DetailLayout';
import Icon from './Icon';
import PageHeader from './PageHeader';
import PhotoAlbum from './PhotoAlbum';

const Numbers = ({ items }) => (
  <dl className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
    {items.map(([label, value, icon]) => (
      <div key={label} className="lift group p-5 flex flex-col items-center rounded-2xl bg-card border border-line shadow-soft">
        <dt className="order-3 mt-1 text-sm text-muted">{label}</dt>
        <dd
          className="order-1 w-12 h-12 mb-3 flex items-center justify-center rounded-full bg-tile text-heading
            transition-colors duration-300 group-hover:bg-action group-hover:text-white"
        >
          <Icon name={icon} className="w-6 h-6" />
        </dd>
        <dd className="order-2 text-3xl font-bold text-heading">{value}</dd>
      </div>
    ))}
  </dl>
);

const Checklist = ({ items, icon, color }) => (
  <ul className="space-y-3.5 text-ink">
    {items.map((item) => (
      <li key={item} className="flex gap-3"><Icon name={icon} className={`w-6 h-6 ${color}`} /> {item}</li>
    ))}
  </ul>
);

const Schedule = ({ days }) => (
  <ol className="space-y-3">
    {days.map(({ day, summary }, index) => {
      const number = day.match(/^Day (\d+)$/i)?.[1];
      return (
        <li
          key={index}
          className="group p-3 sm:p-4 flex gap-4 rounded-xl bg-band border border-transparent hover:border-edge transition-colors"
        >
          <h3
            className="flex-shrink-0 min-w-[3.5rem] h-14 px-2 flex flex-col items-center justify-center rounded-xl bg-tile text-heading text-sm font-semibold
              transition-colors duration-300 group-hover:bg-action group-hover:text-white"
          >
            {number ? <>Day <span className="text-xl leading-none font-bold">{number}</span></> : day}
          </h3>
          <p className="self-center leading-relaxed text-ink">{summary}</p>
        </li>
      );
    })}
  </ol>
);

const Testimonials = ({ items }) => (
  <div className="grid sm:grid-cols-2 gap-6">
    {items.map(({ name, role, quote }, index) => (
      <figure key={index} className="p-6 bg-band rounded-xl">
        <blockquote className="leading-relaxed text-ink">“{quote}”</blockquote>
        <figcaption className="mt-4 font-semibold">
          {name}
          {role && <span className="block text-sm font-normal text-muted">{role}</span>}
        </figcaption>
      </figure>
    ))}
  </div>
);

// Everything about one camp. "crumbs" and "back" differ between the pages that show it.
const CampView = ({ camp, crumbs, back, headerExtra, children }) => {
  const { title, dates, location, volunteers, description, stats, objectives, outcomes, schedule, testimonials, thumbnail, gallery } = camp;
  const numbers = [
    ['Activities', stats?.totalActivities, 'activities'],
    ['Volunteers', stats?.totalVolunteers, 'users'],
    ['Villages', stats?.villagesCovered, 'pin'],
    ['Days', stats?.durationDays, 'calendar']
  ].filter(([, value]) => value);

  return (
    <>
      <PageHeader
        title={title}
        image={thumbnail}
        crumbs={crumbs}
        facts={[
          { icon: 'calendar', text: dates },
          { icon: 'pin', text: location },
          { icon: 'users', text: volunteers ? `${volunteers} Volunteers` : '' }
        ]}
      >
        {headerExtra}
      </PageHeader>
      <DetailLayout
        title={title}
        factsTitle="Camp details"
        facts={[['Dates', dates, 'calendar'], ['Place', location, 'pin'], ['Photos', gallery.length, 'image']]}
        back={back}
      >
        {description && <DetailBlock icon="document" title="Camp Overview"><Paragraphs text={description} /></DetailBlock>}
        {numbers.length > 0 && <Numbers items={numbers} />}
        {(objectives?.length > 0 || outcomes?.length > 0) && (
          <div className="grid md:grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-5">
            {objectives?.length > 0 && (
              <DetailBlock icon="clipboard" title="Objectives"><Checklist items={objectives} icon="checkCircle" color="text-heading" /></DetailBlock>
            )}
            {outcomes?.length > 0 && (
              <DetailBlock icon="chart" title="Outcomes"><Checklist items={outcomes} icon="check" color="text-good" /></DetailBlock>
            )}
          </div>
        )}
        {schedule?.length > 0 && <DetailBlock icon="calendar" title="Day-wise Schedule"><Schedule days={schedule} /></DetailBlock>}
        {gallery.length > 0 && <DetailBlock plain icon="image" title="Camp Photo Gallery"><PhotoAlbum links={gallery} title={title} /></DetailBlock>}
        {testimonials?.length > 0 && <DetailBlock icon="chat" title="What Participants Say"><Testimonials items={testimonials} /></DetailBlock>}
        {children}
      </DetailLayout>
    </>
  );
};

export default CampView;
