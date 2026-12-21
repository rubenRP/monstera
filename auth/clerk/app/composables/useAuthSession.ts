import type { AuthSession } from '~/types/auth'

export function useAuthSession(): AuthSession {
  const { isLoaded, userId, getToken, signOut } = useAuth()
  const { user } = useUser()

  return {
    isLoaded,
    userId: computed(() => userId.value ?? null),
    email: computed(() => user.value?.primaryEmailAddress?.emailAddress ?? null),
    getAccessToken: async () => (await getToken.value()) ?? null,
    signOut: async () => {
      await signOut.value()
    }
  }
}
