## Atlas Shortener

A lightweight bit.ly-style experience built with Next.js App Router. Users can:

- Create short URLs with optional custom slugs
- View total clicks, per-link stats, and last access time
- Delete links and copy shareable URLs
- Redirect through `/[slug]`, where each hit increments click counts

All data is stored in a local JSON file at `data/links.json`, keeping the setup simple and self-contained.

## Running locally

```bash
npm install          # install dependencies
npm run dev          # start the Next.js dev server on http://localhost:3000
```

Useful scripts:

- `npm run lint` – run ESLint on the repo
- `npm run build` – create a production build
- `npm start` – serve the production build

## API overview

| Method | Endpoint          | Description                        |
| ------ | ----------------- | ---------------------------------- |
| GET    | `/api/links`      | List all stored short links        |
| POST   | `/api/links`      | Create a new short link            |
| DELETE | `/api/links/{id}` | Remove a short link by id          |
| GET    | `/{slug}`         | Redirect to the stored destination |

### POST body

```json
{
  "targetUrl": "https://example.com/landing",
  "customSlug": "launch-2025" // optional
}
```

> `customSlug` must be 3-32 characters containing letters, numbers, or dashes. If omitted, a unique slug is generated automatically.

### Example long URLs you can shorten

- `https://www.example.com/blog/2025/launch-announcement/how-we-built-atlas-shortener?utm_source=newsletter&utm_medium=email&utm_campaign=product_launch`
- `https://docs.google.com/forms/d/e/1FAIpQLSf8Q-demo-form/viewform?usp=sf_link`
- `https://github.com/acme/team-reports/blob/main/2025/quarterly-plan.pdf`
- `https://calendar.google.com/calendar/u/0/r/eventedit?text=Product+Launch+Sync&dates=20250115T160000Z/20250115T170000Z&details=Walkthrough`

Use any HTTPS URL—even one with deep paths, query strings, or tracking parameters—and the app will generate a concise slug plus click tracking.

## Notes

- Stats persist between restarts because the JSON datastore is committed to the repo.
- Clipboard actions (copy link) require a secure context (https or localhost).
- Feel free to wire a real database later by replacing the helpers in `lib/links.ts`.
