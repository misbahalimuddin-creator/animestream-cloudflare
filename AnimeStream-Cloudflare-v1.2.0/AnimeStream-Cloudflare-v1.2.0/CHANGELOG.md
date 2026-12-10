# Changelog AnimeStream AutoSite

## v1.2.0 - 2026-12-10
- Fixed D1 `too many SQL variables` errors by limiting each multi-row statement to at most 90 bound parameters (D1 limit: 100).
- Changed existing-key lookup to use `json_each(?)`, avoiding oversized `IN (?, ?, ...)` parameter lists.
- Grouped prepared upsert statements with `D1.batch()` to reduce request overhead.
- Preserved R2 IDs as stable keys and retained upsert behavior, so retries do not create duplicate episodes.
- Included the known D1 Database ID and R2 WordPress Sync endpoint in `wrangler.toml` for this deployment.
- Set `html_handling = "none"` to prevent `/admin` and `/admin.html` redirect loops.
- No D1 tables are dropped or recreated; the existing database is retained.

## v1.1.0
- Initial Cloudflare Workers, D1, R2 WordPress Sync, and metadata integration.
