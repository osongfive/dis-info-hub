import "server-only";

/*
 * Document search compares vectors made by one model, for passages and for
 * questions: gte-small, English only. It runs in the Supabase function `embed`.
 * Another host of the same model can be used here without indexing again.
 */
const DIMENSIONS = 384;
const ATTEMPTS = 6;
const PARALLEL = 8;

/** The vector of one English text. Busy workers are normal on the free plan, so it tries again. */
export async function embed(text: string): Promise<number[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Missing Supabase settings for embeddings");

  let problem = "";
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    if (attempt) await new Promise((resolve) => setTimeout(resolve, 200 * 2 ** (attempt - 1) * (0.5 + Math.random())));
    try {
      const response = await fetch(`${url}/functions/v1/embed`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: key },
        body: JSON.stringify({ text }),
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
      });
      if (response.ok) {
        const { embedding } = await response.json();
        if (Array.isArray(embedding) && embedding.length === DIMENSIONS) return embedding;
        problem = "unexpected answer";
      } else {
        problem = `status ${response.status}`;
        // A refused request stays refused; 429 and 5xx (546: out of computing time) pass
        if (response.status < 500 && response.status !== 429) break;
      }
    } catch (error) {
      problem = error instanceof Error ? error.message : String(error);
    }
  }
  throw new Error(`Could not prepare the text for search (${problem})`);
}

/** The vectors of many texts, in the same order. */
export async function embedAll(texts: string[]): Promise<number[][]> {
  const vectors: number[][] = new Array(texts.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      while (next < texts.length) {
        const index = next++;
        vectors[index] = await embed(texts[index]);
      }
    })
  );
  return vectors;
}
