import React from 'react';
import { Link } from 'react-router-dom';
import Carousel from '../components/Carousel';
import Icon from '../components/Icon';
import ContentCard, { CardGrid } from '../components/ContentCard';
import Section from '../components/Section';
import useAsync from '../hooks/useAsync';
import usePageTitle from '../hooks/usePageTitle';
import { activityReader, blogReader } from '../services/content';

const RECENT = 3;

const HIGHLIGHTS = [
  { icon: 'users', title: '100+', subtitle: 'Volunteers', text: 'Active student volunteers making a difference' },
  { icon: 'heart', title: '100+', subtitle: 'Social Impact Activities', text: 'Impactful events organized every year' },
  { icon: 'camp', title: 'Annual', subtitle: 'NSS Camp', text: 'Week-long residential camp for holistic development' },
  { icon: 'sun', title: 'Youth', subtitle: 'For Society', text: 'Empowering young minds to serve the nation' }
];

// Two columns of whole photos, each with its own shape
const PHOTOS = [
  [
    { src: '/corosal/pict nss.jpeg', alt: 'NSS Volunteers', width: 1600, height: 900 },
    { src: '/corosal/blood donation.jpg', alt: 'Blood donation camp', width: 1920, height: 1440 }
  ],
  [
    { src: '/corosal/wtih nakshatra.jpeg', alt: 'Volunteers together', width: 1600, height: 1200 },
    { src: '/corosal/tree_conservation.jpg', alt: 'Tree conservation', width: 1920, height: 1437 }
  ]
];

const Home = () => {
  usePageTitle();
  const { data: activities = [] } = useAsync(activityReader.fetchNewest, RECENT);
  const { data: blogs = [] } = useAsync(blogReader.fetchNewest, RECENT);

  return (
    <>
      <Carousel />

      <Section>
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="w-fit px-4 py-1.5 rounded-full bg-tile text-heading text-sm font-semibold">Welcome to PICT NSS</p>
            <h2 className="mt-4 mb-6 text-4xl md:text-5xl text-heading">Not Me, But You</h2>
            <div className="space-y-4 text-lg leading-relaxed text-ink">
              <p>
                The National Service Scheme (NSS) at Pune Institute of Computer Technology is dedicated to developing the
                personality and character of student youth through voluntary community service. We believe that the welfare
                of an individual is ultimately dependent on the welfare of society as a whole.
              </p>
              <p>
                Our volunteers engage in various social service activities throughout the year, including blood donation
                camps, tree plantation drives, cleanliness campaigns, health awareness programs, and the annual NSS special
                camp. Join us in making a difference!
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/activities" className="btn-primary group px-6 py-3">
                Explore Activities
                <Icon name="arrowRight" className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to="/team" className="btn-outline px-6 py-3"><Icon name="users" className="w-4 h-4" /> Meet Our Team</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {PHOTOS.map((column, index) => (
              <div key={column[0].src} className={`space-y-3 sm:space-y-4 ${index ? 'pt-8' : ''}`}>
                {column.map(({ alt, ...photo }) => (
                  <img key={photo.src} {...photo} alt={alt} loading="lazy" className="w-full h-auto rounded-xl" />
                ))}
                {index === 0 && (
                  <p className="relative w-fit !-mt-6 ml-3 sm:-ml-5 px-5 py-3 rounded-xl bg-[#c8171e] text-white shadow-raised text-sm">
                    <span className="block font-heading text-3xl">5+</span> Years of Service
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section
        tinted
        title="Our Impact"
        text="Through dedication and teamwork, we continue to make meaningful contributions to society"
      >
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {HIGHLIGHTS.map(({ icon, title, subtitle, text }) => (
            <div key={subtitle} className="lift group flex flex-col items-center p-6 text-center rounded-2xl bg-card border border-line shadow-soft">
              <dt className="order-3 font-semibold">{subtitle}</dt>
              <dd className="order-1 mb-4 w-16 h-16 flex items-center justify-center rounded-2xl bg-tile text-heading
                transition duration-300 group-hover:rotate-6 group-hover:bg-action group-hover:text-white">
                <Icon name={icon} className="w-8 h-8" />
              </dd>
              <dd className="order-2 font-heading text-4xl text-heading transition-transform duration-300 group-hover:scale-110">{title}</dd>
              <dd className="order-4 mt-2 text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {activities.length > 0 && (
        <Section
          title="Recent Activities"
          text="Check out our latest initiatives and events"
          link={{ label: 'View All', to: '/activities' }}
        >
          <CardGrid>
            {activities.map((activity) => (
              <ContentCard
                heading="h3"
                key={activity.id}
                to={`/activities/${activity.year}/${activity.id}`}
                image={activity.thumbnail}
                date={activity.date}
                title={activity.title}
                text={activity.shortDescription}
              />
            ))}
          </CardGrid>
        </Section>
      )}

      {blogs.length > 0 && (
        <Section
          tinted
          title="Latest Blogs & Insights"
          text="Stories, updates, and insights from our community"
          link={{ label: 'Read All', to: '/blogs' }}
        >
          <CardGrid>
            {blogs.map((blog) => (
              <ContentCard
                heading="h3"
                key={blog.id}
                to={`/blogs/${blog.id}`}
                image={blog.thumbnail}
                date={blog.date}
                title={blog.title}
                text={blog.shortDescription || blog.description}
                label={blog.category}
                note={{ icon: 'user', text: blog.author }}
                more="Read more"
              />
            ))}
          </CardGrid>
        </Section>
      )}

      <section className="section-padding bg-secondary text-white text-center">
        <div className="container-custom">
          <h2 className="text-3xl md:text-4xl">Ready to Make a Difference?</h2>
          <p className="mt-4 mb-7 mx-auto max-w-2xl text-lg text-white/85">
            Join PICT NSS and be part of a community dedicated to social service and nation-building. Together, we can
            create a positive impact in society.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/camps" className="btn bg-white text-secondary hover:bg-primary"><Icon name="camp" className="w-4 h-4" /> Explore NSS Camp</Link>
            <Link to="/gallery" className="btn border border-white text-white hover:bg-white hover:text-secondary"><Icon name="image" className="w-4 h-4" /> View Gallery</Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
