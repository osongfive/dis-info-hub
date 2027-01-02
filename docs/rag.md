# RAG Pipeline

## Overview
Retrieval-Augmented Generation grounds every answer in official DIS documents. The pipeline is split into **ingestion** (admin uploads → embeddings) and **query** (user question → retrieved context → LLM). Both share the same embedding model.

## Embeddings
- Model: `gte-small` (384 dimensions, English only) in the Supabase Edge Function `embed`, called through `lib/embeddings.ts` with retries. Supabase's logs say the built-in model is being considered for deprecation; any host of the same model can replace it in that one file.
- Used at both ingestion (chunk embedding) and query time.
- Query-time embedding runs on the **translated English** query when the original is Korean.

## Ingestion pipeline (`api/process-doc`)
Admin-only. Steps:
1. `requireAdmin()` RBAC check.
2. SSRF validation of the document URL (`isUrlSafe`).
3. Download file; detect PDF by content-type or `.pdf` extension.
4. Extract text with `pdf-parse` (PDF) or `utf-8` decode (text).
5. **Chunk** (see below).
6. Batched embeddings → insert into `document_chunks`.
7. Update `documents.status` to `indexed` (or `error` on failure).

## Chunking — structure-aware (Stage 3)
The active ingestion path (`api/process-doc` POST) now uses the Stage 2 structure-aware parser:
1. `extractDocumentStructure(text)` → bounded sections (each ≤ 400 tokens) with `heading_path` breadcrumbs.
2. Insert parent rows into `document_sections` (`heading_path`, `content`, `summary = null`). **AI summaries are deferred** — the `summary` column is nullable and not populated during ingestion.
3. Split each section into child chunks (~100 tokens, ~20-token overlap) via `splitSectionIntoChunks()`.
4. Batched embeddings (batch size 100) → insert into `document_chunks` with both `document_id` and `section_id`.

**Section embeddings are intentionally omitted.** Stage 4 retrieval scores sections by the *max child chunk score*, not a section embedding, so generating one would be unused cost. The column can be added via `ALTER TABLE` if a future stage needs it.

> ℹ️ The legacy ~800-char sentence chunker that previously lived in the POST handler has been replaced. `scripts/validate-parser.mjs` still mirrors the parser logic for offline validation (`node --env-file=.env.local scripts/validate-parser.mjs`).

#### Parser contract (Stage 2 final)

**1. Supported heading patterns** — detected in priority order by `isHeadingLine()` (line must be ≤ 80 chars; PDF running-header artifacts like `... Page 3` and long em-dash title lines are rejected first):
- **Numeric / structural numbering** (language-independent): `1.` / `1.2` / `1.2.3 Title`, `2) Title`, `(1)` / `(1.2) Title`, Korean ordinal+counter `제1장 Title` (counters: 장 편 부 조 항 절 관 호 목).
- **English keyword headings**: `Chapter`, `Section`, `Part`, `Appendix`, `Article`, `Unit`, `Module` followed by a digit or uppercase letter.
- **Lettered outlines**: `A.`, `B.`, `I.`, `II.`, `III.` (alpha or Roman).
- **ALL-CAPS lines**: ≥ 3 letters, fully uppercase, no trailing `.,;:`.
- **Title-Case lines**: 2–10 words, ≥ 60% capitalised, no trailing `.,;:`. A conservative table-row guard rejects lines where every word has ≤ 3 alpha chars (e.g. `9 10 11 12`, `Yes No N/A`); legitimate headings like `Academic Integrity Policy` always contain a longer word and are preserved.

**2. Heading depth rules** — `headingDepth()` assigns a numeric depth; a breadcrumb stack pops to the parent level, producing `heading_path` strings like `Student Handbook → Attendance → Excused Absences`. The heading line is also kept in the section's `content`, and headings in a row with no text between them share one section, so numbered rules and dates stay searchable.
- Dotted numeric: component count — `1.`→1, `1.2`→2, `1.2.3`→3. `N)` → 1.
- Parenthesised `(N)` / `(N.M)`: component count + 1 (sub-level) — `(1)`→2, `(1.2)`→3.
- Korean `제N[counter]` → 1 (chapter-level divider).
- Keyword + numeric hierarchy: baseline + (numeric components − 1). Top-level keywords (`Chapter/Part/Appendix/Article/Unit`) baseline 1 — `Chapter 5`→1, `Chapter 5.2`→2. Second-level keywords (`Section/Module`) baseline 2 — `Section 3`→2, `Section 3.2`→3, `Section 3.2.1`→4, `Module 1.4.2`→4.
- Lettered outline (A., I.) → 2. ALL-CAPS → 1. Title-Case → 2.
- Example output: `제1장 학교 소개 → 1. 출석 정책 → (1) 출석 정책 → Excused Absences`.

**3. Token splitting behavior**:
- **Target**: `MAX_SECTION_TOKENS = 400` (hard ceiling below the 512-token limit of gte-small).
- **Estimation**: Korean-aware — ~2 chars/token for Hangul, ~4 chars/token for ASCII.
- **Part splitting**: when a section exceeds 400 tokens, it is split first at paragraph boundaries (`\n\s*\n`); each piece is labeled `(Part n)` on the `heading_path`. If a single paragraph still exceeds the budget, a word-boundary fallback split runs and pieces are re-labeled contiguously.
- Single-piece sections keep their original `heading_path` (no `(Part n)` suffix).

