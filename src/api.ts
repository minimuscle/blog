import { z } from 'zod';
import DOMPurify from 'dompurify';
const base = 'https://cms.joshandnathan.au/blog/wp-json/wp/v2/';
const rendered = z.object({ rendered: z.string() });
const term = z.object({ name: z.string(), id: z.number(), taxonomy: z.string().optional() });
const media = z.object({
  source_url: z.url().optional(),
  alt_text: z.string().optional(),
  caption: rendered.optional(),
  media_details: z.object({ sizes: z.record(z.string(), z.object({ source_url: z.string().optional() })).optional() }).optional(),
});
function plain(s: string) {
  return DOMPurify.sanitize(s, { RETURN_DOM: true })?.textContent?.trim() ?? '';
}
export const postSchema = z
  .object({
    id: z.number(),
    slug: z.string(),
    date: z.string(),
    title: rendered,
    excerpt: rendered,
    content: rendered,
    sticky: z.boolean().optional(),
    _embedded: z
      .object({
        author: z.array(z.object({ name: z.string().optional() })).optional(),
        'wp:featuredmedia': z.array(media).optional(),
        'wp:term': z.array(z.array(term).catch([])).optional(),
      })
      .optional(),
  })
  .transform((p) => {
    const emb = p._embedded,
      image = emb?.['wp:featuredmedia']?.[0];
    return {
      id: p.id,
      slug: p.slug,
      sticky: p.sticky,
      title: plain(p.title.rendered) || 'Untitled',
      date: new Date(p.date.slice(0, 10) + 'T12:00:00').toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }),
      author: emb?.author?.[0]?.name,
      topics: emb?.['wp:term']?.flat().filter((t) => t.taxonomy === 'category') ?? [],
      photo: image?.source_url,
      thumb: image?.media_details?.sizes?.medium_large?.source_url ?? image?.source_url,
      alt: image?.alt_text ?? '',
      caption: plain(image?.caption?.rendered ?? ''),
      excerpt: plain(p.excerpt.rendered),
      html: p.content.rendered,
      minutes: Math.max(1, Math.ceil(plain(p.content.rendered).split(/\s+/).length / 220)),
    };
  });
export type Post = z.infer<typeof postSchema>;
async function get(path: string, params: Record<string, string>, signal: AbortSignal) {
  const res = await fetch(base + path + '?' + new URLSearchParams(params), { signal });
  if (!res.ok) throw Error('Could not load the blog');
  return { items: (await res.json()) as unknown, pages: Number(res.headers.get('X-WP-TotalPages') || 1) };
}
export async function posts(params: Record<string, string>, signal: AbortSignal) {
  const { items, pages } = await get('posts', { _embed: '1', per_page: '10', ...params }, signal);
  return { items: z.array(postSchema).parse(items), pages };
}
export const topicsQuery = {
  queryKey: ['topics'],
  queryFn: async ({ signal }: { signal: AbortSignal }) =>
    z
      .array(term)
      .parse((await get('categories', { per_page: '100' }, signal)).items)
      .filter((t) => t.name !== 'Uncategorised' && t.name !== 'Uncategorized'),
};
