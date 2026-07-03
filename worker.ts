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

      const bindings = env as Record<string, unknown>;
      const supabaseUrl = bindings.SUPABASE_URL ?? bindings.VITE_SUPABASE_URL;
      const publishableKey = bindings.SUPABASE_PUBLISHABLE_KEY ?? bindings.VITE_SUPABASE_PUBLISHABLE_KEY ?? bindings.SUPABASE_ANON_KEY ?? bindings.VITE_SUPABASE_ANON_KEY;

      if (typeof supabaseUrl === "string" && process.env.SUPABASE_URL === undefined) {
        process.env.SUPABASE_URL = supabaseUrl;
      }
      if (typeof publishableKey === "string" && process.env.SUPABASE_PUBLISHABLE_KEY === undefined) {
        process.env.SUPABASE_PUBLISHABLE_KEY = publishableKey;
      }
    }
    return createRequestHandler({
      build,
    })(request, env, ctx);
  },
};
