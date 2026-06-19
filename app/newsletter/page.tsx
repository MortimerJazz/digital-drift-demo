"use client";

import { useState, useMemo, useCallback } from "react";
import MetricCard from "@/components/MetricCard";
import TabLayout from "@/app/tab-layout";
import { newsletter, fyGoals, type ContentPattern } from "@/lib/data";

const fmt = (v: number) => v.toLocaleString("en-GB");
const pct = (v: number) => `${v.toFixed(1)}%`;

function buildTitlePrompt(
  patterns: typeof newsletter.patterns,
  issues: typeof newsletter.issues,
  months: typeof newsletter.months,
  monthsCount: number,
  confidenceBadge: string,
): string {
  const first = months[0]?.month ?? "";
  const last  = months[months.length - 1]?.month ?? "";
  const dateRange = first && last && first !== last ? `${first}–${last}` : first || "No data";

  const top5Open  = [...issues].sort((a, b) => b.openRate  - a.openRate).slice(0, 5);
  const top5Click = [...issues].sort((a, b) => b.clickRate - a.clickRate).slice(0, 5);

  const fmtPattern = (p: ContentPattern) => `- ${p.label} — ${p.note}`;

  return [
    `## Newsletter Title Learnings — ${dateRange}`,
    `Data confidence: ${monthsCount} months (${confidenceBadge})`,
    "",
    "Use these learnings to generate subject line options for a new newsletter issue.",
    "Subject lines are the primary driver of open rates. Prioritise specificity, a named tool or outcome, and a clear implied payoff.",
    "",
    "---",
    "",
    "### Top 5 issues by open rate",
    ...top5Open.map(i => `- ${pct(i.openRate)} — "${i.subject}"`),
    "",
    "### Top 5 issues by click rate",
    ...top5Click.map(i => `- ${pct(i.clickRate)} — "${i.subject}"`),
    "",
    "### Subject line formulas that are working",
    ...patterns.working.map(fmtPattern),
    "",
    "### Subject line formulas that are not working",
    ...patterns.notWorking.map(fmtPattern),
    "",
    "---",
    "",
    "### Your task",
    "Generate 5 subject line options for a new issue on the topic below.",
    "For each option, name the formula it uses (from the working list above) and in one sentence explain why it should perform well based on the data.",
    "",
    "Topic: [DESCRIBE THE TOOL, SYSTEM, OR IDEA YOU ARE WRITING ABOUT]",
  ].join("\n");
}

