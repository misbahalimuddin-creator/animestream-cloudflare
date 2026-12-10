-- Requeue legacy entries that were imported before MAL + AniList field merging was enabled.
UPDATE anime
SET metadata_status = 'pending', metadata_error = ''
WHERE manual_metadata = 0
  AND (poster_url = '' OR metadata_status IN ('not_found', 'partial'));
