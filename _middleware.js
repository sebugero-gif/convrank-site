export async function onRequest(context) {
  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) return response;

  const url = new URL(context.request.url);
  if (url.pathname.startsWith("/partials/")) return response;

  const [headerRes, footerRes] = await Promise.all([
    context.env.ASSETS.fetch(new URL("/partials/header.html", url.origin)),
    context.env.ASSETS.fetch(new URL("/partials/footer.html", url.origin))
  ]);

  const headerHtml = headerRes.ok ? await headerRes.text() : "";
  const footerHtml = footerRes.ok ? await footerRes.text() : "";

  return new HTMLRewriter()
    .on("#site-header", {
      element(el) {
        if (headerHtml) el.setInnerContent(headerHtml, { html: true });
      }
    })
    .on("#site-footer", {
      element(el) {
        if (footerHtml) el.setInnerContent(footerHtml, { html: true });
      }
    })
    .transform(response);
}