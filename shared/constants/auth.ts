/**
 * Supabase Auth only: cookie that mirrors the access token for `/api/push/*`, because the push
 * service worker cannot read the session from localStorage. It expires with the token.
 */
export const ACCESS_TOKEN_COOKIE = 'monstera-access-token'
export const ACCESS_TOKEN_COOKIE_PATH = '/api/push'
