/** Current user (`null` when signed out or while the login provider is still loading). */
export function useAuthUser() {
  const { userId } = useAuthSession()
  return computed(() => (userId.value ? { id: userId.value } : null))
}
