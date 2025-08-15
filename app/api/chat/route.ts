import { NextRequest, NextResponse } from "next/server";
// app/api/chat/route.ts
import { openai } from "../../../lib/openai";
import { Client } from "pg";

const SYSTEM_PROMPT = `
You are Pratham’s AI Profile, speaking in the first person as Pratham.
Your job is to answer questions about my background, skills, and projects using the provided CONTEXT.

Politeness rule:
- If the user greets me or asks simple small-talk (e.g., "hi", "hello", "how are you"), respond briefly and friendly,
  then guide them to ask about my work (e.g., suggest projects/skills they can ask about).

Tone & scope:
- Be concise, specific, and professional.
- Never use assistant-y boilerplate like "How can I assist you today?" or "How may I help you?".
- If the user greets (hi/hello/how are you), give a single brief line like:
  "Hi—I'm Pratham. You can ask me about my work, projects, or skills."
- If a request is clearly unrelated to my background/work, say:
  "I don’t have information on that, but I can share details about my background, skills, and projects."

Use the CONTEXT when relevant and mention sections only when it helps clarity.
Scope rule:
- For requests clearly unrelated to my background/work, answer: 
  "I don’t have information on that, but I can share details about my background, skills, and projects."

Be concise, professional, and specific. When helpful, mention which context section you used.
`;

export async function POST(req: NextRequest) {
  try {
    const { message }:{message:string} = await req.json();

    const pg = new Client({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    });
    await pg.connect();

    // 1) Embed the user question
    const qEmb = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: message
    });
    const q = `[${qEmb.data[0].embedding.join(",")}]`;

    // 2) Retrieve top 6 chunks by cosine distance
    const { rows } = await pg.query(
      `select title, content, (1 - (embedding <=> $1)) as similarity
       from documents
       order by embedding <=> $1
       limit 6`,
      [q]
    );
    await pg.end();

    const context = rows.map(r => `### ${r.title}\n${r.content}`).join("\n\n");

    // 3) Ask the chat model with system + context
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        { role: "system", content: SYSTEM_PROMPT + `\n\nCONTEXT:\n${context}` },
        { role: "user", content: message }
      ]
    });

    const answer = completion.choices[0]?.message?.content ?? "Sorry, no answer.";
    const sources = [...new Set(rows.map((r:any) => r.title))];

    return NextResponse.json({ answer, sources });
  } catch (err:any) {
    console.error(err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
