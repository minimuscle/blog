import { createFileRoute } from '@tanstack/react-router';
import { Feed } from '../Feed';
export const Route = createFileRoute('/')({
  component: () => (
    <>
      <title>The Bug Report</title>
      <Feed home />
    </>
  ),
});
