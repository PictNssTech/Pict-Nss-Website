import React, { useEffect, useState } from 'react';
import ContentCard, { CardGrid } from '../components/ContentCard';
import Icon from '../components/Icon';
import Message from '../components/Message';
import PagedWindow from '../components/PagedWindow';
import PageHeader from '../components/PageHeader';
import PageStatus from '../components/PageStatus';
import Section from '../components/Section';
import useListParams from '../hooks/useListParams';
import usePages, { useCardCount } from '../hooks/usePages';
import { blogReader } from '../services/content';

const TYPING_MS = 350;

const BlogList = () => {
  const [params, setParams] = useListParams();
  const search = params.search || '';
  const [query, setQuery] = useState(search);
  const list = usePages(blogReader.fetchCards, search ? { search } : {}, useCardCount(3, 6));
  const { items: blogs, total, ready, loading, error } = list;

  // Searches once the visitor stops typing
  useEffect(() => {
    const wanted = query.trim();
    if (wanted === search) return undefined;
    const timer = setTimeout(() => setParams({ search: wanted }), TYPING_MS);
    return () => clearTimeout(timer);
  }, [query, search, setParams]);

  if (error || !ready) return <PageStatus error={error} />;

  return (
    <>
      <PageHeader
        title="Volunteer Blogs"
        text="Read inspiring stories and experiences shared by our NSS volunteers. Every camp, every activity, every moment of service has a story."
        icon="news"
        centered
        wave
      />
      <Section tinted>
        <div className="relative max-w-lg mx-auto mb-8 text-muted">
          <Icon name="search" className="w-5 h-5 absolute left-4 top-3.5" />
          <input
            type="search"
            aria-label="Search blogs"
            placeholder="Search by title, author, or keyword..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-card text-ink rounded-xl border border-muted/40"
          />
          {search && !loading && (
            <p role="status" className="mt-2 text-center text-sm">{total} {total === 1 ? 'blog' : 'blogs'} found</p>
          )}
        </div>
        {blogs.length ? (
          <PagedWindow list={list} noun="Stories">
            <CardGrid>
              {blogs.map((blog) => (
                <ContentCard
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
          </PagedWindow>
        ) : (
          <Message
            icon="news"
            title={loading ? 'Searching...' : 'No blogs found'}
            text={search ? "Try adjusting your search to find what you're looking for." : 'Stories from our volunteers will appear here soon.'}
          />
        )}
      </Section>
    </>
  );
};

export default BlogList;
