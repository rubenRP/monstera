/** Session token for `Authorization: Bearer` on `/api/*` calls. Resolves to `null` when signed out. */
export function useAccessToken() {
  const { getAccessToken } = useAuthSession()
  return { getAccessToken }
}
