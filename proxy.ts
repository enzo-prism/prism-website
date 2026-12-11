import { NextRequest, NextResponse } from "next/server";

import { detectCrawler, formatCrawlerLog } from "@/lib/ai-crawlers";
import {
  markdownNotFoundResponse,
  markdownRewritePath,
  markdownTargetForPage,
  prefersMarkdown,
  resolveMarkdownRequest,
  shouldUseMarkdownFallback,
} from "@/lib/seo/markdown-routes";

const CANONICAL_HOSTNAME = "www.design-prism.com";

export function shouldNoindexBlogIndex(searchParams: URLSearchParams): boolean {
  const q = (searchParams.get("q") ?? "").trim();
  const category = (searchParams.get("category") ?? "").trim();

  if (q.length > 0) return true;
  if (category.length > 0 && category.toLowerCase() !== "all") return true;

  return false;
}

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const rawHost = request.headers.get("host") ?? url.host;
  const hostname = rawHost.split(":")[0].toLowerCase();
  const proto = (
    request.headers.get("x-forwarded-proto") ??
    url.protocol.replace(":", "")
  ).toLowerCase();

  const isPrismHostname =
    hostname === "design-prism.com" || hostname === CANONICAL_HOSTNAME;

  let shouldRedirect = false;

  if (isPrismHostname && (hostname !== CANONICAL_HOSTNAME || proto !== "https")) {
    url.protocol = "https:";
    // Assigning `host` leaves any existing port intact (WHATWG URL semantics),
    // which would emit https://www.design-prism.com:3000/... off the default
    // port. Set hostname + clear port explicitly, same as app/sitemap.ts.
    url.hostname = CANONICAL_HOSTNAME;
    url.port = "";
    shouldRedirect = true;
  }

  if (url.pathname !== "/" && url.pathname.endsWith("/")) {
    url.pathname = url.pathname.replace(/\/+$/, "");
    shouldRedirect = true;
  }

  if (shouldRedirect) {
    const redirect = NextResponse.redirect(url, 301);
    // Private proposals: the trailing-slash redirect carries noindex too.
    if (
      url.pathname === "/proposals" ||
      url.pathname.startsWith("/proposals/")
    ) {
      redirect.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      redirect.headers.set("Cache-Control", "private, no-store");
    }
    return redirect;
  }

  // Which pages do answer engines (and the search crawlers behind AI
  // Overviews, Copilot, and Siri) read? One log line per crawler request.
  const crawler = detectCrawler(request.headers.get("user-agent"));
  if (crawler) {
    console.log(formatCrawlerLog(crawler, url.pathname));
  }

  // Markdown copies for agents: /<path>.md, or Accept: text/markdown on the
  // page URL itself (lib/seo/markdown-routes.ts).
  const wantsMarkdown = prefersMarkdown(request.headers.get("accept"));
  const markdownTarget =
    resolveMarkdownRequest(url.pathname) ??
    (wantsMarkdown ? markdownTargetForPage(url.pathname) : null);
  if (markdownTarget) {
    return NextResponse.rewrite(
      new URL(markdownRewritePath(markdownTarget), url.origin),
    );
  }

  // Unknown `.md` paths return an agent-friendly Markdown 404 directly.
  if (url.pathname.endsWith(".md")) {
    return markdownNotFoundResponse(url.pathname);
  }

  // Unknown non-noindex paths requested with Accept: text/markdown check for
  // redirects first and otherwise answer with an HTTP 404 Markdown body.
  if (wantsMarkdown && shouldUseMarkdownFallback(url.pathname)) {
    return NextResponse.rewrite(
      new URL(`/api/markdown-fallback${url.pathname}`, url.origin),
    );
  }

  const response = NextResponse.next();
  response.headers.append("Vary", "Accept");
  if (url.pathname === "/blog" && shouldNoindexBlogIndex(url.searchParams)) {
    response.headers.set("X-Robots-Tag", "noindex, follow");
  }
  return response;
}

export const config = {
  // Skip Next's own asset pipeline and static files: canonical-host and
  // trailing-slash redirects only matter for page routes, and running the
  // proxy on /_next/* + media added invocation latency to requests that
  // should be pure CDN hits.
  //
  // Only list a directory here when it holds assets the extension alternative
  // below cannot cover AND no page route shares its name. `case-studies/` used
  // to be listed, which silently exempted the 20 indexable /case-studies/<slug>
  // pages from the canonical-host redirect — every one of them served 200 on
  // the apex host instead of 301ing to www. Its assets are all image files, so
  // the extension alternative already excludes them.
  //
  // `/ai-data.json` is listed on its own so the crawler log shows whether
  // answer engines read the machine-readable snapshot (other .json files
  // stay skipped).
  matcher: [
    "/ai-data.json",
    "/((?!_next/static|_next/image|favicon.ico|favicon-rounded.png|logos/|pixelish/|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|ico|json|js|css|map|woff|woff2|ttf|otf|mp4|webm|mp3)$).*)",
  ],
};
