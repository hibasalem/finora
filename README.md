# Finora

A stock tracker built with React and Vite. Users sign in, build a personal watchlist of stock symbols, and see each stock's daily performance.

## Project description

- A frontend web app using React, in which a signed-in user can add stocks to a watchlist by symbol, see how each one moved since the previous trading day, and remove them. The watchlist is saved per user in Supabase, so it is still there on the next sign-in.

## Screenshots

![sign in](./screenshots/signin.png)
![watchlist](./screenshots/watchlist.png)

## Features

- Sign in and out with Clerk
- Add a stock by symbol (e.g. `AAPL`); the symbol is checked against Alpha Vantage before it is saved
- Daily performance for each stock, shown in green or red, with `N/A` when data can't be loaded
- Watchlist saved per user in Supabase

## Resources and Technologies

| Technology | Used for |
| --- | --- |
| [React 19](https://react.dev) | Building the UI with components and hooks (`useState`, `useEffect`, `useMemo`, `useRef`) |
| [Vite](https://vite.dev) | Development server and production build |
| [Clerk](https://clerk.com) | Sign in, sign out and user accounts |
| [Supabase](https://supabase.com) | Database that stores each user's watchlist, accessed with the Clerk session token |
| [Alpha Vantage API](https://www.alphavantage.co) | Daily stock prices used to calculate each stock's performance |
| [Oxlint](https://oxc.rs) | Linting the code (`npm run lint`) |

## Getting started

Create a `.env` file in the project root:

```bash
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_ALPHA_VENTAGE_KEY=your_alpha_vantage_key
VITE_SUPERBASE_URL=your_supabase_url
VITE_SUPERBASE_ANON_KEY=your_supabase_anon_key
```

Supabase needs a `watchlist` table with the columns `id`, `user_id`, `symbol` and `added_at`, and Clerk needs a JWT template named `supabase` that Supabase trusts.

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).
