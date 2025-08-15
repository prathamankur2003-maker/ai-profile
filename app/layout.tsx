export const metadata = {
  title: "AI Profile",
  description: "A professional AI profile powered by RAG (no model training).",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{margin:0}}>{children}</body>
    </html>
  );
}
