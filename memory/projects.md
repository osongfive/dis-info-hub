# DIS-INFO-HUB — Project State

## RAG Pipeline (paused)
Stages 2–4 are complete, validated, and deployed on branch `feat/semantic-parent-child-rag`.

- **Stage 2**: Structure-aware parser (`extractDocumentStructure`) — changed January 2027 to keep heading lines in the content, which had been dropping numbered rules and list items.
- **Stage 3**: `document_sections` schema + ingestion pipeline (sections → child chunks → embeddings).
- **Stage 4**: Parent-child retrieval (top-50 child chunks → group by section → max-score → top-5 parent sections).

**Production fixes (do not revert):**
- `pdf-parse/lib/pdf-parse.js` required directly (package root has a debug ENOENT block).
- `lib/security.ts` lazy-loads `isomorphic-dompurify` to prevent jsdom `ERR_REQUIRE_ESM` on Vercel.
- Embedding batch size = 100 (fits Vercel Hobby 10s limit).

**Deferred:** Hybrid search (BM25+RRF), section embeddings, document versioning/active state, formal Recall@5 evaluation.

**Current priority:** Site presentation/UI. RAG work is intentionally paused.