**4. Known limitations**:
- **PDF table extraction**: not performed. The table-row guard only prevents obvious short-cell rows (`9 10 11 12`, `Yes No N/A`) from becoming headings; table contents are otherwise ingested as body text.
- **Ambiguous ALL-CAPS headings**: any short uppercase line ≥ 3 letters is treated as a heading, so running headers, slogans, or labels (e.g. `We are DIS`) can be misclassified if they are not caught by the earlier guards.
- **Long paragraph splitting**: word-boundary fallback splits mid-sentence when a single paragraph exceeds 400 tokens, which can fragment semantic context. Split pieces are individually addressable via `(Part n)` but no overlap is carried between them.

## Retrieval (query time) — Stage 4 parent-child
1. Embed the (translated) query with the same gte-small model.
2. Retrieve **Top K=50 child chunks** via the unchanged `match_document_chunks` RPC (vector cosine similarity, floor 0.79, optional category filter).
   - Unrelated questions are refused with a fixed text and no sources: without the model when nothing passes the floor, otherwise when the model's reply is the word `UNRELATED`, which `api/chat` catches before anything is sent to the page.
3. Group results by `section_id`; score each unique section by its **max child chunk similarity**.
4. Fetch the matched sections from `document_sections` and select the **top 5 unique parent sections**, leaving out table-of-contents pages: they name every topic but answer nothing.
5. Legacy chunks with `null section_id` (pre-Stage-3 documents) pass through as direct context fallback.

## Context augmentation
- Retrieved chunk contents joined with `\n\n`.
- **Calendar augmentation**: if the query contains date/event keywords, upcoming `calendar_events` are appended as extra context and a calendar source is added. The feed repeats an all-day event for each of its days; those rows are joined into one line. The next 20 events are sent, plus later ones that share a word with the (translated) question, 50 at most. Longer lists made the smallest model mix up events.
- Sources are deduplicated by document title (chunk metadata: `document_title`, `document_category`, `document_file_url`).

## Prompting
- System prompt is **defined server-side** (never client-controlled). It forces: answer only from provided documents, reply in the same language as the question (EN or KO, never mix), no meta-discussion, be detailed (exact colors/rooms/times), use markdown.
- User message wraps the context and question: `Document Context:\n...\n\nStudent Question:\n...`.
- `temperature: 0.1`.

## Caching
Exact-match `search_cache` lookup (≤7 days old) short-circuits the entire pipeline and returns a single non-streamed payload. After a streamed response completes, the answer is inserted into the cache asynchronously. The cache is cleared when a document is indexed or deleted. Calendar answers are never cached.

## Model routing
See `architecture.md` → "Model routing — Triple-Guard". The same Groq client also handles Korean→English translation (`gpt-oss-20b`) before retrieval.

## Production fixes (do not revert)
- **`pdf-parse/lib/pdf-parse.js`** is required directly instead of the package root. The package main has a debug block that reads a test PDF, causing ENOENT under the Next.js bundler.
- **`lib/security.ts` lazy-loads `isomorphic-dompurify`** via `require()` inside `sanitizeHtml()`. A top-level import causes `isomorphic-dompurify → jsdom → html-encoding-sniffer → @exodus/bytes` (ESM-only) to fail with `ERR_REQUIRE_ESM` at module evaluation time on Vercel. Routes that only need `isUrlSafe` must never load jsdom.
- **Embedding batch size is 100** (not 10). HF Inference API tolerates ≥100 concurrent requests. This cuts sequential rounds from ~38 to ~4, keeping total ingestion under Vercel Hobby's 10s serverless limit.

## Current limitations
- **No hybrid search.** Retrieval is vector-only; the BM25/RRF component from `implementation_plan.md` is deferred. An offline simulation (January 2027) found no gain from it.
- **No section embeddings.** Scoring uses max child chunk similarity only.
- **No document versioning or active-state filtering.** `documents.version` / `is_active` columns from the plan are not implemented.
- **No follow-up questions.** Each question is answered on its own, without the earlier messages.
- **Section labels can be wrong.** `heading_path` often carries an unrelated parent heading from the PDF text.
- **The calendar is synced by hand** from the admin page, and the feed covers about three months.

## Retrieval evaluation (January 2027)
A section counts as right if it holds the answer. Answers were not scored.

| Questions | Right section in top 5 |
|---|---|
| 30 everyday questions | 30 |
| 20 harder ones (names, codes, prices) | 19 |
| 8 of the everyday ones in Korean | 8 |
| 43 real visitor questions | 39 |

## RAG status
Stages 2–4 are complete, validated, and deployed. PDF ingestion works in production on Vercel Hobby. The branch is merged into `main`.

Branch: `feat/semantic-parent-child-rag`. Key commits: Stage 3 schema+ingestion (`3fb6c02`), Stage 4 retrieval (`e8101d2`), diagnostic logging+batchSize (`b7c4aa5`), jsdom fix (`008f1ac`).
