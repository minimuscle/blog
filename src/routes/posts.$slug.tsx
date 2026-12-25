import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { posts } from '../api';
import { Content } from '../Content';
import { Topics, Byline } from '../Feed';
export const Route = createFileRoute('/posts/$slug')({ component: Article });
function Article() {
  const { slug } = Route.useParams();
  const result = useQuery({ queryKey: ['post', slug], queryFn: ({ signal }) => posts({ slug }, signal) });
  const p = result.data?.items[0];
  if (!p)
    return (
      <p className="wrap">
        {result.isPending ? (
          'Loading…'
        ) : result.isError ? (
          <button onClick={() => result.refetch()}>Couldn’t load post. Retry</button>
        ) : (
          <>
            Post not found. <Link to="/">Home</Link>
          </>
        )}
      </p>
    );
  return (
    <article className="reader">
      <title>{`${p.title} · The Bug Report`}</title>
      <Topics post={p} />
      <h1>{p.title}</h1>
      <Byline post={p} />
      {p.photo && (
        <figure className="reader__lead">
          <img src={p.photo} alt={p.alt} />
          {p.caption && <figcaption>{p.caption}</figcaption>}
        </figure>
      )}
      <Content key={p.id} html={p.html} />
      <Link to="/archive">All posts →</Link>
    </article>
  );
}
