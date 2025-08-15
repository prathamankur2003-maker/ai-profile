"use client";
import React, { useEffect, useRef, useState } from "react";

type Msg = { who: "you" | "PA"; text: string; sources?: string[] };

export default function Home() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLTextAreaElement | null>(null);

  const presets = [
    "What are your top 3 projects?",
    "What did you build for M&S?",
    "What tech do you use day to day?",
    "What roles are you targeting?",
  ];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  }, [input]);

  async function send() {
    const text = input.trim();
    if (!text || sending) return;

    const userMsg: Msg = { who: "you", text };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      const aiMsg: Msg = { who: "PA", text: data.answer ?? "…" };
      setMessages((m) => [...m, aiMsg]);
    } catch {
      setMessages((m) => [
        ...m,
        { who: "PA", text: "Sorry—something went wrong. Please try again." },
      ]);
    } finally {
      setSending(false);
    }
  }

  function copy(text: string) {
    try { navigator.clipboard.writeText(text); } catch {}
  }

  return (
    <main style={sx.page}>
      <style jsx global>{`
        /* --- Keep everything on one screen --- */
        html, body { height: 100%; overflow: hidden; }
        body {
          margin: 0;
          background:
            radial-gradient(900px 520px at 15% -10%, rgba(255,96,189,.14), transparent),
            radial-gradient(1000px 520px at 85% -12%, rgba(110,125,255,.14), transparent),
            linear-gradient(180deg, #79d8ff 0 70%, #63d46a 70% 72%, #694a2f 72%);
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial;
        }

        .clouds {
          position: fixed; inset: 0 0 35% 0; z-index: -1; pointer-events: none; opacity: .85;
          background:
            radial-gradient(26px 16px at 12% 24%, #fff 60%, transparent 61%),
            radial-gradient(30px 18px at 28% 30%, #fff 60%, transparent 61%),
            radial-gradient(26px 16px at 44% 22%, #fff 60%, transparent 61%),
            radial-gradient(22px 14px at 60% 26%, #fff 60%, transparent 61%),
            radial-gradient(30px 18px at 76% 28%, #fff 60%, transparent 61%),
            radial-gradient(24px 16px at 90% 22%, #fff 60%, transparent 61%);
          animation: drift 55s linear infinite;
        }
        @keyframes drift { 0% { background-position: 0 0 } 100% { background-position: 2200px 0 } }

        /* ---- SCALE-TO-FIT ---- */
        :root { --GB_W: 820; --GB_H: 600; }
        .stage { position: fixed; inset: 0; display: grid; place-items: center; }
        .gb {
          width: calc(var(--GB_W) * 1px);
          height: calc(var(--GB_H) * 1px);
          transform: scale( min(calc(100vw / var(--GB_W)), calc(100vh / var(--GB_H))) );
          transform-origin: center;
        }

        /* ---- Colors ---- */
        :root{
          --shell:#cfd2db; --shell-edge:#9aa1b1; --bezel:#2e2b3b;
          --lcd:#b8ffd3; --lcd2:#8fe6ff; --led:#ff3b57;
          --pa:#a277ff; --you:#00c6ff; --indigo:#6e7dff;
        }

        /* ✅ Allow scrollable child to shrink properly */
        .gb, .body, .bezel, .lcd, .chat { min-height: 0; }

        /* ---- Body ---- */
        .body{
          width:100%; height:100%;
          background: linear-gradient(180deg, var(--shell), #bfc4d0);
          border: 3px solid var(--shell-edge);
          border-radius: 22px;
          box-shadow: 0 14px 40px rgba(0,0,0,.22);
          padding: 18px;                       /* was 26px */
          display:grid; grid-template-rows: 1fr auto; gap: 12px;
        }

        /* ---- Screen ---- */
        .bezel{
          background: var(--bezel);
          border: 2px solid #1f1b2a;
          border-radius: 14px;
          padding: 10px;                        /* tighter */
          color:#d8dafe;
          display:grid; grid-template-rows: auto 1fr; gap:8px;
        }
        .topbar{ display:flex; align-items:center; gap:8px; font-weight:800; letter-spacing:.06em; font-size:12px; }
        .led{ width:10px; height:10px; border-radius:50%; background: radial-gradient(circle at 30% 30%, #fff, var(--led) 40%); box-shadow:0 0 8px var(--led); border:1px solid #5a0b16; }

        .lcd{
          position:relative; border-radius:10px; border:2px inset #79c3b5;
          background:
            linear-gradient(180deg, rgba(255,255,255,.12), rgba(0,0,0,.10)),
            radial-gradient(900px 600px at 14% -12%, rgba(255,255,255,.25), transparent 50%),
            linear-gradient(140deg, var(--lcd), var(--lcd2));
          overflow:hidden;
          display:flex; flex-direction:column;

          /* 🔒 Fixed height so chat scrolls inside */
          height: 420px;
        }
        .lcd::after{
          content:""; position:absolute; inset:0; pointer-events:none;
          background: repeating-linear-gradient(0deg, rgba(0,0,0,.08) 0 2px, rgba(0,0,0,0) 2px 4px);
          mix-blend-mode:multiply;
        }

        .chips{ display:flex; flex-wrap:wrap; gap:8px; padding:8px 10px 0; }
        .chip{
          padding:6px 10px; border-radius:8px; font-size:12px; text-transform:uppercase; letter-spacing:.03em;
          background: rgba(255,255,255,.55); color:#0f1b14; border:1px solid rgba(0,0,0,.18);
          box-shadow: 0 2px 0 rgba(0,0,0,.25); cursor:pointer;
        }
        .chip:active{ transform: translateY(1px); }

        /* 🔄 Scroll inside the screen */
        .chat{ flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:8px; padding:6px 8px 0; }
        .row{ display:flex; gap:8px; align-items:flex-end; }
        .token{
          width:20px; height:20px; border-radius:5px; display:grid; place-items:center;
          font-size:10px; font-weight:900; color:#fff; border:1px solid rgba(0,0,0,.18); box-shadow: inset 0 -2px 0 rgba(0,0,0,.2);
        }
        .token.PA{ background: linear-gradient(180deg, var(--pa), #5e56ff); }
        .token.you{ background: linear-gradient(180deg, var(--you), #0072ff); }

        .bubble{
          max-width:76%; padding:8px 30px 8px 10px; line-height:1.45;
          background:#b7ff59; color:#0a1a0a; border:2px solid #5aa834; border-radius:12px;
          box-shadow: inset 0 0 0 2px rgba(255,255,255,.35), 0 2px 0 rgba(0,0,0,.25);
          position:relative;
        }
        .bubble.you{ background:#9ef2ff; border-color:#3ba5bf; }
        .bubble.PA{ background:#c2ff70; border-color:#64b63b; }
        .copy{ position:absolute; right:6px; top:6px; font-size:11px; background:rgba(255,255,255,.6); border:1px solid rgba(0,0,0,.2); border-radius:6px; padding:2px 6px; cursor:pointer; }

        .composer{ display:flex; gap:8px; padding:6px 6px 8px; border-top:1px dashed rgba(0,0,0,.25); }
        .input{
          flex:1; min-height:32px; max-height:100px; resize:none;
          padding:8px 10px; color:#0a1a0a; background: rgba(255,255,255,.7);
          border:2px solid rgba(0,0,0,.2); border-radius:10px; outline:none;
        }
        .input:focus{ box-shadow:0 0 0 3px rgba(110,125,255,.25); }
        .sendBtn{
          display:inline-flex; align-items:center; gap:8px; padding:8px 10px; border-radius:10px;
          color:#fff; font-weight:800; border:1px solid rgba(0,0,0,.25);
          background: linear-gradient(180deg, var(--indigo), #394bff);
          box-shadow: inset 0 -2px 0 rgba(0,0,0,.25), 0 4px 0 rgba(0,0,0,.22);
          cursor:pointer;
        }
        .sendBtn[disabled]{ opacity:.65; cursor:not-allowed; }
        .typing{ color:#0a1a0a; opacity:.7; font-size:12px; padding-left:24px; }

        /* ---- Controls (bottom) ---- */
        .controls{ display:grid; grid-template-columns: auto 1fr auto; align-items:center; }
        .dpad{ width:90px; height:90px; position:relative; filter: drop-shadow(0 3px 0 #8e8ea1); }
        .d{ position:absolute; background:#595a72; border:2px solid #2f3042; border-radius:8px; }
        .vert{ width:28px; height:90px; left:50%; transform:translateX(-50%); }
        .horz{ height:28px; width:90px; top:50%; transform:translateY(-50%); }
        .pivot{ position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); width:24px; height:24px; border-radius:50%; background:#3a3a52; border:2px solid #2f3042; }

        .brand{ text-align:center; color:#1b2230; font-weight:900; letter-spacing:.12em; user-select:none; opacity:.7; }
        .brand small{ display:block; font-size:12px; opacity:.6; margin-top:2px; }

        .actions{ display:flex; gap:14px; align-items:center; justify-content:flex-end; }
        .bigBtn{
          width:72px; height:72px; border-radius:50%;
          display:grid; place-items:center; text-decoration:none; color:#fff; font-weight:900;
          border:2px solid rgba(0,0,0,.25);
          box-shadow: inset 0 -6px 0 rgba(0,0,0,.25), 0 5px 0 rgba(0,0,0,.2);
          transition: transform .06s ease, filter .15s ease;
        }
        .bigBtn:hover{ filter:brightness(1.06); }
        .bigBtn:active{ transform:translateY(2px); }
        .resume{ background: radial-gradient(circle at 30% 30%, #ffe7b3, #f1a71b); }
        .linkedin{ background: radial-gradient(circle at 30% 30%, #a9c8ff, #2563eb); }
      `}</style>

      <div className="clouds" />

      <div className="stage">
        <div className="gb">
          <div className="body">
            {/* SCREEN */}
            <div className="bezel">
              <div className="topbar">
                <span className="led" /> BATTERY
                <span style={{ marginLeft: "auto", opacity: .7 }}>• PA EDITION</span>
              </div>

              <div className="lcd">
                <div className="chips">
                  {presets.map((p) => (
                    <button key={p} className="chip" onClick={() => setInput(p)}>{p}</button>
                  ))}
                </div>

                <div className="chat">
                  {messages.length === 0 && (
                    <div style={{ color: "#0a1a0a", opacity:.8 }}>
                      Hi I’m <b>Pratham</b>, stuck inside this console — you can ask me about my work, projects, or skills.
                    </div>
                  )}

                  {messages.map((m, i) => (
                    <div key={i} className="row" style={{ justifyContent: m.who === "you" ? "flex-end" : "flex-start" }}>
                      {m.who !== "you" && <div className="token PA">PA</div>}
                      <div className={`bubble ${m.who}`}>
                        <div style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>
                      </div>
                      {m.who === "you" && <div className="token you">You</div>}
                    </div>
                  ))}

                  {sending && <div className="typing">Pratham is typing…</div>}
                  <div ref={endRef} />
                </div>

                <div className="composer">
                  <textarea
                    ref={textRef}
                    className="input"
                    placeholder="Ask about my work… (Shift+Enter for newline)"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        send();
                      }
                    }}
                    disabled={sending}
                  />
                  <button className="sendBtn" onClick={send} disabled={sending}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M3.5 20.5L21 12L3.5 3.5L3.5 10.5L15 12L3.5 13.5L3.5 20.5Z" fill="currentColor"/>
                    </svg>
                    {sending ? "Sending…" : "Send"}
                  </button>
                </div>
              </div>
            </div>

            {/* CONTROLS */}
            <div className="controls">
              <div className="dpad" aria-hidden>
                <div className="d vert" />
                <div className="d horz" />
                <div className="pivot" />
              </div>

              <div className="brand" aria-hidden>
                PRATHAM • AI
                <small>Last updated {new Date().toLocaleDateString()}</small>
              </div>

              <div className="actions">
                <a className="bigBtn resume" href="https://drive.google.com/drive/home?dmr=1&ec=wgc-drive-globalnav-goto" target="_blank" rel="noopener noreferrer">Resume</a>
                <a className="bigBtn linkedin" href="https://www.linkedin.com/in/agarwalpratham7103/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

const sx = { page: {} } as const;
