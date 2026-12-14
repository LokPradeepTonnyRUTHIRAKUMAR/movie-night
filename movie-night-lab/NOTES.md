# Lab 1 – Next.js Fundamentals: Movie Night

## 1. In which file are the `<html>` and `<body>` tags?

The `<html>` and `<body>` tags are defined in `app/layout.tsx`. This file contains the root layout of the application and wraps all pages.

## 2. Which file renders the page at `/`?

The file `app/page.tsx` renders the homepage at the `/` route. Next.js uses file-based routing, where `page.tsx` defines the content of a route.

## 3. Which folder is for images and other static files, and how do you reference them?

The `public/` folder stores static files such as images, icons, and other assets.

Files inside this folder can be referenced from the root URL. For example, an image stored at `public/logo.png` can be referenced as:

```tsx
<img src="/logo.png" alt="Logo" />
```

## 4. What is `tsconfig.json` doing in your project?

`tsconfig.json` is the configuration file for TypeScript. It defines compiler options, type-checking rules, module resolution, and other settings that control how TypeScript works in the project.

It also helps the editor provide type checking and code suggestions.

## 5. What does `@/*` mean in `tsconfig.json`? Write an import that uses it.

`@/*` is a path alias that allows us to import files using paths relative to the project root instead of writing long relative paths.

For example:

```tsx
import { MovieList } from "@/components/movie-list";
```

This is shorter and easier to maintain than using relative paths such as `../../components/movie-list`.

## 6. What does `app/layout.tsx` import from `next/font/google`, and what does Next.js do with it at build time?

The file imports:

```tsx
import { Geist, Geist_Mono } from "next/font/google";
```

These are the Geist and Geist Mono fonts.

Next.js downloads the required font files and self-hosts them as part of the application build. This improves performance and avoids requiring the browser to fetch fonts directly from Google.

## 7. What's the difference between `layout.tsx` and `page.tsx`?

- `layout.tsx` defines a shared layout that wraps pages within its route segment. The root layout contains the HTML and body elements.
- `page.tsx` defines the actual content displayed for a particular route.

For example, `app/layout.tsx` provides the root layout, while `app/page.tsx` displays the homepage.

## 8. Where would you put a navbar that appears on every page?

I would put the navbar inside `app/layout.tsx`, so it is shared across all pages of the application.

This avoids repeating the same navigation code in every page.

## 9. What is `globals.css` for, and where is it imported?

`globals.css` contains global CSS styles that apply throughout the application.

It is imported in `app/layout.tsx`:

```tsx
import "./globals.css";
```

It can contain global styling rules, CSS variables, and base styles.

## 10. What is `AGENTS.md`, and does your app need it to run?

`AGENTS.md` is an optional instruction file for AI coding agents. It can contain project-specific instructions, coding conventions, and guidelines for working with the codebase.

The Next.js application does not need `AGENTS.md` to run. It is not required for building or executing the application.

# Lab 2 – First Server-Rendered Page

## 1. In the page source, are the movie titles present for `/movies`? For `/movies-client`? Why?

For `/movies`, the movie titles are present in the HTML source because the data is fetched and rendered on the server before the HTML is sent to the browser.

For `/movies-client`, the movie titles are not present in the initial HTML source. Only the "Loading movies..." message appears because `useEffect()` fetches the movie data in the browser after the page loads.

## 2. Without the `force-dynamic` line, you run `npm run build` again tomorrow, then `npm start`, without changing anything else. What does the "Rendered at" timestamp of `/movies` show, and why?

The timestamp shows the time when the application was built tomorrow. This is because the page is statically generated during the build process. It does not generate a new timestamp for every visitor or refresh.

## 3. Part E made every request to `/movies` about one second slower. Give one situation where `force-dynamic` is still the right choice, and explain why.

`force-dynamic` is useful for pages that need fresh data on every request, such as a live stock price or real-time dashboard. It ensures users receive the latest information instead of seeing previously generated static content.

## 4. A classmate sees `[movies] rendered 6 movies` in the browser console and says: "So this code runs in the browser." What do you answer, and how can you prove it?

I would explain that the code runs on the server, not in the browser. The message comes from the `console.log()` statement in the Server Component.

We can prove this by checking the terminal running Next.js, viewing the page source, and disabling JavaScript. The movie titles remain visible even when JavaScript is disabled.

## 5. Which version would you choose for a public movie catalogue that changes once a week, and why?

I would choose the server-rendered static version (`/movies`) because the catalogue changes only once a week. Static generation provides fast loading, good SEO, and reduces unnecessary server processing. The page can be rebuilt when the catalogue changes.

# Lab 3 – Routes, Layouts and Milestone 1

