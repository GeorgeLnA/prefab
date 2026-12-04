import React, { useEffect, useState } from 'react';
import { focalFor } from '../data/focal';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import { blogPosts, type BlogPost } from '../data/blog-posts';
import { InteractiveHoverButton } from '../components/ui/interactive-hover-button';
import PageHero from '../components/PageHero';

const BlogPage: React.FC = () => {
  const [selectedPost, setSelectedPost] = useState<number | null>(null);

  const openPost = (postId: number) => {
    setSelectedPost(postId);
  };

  const closePost = () => {
    setSelectedPost(null);
  };

  const selectedPostData = selectedPost ? blogPosts.find(post => post.id === selectedPost) : null;

  // While an article is open: Escape closes it and the page behind does not scroll.
  useEffect(() => {
    if (selectedPost === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPost(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [selectedPost]);

  const [featuredPost, ...otherPosts] = blogPosts;

  const categoryChip = 'inline-block rounded bg-primary px-2.5 py-1 text-xs font-semibold uppercase tracking-label text-gray-900';

  const postMeta = (post: BlogPost) => (
    <p className="tabular flex flex-wrap items-center gap-x-2 text-sm text-gray-500">
      <span>{post.date}</span>
      <span aria-hidden="true">•</span>
      <span>{post.readTime}</span>
    </p>
  );

  return (
    <>
      <SEO
        title="Блог Prefab Homes"
        description="Статті про модульні будинки, SIP, енергоефективність та розумні технології. Експертні матеріали Prefab Homes Україна."
        url="/blog"
        keywords={buildKeywords('блог модульні будинки Україна, SIP статті, prefab поради, енергоефективне житло')}
      />
      <div className="bg-white">
        <PageHero
          eyebrow="Інсайти та експертиза"
          title="Блог Prefab Homes"
          lead="Новини галузі, тренди та практичні поради щодо модульного будівництва, енергоефективності й сучасного житла."
        />

        {/* Blog Posts */}
        <section className="bg-white">
          <div className="site-container section">
            {/* Featured post: image and text side by side */}
            {featuredPost && (
              <article className="group relative grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14">
                <div className="aspect-[16/10] overflow-hidden rounded-xl bg-gray-100">
                  <img
                    src={featuredPost.image} style={{ objectPosition: focalFor(featuredPost.image) }}
                    alt={featuredPost.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out-quint group-hover:scale-[1.03]"
                  />
                </div>
                <div className="min-w-0">
                  <span className={categoryChip}>{featuredPost.category}</span>
                  <h2 className="title-section mt-5 text-gray-900">
                    <button
                      type="button"
                      onClick={() => openPost(featuredPost.id)}
                      className="text-left [text-wrap:balance] after:absolute after:inset-0 after:content-['']"
                    >
                      {featuredPost.title}
                    </button>
                  </h2>
                  <p className="lead mt-4 max-w-prose text-gray-600">{featuredPost.excerpt}</p>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    {postMeta(featuredPost)}
                    <span className="link-arrow" aria-hidden="true">Читати далі</span>
                  </div>
                </div>
              </article>
            )}

            {/* Remaining posts */}
            <div className="mt-16 grid grid-cols-1 gap-x-8 gap-y-12 border-t border-gray-200 pt-16 sm:grid-cols-2 xl:grid-cols-4">
              {otherPosts.map((post) => (
                <article key={post.id} className="group relative flex min-w-0 flex-col">
                  <div className="aspect-[4/3] overflow-hidden rounded-xl bg-gray-100">
                    <img
                      src={post.image} style={{ objectPosition: focalFor(post.image) }}
                      alt={post.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out-quint group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-5 flex flex-1 flex-col">
                    <div>
                      <span className={categoryChip}>{post.category}</span>
                    </div>
                    <h2 className="title-card mt-4 text-gray-900">
                      <button
                        type="button"
                        onClick={() => openPost(post.id)}
                        className="text-left [text-wrap:balance] after:absolute after:inset-0 after:content-['']"
                      >
                        {post.title}
                      </button>
                    </h2>
                    <p className="mt-3 text-gray-600">{post.excerpt}</p>
                    <div className="mt-auto pt-5">
                      {postMeta(post)}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Full Post Modal */}
        {selectedPostData && (
          <div
            className="fixed inset-0 z-[60] overflow-y-auto bg-gray-950/90" data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-labelledby="blog-post-title"
            onClick={closePost}
          >
            <div className="mx-auto flex min-h-full max-w-4xl items-start px-0 py-0 sm:px-6 sm:py-10">
              <div className="w-full overflow-hidden bg-white sm:rounded-xl" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="relative">
                  <img
                    src={selectedPostData.image} style={{ objectPosition: focalFor(selectedPostData.image) }}
                    alt={selectedPostData.title}
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={closePost}
                    aria-label="Закрити статтю"
                    className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-lg bg-gray-900/80 text-white transition-colors duration-200 hover:bg-gray-900"
                  >
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Content */}
                <div className="px-5 py-10 sm:px-10 lg:px-16 lg:py-14">
                  <div className="mx-auto max-w-prose">
                    <span className={categoryChip}>{selectedPostData.category}</span>
                    <h2 id="blog-post-title" className="title-section mt-5 text-gray-900">
                      {selectedPostData.title}
                    </h2>
                    <div className="mt-4">
                      {postMeta(selectedPostData)}
                    </div>

                    <div className="mt-10">
                      {selectedPostData.content.split('\n\n').map((paragraph, index) => {
                        if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
                          return (
                            <h3 key={index} className="title-card mb-3 mt-10 text-gray-900">
                              {paragraph.slice(2, -2)}
                            </h3>
                          );
                        }
                        const paragraphs = selectedPostData.content.split('\n\n');
                        const showInlineImage = selectedPostData.contentImage && index === Math.max(2, Math.floor(paragraphs.length / 2) - 1);
                        return (
                          <React.Fragment key={index}>
                            <p className="mb-6 text-[1.0625rem] leading-relaxed text-gray-700">
                              {paragraph}
                            </p>
                            {showInlineImage && selectedPostData.contentImage && (
                              <figure className="my-10">
                                <img
                                  src={selectedPostData.contentImage} style={{ objectPosition: focalFor(selectedPostData.contentImage) }}
                                  alt=""
                                  className="h-auto w-full rounded-xl object-cover"
                                />
                                <figcaption className="mt-3 text-sm text-gray-500">
                                  Модульний будинок — Prefab Homes
                                </figcaption>
                              </figure>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {/* Close */}
                    <div className="mt-12 border-t border-gray-200 pt-8">
                      <InteractiveHoverButton
                        type="button"
                        text="Закрити статтю"
                        className="bg-gray-900"
                        onClick={closePost}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default BlogPage;
