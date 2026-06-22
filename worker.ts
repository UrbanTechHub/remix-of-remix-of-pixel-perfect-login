import { createRequestHandler } from "@tanstack/start/server";
import * as build from "./dist/server";

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext
  ): Promise<Response> {
    // Expose Cloudflare bindings as process.env so server-side code
    // (Supabase clients, auth middleware) can read SUPABASE_URL etc.
    if (env && typeof env === "object") {
      for (const [key, value] of Object.entries(env)) {
        if (typeof value === "string" && process.env[key] === undefined) {
          process.env[key] = value;
        }
      }
    }
    return createRequestHandler({
      build,
    })(request, env, ctx);
  },
};
