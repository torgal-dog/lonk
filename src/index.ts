import type { Env } from "./types.ts";
import { handleRequest } from "./worker.ts";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, env);
  },
};
