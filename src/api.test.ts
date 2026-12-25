// @vitest-environment jsdom
import { it, expect } from 'vitest';
import { postSchema } from './api';
const post = {
  id: 8,
  slug: 'test',
  date: '2026-10-01T12:00:00',
  title: { rendered: 'Text &amp; photos' },
  excerpt: { rendered: '<p>Read</p>' },
  content: { rendered: '<p>Hello</p>' },
  _embedded: {
    author: [{ name: 'Josh' }],
    'wp:featuredmedia': [{ source_url: 'https://example.org/photo.jpg', alt_text: 'Moth' }],
    'wp:term': [[{ name: 'Bugs', id: 1, taxonomy: 'category' }]],
  },
};
it('maps WP author, category, featured image and entities', () => {
  expect(postSchema.parse(post)).toMatchObject({
    title: 'Text & photos',
    author: 'Josh',
    photo: 'https://example.org/photo.jpg',
    topics: [{ name: 'Bugs' }],
  });
});
it('renders posts with missing embed data', () => expect(postSchema.parse({ ...post, _embedded: {} }).photo).toBeUndefined());
