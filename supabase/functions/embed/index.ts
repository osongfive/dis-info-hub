import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "npm:@supabase/server@1.10.0";

// Turns one English text into a vector for document search, with the free model
// built into Supabase. Called by lib/embeddings.ts. One text per call: the free
// plan stops a worker after 2 seconds of computing, which is about 5 passages.
const model = new Supabase.ai.Session("gte-small");

const MAX_LENGTH = 4000;

export default {
  // Only callers with a secret key of this project, so only the website's server
  fetch: withSupabase({ auth: "secret:*" }, async (req) => {
    const body = await req.json().catch(() => null);
    const text: unknown = body?.text;
    if (typeof text !== "string" || !text.trim() || text.length > MAX_LENGTH) {
      return Response.json({ error: `Send a text of 1 to ${MAX_LENGTH} characters` }, { status: 400 });
    }
    const embedding = await model.run(text, { mean_pool: true, normalize: true });
    return Response.json({ embedding });
  }),
};
