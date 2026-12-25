import React from 'react';
import { useParams } from 'react-router-dom';
import DetailLayout, { DetailBlock, Paragraphs } from '../components/DetailLayout';
import { PageMessage } from '../components/Message';
import PageHeader from '../components/PageHeader';
import PageStatus from '../components/PageStatus';
import PhotoAlbum from '../components/PhotoAlbum';
import useAsync from '../hooks/useAsync';
import { blogReader } from '../services/content';

const BlogDetail = () => {
  const { id } = useParams();
  const { loading, error, data: blog } = useAsync(blogReader.fetchOne, id);

  if (loading || error) return <PageStatus error={error} />;
  if (!blog) {
    return (
      <PageMessage
        title="Blog Not Found"
        text="The blog you're looking for doesn't exist."
        link={{ label: 'Back to Blogs', to: '/blogs' }}
      />
    );
  }

  const { title, author, date, category, description, thumbnail, gallery } = blog;

  return (
    <>
      <PageHeader
        title={title}
        image={thumbnail}
        crumbs={[{ label: 'Blogs', to: '/blogs' }]}
        facts={[{ icon: 'user', text: author }, { icon: 'calendar', text: date }]}
      />
      <DetailLayout
        title={title}
        factsTitle="About this Blog"
        facts={[
          ['Author', author, 'user'],
          ['Date', date, 'calendar'],
          ['Category', category, 'news'],
          ['Photos', gallery.length, 'image']
        ]}
        back={{ label: 'All Blogs', to: '/blogs' }}
      >
        <DetailBlock><Paragraphs text={description} /></DetailBlock>
        {gallery.length > 0 && <DetailBlock plain icon="image" title="Photo Gallery"><PhotoAlbum links={gallery} title={title} /></DetailBlock>}
      </DetailLayout>
    </>
  );
};

export default BlogDetail;
