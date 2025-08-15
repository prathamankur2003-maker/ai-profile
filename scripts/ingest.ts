// 1) Load env FIRST (so imports that use env see it)
import { config as loadEnv } from "dotenv";
loadEnv({ path: ".env.local" });

// 2) Prefer IPv4 to avoid IPv6-only DNS issues on Windows
import dns from "dns";
dns.setDefaultResultOrder("ipv4first");

// 3) OpenAI client (create AFTER loading env)
import OpenAI from "openai";
const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  throw new Error("OPENAI_API_KEY missing. Put it in .env.local next to package.json");
}
const openai = new OpenAI({ apiKey });  // ✅ you were missing this line

/* Run with: npm run ingest */

// 4) The rest of your imports
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { Client } from "pg";
import { remark } from "remark";
import strip from "strip-markdown";



const DATA_DIR = path.join(process.cwd(), "data");

function chunkText(text: string, maxLen = 900): string[] {
  const paragraphs = text.split(/\n{2,}/);
  const chunks:string[] = [];
  let buf = "";
  for (const p of paragraphs) {
    if ((buf + "\n\n" + p).length > maxLen) {
      if (buf) chunks.push(buf.trim());
      buf = p;
    } else {
      buf = buf ? buf + "\n\n" + p : p;
    }
  }
  if (buf) chunks.push(buf.trim());
  return chunks;
}

async function mdToPlain(md: string) {
  const file = await remark().use(strip).process(md);
  return String(file).replace(/\s+\n/g, "\n").trim();
}

(async () => {
 const pg = new Client({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  ssl: { rejectUnauthorized: false },
});

console.log({
  PGHOST: process.env.PGHOST,
  PGPORT: process.env.PGPORT,
  PGDATABASE: process.env.PGDATABASE,
  PGUSER: process.env.PGUSER,
  HasPassword: !!process.env.PGPASSWORD,
});


await pg.connect();

  //await pg.query("create extension if not exists vector;");
  //await pg.query(`
   // create table if not exists documents (
     // id bigserial primary key,
     // title text,
      //content text,
      //embedding vector(1536)
   // );
 // `);

  const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith(".md"));
  for (const file of files) {
    const raw = fs.readFileSync(path.join(DATA_DIR, file), "utf8");
    const { content, data } = matter(raw);
    const title = (data as any)?.title ?? path.basename(file, ".md");

    const plain = await mdToPlain(content);
    const pieces = chunkText(plain);

    for (const piece of pieces) {
      const emb = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: piece
      });
      const vec = emb.data[0].embedding;
      const vecLiteral = `[${vec.join(",")}]`; // pgvector literal

      await pg.query(
        "insert into documents (title, content, embedding) values ($1, $2, $3)",
        [title, piece, vecLiteral]
      );
      console.log(`Inserted chunk: ${title} (${piece.slice(0,60)}...)`);
    }
  }
  await pg.end();
  console.log("Ingest complete.");
})().catch(err => {
  console.error(err);
  process.exit(1);
});
