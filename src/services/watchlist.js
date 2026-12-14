import { supabase } from './supabase'

const TABLE = 'watchlist'
const COLUMNS = 'id, symbol, added_at'

// Load all stocks in a user's watchlist, oldest first.
export async function loadStocks(userId) {
  const { data, error } = await supabase
    .from(TABLE)
    .select(COLUMNS)
    .eq('user_id', userId)
    .order('added_at', { ascending: true })

  if (error) throw new Error(error.message)
  return data
}

// Add a stock to a user's watchlist and return the saved row.
export async function addStock(userId, symbol) {
  const { data, error } = await supabase
    .from(TABLE)
    .insert({ user_id: userId, symbol: symbol.trim().toUpperCase() })
    .select(COLUMNS)
    .single()

  if (error) throw new Error(error.message)
  return data
}

// Remove a stock from the watchlist by its row id.
export async function removeStock(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw new Error(error.message)
}
