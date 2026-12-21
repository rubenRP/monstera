/**
 * With the landing hidden (`NUXT_PUBLIC_SHOW_LANDING=false`) the instance is a private app, so
 * crawlers are asked to stay out. Otherwise the landing page at `/` may be indexed.
 */
export default defineEventHandler((event) => {
  const showLanding = useRuntimeConfig(event).public.showLanding as boolean
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  return showLanding
    ? 'User-agent: *\nAllow: /$\nDisallow: /\n'
    : 'User-agent: *\nDisallow: /\n'
})
