import type { SupabaseClient } from '@supabase/supabase-js'

/** Supabase client authenticated as the signed-in user (created by the auth layer's `plugins/supabase.ts`). */
export function useSupabaseClient(): SupabaseClient {
  return useNuxtApp().$supabase as SupabaseClient
}
