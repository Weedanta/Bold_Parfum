# The Bold: Scent Discovery and Catalogue

A website for The Bold, an Indonesian perfume brand. Visitors answer four short questions, get matched to a fragrance, see how it develops on the skin hour by hour, and order through WhatsApp. The shop owner runs the whole catalogue from an admin panel.

**Live site:** [bold-parfum.vercel.app](https://bold-parfum.vercel.app)

[![The Bold home page with three perfume bottles and the headline Define Your Presence](.github/images/home.webp)](https://bold-parfum.vercel.app)

## The problem

Perfume is hard to buy online because you can't smell it. Names and ingredient lists such as "bergamot, ambroxan, cedar" mean little to most people, so they either guess or give up.

The site tackles that in two ways. The quiz asks about personality and habits, so nobody needs to know perfume terms. The scent timeline then shows what you will smell after 15 minutes, 2 hours and 8 hours.

## Features

- **Scent quiz.** Four questions, one recommendation, and a result page with its own link and preview image for sharing.
- **Scent timeline.** An interactive chart of opening, heart and base notes over the life of the perfume.
- **Collection.** Filters by category and character live in the URL, so any filtered view can be shared or bookmarked.
- **Cart and WhatsApp checkout.** The cart is kept in the browser and turned into a ready-to-send order message.
- **Admin panel.** Create, edit, hide and delete fragrances, set prices and stock status, tune quiz matching, and manage photos and videos.
- **Search and sharing.** Structured data, a generated sitemap, and a preview card drawn for each fragrance.

| Collection | Quiz |
|---|---|
| ![Collection page with category and character filters](.github/images/collection.webp) | ![First quiz question with two answer buttons](.github/images/quiz.webp) |

## How it works

```mermaid
flowchart LR
    V[Visitor] --> P[Public pages]
    P --> C[Cached catalogue]
    C --> D[(Supabase)]
    C -. database unavailable .-> S[Bundled catalogue]
    P --> Q[Quiz and cart in the browser]
    Q --> W[WhatsApp order]

    A[Shop owner] --> L[Admin panel]
    L --> X[Server Actions]
    X --> D
    X -. refreshes the cache .-> C
```

### Reading the catalogue

Every public page reads through one function, `getCatalog()` in [`lib/catalog.ts`](lib/catalog.ts). It fetches the full catalogue in a single request and caches it under one tag. The range is small, so loading everything once and filtering in memory costs less than a query per page.

If the database is missing, empty or unreachable, the same function returns a catalogue bundled with the code. The shop stays online with its default data.

### Matching a fragrance

The first answer picks the category. Each of the other three adds points to traits such as *fresh*, *woody* or *mysterious*. Every fragrance has its own weight for those traits, and the score is the dot product of the two:

```
score(fragrance) = Σ answer_points[trait] × fragrance_weight[trait]
```

The highest score wins, and ties go to the fragrance listed first, so the same answers always give the same result. I chose weights over a lookup table because a table has to spell out every combination, while weights also handle mixed answers. The scoring lives in [`lib/quiz.ts`](lib/quiz.ts), and the tests run all 128 answer combinations.

### Drawing the scent timeline

![Scent timeline for Crown, with opening, heart and base notes plotted over twelve hours](.github/images/scent-timeline.webp)

Perfume sites usually show a pyramid of notes, which says nothing about duration. Here each note stores three times in minutes: when it appears, when it peaks and when it fades. [`lib/sillage.ts`](lib/sillage.ts) turns those into smooth curves and adds them up per layer.

The time axis is compressed (`t^0.45`). On a linear axis the first 15 minutes, which shape the first impression, would take up about 2% of the chart.

### Ordering

The cart stores only the fragrance, size and quantity. Names and prices are read from the current catalogue each time, so a price change also reaches carts saved earlier. Sold-out items stay visible but are left out of the total and the message. Checkout opens WhatsApp with the order already written, and the shop confirms availability and shipping there.

### Managing the catalogue

The admin panel writes through Server Actions. Saving a fragrance updates all of its details in one database transaction, so a failed save never leaves it half changed. After each write the cache tag is refreshed and the public site shows the new data without a redeploy.

Large phone photos are shrunk in the browser before upload.

## Security

- The site only uses Supabase's publishable key. Permissions are enforced by row-level security in the database, so a bug in the interface can't grant extra access.
- Admin pages verify the session with the auth server on every request and then check that the account is an administrator. Having an account is not enough.
- Uploads are limited by type and size on the server and stored under random file names.
- Failed sign-ins return one generic message, so the form can't be used to find registered emails.
- The database schema, migrations and seed files are kept out of this repository.

## Tech stack

| Area | Tools |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components, Server Actions), React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4, Radix UI |
| Data, auth and storage | Supabase (PostgreSQL) |
| Images | `next/image`, `next/og`, sharp |
| Tests | Node.js test runner with tsx |
| Hosting | Vercel |

## Project structure

```
app/
  (site)/          Public pages: home, koleksi (collection), kuis (quiz),
                   hasil (quiz result), tentang (about)
  admin/           Admin panel, sign-in page and Server Actions
components/
  quiz/            Quiz flow and transition
  admin/           Admin forms and lists
  ui/              Shared primitives
lib/               Catalogue, quiz scoring, timeline maths, cart, WhatsApp messages
  supabase/        Database clients and admin session checks
  seed/            Bundled catalogue used as a fallback and in tests
scripts/           Logo, font and photo utilities
proxy.ts           Refreshes the admin session
```

The interface and code comments are in Indonesian, the language of the shop and its customers.

## Running it locally

You need Node.js 20.9 or newer.

```bash
git clone https://github.com/Weedanta/Bold_Parfum.git
cd Bold_Parfum
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000). The public site works without any configuration because it falls back to the bundled catalogue.

The admin panel needs a Supabase project with the private schema. To connect one, copy `.env.example` to `.env.local` and fill in:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key |
| `NEXT_PUBLIC_SITE_URL` | Optional. Public address used in share links and the sitemap |

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates a production build |
| `npm start` | Serves the production build |
| `npm test` | Runs the unit tests |
| `npm run lint` | Runs ESLint |

## Tests

The tests cover the parts where a silent mistake would reach customers: quiz scoring, converting database rows into products, and the admin panel's price, code and URL handling. They need no network or database.

## Development workflow

Work happens on `dev`, with commits in the [Conventional Commits](https://www.conventionalcommits.org) style. Each push gets a preview deployment on Vercel. Changes reach `master` through a pull request, and merging deploys to production.
