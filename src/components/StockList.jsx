import { useEffect, useMemo, useRef, useState } from "react";
import { useSession } from "@clerk/react";
import { getDailyPerformance } from "../services/alphaVantage";
import { createClerkSupabaseClient } from "../services/supabase";
import { addStock, loadStocks, removeStock } from "../services/watchlist";

const SKELETON_ROWS = 3;

function Spinner({ size = "sm" }) {
  return <span className={`spinner spinner-${size}`} aria-hidden="true" />;
}

function SkeletonList() {
  return (
    <ul className="stock-list" aria-label="Loading your watchlist">
      {Array.from({ length: SKELETON_ROWS }, (_, i) => (
        <li key={i} className="skeleton-row">
          <span className="skeleton skeleton-symbol" />
          <span className="skeleton skeleton-value" />
          <span className="skeleton skeleton-button" />
        </li>
      ))}
    </ul>
  );
}

export default function StockList({ userId }) {
  const [symbol, setSymbol] = useState("");
  const [stocks, setStocks] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [removingIds, setRemovingIds] = useState(() => new Set());
  const [error, setError] = useState("");

  // Clerk replaces the session object when it refreshes the token, so keep the
  // latest one in a ref and build the client only when the session itself changes.
  const { session } = useSession();
  const sessionRef = useRef(session);
  useEffect(() => {
    sessionRef.current = session;
  }, [session]);
  const sessionId = session?.id;
  const supabase = useMemo(
    () =>
      sessionId
        ? createClerkSupabaseClient({
            getToken: (options) => sessionRef.current?.getToken(options),
          })
        : null,
    [sessionId],
  );

  function updateStock(id, changes) {
    setStocks((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...changes } : s)),
    );
  }

  // Load the user's saved watchlist, then fetch each stock's performance one by one,
  // so every row updates as soon as its own data arrives.
  useEffect(() => {
    if (!userId || !supabase) return;
    let cancelled = false;

    async function loadWatchlist() {
      setInitialLoading(true);
      setError("");
      let rows;
      try {
        rows = await loadStocks(supabase, userId);
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setInitialLoading(false);
        }
        return;
      }
      if (cancelled) return;

      setStocks(
        rows.map((row) => ({
          ...row,
          status: "loading",
          performance: null,
          perfError: null,
        })),
      );
      setInitialLoading(false);

      for (const row of rows) {
        if (cancelled) return;
        try {
          const { performance } = await getDailyPerformance(row.symbol);
          if (!cancelled) updateStock(row.id, { status: "ready", performance });
        } catch (err) {
          if (!cancelled)
            updateStock(row.id, { status: "error", perfError: err.message });
        }
      }
    }

    loadWatchlist();
    return () => {
      cancelled = true;
    };
  }, [userId, supabase]);

  async function handleSubmit(e) {
    e.preventDefault();
    const sym = symbol.trim().toUpperCase();
    if (!sym || !supabase) return;
    if (stocks.some((s) => s.symbol === sym)) {
      setError(`${sym} is already in your watchlist`);
      return;
    }

    setAdding(true);
    setError("");
    try {
      // Validate the symbol before saving it.
      const { performance } = await getDailyPerformance(sym);
      const row = await addStock(supabase, userId, sym);
      setStocks((prev) => [
        ...prev,
        { ...row, status: "ready", performance, perfError: null },
      ]);
      setSymbol("");
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  }

  async function handleRemove(stock) {
    setError("");
    setRemovingIds((prev) => new Set(prev).add(stock.id));
    try {
      await removeStock(supabase, stock.id);
      setStocks((prev) => prev.filter((s) => s.id !== stock.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setRemovingIds((prev) => {
        const next = new Set(prev);
        next.delete(stock.id);
        return next;
      });
    }
  }

  function renderPerformance(stock) {
    if (stock.status === "loading") {
      return (
        <span className="perf-loading">
          <Spinner />
        </span>
      );
    }
    if (stock.status === "error") {
      return (
        <span className="perf-na" title={stock.perfError}>
          N/A
        </span>
      );
    }
    return (
      <span className={stock.performance >= 0 ? "positive" : "negative"}>
        {stock.performance >= 0 ? "+" : ""}
        {stock.performance.toFixed(2)}%
      </span>
    );
  }

  function renderList() {
    if (initialLoading) return <SkeletonList />;
    if (stocks.length === 0) {
      return (
        <p className="empty-state">
          Your watchlist is empty. Add a symbol to get started.
        </p>
      );
    }

    return (
      <>
        <ul className="stock-list">
          {stocks.map((stock) => {
            const removing = removingIds.has(stock.id);
            return (
              <li key={stock.id} className={removing ? "removing" : undefined}>
                <strong>{stock.symbol}</strong>
                {renderPerformance(stock)}
                <button
                  className="remove-btn"
                  onClick={() => handleRemove(stock)}
                  disabled={removing}
                >
                  {removing ? "Removing…" : "Remove"}
                </button>
              </li>
            );
          })}
        </ul>
      </>
    );
  }

  return (
    <section>
      <form className="stock-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          placeholder="Enter symbol (e.g. AAPL)"
          disabled={adding}
        />
        <button
          className="add-btn"
          type="submit"
          disabled={adding || !symbol.trim()}
        >
          {adding ? <Spinner /> : "Add"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {renderList()}
    </section>
  );
}
