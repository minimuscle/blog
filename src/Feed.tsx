import { Link } from '@tanstack/react-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { posts, type Post } from './api';
import { ArrowRight } from 'lucide-react';
export function Topics({ post }: { post: Post }) {
  return (
    <div className="topics">
      {post.topics.map((t) => (
        <Link key={t.id} to="/archive" search={{ category: t.id, q: '' }}>
          {t.name}
        </Link>
      ))}
    </div>
  );
}
export function Byline({ post: p }: { post: Post }) {
  return <div className="byline">{[p.author, p.date, `${p.minutes} min read`].filter(Boolean).join('   ·   ')}</div>;
}
export function Feed({ home = false, q = '', category = 0 }) {
  const result = useInfiniteQuery({
    queryKey: ['posts', q, category],
    initialPageParam: 1,
    queryFn: ({ signal, pageParam }) =>
      posts({ page: String(pageParam), ...(category ? { categories: String(category) } : {}), ...(q ? { search: q } : {}) }, signal),
    getNextPageParam: (last, pages) => (pages.length < last.pages ? pages.length + 1 : undefined),
  });
  if (result.isPending) return <p className="wrap">Loading posts…</p>;
  const all = result.data?.pages.flatMap((page) => page.items) ?? [];
  const hero = home ? (all.find((p) => p.sticky && p.photo) ?? all.find((p) => p.photo)) : undefined;
  const rows = all.filter((p) => p.id !== hero?.id);
  return (
    <>
      {hero && (
        <section className="feature">
          <img src={hero.photo} alt={hero.alt} />
          <div className="wrap">
            <strong>Featured　/　{hero.topics[0]?.name ?? 'Post'}</strong>
            <h1>
              <Link to="/posts/$slug" params={{ slug: hero.slug }}>
                {hero.title}
              </Link>
            </h1>
            <Byline post={hero} />
            <Link to="/posts/$slug" params={{ slug: hero.slug }}>
              Read post <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      )}
      {home && !all.length && !result.isError && (
        <section className="feature feature--welcome">
          <div className="wrap">
            <strong>Josh &amp; Nathan</strong>
            <h1>The Bug Report</h1>
            <p>Notes on insects, software, books and the things we make.</p>
            <Link to="/about">
              About us <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      )}
      <div className="wrap feed">
        {home && rows.length > 0 && (
          <div className="feed__title">
            <h2>Recent posts</h2>
            <Link to="/archive">
              All posts <ArrowRight size={18} />
            </Link>
          </div>
        )}
        {rows.map((p) => (
          <article className="post" key={p.id}>
            {p.thumb && (
              <Link to="/posts/$slug" params={{ slug: p.slug }} aria-label={p.title}>
                <img src={p.thumb} alt={p.alt} loading="lazy" />
              </Link>
            )}
            <div>
              <Topics post={p} />
              <h2>
                <Link to="/posts/$slug" params={{ slug: p.slug }}>
                  {p.title}
                </Link>
              </h2>
              <p>{p.excerpt}</p>
              <Byline post={p} />
            </div>
          </article>
        ))}
        {!all.length && !result.isError && <p>{home ? 'The first post is still in the works.' : 'No posts found.'}</p>}
        {result.isError ? (
          <button onClick={() => (result.isFetchNextPageError ? result.fetchNextPage() : result.refetch())}>Couldn’t load posts. Retry</button>
        ) : (
          result.hasNextPage && (
            <button disabled={result.isFetching} onClick={() => result.fetchNextPage()}>
              Load more
            </button>
          )
        )}
      </div>
    </>
  );
}
