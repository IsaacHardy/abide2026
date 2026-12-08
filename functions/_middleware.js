const PRIMARY_HOST = "abide2027.com";
const REDIRECT_HOSTS = new Set(["abide2026.com", "www.abide2026.com", "www.abide2027.com"]);

export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (REDIRECT_HOSTS.has(url.hostname)) {
    url.protocol = "https:";
    url.hostname = PRIMARY_HOST;
    url.port = "";
    return Response.redirect(url.toString(), 301);
  }
  return next();
}
