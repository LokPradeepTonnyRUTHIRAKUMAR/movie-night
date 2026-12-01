# DevShowcase

DevShowcase is a developer project portfolio. Visitors can browse projects, inspect their technologies and comments, and submit a project through the app's API.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Next.js. The project list is at `/projects`; submit a project at `/submit`.

To restore the example data after trying a submission:

```bash
npm run reset-data
```

## Data flow

`data/projects.json` stores projects. `lib/projects.ts` is server-only and owns JSON reads and writes. Server Components call the data layer directly. Route Handlers expose the API to Client Components. New projects are validated by the server, written to the JSON file, and the affected pages are revalidated.

## API routes

| Method and URL | Body | Success | Errors | Called by |
|---|---|---|---|---|
| `GET /api/projects` | None | `200` with all projects, or `[]` | `500` generic server error | Projects list Client Component |
| `GET /api/projects/[slug]` | None | `200` with the project | `400` invalid slug; `404` no project | Project details Client Component |
| `POST /api/projects` | `title`, `description`, `githubUrl`, optional `liveDemoUrl`, optional `imageUrl`, and `technologies` array | `201` with the created project and a `Location` header | `400` malformed JSON; `422` invalid fields | Submit Project form |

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
