import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "AssembleAI — No-Code Drag-and-Drop AI Workflow Studio",
  description:
    "Visually design auditable AI workflows with OCR, NLP, rules, rubric scoring, and grounded AI output.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased">
        <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(78,200,255,0.14),transparent_26%),radial-gradient(circle_at_top_right,rgba(108,92,231,0.18),transparent_28%),linear-gradient(180deg,#050816_0%,#090d18_52%,#050816_100%)]">
          {children}
        </div>
      </body>
    </html>
  );
}
