# Database (Neon)

Nothing here has been applied to a Neon project yet. The app currently runs on a
mock store in the browser (`src/features/studio/lib/store.ts`).

## Migrations

| File | Contents |
| --- | --- |
| `0001_profiles.sql` | Roles, account approval, profile linked to `neon_auth."user"` |
| `0002_libraries.sql` | KPI and SOP libraries |
| `0003_videos.sql` | Videos, editors, per-video checklist and KPI copies |
| `0004_reviews_and_history.sql` | Submission rounds, reviews, ratings, history (append-only) |
| `0005_ideas.sql` | Ideas and discussion |
| `0006_stats_views.sql` | Rating and revision statistics |
| `0007_seed_kpis.sql` | Starting KPI list |
| `0008_styles.sql` | Style library, references, per-video style copies and opens |
| `0009_learning.sql` | Notes, lesson plans, links and tags view |

Rules: never edit a migration that has been applied; add the next numbered file.

## Setting up (backend step)

```bash
neon projects create --name unicorn-studio    # AWS region, required for Neon Auth
neon link                                     # writes .neon
neon branches create --name dev
neon neon-auth enable --branch dev            # creates the neon_auth schema
node db/migrate.mjs dev                       # applies pending migrations
neon connection-string dev --pooled           # value for DATABASE_URL
```

Try changes on `dev` first, then run the same command against the production branch.

## Reference images (Object Storage)

Object Storage is only offered in some regions, so create the project in one of them
(`aws-ap-southeast-1`, Singapore, is the closest to India):

```bash
neon projects create --name unicorn-studio --region-id aws-ap-southeast-1
neon bucket create reference-images --branch dev   # private
```

Upload flow: the browser compresses to WebP at 80% quality, a server action checks the
role and the 10 MB limit and returns a presigned upload URL, and
`style_references.object_key` stores the key. Reads use short-lived presigned URLs.
Videos are links only. Replace `src/features/styles/lib/images.ts` with this.

## First admin

Sign up through the app, then promote that account once:

```sql
update public.profiles set role = 'admin', status = 'approved' where email = '<your email>';
```

## Wiring plan

1. Add `@neondatabase/serverless` and `@neondatabase/auth` (or the current `@neon/auth`
   package named in Neon's docs).
2. Auth: route handler plus `src/proxy.ts` protecting the studio segments listed in
   `src/features/studio/lib/routes.ts`. Replace `SessionGate`.
3. Queries: add `lib/queries.ts` per feature and fetch in server components.
4. Mutations: turn each `lib/actions.ts` into server actions (`"use server"`). Each one
   must check the session role with `features/auth/lib/permissions.ts`, validate input
   (zod is already installed) and write in a transaction.
5. Delete `store.ts`, `seed.ts`, the demo role switcher and the demo login buttons.

Search the code for `BACKEND:` to find each stitching point.

Permissions are enforced by the server layer in this plan. These migrations do not
define row-level security policies.
