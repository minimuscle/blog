import { createFileRoute } from '@tanstack/react-router';
export const Route = createFileRoute('/about')({
  component: () => (
    <article className="reader">
      <title>About · The Bug Report</title>
      <h1>Hi, we’re Josh and Nathan.</h1>
      <p>Mostly Josh, sometimes Nathan. We write about bugs (both kinds), books, cosplay, electronics and whatever else we’re working on.</p>
    </article>
  ),
});
