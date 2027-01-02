# DIS Information Hub

<div align="center">
  <p><strong>The Intelligence Layer for Daegu International School.</strong></p>
  <i>"A centralized, AI-powered single source of truth for students, parents, and staff."</i>
  <br />
  <br />
  <a href="https://v0-school-knowledge-search.vercel.app"><strong>Open the live site</strong></a>
  <br />
  <br />

  [![](https://img.shields.io/badge/Status-Live-success?style=for-the-badge)](https://github.com/osongfive/dis-info-hub)
  <br />
  [![](https://img.shields.io/badge/Architecture-Triple--Guard%20RAG-f55036?style=for-the-badge)](https://groq.com)
  <br />
  [![](https://img.shields.io/badge/Stack-Next.js%2016%20%2F%20Supabase-black?style=for-the-badge)](https://nextjs.org)
  <br />
  [![](https://img.shields.io/badge/Privacy-12--Month%20Deletion-3178C6?style=for-the-badge)](./app/[locale]/privacy/page.tsx)
  <br />
  <br />
</div>

---

## 🌟 Highlights

- **Three AI Models:** If one Groq model is busy or unavailable, the next one answers.
- **Automatic Deletion:** A daily job removes search history older than 12 months.
- **Grounded Answers:** Answers come from official school documents and the school calendar, with the source linked. Questions that are not about DIS are refused.
- **Streaming:** Answers appear while they are being written (NDJSON).
- **English and Korean:** Both the site and the answers. The Privacy Policy and Terms are in English only.

## ℹ️ Overview

The **DIS Information Hub** was created to bridge the information gap within the school community. Schools produce an immense amount of documentation—handbooks, club lists, and policy updates—that often get lost in email threads or deep within local drives.

This platform acts as a smart, natural-language interface for all school knowledge. It doesn't just "search" for keywords; it understands the intent of the user and provides a summarized answer with a link to the document it came from. AI can still make mistakes, so the site asks visitors to check important details.

### 😊 Who is this for?
- **Students:** To check school policies and upcoming events to make sure they aren't missing out.
- **Parents:** To find information on school events and administrative procedures.
- **Staff:** To access a "single source of truth" for consistent policy internal application.

### ✍️ Author
I'm **[Jayden](https://github.com/osongfive)**. I built this as a high-performance, secure, and privacy-first solution for Daegu International School. My goal was to make sure students, parents, and staff members of DIS to have a stable and easy way to access information about the school because at the moment, finding information you want is not easy. I also wanted to demonstrate how modern AI (RAG) can be implemented with "Zero-Cost" infrastructure while maintaining enterprise-level standards.

## 🛡️ Technical Architecture

### How a Question Is Answered

```mermaid
graph TD
    Q[Question] --> S{Saved answer?}
    S -->|Yes| U[Show answer and sources]
    S -->|No| T[Translate Korean to English for the search]
    T --> E["Turn into a vector (gte-small on Supabase)"]
    E --> M{Matching passages or calendar events?}
    M -->|None| R[Fixed refusal, no AI used]
    M -->|Found| A[Groq model reads them]
    A -->|Not about DIS| R
    A -->|About DIS| U
```

- **Search model:** `gte-small` runs in the Supabase Edge Function [`embed`](./supabase/functions/embed/index.ts), which only accepts the project's secret key. All calls go through [`lib/embeddings.ts`](./lib/embeddings.ts).
- **Changing the search model** means uploading every document again and measuring `SIMILARITY_THRESHOLD` in the chat route again.

See [docs/rag.md](./docs/rag.md) and [docs/database.md](./docs/database.md) for details.

### The "Triple-Guard" Intelligence Router
To prevent system failure during high traffic or API downtime, the hub utilizes a server-side smart-router that cascades through three tiers of LLMs:

```mermaid
graph TD
    A[User Query] --> B{Smart Router}
    B --> C["GPT-OSS 120B (Primary)"]
    C -->|Success| D[Stream to UI]
    C -->|Busy, unavailable or too slow| E["Qwen 3.8 27B (Fallback)"]
    E -->|Success| D
    E -->|Busy, unavailable or too slow| F["GPT-OSS 20B (Safety Net)"]
    F --> D
```

### Free Plan Limits
Measured in January 2027. Check the providers for current numbers.

| Service | Used for | Limit |
| :--- | :--- | :--- |
| Groq | Answers and Korean translation | 100 requests a day for each model |
| Supabase Edge Functions | Searching and document uploads | 500,000 calls a month |

When all three Groq models reach their limit, visitors see an error until it resets.

### Database Schema (Managed Vector Search)
The system utilizes **PostgreSQL** with the `pgvector` extension for semantic retrieval.

```mermaid
erDiagram
    documents ||--o{ document_sections : "has"
    document_sections ||--o{ document_chunks : "has"
    documents {
        uuid id
        text title
        text category
        text file_url
        text status
    }
    document_sections {
        uuid id
        uuid document_id
        text heading_path
        text content
    }
    document_chunks {
        uuid id
        uuid document_id
        uuid section_id
        text content
        vector embedding
    }
    search_queries {
        uuid id
        text query
        timestamp created_at
    }
    search_cache {
        uuid id
        text query_text
        text answer_text
        jsonb sources
        vector embedding
        text created_by
    }
```

Other tables: `calendar_events`, `feedback`, `admin_access_requests` and `analytics_cache`.

## ✨ Core Features

| Feature | Description |
| :--- | :--- |
| **Bilingual RAG** | Finds the right passages for English and Korean questions, and answers in the language of the question. |
| **Unrelated Questions Refused** | Questions that are not about DIS get a fixed reply and no sources. |
| **School Calendar** | Questions about dates also use events synced from the official DIS calendar. |
| **SSRF Hardened** | The server only downloads documents from the project's own storage. |
| **Privacy Automation** | Daily `pg_cron` jobs in Supabase delete search history and saved answers older than 12 months. |
| **Admin Approval Loop** | A formal workflow for staff members to request administrative privileges safely. |

## 🏗️ Project Structure

```bash
/
├── app/
│   ├── [locale]/
│   │   ├── search/       # Core AI search interface
│   │   ├── documents/    # Document library
│   │   ├── admin/        # Secure management portal
│   │   └── privacy/      # Compliance & user rights
│   └── api/
│       ├── chat/         # The "Triple-Guard" streaming engine
│       ├── process-doc/  # Reads and indexes uploaded PDFs
│       └── calendar/     # School calendar sync
├── components/           # Reusable UI components
├── lib/                  # Embeddings, Supabase clients, auth, rate limits
├── messages/             # English and Korean text
├── supabase/             # Edge Function `embed` and some migrations
├── docs/                 # How retrieval and the database work
└── public/               # Images and icons
```

Uploaded documents are stored in Supabase Storage, not in this repository.

## 🚀 Running It Locally

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build   # also checks types
```

Create `.env.local` with:

| Variable | Needed for |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project address |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable key |
| `SUPABASE_SECRET_KEY` | Server database access and the `embed` function (`sb_secret_...`) |
| `GROQ_API_KEY` | Answers and translation |
| `RESEND_API_KEY` | Emails for access and privacy requests |
| `ADMIN_EMAIL` | Who receives those emails |
| `NEXT_PUBLIC_SITE_URL` | Links inside emails |

- `supabase/migrations/` does not contain the whole database, so a new Supabase project cannot be built from this repository alone.
- Deploy the search function with `supabase functions deploy embed`. Pushing to `main` updates the website but not this function.

## ⚖️ Security, Ethics & Privacy

This project is built with **Privacy by Design** in mind:
1. **Automatic Deletion:** Search history is deleted after 12 months by a daily database job.
2. **Responsible AI:** Answers are labeled as AI, list their source documents, and remind visitors to check important details.
3. **Admin Access Only:** Uploading, deleting and reading search history require an administrator account.

## 📄 License & Attribution

© 2026 **osongfive**. Developed for the DIS Community. 
All school-specific documentation used as the knowledge base is the property of Daegu International School.