## 1. How can NavLink use `usePathname()` and still have the correct `aria-current` attribute in the initial server HTML?

`usePathname()` is a Client Component hook because it reads the current URL path in the browser.

However, Next.js can also pre-render Client Components on the server when generating the initial HTML. Therefore, the server can render the navigation links with the appropriate `aria-current` attribute for the initial route.

After hydration, the component can respond to client-side navigation and update the active link.

## 2. Why does `generateStaticParams()` use `String(movie.id)`, and why does `/movies/42` return a 404?

`movie.id` is a number in the movie data, but dynamic route parameters are strings.

Therefore, `String(movie.id)` converts the numeric ID into a string. For example, `2` becomes `"2"`.

The `generateStaticParams()` function generates static pages for all available movie IDs during the build process.

By setting `dynamicParams = false`, Next.js only accepts the parameters returned by `generateStaticParams()`. Since movie ID 42 does not exist in the generated list, `/movies/42` automatically returns a 404.

## 3. Why do notes persist between `/movies` and `/movies/2`, but disappear when navigating to `/about`?

The nested layout in `app/movies/layout.tsx` wraps both the Movies list page and the individual movie detail pages.

When navigating between `/movies` and `/movies/2`, Next.js preserves the shared nested layout. Therefore, the notes input remains visible and its current value is retained.

When navigating to `/about`, the Movies layout is no longer part of the active route hierarchy. Therefore, the notes input is removed.

## 4. In a production error test, where is the real error message, and why is it not sent to the browser?

The real error details are available in the server logs.

In production, Next.js does not expose the original error message to the browser because doing so could reveal sensitive application information, internal implementation details, or server-side data.

Instead, the browser receives a generic error message and an error digest.

The `error.tsx` file displays a user-friendly error interface, and its `reset()` function allows the user to retry rendering the failed route.

## 5. Why does loading appear under `npm run dev` on `/movies/2`, but not under `npm start`, while it appears on `/movies`?

The `loading.tsx` file provides a loading interface while a route is waiting for data.

In development mode, navigating to `/movies/2` can display the loading UI because the page fetches movie data using `getMovie()`, which calls `getMovies()` and waits for one second.

In production, `/movies/2` is statically generated during the build using `generateStaticParams()`. Its HTML is already generated, so it does not need to wait for the data request when opened.

At the end of Lab 3, `/movies` used `export const dynamic = "force-dynamic"`, so it was rendered on demand. Lab 4 part 2 replaces that setting with a 10-second revalidation policy.

---

## Lab 3 – Implementation Checklist

- [x] Created shared navigation using `NavLink`.
- [x] Updated the root layout with shared navigation.
- [x] Added active navigation indicators using `aria-current`.
- [x] Created individual movie detail pages using `/movies/[id]`.
- [x] Added `getMovie()` to retrieve a movie by ID.
- [x] Added dynamic metadata using `generateMetadata()`.
- [x] Added `generateStaticParams()` for all movie IDs.
- [x] Added a nested Movies layout that preserves its notes field across movie routes.
- [x] Added loading, not-found, and error UI.

## Lab 4, part 1

### 1. Which calls happen during the build, and why are movie details fetched once?

With an empty fetch cache, the build calls `GET /api/movies` once for `generateStaticParams()`, then `GET /api/movies/1` through `/api/movies/6`. `generateMetadata()` and the page request the same movie URL with the same options, so Next.js memoizes the matching fetch during that render.

### 2. Where did the test API key go, and where should it be used?

The intentional break rendered the server environment variable into the prerendered HTML, where any visitor could read it. A real API key belongs only in server-side code, such as a module protected with `server-only`; it must not be rendered or sent to a Client Component. The demonstration output has been removed.

### 3. Why are function props and `server-only` imports rejected at the Client Component boundary?

Props crossing from a Server Component to a Client Component must be serializable data, so a callback function cannot be sent in the RSC payload. A `server-only` module can contain server credentials and code, so importing and using it in a Client Component would cross that boundary and expose server-only behavior to the browser bundle.

## Lab 4, part 2

### Part E: predicted and actual strategies

| Page | Fetch option | Expected build output | Strategy and fit |
|---|---|---|---|
| `/movies` | `next: { revalidate: 10 }` | `○ /movies` with `10s` | ISR: the catalogue is prerendered and refreshed in the background at most every 10 seconds. |
| `/movies/[id]` | `cache: "force-cache"` | `● /movies/[id]` | SSG: each known movie detail is generated at build time and can be served immediately. |
| `/` | `cache: "no-store"` for movies and votes | `ƒ /` | SSR: the live vote counts are requested for every visit. |
| `/movies-client` | Browser `fetch` in `useEffect` | `○ /movies-client` | CSR: the browser fetches and renders the list after the initial HTML loads. |

