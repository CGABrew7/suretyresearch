// Serves the built 404 document with a real 404 status.
// ASSETS talks to the static file, not back through this Function.
export async function onRequest(context) {
  const assetUrl = new URL("/404.html", context.request.url);
  let asset = await context.env.ASSETS.fetch(
    new Request(assetUrl, { method: "GET", redirect: "manual" }),
  );

  if (asset.status >= 300 && asset.status < 400) {
    const location = asset.headers.get("Location") || "/404";
    asset = await context.env.ASSETS.fetch(
      new Request(new URL(location, context.request.url), {
        method: "GET",
        redirect: "manual",
      }),
    );
  }

  const headers = new Headers(asset.headers);
  headers.set("X-Robots-Tag", "noindex");
  headers.delete("Location");

  return new Response(asset.body, { status: 404, headers });
}
