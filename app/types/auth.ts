import type { Ref } from 'vue'

/**
 * What the app needs from the login provider. Each provider layer (`auth/clerk`, `auth/supabase`)
 * implements it as `useAuthSession()`; app code goes through it, never through the provider SDK.
 */
export interface AuthSession {
  /** `false` until the provider knows whether someone is signed in (always `false` during SSR with Supabase Auth). */
  isLoaded: Readonly<Ref<boolean>>
  /** Id stored in `user_id` columns and in the JWT `sub` claim; `null` when signed out. */
  userId: Readonly<Ref<string | null>>
  email: Readonly<Ref<string | null>>
  /** Token for `Authorization: Bearer` on `/api/*` calls; `null` when signed out. */
  getAccessToken: () => Promise<string | null>
  signOut: () => Promise<void>
}
