# abide2027.com as the primary domain (LIV-6)

The code side lives in `functions/_middleware.js`: every request to
`abide2026.com`, `www.abide2026.com` or `www.abide2027.com` gets a 301 to
`https://abide2027.com` with the same path and query string, so UTM and other
campaign parameters survive. `abide2027.com`, `*.pages.dev` previews and local
dev are served normally. Canonical URL, `og:url`, `sitemap.xml` and
`robots.txt` all name `abide2027.com`.

`media.abide2026.com` is the R2 image host, not part of this Pages project. It
is left alone on purpose.

## Steps in Cloudflare (one time)

1. Pages project **abide2026** → Custom domains. Make sure all four hosts are
   attached and Active: `abide2027.com`, `www.abide2027.com`,
   `abide2026.com`, `www.abide2026.com`. A host that isn't attached never
   reaches the middleware, so it can't be redirected.
2. If `www.abide2027.com` or `www.abide2026.com` has no DNS record, add a
   proxied CNAME to `abide2026.pages.dev` (Pages offers this when you attach
   the domain).
3. Check there is no Bulk Redirect, Page Rule or Redirect Rule on either zone
   that sends traffic the other way (abide2027 → abide2026).

## Steps in Google Search Console (one time)

1. Add `abide2027.com` as a **Domain** property and verify it with the DNS TXT
   record Cloudflare offers.
2. Submit `https://abide2027.com/sitemap.xml`.
3. In the existing `abide2026.com` property: Settings → **Change of address**
   → choose `abide2027.com`. Google checks that the 301 is live first, so do
   this after the deploy.
4. Leave the redirects in place for at least a year.

## Checking it after deploy

```sh
curl -sI "https://abide2026.com/?utm_source=test" | grep -i -E '^(HTTP|location)'
curl -sI "https://www.abide2027.com/" | grep -i -E '^(HTTP|location)'
curl -sI "https://abide2027.com/" | head -1   # 200
```
