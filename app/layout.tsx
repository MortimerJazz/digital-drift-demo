import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Digital Drift — Dashboard Demo",
  description: "Example content marketing dashboard built with Claude Code",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col" style={{ background: "var(--background)", color: "var(--foreground)" }}>
        <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
