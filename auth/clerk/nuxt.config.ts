// Clerk login (`AUTH_PROVIDER=clerk`, or automatic when NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY is set).
// Supabase validates Clerk session tokens through third-party auth.
export default defineNuxtConfig({
  modules: ['@clerk/nuxt'],

  clerk: {
    signInUrl: '/login',
    signInFallbackRedirectUrl: '/',
    signInForceRedirectUrl: '/',
    signUpUrl: '/login',
    signUpFallbackRedirectUrl: '/',
    signUpForceRedirectUrl: '/'
  }
})
