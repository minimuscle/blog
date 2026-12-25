import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { Feed } from '../Feed';
import { topicsQuery } from '../api';
export const Route = createFileRoute('/archive')({
  validateSearch: (s: Record<string, unknown>): { category?: number; q?: string } => ({
    category: Number(s.category) || 0,
    q: typeof s.q === 'string' ? s.q : '',
  }),
  component: Archive,
});
function Archive() {
  const { category, q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const topics = useQuery(topicsQuery);
  return (
    <>
      <title>Archive · The Bug Report</title>
      <div className="wrap archive">
        <h1>{topics.data?.find((t) => t.id === category)?.name ?? 'Archive'}</h1>
        <form
          key={q}
          onSubmit={(e) => {
            e.preventDefault();
            void navigate({ search: { category, q: String(new FormData(e.currentTarget).get('q')).trim() } });
          }}
        >
          <input type="search" name="q" aria-label="Search posts" placeholder="Search posts" defaultValue={q} />
          <button>Search</button>
        </form>
        {!!(category || q) && (
          <Link to="/archive" search={{ q: '', category: 0 }}>
            Clear filters
          </Link>
        )}
      </div>
      <Feed category={category} q={q} />
    </>
  );
}
