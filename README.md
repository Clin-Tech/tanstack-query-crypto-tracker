# TanStack Query Crypto Tracker

A real-time cryptocurrency price tracker built to demonstrate practical **TanStack Query (v5)** patterns: caching, background refetching, retries, and resilient UI states.

- **Live Demo:** https://crypto-tracker-clinton.vercel.app/
- **Repo:** https://github.com/Clin-Tech/tanstack-query-crypto-tracker


![Screenshot](./screenshot.png)

---

## Why TanStack Query?

### The problem with `useState + useEffect`
Fetching server data with plain React state usually forces you to hand-roll:
- Loading state vs background refresh state
- Error state + retry logic
- Request deduping (multiple components hitting the same endpoint)
- Caching + invalidation rules
- Refetch-on-focus / refetch-on-reconnect behavior

That becomes repeated boilerplate and subtle bugs (race conditions, flicker, duplicated requests, stale data).

### The TanStack Query solution
TanStack Query treats API data as **server state** and gives you a solid state machine around it:
- Automatic caching by `queryKey`
- Request deduping
- Background refetching
- Built-in retries + stale data rules
- Devtools to inspect query state

In this demo, one query (`["crypto-prices"]`) powers the UI, updates every 30 seconds, and stays stable during background refetch.

---

## Features

- Auto-refresh prices every **30 seconds**
- Search by coin **name** or **symbol**
- Filter by 24h change: **All / Gainers / Losers**
- Sort by **Market Cap / Price / 24h Change**
- Skeleton loading on initial fetch
- Subtle **“Updating…”** indicator during background refetch
- Friendly error UI + manual retry
- Responsive UI: cards on mobile, table on desktop
- TypeScript types to enforce API shape

---

## Technical Deep Dive

### 1) Auto-refetch: `staleTime` vs `refetchInterval`
Two concepts people often mix up:

- **`staleTime`**: how long cached data is considered *fresh*
- **`refetchInterval`**: a polling timer to refetch periodically

This project uses both:
- `staleTime: 30_000` → data is fresh for 30 seconds
- `refetchInterval: 30_000` → polls every 30 seconds for live-ish updates

UI behavior is intentionally different for first load vs background refresh:
- `isLoading` → show skeleton (no data yet)
- `isFetching && !isLoading` → show “Updating…” (data exists, refetch in progress)

---

### 2) Caching strategy (Query Keys)
TanStack Query caches by **`queryKey`**.

- Same `queryKey` = same cache bucket
- Multiple components using the same key share cached data and don’t duplicate requests

This demo uses:
- `queryKey: ["crypto-prices"]`

---

### 3) Error handling & retries
This demo handles failures with:
- `retry: 3` → automatic retries for transient network issues
- A user-facing error block with a **Retry** button (`refetch()`)

---

### 4) Performance choices
- Server-state caching avoids duplicate network calls
- Search/filter/sort are computed client-side (no extra API calls)
- Derived list is memoized to avoid unnecessary recalculation on unrelated renders
- Numeric UI uses aligned digits (`tabular-nums`) for readability

To verify behavior:
- Open React Query Devtools and inspect query state transitions
- Open Network tab and confirm you’re not refetching on every keystroke

---

## API Used

**CoinGecko Markets endpoint**
- `GET https://api.coingecko.com/api/v3/coins/markets`
- Params: `vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false`

No API key required (free tier).

---

## Run Locally

```bash
git clone https://github.com/Clin-Tech/tanstack-query-crypto-tracker.git
cd tanstack-query-crypto-tracker
npm install
npm run dev
