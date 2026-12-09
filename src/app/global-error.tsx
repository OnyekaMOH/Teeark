"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en-NG">
      <body style={{ margin: 0, fontFamily: "Georgia, serif", background: "#faf5ef", color: "#2f221b" }}>
        <div style={{ maxWidth: 520, margin: "0 auto", padding: "96px 20px", textAlign: "center" }}>
          <p style={{ letterSpacing: "0.2em", fontSize: 11, textTransform: "uppercase", color: "#7a6659" }}>Teeark</p>
          <h1 style={{ fontSize: 36, fontWeight: 500 }}>Something went wrong.</h1>
          <p style={{ color: "#7a6659", lineHeight: 1.6 }}>Please try again. If it keeps happening, message us on WhatsApp and we will help.</p>
          <button type="button" onClick={reset} style={{ marginTop: 24, padding: "12px 28px", background: "#6b4a3a", color: "#faf5ef", border: 0, cursor: "pointer" }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
