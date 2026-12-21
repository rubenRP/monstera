import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js'
import { ACCESS_TOKEN_COOKIE, ACCESS_TOKEN_COOKIE_PATH } from '#shared/constants/auth'

/**
 * Supabase client signed in with Supabase Auth. The session lives in localStorage, so the server
 * never sees it: during SSR requests are anonymous and `isLoaded` stays `false` until the client
 * restores the session (pages load their data on mount). RLS reads the user id from `auth.jwt()->>'sub'`.
 */
export default defineNuxtPlugin((): { provide: { supabase: SupabaseClient } } => {
  const { supabaseUrl, supabaseKey } = useRuntimeConfig().public

  const client: SupabaseClient = createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: import.meta.client,
      autoRefreshToken: import.meta.client,
      // Signs in from the email link, which points back to /login.
      detectSessionInUrl: import.meta.client
    }
  })

  if (import.meta.client) {
    const { user, isLoaded } = useSupabaseAuthState()
    // Fires INITIAL_SESSION once the stored (or URL) session is restored, then on every change.
    client.auth.onAuthStateChange((_event, session) => {
      user.value = session ? { id: session.user.id, email: session.user.email ?? null } : null
      isLoaded.value = true
      syncAccessTokenCookie(session)
    })
  }

  return { provide: { supabase: client } }
})

/** Mirrors the access token into a cookie for the push service worker (see `#shared/constants/auth`). */
function syncAccessTokenCookie(session: Session | null) {
  const attributes = `Path=${ACCESS_TOKEN_COOKIE_PATH}; SameSite=Strict${location.protocol === 'https:' ? '; Secure' : ''}`
  const maxAge = session?.expires_at ? session.expires_at - Math.floor(Date.now() / 1000) : 0
  document.cookie = session && maxAge > 0
    ? `${ACCESS_TOKEN_COOKIE}=${session.access_token}; Max-Age=${maxAge}; ${attributes}`
    : `${ACCESS_TOKEN_COOKIE}=; Max-Age=0; ${attributes}`
}
