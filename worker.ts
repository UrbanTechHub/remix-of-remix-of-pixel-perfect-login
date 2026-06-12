import { createRequestHandler } from "@tanstack/start/server";
import * as build from "./dist/server";

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext
  ): Promise<Response> {
    return createRequestHandler({
      build,
    })(request, env, ctx);
  },
};
