import { useState } from 'react'
import { getDailyPerformance } from '../services/alphaVantage'

export default function StockList({ userId }) {
  const [symbol, setSymbol] = useState('')
  const [stocks, setStocks] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    const sym = symbol.trim().toUpperCase()
    if (!sym) return

    setLoading(true)
    setError('')
    try {
      const { performance } = await getDailyPerformance(sym)
      setStocks((prev) => {
        const exists = prev.find((s) => s.symbol === sym)
        if (exists) return prev.map((s) => (s.symbol === sym ? { ...s, performance } : s))
        return [...prev, { symbol: sym, performance }]
      })
      setSymbol('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function removeStock(sym) {
    setStocks((prev) => prev.filter((s) => s.symbol !== sym))
  }

  return (
    <section>
      <form className="stock-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          placeholder="Enter symbol (e.g. AAPL)"
          disabled={loading}
        />
        <button className="add-btn" type="submit" disabled={loading || !symbol.trim()}>
          {loading ? 'Loading…' : 'Add'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {stocks.length > 0 && (
        <ul className="stock-list">
          {stocks.map((stock) => (
            <li key={stock.symbol}>
              <strong>{stock.symbol}</strong>
              <span className={stock.performance >= 0 ? 'positive' : 'negative'}>
                {stock.performance.toFixed(2)}%
              </span>
              <button className="remove-btn" onClick={() => removeStock(stock.symbol)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
