const BASE_URL = 'https://www.alphavantage.co/query'
const API_KEY = import.meta.env.VITE_ALPHA_VENTAGE_KEY

async function request(params, { signal } = {}) {
  if (!API_KEY) throw new Error('Missing VITE_ALPHA_VENTAGE_KEY in .env')

  const url = `${BASE_URL}?${new URLSearchParams({ ...params, apikey: API_KEY })}`
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error(`Alpha Vantage request failed: ${res.status}`)

  const data = await res.json()
  const error = data['Error Message'] || data['Note'] || data['Information']
  if (error) throw new Error(error)
  return data
}

export async function getDailyPerformance(symbol, { days = 30, signal } = {}) {
  const data = await request({ function: 'TIME_SERIES_DAILY', symbol, outputsize: 'compact' }, { signal })
  const series = data['Time Series (Daily)']
  if (!series) throw new Error(`No daily data found for "${symbol}"`)

  const rows = Object.entries(series)
    .slice(0, days + 1)
    .reverse()
    .map(([date, v]) => ({
      date,
      open: Number(v['1. open']),
      high: Number(v['2. high']),
      low: Number(v['3. low']),   
      close: Number(v['4. close']),
      volume: Number(v['5. volume']),
    }))

  const daily = rows.slice(1).map((day, i) => {
    const change = day.close - rows[i].close
    return { ...day, change, changePercent: (change / rows[i].close) * 100 }
  })

  if (rows.length < 2) throw new Error(`Not enough data for "${symbol}"`)

  const latest = rows[0].close
  const previous = rows[1].close
  const performance = ((latest - previous) / previous) * 100

  return { data: daily, performance }
}
