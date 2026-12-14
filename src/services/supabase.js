import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPERBASE_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPERBASE_ANON_KEY

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error('Missing VITE_SUPERBASE_URL or VITE_SUPERBASE_ANON_KEY in .env')
}

// Clerk JWT template that Supabase is set up to trust.
const CLERK_JWT_TEMPLATE = 'supabase'

// Create a Supabase client that sends the Clerk session's token with every request.
// The token is fetched per request, so Clerk keeps it fresh.
export function createClerkSupabaseClient(session) {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    accessToken: () => session.getToken({ template: CLERK_JWT_TEMPLATE }),
  })
}
