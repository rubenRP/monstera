import type { AuthSession } from '~/types/auth'

interface SupabaseAuthUser {
  id: string
  email: string | null
}

/** Session state, written by `plugins/supabase.ts` on every Supabase Auth state change. */
export function useSupabaseAuthState() {
  return {
    user: useState<SupabaseAuthUser | null>('supabase-auth:user', () => null),
    isLoaded: useState<boolean>('supabase-auth:loaded', () => false)
  }
}

export function useAuthSession(): AuthSession {
  const supabase = useSupabaseClient()
  const { user, isLoaded } = useSupabaseAuthState()

  return {
    isLoaded,
    userId: computed(() => user.value?.id ?? null),
    email: computed(() => user.value?.email ?? null),
    // getSession() refreshes the access token first when it is about to expire.
    getAccessToken: async () => {
      const { data } = await supabase.auth.getSession()
      return data.session?.access_token ?? null
    },
    signOut: async () => {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
    }
  }
}
