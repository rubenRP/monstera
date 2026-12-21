import type { H3Event } from 'h3'
import { ACCESS_TOKEN_COOKIE } from '#shared/constants/auth'
import { API_ERROR_CODES } from '#shared/utils/i18n/apiErrors'

/**
 * Returns the signed-in Supabase Auth user for this request or throws 401.
 * The token comes from `Authorization: Bearer <access token>`, or from the access token cookie
 * that the push service worker sends. `getClaims` verifies it against the project's signing keys
 * (asking the Auth server when the project still uses a shared secret). Always filter by `user.id`.
 */
export async function requireAuthUser(event: H3Event): Promise<{ id: string }> {
  const header = getHeader(event, 'authorization')
  const token = header?.startsWith('Bearer ') ? header.slice(7) : getCookie(event, ACCESS_TOKEN_COOKIE)
  if (!token) {
    throwApiError(401, API_ERROR_CODES.AUTH_UNAUTHORIZED)
  }

  // getClaims throws (instead of returning an error) on tokens it cannot decode.
  const { data, error } = await getServiceSupabase().auth.getClaims(token)
    .catch(() => ({ data: null, error: true as const }))
  const userId = data?.claims.sub
  if (error || !userId || data.claims.role !== 'authenticated') {
    throwApiError(401, API_ERROR_CODES.AUTH_INVALID_SESSION)
  }
  return { id: userId }
}
