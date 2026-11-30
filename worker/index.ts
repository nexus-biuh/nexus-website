import { onRequest, type ProxyEnv } from '../functions/api/proxy';

interface Env extends ProxyEnv {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

/**
 * Cloudflare Worker entry (Workers Static Assets).
 * Routes /api/proxy to the lab-tunnel proxy; everything else is served from ./dist
 * with SPA fallback (configured in wrangler.toml).
 */
export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/proxy') {
      return onRequest({
        request,
        env,
        params: {},
        waitUntil: (p) => ctx.waitUntil(p),
        next: () => env.ASSETS.fetch(request),
      });
    }
    return env.ASSETS.fetch(request);
  },
};
