interface Env {
  ASSETS: Fetcher;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // The personal MCP server was retired on 2026-10-12. Keep a permanent tombstone
    // so old clients get a definitive answer instead of a portfolio 404 page.
    if (url.pathname === "/mcp" || url.pathname.startsWith("/mcp/")) {
      return new Response(request.method === "HEAD" ? null : "This MCP service has been retired.\n", {
        status: 410,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