export default function NewsletterPage() {
  const [promptCopied, setPromptCopied] = useState(false);
  const nlMonths = newsletter.months.length;

  const nlConfidence = useMemo(() => {
    if (nlMonths < 3)  return { show: false, badge: "Not enough data",     color: "var(--muted)",  qualifier: null };
    if (nlMonths < 5)  return { show: true,  badge: "Early signal",        color: "#e8a045",       qualifier: "Based on fewer than 5 months — treat as a signal, not a confirmed pattern." };
    if (nlMonths < 8)  return { show: true,  badge: "Developing pattern",  color: "#8bc34a",       qualifier: "Based on 5–7 months — patterns are becoming consistent but still strengthening." };
    if (nlMonths < 12) return { show: true,  badge: "Established pattern", color: "#4caf50",       qualifier: "Based on 8–11 months — reliable across multiple seasons." };
    return               { show: true,  badge: "Strong — full year",  color: "#00bcd4",       qualifier: "Based on a full year of data — the strongest possible signal." };
  }, [nlMonths]);

  const nlLatest = newsletter.months[newsletter.months.length - 1]?.month ?? "";
  const nlStale  = nlLatest !== newsletter.patternsLastAnalyzed && newsletter.patternsLastAnalyzed !== null;
  const hasNlData = newsletter.months.length > 0;

  const handleCopyPrompt = useCallback(() => {
    const text = buildTitlePrompt(newsletter.patterns, newsletter.issues, newsletter.months, nlMonths, nlConfidence.badge);
    navigator.clipboard.writeText(text).then(() => {
      setPromptCopied(true);
      setTimeout(() => setPromptCopied(false), 2000);
    });
  }, [nlMonths, nlConfidence.badge]);

  const _nlStart = new Date(2026, 2, 1), _nlEnd = new Date(2027, 2, 31), _nlNow = new Date();
  const _nlElapsed = Math.max(0, Math.min(1, (_nlNow.getTime() - _nlStart.getTime()) / (_nlEnd.getTime() - _nlStart.getTime())));
  const _nlGoal = fyGoals.newsletter.targetSubscribers - fyGoals.newsletter.startSubscribers;
  const _nlGained = newsletter.currentSubscribers - fyGoals.newsletter.startSubscribers;
  const _nlProg = _nlGoal > 0 ? Math.max(0, _nlGained / _nlGoal) : 0;
  const _nlPaceR = _nlElapsed > 0.01 ? _nlProg / _nlElapsed : (_nlProg > 0 ? 2 : 1);
  const fyNewsletterPace = {
    progress: Math.min(1, _nlProg), fyElapsed: _nlElapsed,
    remaining: fyGoals.newsletter.targetSubscribers - newsletter.currentSubscribers,
    gained: _nlGained, goal: _nlGoal,
    sponsorPct: _nlGoal > 0 ? Math.min(1, Math.max(0, (fyGoals.newsletter.sponsorshipTrigger - fyGoals.newsletter.startSubscribers) / _nlGoal)) : 0,
    aboveSponsor: newsletter.currentSubscribers >= fyGoals.newsletter.sponsorshipTrigger,
    pace: _nlPaceR >= 1.1 ? "ahead" : _nlPaceR >= 0.9 ? "on-track" : _nlPaceR >= 0.65 ? "slightly-behind" : "behind",
  };

  return (
    <TabLayout>
      <div className="flex flex-col gap-8">

        {/* Header */}
        <div className="flex items-center gap-3 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold">Newsletter</h1>
            <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>Example Newsletter · Substack · Jan 2026 – present</p>
          </div>
          {hasNlData && (
            <span className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{ background: `${nlConfidence.color}22`, color: nlConfidence.color, border: `1px solid ${nlConfidence.color}44` }}>
              {nlMonths} month{nlMonths !== 1 ? "s" : ""} · {nlConfidence.badge}
            </span>
          )}
        </div>

        {/* Staleness warning */}
        {nlStale && nlConfidence.show && (
          <div className="rounded-lg px-4 py-3 flex items-start gap-3" style={{ background: "#e8a04515", border: "1px solid #e8a04544" }}>
            <span style={{ color: "#e8a045", flexShrink: 0 }}>⚠</span>
            <p className="text-xs" style={{ color: "#e8a045" }}>
              <strong>Recommendations need updating.</strong> Patterns were last analysed from {newsletter.patternsLastAnalyzed} data,
              but you now have data through {nlLatest}. Upload fresh data then ask Claude to re-derive the patterns.
            </p>
          </div>
        )}

        {/* FY Goal Gauge */}
        {(() => {
          const c = fyNewsletterPace.pace === "ahead" ? "#4caf50" : fyNewsletterPace.pace === "on-track" ? "#8bc34a" : fyNewsletterPace.pace === "slightly-behind" ? "#e8a045" : "#d2782d";
          const l = fyNewsletterPace.pace === "ahead" ? "Ahead of pace" : fyNewsletterPace.pace === "on-track" ? "On track" : fyNewsletterPace.pace === "slightly-behind" ? "Slightly behind" : "Behind pace";
          return (
            <div className="rounded-xl p-6" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>FY Goal · Newsletter Subscribers</h3>
                  <p className="text-xs mt-0.5" style={{ color: "var(--muted)", opacity: 0.65 }}>
                    {fyGoals.newsletter.fyStart} – {fyGoals.newsletter.fyEnd} · Target: {fmt(fyGoals.newsletter.targetSubscribers)} subscribers
                  </p>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: `${c}22`, color: c, border: `1px solid ${c}44` }}>{l}</span>
              </div>
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-2xl font-bold" style={{ color: "var(--foreground)" }}>{fmt(newsletter.currentSubscribers)}</span>
                <span className="text-xs" style={{ color: "var(--muted)" }}>
                  +{fmt(fyNewsletterPace.gained)} since {fyGoals.newsletter.fyStart} · {fmt(fyNewsletterPace.remaining)} to go
                </span>
              </div>
              <div className="relative rounded-full overflow-hidden mb-1" style={{ height: 10, background: "var(--background)" }}>
                {!fyNewsletterPace.aboveSponsor && (
                  <div className="absolute top-0 bottom-0" style={{ left: `${fyNewsletterPace.sponsorPct * 100}%`, width: 2, background: "#e8a04577", zIndex: 2 }} />
                )}
                <div className="absolute top-0 bottom-0" style={{ left: `${fyNewsletterPace.fyElapsed * 100}%`, width: 2, background: "#7ba8b855", zIndex: 2 }} />
                <div style={{ height: "100%", width: `${fyNewsletterPace.progress * 100}%`, background: c, borderRadius: "9999px" }} />
              </div>
              <div className="flex justify-between text-xs mb-3" style={{ color: "var(--muted)", opacity: 0.6 }}>
                <span>{fmt(fyGoals.newsletter.startSubscribers)}</span>
                <span>{Math.round(fyNewsletterPace.progress * 100)}% of goal · {Math.round(fyNewsletterPace.fyElapsed * 100)}% of FY elapsed</span>
                <span>{fmt(fyGoals.newsletter.targetSubscribers)}</span>
              </div>
              {fyNewsletterPace.aboveSponsor ? (
                <div className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg" style={{ background: "#4caf5015", border: "1px solid #4caf5033" }}>
                  <span style={{ color: "#4caf50" }}>✓</span>
                  <span style={{ color: "#4caf50" }}>Sponsorship trigger reached ({fmt(fyGoals.newsletter.sponsorshipTrigger)} subscribers)</span>
                </div>
              ) : (
                <p className="text-xs" style={{ color: "#e8a045", opacity: 0.85 }}>
                  ★ Sponsorship trigger at {fmt(fyGoals.newsletter.sponsorshipTrigger)} subs — {fmt(fyGoals.newsletter.sponsorshipTrigger - newsletter.currentSubscribers)} to go
                </p>
              )}
            </div>
          );
        })()}

        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <MetricCard label="Subscribers"         value={fmt(newsletter.currentSubscribers)}                                                                           sub="current list size"           trend="neutral" />
          <MetricCard label="Issues Sent"         value={fmt(newsletter.months.reduce((s, m) => s + m.issuesSent, 0))}                                                sub="Jan 2026 – present"          trend="neutral" />
          <MetricCard label="Avg Open Rate"       value={pct(newsletter.months.reduce((s, m) => s + m.avgOpenRate, 0) / nlMonths)}                                    sub={`across ${nlMonths} months`} trend="neutral" />
          <MetricCard label="Avg Engagement Rate" value={pct(newsletter.months.reduce((s, m) => s + m.avgClickRate, 0) / nlMonths)}                                   sub={`across ${nlMonths} months`} trend="neutral" />
        </div>

        {/* Monthly table */}
        <div className="rounded-xl p-6" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
          <h3 className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: "var(--muted)" }}>Monthly Summary</h3>
          {nlConfidence.qualifier && <p className="text-xs mb-4" style={{ color: "var(--muted)", opacity: 0.7 }}>{nlConfidence.qualifier}</p>}
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--card-border)" }}>
                {["Month","Issues","Subscribers","Growth","Open %","Eng %"].map((h, i) => (
                  <th key={h} className={`pb-2 text-xs font-medium uppercase tracking-wider ${i === 0 ? "text-left" : "text-right"}`}
                    style={{ color: h === "Growth" ? "#4caf50" : "var(--muted)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...newsletter.months].reverse().map((m, i, arr) => (
                <tr key={m.month} style={{ borderBottom: i < arr.length - 1 ? "1px solid var(--card-border)" : "none" }}>
                  <td className="py-2.5 text-xs font-medium" style={{ color: "var(--foreground)" }}>{m.month}</td>
                  <td className="py-2.5 text-right text-xs" style={{ color: "var(--muted)" }}>{m.issuesSent}</td>
                  <td className="py-2.5 text-right text-xs" style={{ color: "var(--muted)" }}>{fmt(m.endSubscribers)}</td>
                  <td className="py-2.5 text-right text-xs font-semibold" style={{ color: m.newSubscribers >= 0 ? "#4caf50" : "var(--accent)" }}>
                    {m.newSubscribers >= 0 ? "+" : ""}{m.newSubscribers}
                  </td>
                  <td className="py-2.5 text-right text-xs font-semibold" style={{ color: "var(--foreground)" }}>{pct(m.avgOpenRate)}</td>
                  <td className="py-2.5 text-right text-xs" style={{ color: "var(--muted)" }}>{pct(m.avgClickRate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Top 5 by new subscribers */}
        {newsletter.issues.some(i => i.newSubscribers > 0) && (() => {
          const top5Subs = [...newsletter.issues].filter(i => i.newSubscribers > 0).sort((a, b) => b.newSubscribers - a.newSubscribers).slice(0, 5);
          return (
            <div className="rounded-xl p-6" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
              <div className="mb-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Top Issues by New Subscribers</h3>
                <p className="text-xs mt-0.5" style={{ color: "var(--muted)", opacity: 0.65 }}>Email-referred sign-ups only — organic traffic not captured</p>
              </div>
              <table className="w-full text-sm" style={{ tableLayout: "fixed" }}>
                <colgroup><col style={{ width: "55%" }} /><col style={{ width: "15%" }} /><col style={{ width: "15%" }} /><col style={{ width: "15%" }} /></colgroup>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--card-border)" }}>
                    <th className="text-left pb-2 text-xs font-medium uppercase tracking-wider" style={{ color: "var(--muted)" }}>Issue</th>
                    <th className="text-right pb-2 text-xs font-medium uppercase tracking-wider" style={{ color: "#4caf50" }}>New Subs</th>
                    <th className="text-right pb-2 text-xs font-medium uppercase tracking-wider" style={{ color: "var(--muted)" }}>Open %</th>
                    <th className="text-right pb-2 text-xs font-medium uppercase tracking-wider" style={{ color: "var(--muted)" }}>Eng %</th>
                  </tr>
                </thead>
                <tbody>
                  {top5Subs.map((issue, i) => (
                    <tr key={i} style={{ borderBottom: i < top5Subs.length - 1 ? "1px solid var(--card-border)" : "none" }}>
                      <td className="py-2.5 pr-4 text-xs" style={{ color: "var(--foreground)", overflow: "hidden" }}>
                        <span className="block truncate">{issue.subject}</span>
                        <span className="block mt-0.5" style={{ color: "var(--muted)", opacity: 0.6 }}>{issue.date}</span>
                      </td>
                      <td className="py-2.5 text-right text-xs font-semibold whitespace-nowrap" style={{ color: "#4caf50" }}>+{issue.newSubscribers}</td>
                      <td className="py-2.5 text-right text-xs whitespace-nowrap" style={{ color: "var(--muted)" }}>{pct(issue.openRate)}</td>
                      <td className="py-2.5 text-right text-xs whitespace-nowrap" style={{ color: "var(--muted)" }}>{pct(issue.clickRate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })()}

        {/* Top issues side by side */}
        {newsletter.issues.length > 0 && (() => {
          const top5Open  = [...newsletter.issues].sort((a, b) => b.openRate  - a.openRate).slice(0, 5);
          const top5Click = [...newsletter.issues].sort((a, b) => b.clickRate - a.clickRate).slice(0, 5);
          const renderRow = (issue: typeof newsletter.issues[0], i: number, metric: "open" | "click", total: number) => (
            <tr key={i} style={{ borderBottom: i < total - 1 ? "1px solid var(--card-border)" : "none" }}>
              <td className="py-2.5 pr-3 text-xs" style={{ color: "var(--foreground)", maxWidth: "0", width: "100%" }}>
                <span className="block truncate">{issue.subject}</span>
                <span className="block text-xs mt-0.5" style={{ color: "var(--muted)", opacity: 0.6 }}>{issue.date}</span>
              </td>
              <td className="py-2.5 text-right text-xs font-semibold whitespace-nowrap" style={{ color: metric === "open" ? "#4caf50" : "var(--foreground)" }}>
                {pct(metric === "open" ? issue.openRate : issue.clickRate)}
              </td>
            </tr>
          );
          return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl p-5" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: "var(--muted)" }}>Top 5 by Open Rate</h3>
                <table className="w-full text-sm"><tbody>{top5Open.map((issue, i) => renderRow(issue, i, "open", top5Open.length))}</tbody></table>
              </div>
              <div className="rounded-xl p-5" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>Top 5 by Engagement Rate</h3>
                <p className="text-xs mb-4" style={{ color: "var(--muted)", opacity: 0.7 }}>% of recipients who clicked a link in the email</p>
                <table className="w-full text-sm"><tbody>{top5Click.map((issue, i) => renderRow(issue, i, "click", top5Click.length))}</tbody></table>
              </div>
            </div>
          );
        })()}

        {/* What's working */}
        {newsletter.patterns && (
          <div className="rounded-xl p-6" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Content Patterns · Jan – Jun 2026</h3>
              <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ background: `${nlConfidence.color}22`, color: nlConfidence.color, border: `1px solid ${nlConfidence.color}44` }}>
                {nlConfidence.badge}
              </span>
            </div>
            {nlConfidence.qualifier && <p className="text-xs mb-5" style={{ color: "var(--muted)", opacity: 0.7 }}>{nlConfidence.qualifier}</p>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-semibold mb-3 flex items-center gap-2" style={{ color: "#4caf50" }}><span>✓</span> What&apos;s working</p>
                <ul className="space-y-2.5">
                  {newsletter.patterns.working.map((item, i) => (
                    <li key={i} className="text-xs" style={{ color: "var(--foreground)" }}>
                      <span className="font-semibold">{item.label}</span>
                      <span style={{ color: "var(--muted)" }}> — {item.note}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold mb-3 flex items-center gap-2" style={{ color: "var(--accent)" }}><span>✗</span> What&apos;s not working</p>
                <ul className="space-y-2.5">
                  {newsletter.patterns.notWorking.map((item, i) => (
                    <li key={i} className="text-xs" style={{ color: "var(--foreground)" }}>
                      <span className="font-semibold">{item.label}</span>
                      <span style={{ color: "var(--muted)" }}> — {item.note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Title generator */}
        {newsletter.patterns && (
          <div className="rounded-xl p-6" style={{ background: "var(--card)", border: "1px solid var(--card-border)" }}>
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Title Generator</h3>
                <p className="text-xs mt-0.5" style={{ color: "var(--muted)", opacity: 0.7 }}>Copy into Claude, fill in your topic, and get subject line options based on what&apos;s worked</p>
              </div>
              <button onClick={handleCopyPrompt} className="px-3 py-1.5 rounded text-xs font-semibold transition-colors"
                style={{ background: promptCopied ? "#4caf5022" : "var(--background)", color: promptCopied ? "#4caf50" : "var(--muted)", border: `1px solid ${promptCopied ? "#4caf50" : "var(--card-border)"}` }}>
                {promptCopied ? "✓ Copied" : "Copy prompt"}
              </button>
            </div>
            <pre className="text-xs rounded-lg p-4 overflow-x-auto whitespace-pre-wrap leading-relaxed"
              style={{ background: "var(--background)", color: "var(--muted)", border: "1px solid var(--card-border)", fontFamily: "ui-monospace, monospace" }}>
              {buildTitlePrompt(newsletter.patterns, newsletter.issues, newsletter.months, nlMonths, nlConfidence.badge)}
            </pre>
          </div>
        )}

      </div>
    </TabLayout>
  );
}
