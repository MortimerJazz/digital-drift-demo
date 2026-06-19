"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/newsletter", label: "Newsletter" },
  { href: "/linkedin",   label: "LinkedIn"   },
];

export default function TabLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div>
      {/* Demo banner */}
      <div className="mb-6 rounded-lg px-4 py-3 text-xs" style={{ background: "#3c697822", border: "1px solid #3c697844", color: "var(--muted)" }}>
        <strong style={{ color: "var(--foreground)" }}>Demo dashboard</strong> — all figures are illustrative examples, not real data.
        Built with Claude Code.
      </div>

      <div className="flex gap-0 mb-8" style={{ borderBottom: "1px solid var(--card-border)" }}>
        {tabs.map(tab => {
          const active = pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="px-4 py-2.5 text-sm font-medium -mb-px transition-colors"
              style={{
                borderBottom: active ? "2px solid var(--accent)" : "2px solid transparent",
                color: active ? "var(--foreground)" : "var(--muted)",
              }}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
      {children}
    </div>
  );
}
