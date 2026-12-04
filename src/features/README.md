# Studio features

Feature-based layout. Route files in `src/app/(studio)` and `src/app/(auth)` stay thin
and render a component from here. Each feature owns `components/` and `lib/`.
Generic UI stays in `src/components/ui` (coss).

| Feature | Routes |
| --- | --- |
| `auth` | `/login`, `/signup`, `/pending-approval`, permissions |
| `dashboard` | `/dashboard` |
| `videos` | `/videos`, `/videos/new`, `/videos/[videoId]` |
| `reviews` | `/reviews`, `/reviews/[videoId]` |
| `sops` | `/sops`, `/sops/new`, `/sops/[sopId]/edit` |
| `kpis` | `/kpis` |
| `editors` | `/editors`, `/editors/[editorId]` |
| `leaderboard` | `/leaderboard` |
| `ideas` | `/ideas`, `/ideas/new`, `/ideas/[ideaId]` |
| `team` | `/team` |
| `styles` | `/styles`, `/styles/new`, `/styles/[styleId]`, `/styles/[styleId]/edit`, brief tagging |
| `learning` | `/learning`, `/learning/new`, `/learning/[docId]`, `/learning/[docId]/edit` |
| `studio` | Shared by the studio only: app shell, domain types, mock store, rich text, tags, small UI pieces |

New top-level studio route? Add its segment to `studio/lib/routes.ts` so the marketing
site's layout is not applied to it.

Backend is not built yet. See `db/README.md`.
