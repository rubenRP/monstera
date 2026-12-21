import { describe, expect, it } from 'vitest'
import { resolveAuthProvider } from './provider'

describe('resolveAuthProvider', () => {
  it('defaults to Supabase Auth', () => {
    expect(resolveAuthProvider({})).toBe('supabase')
    expect(resolveAuthProvider({ NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY: ' ' })).toBe('supabase')
  })

  it('uses Clerk when its publishable key is set', () => {
    expect(resolveAuthProvider({ NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test_x' })).toBe('clerk')
  })

  it('lets AUTH_PROVIDER override the detection', () => {
    expect(resolveAuthProvider({ AUTH_PROVIDER: 'supabase', NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test_x' })).toBe('supabase')
    expect(resolveAuthProvider({ AUTH_PROVIDER: ' Clerk ' })).toBe('clerk')
  })

  it('rejects unknown providers', () => {
    expect(() => resolveAuthProvider({ AUTH_PROVIDER: 'auth0' })).toThrow(/AUTH_PROVIDER/)
  })
})
