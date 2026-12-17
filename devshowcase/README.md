# DevShowcase

DevShowcase is a developer project portfolio. Visitors can browse projects, inspect their technologies, add comments, submit projects, and edit or delete existing projects.

## Database setup

DevShowcase uses PostgreSQL through Prisma. Set `DATABASE_URL` to a PostgreSQL connection string before running migrations, seeding, or the app. For local development, create a PostgreSQL database named `devshowcase` and use the local URL in `.env.example`.

```bash
cp .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

## Deploy on Vercel

1. Import this repository into Vercel and set **Root Directory** to `devshowcase`.
2. Create or connect a managed PostgreSQL database from Vercel Marketplace and add its connection string as the `DATABASE_URL` environment variable for Production (and Preview if needed).
3. Before the first production deploy, run `npm run db:deploy` from this directory with `DATABASE_URL` set to the production database URL. For a fresh database, run `npm run db:seed` once to load the example projects. Keep the migration files in `prisma/migrations` committed.
4. Deploy the project. Vercel uses `npm run build`; `postinstall` generates the Prisma client. Set `DATABASE_URL` in Vercel before deploying because the home page reads from the database while building.

Do not use the local SQLite database for deployment. Vercel's function filesystem is not a durable database.

## Run locally

```bash
npm run dev
```

Open the URL printed by Next.js. The project list is at `/projects`; submit a project at `/submit`.

To reset the development database and restore the example data (this erases local changes):

```bash
npm run reset-data
```

## Data flow

Prisma stores projects, technologies, and comments in PostgreSQL. `lib/projects.ts` is server-only and owns database reads and writes. The seed fixture lives in `data/seed/projects.json`. Server Components call the data layer directly; Route Handlers expose it to Client Components. Writes are validated on the server and revalidate affected pages.

## API routes

| Method and URL | Body | Success | Errors | Called by |
|---|---|---|---|---|
| `GET /api/projects` | None | `200` with all projects, or `[]` | `500` generic server error | Projects list Client Component |
| `GET /api/projects/[slug]` | None | `200` with the project | `400` invalid slug; `404` no project | Project details Client Component |
| `POST /api/projects` | `title`, `description`, `githubUrl`, optional `liveDemoUrl`, optional `imageUrl`, and `technologies` array | `201` with the created project and a `Location` header | `400` malformed JSON; `422` invalid fields | Submit Project form |
| `PUT /api/projects/[slug]` | Same project fields | `200` with updated project | `400`, `404`, `422` | Edit Project form |
| `DELETE /api/projects/[slug]` | None | `204` | `400`, `404` | Project detail page |
| `GET /api/projects/[slug]/comments` | None | `200` with comments | `400`, `404` | Project detail page |
| `POST /api/projects/[slug]/comments` | `authorName`, `content` | `201` with the comment | `400` malformed JSON; `404` project missing; `422` invalid fields | Project detail page |

List all projects:

```bash
curl -i http://localhost:3000/api/projects
```

Get an existing project:

```bash
curl -i http://localhost:3000/api/projects/taskflow
```

Try a missing project:

```bash
curl -i http://localhost:3000/api/projects/does-not-exist
```

Create a project:

```bash
curl -i -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -d '{"title":"Weather Dashboard","description":"A dashboard that shows local weather forecasts and useful daily summaries.","githubUrl":"https://github.com/example/weather-dashboard","liveDemoUrl":"https://example.com/weather-dashboard","imageUrl":"","technologies":["Next.js","TypeScript"]}'
```

Send invalid fields to see a `422` response:

```bash
curl -i -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -d '{"title":"x","description":"short","githubUrl":"bad-url","technologies":[]}'
```

## Checks

```bash
npm run reset-data
npm run lint
npm run build
```
