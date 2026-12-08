// Sends every other hostname of this Pages project to the primary domain,
// keeping the path and query string so UTM parameters survive the hop.
const PRIMARY_HOST = "abide2027.com";
const NON_PRIMARY_HOSTS = new Set([
  "abide2026.com",
  "www.abide2026.com",
  "www.abide2027.com",
]);

export async function onRequest({ request, next }) {
  const url = new URL(request.url);

  if (NON_PRIMARY_HOSTS.has(url.hostname)) {
    url.protocol = "https:";
    url.hostname = PRIMARY_HOST;
    url.port = "";
    return Response.redirect(url.toString(), 301);
  }

  const response = await next();

  // Preview deploys stay reachable but out of search results.
  if (url.hostname.endsWith(".pages.dev")) {
    const preview = new Response(response.body, response);
    preview.headers.set("x-robots-tag", "noindex");
    return preview;
  }

  return response;
}
