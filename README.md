# AI Profile (RAG, no training)

This starter creates a professional "AI-you" chat page you can link on your resume. It uses:
- Next.js (App Router)
- OpenAI `gpt-4o-mini` for chat
- `text-embedding-3-small` for embeddings
- Postgres + pgvector (via Supabase) for retrieval

## Quick Start

1) Install deps
```bash
npm install
```

2) Create a Supabase project (free), then run this SQL once in the SQL Editor:
```sql
create extension if not exists vector;

create table if not exists documents (
  id bigserial primary key,
  title text,
  content text,
  embedding vector(1536)
);
```

3) Copy `.env.example` to `.env.local` and set your keys:
```
OPENAI_API_KEY=sk-...
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@YOUR_HOST:5432/postgres?sslmode=require
```

4) Edit files in `data/` to reflect your bio/projects. Then ingest:
```bash
npm run ingest
```

5) Run the dev server:
```bash
npm run dev
# open http://localhost:3000
```

6) Deploy to Vercel and add the environment variables (same as `.env.local`).

## Files to edit first
- `data/01-bio.md`
- `data/02-project-ms-visual-search.md`
- `data/03-qa.md`
- `public/Pratham_Agarwal_Resume.pdf` (replace with your real resume)

## Notes
- The API only answers from your provided context. Off-topic questions return a polite refusal.
- Add or modify markdown files in `data/` any time and run `npm run ingest` again.