The first two outputs are from the handout's expected build. The build could not be run here because the sandbox denied the local API server's bind on `127.0.0.1:4001` (`listen EPERM`).

### 1. Why do these strategies fit?

`/movies` uses ISR because a short delay in catalogue updates is acceptable while the page remains fast between regenerations. Movie detail pages use SSG because their known set is generated at build time. The home page uses SSR because votes must be current. `/movies-client` uses CSR to demonstrate browser-side fetching; the HTML initially contains its loading state.

### 2. Which eight API calls happen during a clean build?

`GET /api/movies` is called once by `generateStaticParams()` and once by `/movies` with a different cache option. Then `GET /api/movies/1` through `/api/movies/6` are called once each. `generateMetadata()` and the detail page share each matching request through render-time memoization.

### 3. What does Suspense and Promise.all improve?

Without Suspense, the page waits for both sequential API calls before sending its first byte, so first byte and total time are both about 2.5 seconds. Suspense lets the page shell and fallback arrive immediately, improving first-byte time while the full response still takes about 2.5 seconds. `Promise.all` overlaps the independent one-second movie request and 1.5-second votes request, reducing total time to about 1.5 seconds while keeping the fast first byte.

### 4. What happens when the API is stopped?

| Page | What appears | Why |
|---|---|---|
| `/movies` | The last generated catalogue page still works. | ISR serves the cached page; a regeneration may fail while the API is down. |
| `/movies/2` | The generated movie detail still works. | SSG serves its build output without calling the API for each request. |
| `/` | The title and “Counting the votes...” fallback arrive, then the top list fails to render. | SSR makes uncached API requests; Suspense streams the shell before the failed request resolves. The app terminal has the fetch error. |
| `/movies-client` | “Loading movies...” appears, then the API error message. | The browser's request fails and the client component catches it. |

The timing figures above are expected from the API's 1-second and 1.5-second delays; I could not record local curl timings because the sandbox rejected starting the API listener.

## Lab 5, part 1

### 1. Why does `/api/movies/abc` answer 400, and `/api/movies/99` answer 404? What does the difference tell the client?

`abc` is not a positive whole number, so the request is malformed and the route answers 400. `99` is a valid ID format, but no movie has that ID, so the route answers 404. The client can distinguish invalid input from a valid request for a missing resource.

### 2. Why does `TopMovies` call `getVotes()` from `lib/`, and not fetch its own API?

`TopMovies` is a Server Component, so it can call the server-only data layer directly. Fetching its own API would add a network request and can fail during the build or server render when the app is not listening on its own HTTP port.

### 3. Why does `/movies-client` no longer need `NEXT_PUBLIC_MOVIES_API_URL` or CORS? What does a POST to `/api/movies` answer, and why?

The browser now calls the relative URL `/api/movies` on the same origin, so it needs no separate API address and the browser's same-origin policy allows the request without CORS. A POST gets 405 Method Not Allowed because the Route Handler only exports `GET`.

## Lab 5, part 2

### 1. Why does the API validate the rating, and how can a caller send an invalid rating without the form?

The form is only one possible caller; anyone can send a request directly to the API, so the server must validate the rating too. For example, `curl -i -X POST -H "Content-Type: application/json" -d '{"author":"Sam","rating":7,"text":"A sufficiently long review."}' http://localhost:3000/api/movies/2/reviews` sends a rating of 7 and should receive 422.

### 2. What happens to a new review without `revalidatePath`, and what does `router.refresh()` do?

The review is written to `data/reviews.json`, but the statically generated movie page remains cached and does not show it. `router.refresh()` requests a fresh server component payload; it does not invalidate the cached static page by itself. Calling `revalidatePath` after the write invalidates that page so the refresh can show the new review.

### 3. When Prisma replaces `data/*.json` in session 9, which files change?

The data access functions in `lib/movies.ts` change to read and write through Prisma instead of JSON files. Prisma setup also adds the schema, migration, client instance, and seed script. The Route Handlers, their validation and response shapes, and the page and client components keep using the same functions and API contract.

## Lab 6 – Session 9: Prisma persistence

Movie, vote, and review data now lives in the local SQLite database at `dev.db`. Prisma schema and migration files define the tables, while `data/seed/` keeps the starter fixtures. `lib/movies.ts` owns database access; API routes and UI components continue using the same functions and response shapes. Review timestamps are converted back to ISO strings at that boundary.

To set up a fresh checkout:

```bash
cp .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

`npm run reset-data` recreates the local database and reseeds it from the fixtures.

