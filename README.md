# The Bug Report

Headless WordPress blog at https://blog.joshandnathan.au. Posts are read from the public Blog REST API only. No CMS credentials or test content are needed.

## Writing

Use [Posts → Add New](https://cms.joshandnathan.au/blog/wp-admin/post-new.php). Add categories, a short excerpt and a landscape featured image (ideally 1800 × 1200, subject near centre). The homepage promotes the first sticky illustrated post among loaded posts or the newest illustrated post. It uses a panoramic crop, 4:3 list images and a 3:2 lead that exactly spans the text column. Add other pictures in Image or Gallery blocks. Use the Code block for plain source or the blog's snippets block for labelled tabs. Code is rendered using TanStack Highlight with One Dark Pro in either theme. The monitor icon follows the browser by default; choose Use browser to clear a manual preference.

## Development

Bun 1.5.0, React 19, TypeScript, TanStack Router and Query, SCSS. Run `bun install --frozen-lockfile`, `bun run dev`, then `bun run check`. Build after adding routes and commit the generated tree. `bun run preview` serves dist. The editor plugin in wordpress is separate from the static site; never deploy PHP into the web root of the reader.

## Release

The main branch workflow publishes checked dist files to static. The local bug-report timer validates and activates the matching release using an isolated service account and retains the previous release. Import ops/blog.caddy inside the HTTP site block and link `/var/www/bug-report` to `/var/lib/bug-report/current`. For rollback, revert the offending main commit and let checks publish the replacement. The host copy of the importer and service configuration are installed separately, never run directly from incoming builds.
