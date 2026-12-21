export const AUTH_PROVIDERS = ['supabase', 'clerk'] as const
export type AuthProvider = typeof AUTH_PROVIDERS[number]

/**
 * Picks the login provider at build time. `AUTH_PROVIDER` wins when set; otherwise Clerk is used
 * only if its publishable key is configured, so a plain Supabase setup needs no extra service.
 */
export function resolveAuthProvider(env: Record<string, string | undefined>): AuthProvider {
  const explicit = env.AUTH_PROVIDER?.trim().toLowerCase()
  if (explicit) {
    if ((AUTH_PROVIDERS as readonly string[]).includes(explicit)) return explicit as AuthProvider
    throw new Error(`AUTH_PROVIDER must be one of ${AUTH_PROVIDERS.join(', ')} (got "${env.AUTH_PROVIDER}")`)
  }
  return env.NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() ? 'clerk' : 'supabase'
}
