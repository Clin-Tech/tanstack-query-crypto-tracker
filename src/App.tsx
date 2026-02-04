import { useMemo, useState } from "react";
import { useCryptoData } from "./hooks/useCryptoData";
import LoadingSkeleton from "./components/LoadingSkeleton";
import type { CryptoData } from "./types/crypto";

type ChangeFilter = "all" | "positive" | "negative";
type SortKey = "marketCap" | "price" | "change24h";

function applyFilterSort(
  data: CryptoData[],
  search: string,
  filter: ChangeFilter,
  sort: SortKey,
) {
  const s = search.trim().toLowerCase();
  let out = data;

  if (s) {
    out = out.filter(
      (c) =>
        c.name.toLowerCase().includes(s) || c.symbol.toLowerCase().includes(s),
    );
  }

  if (filter !== "all") {
    out = out.filter((c) => {
      const v = c.price_change_percentage_24h ?? 0;
      return filter === "positive" ? v >= 0 : v < 0;
    });
  }

  return [...out].sort((a, b) => {
    if (sort === "price") return b.current_price - a.current_price;
    if (sort === "change24h")
      return (
        (b.price_change_percentage_24h ?? 0) -
        (a.price_change_percentage_24h ?? 0)
      );
    return b.market_cap - a.market_cap;
  });
}

export default function App() {
  const { data, isLoading, isFetching, error, refetch } = useCryptoData();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ChangeFilter>("all");
  const [sort, setSort] = useState<SortKey>("marketCap");

  const view = useMemo(() => {
    return applyFilterSort(data ?? [], search, filter, sort);
  }, [data, search, filter, sort]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-5xl px-5 py-8">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold text-gray-900">Crypto Tracker</h1>
          <p className="text-sm text-gray-600">Auto-refresh every 30 seconds</p>

          {!isLoading && isFetching && (
            <p className="text-xs text-gray-500">Updating…</p>
          )}
        </header>

        <section className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or symbol…"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="flex gap-2">
              {(["all", "positive", "negative"] as const).map((k) => (
                <button
                  key={k}
                  onClick={() => setFilter(k)}
                  className={[
                    "rounded-lg border px-3 py-2 text-sm font-medium",
                    filter === k
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
                  ].join(" ")}
                >
                  {k === "all"
                    ? "All"
                    : k === "positive"
                      ? "Gainers"
                      : "Losers"}
                </button>
              ))}
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="marketCap">Sort: Market cap</option>
              <option value="price">Sort: Price</option>
              <option value="change24h">Sort: 24h change</option>
            </select>
          </div>
        </section>

        <main className="mt-6">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
              <p className="font-semibold text-red-800">Failed to load data</p>
              <p className="mt-1 text-sm text-red-700 break-words">
                {(error as Error).message}
              </p>
              <button
                onClick={() => refetch()}
                className="mt-3 rounded-md bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          )}

          {isLoading ? (
            <LoadingSkeleton />
          ) : (
            <div className="grid gap-3">
              {view.length === 0 ? (
                <div className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-600">
                  No results.
                </div>
              ) : (
                view.map((c) => {
                  const change = c.price_change_percentage_24h ?? 0;
                  const isPos = change >= 0;

                  return (
                    <div
                      key={c.id}
                      className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4"
                    >
                      <img
                        src={c.image}
                        alt={c.name}
                        className="h-8 w-8 rounded-full"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-gray-900">
                          {c.name}
                        </p>
                        <p className="text-xs uppercase text-gray-500">
                          {c.symbol}
                        </p>
                      </div>

                      <div className="ml-auto text-right tabular-nums">
                        <p className="font-semibold text-gray-900">
                          ${c.current_price.toLocaleString()}
                        </p>
                        <p
                          className={
                            isPos ? "text-emerald-600" : "text-red-600"
                          }
                        >
                          {isPos ? "+" : ""}
                          {change.toFixed(2)}%
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
