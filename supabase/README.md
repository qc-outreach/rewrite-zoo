# Zoo contribution files

Local selection and email drafts do not call Supabase. Only **Upload files for GitHub** sends file bytes. A contributor can open a GitHub issue with links after uploading. Nothing posts automatically.

## Operation

Apply the migration in this directory to a dedicated project and deploy the `zoo-files` Edge Function together with its sibling `handler.mjs`. Its two public operations accept uploads from the Zoo page and serve downloads by random file ID. Configure only the HTTPS function URL in `contribution-files.js`. An empty URL disables hosting while preserving local email drafts and manual links. Update the asset versions in both HTML entry points when editing the client.

Keep the service key in the Edge Function environment. The function creates the private `zoo-contribution-files` bucket on first upload. Do not grant browser clients access to that bucket, the table or the quota function. There is no public file listing. Treat links as shareable from the moment of upload, including when a contributor abandons the draft or removes a link. The files have no scheduled expiry. Monitor project availability, storage and egress.

## Moderation

Match the UUID after `?file=` to `public.zoo_uploads.id`. In the dashboard set that row's state to `revoked` to block new downloads. Confirm the URL returns 404, then remove the matching `<uuid>.<ext>` from the bucket through the Storage dashboard. Keep the revoked row to prevent reuse. Do not remove any other objects. Check for abandoned `pending` uploads older than 24 hours and use the same procedure after review. Uploaded files are untrusted. File type checks do not scan for malware.

The page accepts up to five files totalling 10 MiB. The server caps each file at 5 MiB, applies a burst limit of ten uploads per client tag per hour, and allows at most 40 new uploads or 50 MiB in a rolling day and 500 MiB overall. Client tags rotate daily and are cleared on the next reservation after an hour. An origin check limits cross-site browser submissions, but is not authentication. If limits are reached, email still works.

Run the offline checks from the repository root with Node 22.12 or later using `node --test scripts/contribution-*.test.cjs`.
