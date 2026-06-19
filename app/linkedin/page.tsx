"use client";

import { useState, useMemo, useCallback } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine,
} from "recharts";
import MetricCard from "@/components/MetricCard";
import TabLayout from "@/app/tab-layout";
import { linkedIn, fyGoals, type ContentPattern } from "@/lib/data";

const TICK = { fill: "#7ba8b8", fontSize: 12 };
const GRID = "#0f2d3c";
const fmt  = (v: number) => v.toLocaleString("en-GB");
const pct  = (v: number) => `${v.toFixed(1)}%`;

interface TooltipEntry { name: string; value: number; color: string }
interface TooltipProps  { active?: boolean; payload?: TooltipEntry[]; label?: string }

const CustomTooltip = ({ active, payload, label }: TooltipProps) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg p-3 text-sm shadow-xl" style={{ background: "#1a3f50", border: "1px solid var(--card-border)" }}>
      <p className="font-semibold mb-1" style={{ color: "var(--foreground)" }}>{label}</p>
      {payload.map(p => <p key={p.name} style={{ color: p.color }}>{p.name}: {fmt(p.value)}</p>)}
    </div>
  );
};

const MONTHS = ["Jan 2026","Feb 2026","Mar 2026","Apr 2026","May 2026"];

function buildLearnings(
  patterns: typeof linkedIn.patterns,
  months: typeof linkedIn.months,
  posts: typeof linkedIn.posts,
  monthsWithData: number,
  confidenceBadge: string,
  dayStats: { day: string; avg: number; posts: number }[],
): string {
  const first = months[0]?.month ?? "";
  const last  = months[months.length - 1]?.month ?? "";
  const dateRange = first && last && first !== last ? `${first}–${last}` : first || "No data";

  const SHORT: Record<string, string> = { "Jan 2026":"Jan","Feb 2026":"Feb","Mar 2026":"Mar","Apr 2026":"Apr","May 2026":"May" };
  const cadence = months.map(m => ({
    month: m.month,
    posts: posts.filter(p => SHORT[m.month] && p.date.includes(SHORT[m.month])).length,
    impressions: m.impressions, newFollowers: m.newFollowers,
    engRate: m.impressions > 0 ? (m.engagements / m.impressions) * 100 : 0,
  }));

  const byImpressions = [...cadence].sort((a, b) => b.impressions - a.impressions);
  const best = byImpressions[0], worst = byImpressions[byImpressions.length - 1];
  const byEngRate = [...cadence].sort((a, b) => b.engRate - a.engRate);
  const highEngMonth = byEngRate[0], highImpMonth = byImpressions[0];

  const cadenceNote = best && worst && best.month !== worst.month
    ? `Posting volume directly affects reach. ${best.month} (${best.posts} posts) → ${best.impressions.toLocaleString("en-GB")} impressions. ${worst.month} (${worst.posts} posts) → ${worst.impressions.toLocaleString("en-GB")} impressions. Prioritise publishing this post.`
    : "More data needed to establish cadence patterns.";

  const bestDay = dayStats[0], secondDay = dayStats[1];
  const bestDayNote = bestDay
    ? `${bestDay.day} averages ${bestDay.avg.toLocaleString("en-GB")} impressions per post across ${bestDay.posts} post${bestDay.posts !== 1 ? "s" : ""}${secondDay ? `. Next best: ${secondDay.day} (${secondDay.avg.toLocaleString("en-GB")} avg)` : ""}.`
    : "Insufficient data.";

  const reachNote = highEngMonth && highImpMonth && highEngMonth.month !== highImpMonth.month
    ? `High engagement rate does not drive follower growth — reach does. The highest engagement-rate month (${highEngMonth.month}, ${highEngMonth.engRate.toFixed(1)}%) added ${highEngMonth.newFollowers} follower${highEngMonth.newFollowers !== 1 ? "s" : ""}. The highest-impression month (${highImpMonth.month}) added ${highImpMonth.newFollowers}. Write for reach first.`
    : "High engagement rate does not reliably drive follower growth — prioritise reach.";

  const fmtPattern = (p: ContentPattern) => `- ${p.label} — ${p.note}`;
  return [
    `## LinkedIn Performance Learnings — ${dateRange}`,
    `Data confidence: ${monthsWithData} months (${confidenceBadge})`,
    "",
    "Use these learnings to inform this week's post. They are derived from real performance data on the example LinkedIn profile and should take priority over general writing heuristics where they conflict.",
    "",
    "---",
    "",
    "### Hook patterns that are working",
    ...patterns.working.map(fmtPattern),
    "",
    "### Hook patterns that are not working",
    ...patterns.notWorking.map(fmtPattern),
    "",
    "### Cadence signal",
    cadenceNote,
    "",
    "### Best day to post",
    bestDayNote,
    "",
    "### Engagement vs reach",
    reachNote,
  ].join("\n");
}

export default function LinkedInPage() {
  const [selectedMonth, setSelectedMonth] = useState("Jan 2026");
  const [promptCopied, setPromptCopied]   = useState(false);
  const [repostedUrls, setRepostedUrls]   = useState<Set<string>>(() => {
    if (typeof window === "undefined") return new Set<string>();
    const stored = localStorage.getItem("demo-reposted-urls");
    return stored ? new Set(JSON.parse(stored) as string[]) : new Set<string>();
  });

  const markReposted = useCallback((url: string) => {
    setRepostedUrls(prev => {
      const next = new Set(prev); next.add(url);
      localStorage.setItem("demo-reposted-urls", JSON.stringify([...next]));
      return next;
    });
  }, []);

  const unmarkReposted = useCallback((url: string) => {
    setRepostedUrls(prev => {
      const next = new Set(prev); next.delete(url);
      localStorage.setItem("demo-reposted-urls", JSON.stringify([...next]));
      return next;
    });
  }, []);

  const totalImpressions  = linkedIn.months.reduce((s, m) => s + m.impressions,  0);
  const totalEngagements  = linkedIn.months.reduce((s, m) => s + m.engagements,  0);
  const totalNewFollowers = linkedIn.months.reduce((s, m) => s + m.newFollowers, 0);
  const avgEngRate = totalImpressions > 0 ? (totalEngagements / totalImpressions) * 100 : 0;

  const monthPosts = useMemo(() => {
    const MAP: Record<string, string> = { "Jan 2026":"Jan","Feb 2026":"Feb","Mar 2026":"Mar","Apr 2026":"Apr","May 2026":"May" };
    const short = MAP[selectedMonth];
    return linkedIn.posts.filter(p => p.date.includes(short + " 2026"));
  }, [selectedMonth]);

  const displayedPosts = useMemo(() =>
    [...monthPosts]
      .map(p => ({ ...p, engRate: p.impressions > 0 ? (p.engagements / p.impressions) * 100 : 0 }))
      .sort((a, b) => b.engRate - a.engRate)
      .slice(0, 10),
  [monthPosts]);

  const monthsWithData = linkedIn.months.filter(m => m.impressions > 0 || m.engagements > 0 || m.newFollowers > 0).length;

  const dataConfidence = useMemo(() => {
    if (monthsWithData < 3)  return { show: false, badge: "Not enough data",     color: "var(--muted)", qualifier: null,                                                                             patternLabel: "working",         antiLabel: "not working"              };
    if (monthsWithData < 5)  return { show: true,  badge: "Early signal",        color: "#e8a045",      qualifier: "Based on fewer than 5 months — treat as a signal, not a confirmed pattern.",      patternLabel: "showing promise", antiLabel: "underperforming so far"   };
    if (monthsWithData < 8)  return { show: true,  badge: "Developing pattern",  color: "#8bc34a",      qualifier: "Based on 5–7 months — patterns are becoming consistent but still strengthening.", patternLabel: "working",         antiLabel: "consistently underperforming" };
    if (monthsWithData < 12) return { show: true,  badge: "Established pattern", color: "#4caf50",      qualifier: "Based on 8–11 months — reliable across multiple seasons.",                       patternLabel: "working",         antiLabel: "not working"              };
    return                          { show: true,  badge: "Strong — full year",  color: "#00bcd4",      qualifier: "Based on a full year of data — the strongest possible signal.",                   patternLabel: "working",         antiLabel: "not working"              };
  }, [monthsWithData]);

  const hasEnoughData = dataConfidence.show;

  const top10engThreshold = useMemo(() => {
    if (monthPosts.length < 2) return 0;
    const rates = monthPosts.map(p => p.impressions > 0 ? (p.engagements / p.impressions) * 100 : 0).sort((a, b) => b - a);
    return rates[Math.max(0, Math.ceil(rates.length * 0.1) - 1)];
  }, [monthPosts]);

  const chartData = linkedIn.months.map(m => ({
    month: m.month.replace(" 2026", ""),
    Impressions: m.impressions, Engagements: m.engagements, "New Followers": m.newFollowers,
  }));

  const latestDataMonth = linkedIn.months[linkedIn.months.length - 1]?.month ?? "";
  const patternsStale   = latestDataMonth !== linkedIn.patternsLastAnalyzed;

  const topByImpressions = useMemo(() => [...linkedIn.posts].sort((a, b) => b.impressions - a.impressions).slice(0, 5), []);
  const topByEngRate     = useMemo(() =>
    [...linkedIn.posts].filter(p => p.impressions >= 100)
      .map(p => ({ ...p, rate: (p.engagements / p.impressions) * 100 }))
      .sort((a, b) => b.rate - a.rate).slice(0, 5),
  []);

  const dayOfWeekStats = useMemo(() => {
    const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    const acc: Record<number, { total: number; count: number }> = {};
    linkedIn.posts.forEach(p => {
      const d = new Date(p.date).getDay();
      if (!acc[d]) acc[d] = { total: 0, count: 0 };
      acc[d].total += p.impressions; acc[d].count++;
    });
    return DAYS.map((day, i) => ({ day, avg: acc[i] ? Math.round(acc[i].total / acc[i].count) : 0, posts: acc[i]?.count ?? 0 }))
      .filter(d => d.posts > 0).sort((a, b) => b.avg - a.avg);
  }, []);

  const handleCopyPrompt = useCallback(() => {
    const text = buildLearnings(linkedIn.patterns, linkedIn.months, linkedIn.posts, monthsWithData, dataConfidence.badge, dayOfWeekStats);
    navigator.clipboard.writeText(text).then(() => { setPromptCopied(true); setTimeout(() => setPromptCopied(false), 2000); });
  }, [monthsWithData, dataConfidence.badge, dayOfWeekStats]);

  const cadenceData = useMemo(() => {
    const MAP: Record<string, string> = { "Jan 2026":"Jan","Feb 2026":"Feb","Mar 2026":"Mar","Apr 2026":"Apr","May 2026":"May" };
    return linkedIn.months.map(m => ({
      month: m.month.replace(" 2026", ""),
      Posts: linkedIn.posts.filter(p => p.date.includes(MAP[m.month] + " 2026")).length,
    }));
  }, []);

  const zeroEngPosts = useMemo(() => linkedIn.posts.filter(p => p.engagements === 0).sort((a, b) => b.impressions - a.impressions), []);

  const followerGrowthData = linkedIn.months.map(m => ({
    month: m.month.replace(" 2026",""),
    "New Followers": m.newFollowers, impressions: m.impressions,
    engRate: m.impressions > 0 ? +((m.engagements / m.impressions) * 100).toFixed(1) : 0,
  }));

  const reshareCandidates = useMemo(() => {
    const now = new Date(), cutoff = new Date(now);
    cutoff.setMonth(cutoff.getMonth() - 3);
    const allImpressions = linkedIn.posts.map(p => p.impressions).sort((a, b) => b - a);
    const threshold = allImpressions[Math.max(0, Math.ceil(allImpressions.length * 0.1) - 1)];
    return linkedIn.posts.filter(p => p.impressions >= threshold && new Date(p.date) < cutoff)
      .sort((a, b) => b.impressions - a.impressions)
      .map(p => ({ ...p, monthsAgo: Math.floor((now.getTime() - new Date(p.date).getTime()) / (1000 * 60 * 60 * 24 * 30)) }));
  }, []);

  const fyLinkedInPace = useMemo(() => {
    const fyStart = new Date(2026,3,1), fyEnd = new Date(2027,2,31), now = new Date();
    const fyElapsed = Math.max(0, Math.min(1, (now.getTime()-fyStart.getTime())/(fyEnd.getTime()-fyStart.getTime())));
    const goal = fyGoals.linkedIn.targetFollowers - fyGoals.linkedIn.startFollowers;
    const gained = linkedIn.totalFollowers - fyGoals.linkedIn.startFollowers;
    const progress = goal > 0 ? Math.max(0, gained/goal) : 0;
    const paceRatio = fyElapsed > 0.01 ? progress/fyElapsed : (progress > 0 ? 2 : 1);
    const pace = paceRatio >= 1.1 ? "ahead" : paceRatio >= 0.9 ? "on-track" : paceRatio >= 0.65 ? "slightly-behind" : "behind";
    return { progress: Math.min(1,progress), fyElapsed, remaining: fyGoals.linkedIn.targetFollowers-linkedIn.totalFollowers, gained, goal, pace };
  }, []);

  const bestDay = dayOfWeekStats[0], secondDay = dayOfWeekStats[1];

  return (
    <TabLayout>
      <div className="flex flex-col gap-8">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold">LinkedIn — Demo</h1>
          <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>Example Profile · Jan 2026 – present</p>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <MetricCard label="Total Followers"   value={fmt(linkedIn.totalFollowers)} sub={`+${fmt(totalNewFollowers)} since Jan 2026`} trend="up" />
          <MetricCard label="Impressions (YTD)" value={fmt(totalImpressions)}        sub="Jan – May 2026"                              trend="up" />
          <MetricCard label="Engagements (YTD)" value={fmt(totalEngagements)}        sub={`${pct(avgEngRate)} avg engagement rate`}   trend="up" />
          <MetricCard label="Posts Published"   value={fmt(linkedIn.posts.length)}   sub="Jan – May 2026"                              trend="neutral" />
        </div>

        {/* FY Goal Gauge */}
        {(() => {
          const c = fyLinkedInPace.pace==="ahead"?"#4caf50":fyLinkedInPace.pace==="on-track"?"#8bc34a":fyLinkedInPace.pace==="slightly-behind"?"#e8a045":"#d2782d";
          const l = fyLinkedInPace.pace==="ahead"?"Ahead of pace":fyLinkedInPace.pace==="on-track"?"On track":fyLinkedInPace.pace==="slightly-behind"?"Slightly behind":"Behind pace";
          return (
            <div className="rounded-xl p-6" style={{ background:"var(--card)", border:"1px solid var(--card-border)" }}>
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color:"var(--muted)" }}>FY Goal · LinkedIn Followers</h3>
                  <p className="text-xs mt-0.5" style={{ color:"var(--muted)", opacity:0.65 }}>
                    {fyGoals.linkedIn.fyStart} – {fyGoals.linkedIn.fyEnd} · Target: {fmt(fyGoals.linkedIn.targetFollowers)} followers
                  </p>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background:`${c}22`, color:c, border:`1px solid ${c}44` }}>{l}</span>
              </div>
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-2xl font-bold" style={{ color:"var(--foreground)" }}>{fmt(linkedIn.totalFollowers)}</span>
                <span className="text-xs" style={{ color:"var(--muted)" }}>+{fmt(fyLinkedInPace.gained)} since {fyGoals.linkedIn.fyStart} · {fmt(fyLinkedInPace.remaining)} remaining</span>
              </div>
              <div className="relative rounded-full overflow-hidden mb-1" style={{ height:10, background:"var(--background)" }}>
                <div className="absolute top-0 bottom-0" style={{ left:`${fyLinkedInPace.fyElapsed*100}%`, width:2, background:"#7ba8b855", zIndex:2 }} />
                <div style={{ height:"100%", width:`${fyLinkedInPace.progress*100}%`, background:c, borderRadius:"9999px" }} />
              </div>
              <div className="flex justify-between text-xs mb-3" style={{ color:"var(--muted)", opacity:0.6 }}>
                <span>{fmt(fyGoals.linkedIn.startFollowers)}</span>
                <span>{Math.round(fyLinkedInPace.progress*100)}% of goal · {Math.round(fyLinkedInPace.fyElapsed*100)}% of FY elapsed</span>
                <span>{fmt(fyGoals.linkedIn.targetFollowers)}</span>
              </div>
            </div>
          );
        })()}

        {/* Monthly chart */}
        <div className="rounded-xl p-6" style={{ background:"var(--card)", border:"1px solid var(--card-border)" }}>
          <h3 className="text-sm font-semibold uppercase tracking-wider mb-6" style={{ color:"var(--muted)" }}>Monthly Performance</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
              <XAxis dataKey="month" tick={TICK} axisLine={false} tickLine={false} />
              <YAxis tick={TICK} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color:"#7ba8b8", fontSize:12 }} />
              <Bar dataKey="Impressions"   fill="#d2782d" radius={[4,4,0,0]} />
              <Bar dataKey="Engagements"   fill="#e8a045" radius={[4,4,0,0]} />
              <Bar dataKey="New Followers" fill="#3c6978" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Per-post table */}
        <div className="rounded-xl p-6" style={{ background:"var(--card)", border:"1px solid var(--card-border)" }}>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color:"var(--muted)" }}>Top Posts — {selectedMonth}</h3>
              <p className="text-xs mt-0.5" style={{ color:"var(--muted)", opacity:0.65 }}>Top {Math.min(10,monthPosts.length)} of {monthPosts.length} · sorted by engagement rate · ★ = top 10%</p>
            </div>
            <div className="flex gap-1 flex-wrap">
              {MONTHS.map(m => (
                <button key={m} onClick={() => setSelectedMonth(m)} className="px-3 py-1 rounded text-xs font-medium"
                  style={{ background:selectedMonth===m?"var(--accent)":"var(--background)", color:selectedMonth===m?"#fff":"var(--muted)", border:"1px solid var(--card-border)" }}>
                  {m.replace(" 2026","")}
                </button>
              ))}
            </div>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom:"1px solid var(--card-border)" }}>
                <th className="text-left pb-2 font-medium text-xs uppercase tracking-wider" style={{ color:"var(--muted)" }}>Date</th>
                <th className="text-left pb-2 font-medium text-xs uppercase tracking-wider" style={{ color:"var(--muted)" }}>Post</th>
                <th className="text-right pb-2 font-medium text-xs uppercase tracking-wider" style={{ color:"#4caf50" }}>Eng %</th>
                <th className="text-right pb-2 font-medium text-xs uppercase tracking-wider" style={{ color:"var(--muted)" }}>Impressions</th>
              </tr>
            </thead>
            <tbody>
              {displayedPosts.map((p, i) => {
                const isTop = top10engThreshold > 0 && p.engRate >= top10engThreshold;
                return (
                  <tr key={i} style={{ borderBottom:i<displayedPosts.length-1?"1px solid var(--card-border)":"none" }}>
                    <td className="py-2.5 pr-3 text-xs whitespace-nowrap" style={{ color:"var(--muted)" }}>{p.date}</td>
                    <td className="py-2.5 pr-3" style={{ color:"var(--foreground)" }}>
                      <div className="flex items-center gap-2">
                        {isTop && <span className="text-xs px-1.5 py-0.5 rounded flex-shrink-0 font-semibold" style={{ background:"#4caf5022", color:"#4caf50", border:"1px solid #4caf50" }}>★</span>}
                        <span>{p.excerpt}…</span>
                      </div>
                    </td>
                    <td className="py-2.5 text-right font-semibold text-xs whitespace-nowrap" style={{ color:isTop?"#4caf50":"var(--foreground)" }}>
                      {p.engRate > 0 ? pct(p.engRate) : "—"}
                    </td>
                    <td className="py-2.5 text-right text-xs whitespace-nowrap" style={{ color:"var(--muted)" }}>{fmt(p.impressions)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Insights */}
        <div>
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color:"var(--muted)" }}>Insights · Jan – May 2026</h2>
            <span className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{ background:`${dataConfidence.color}22`, color:dataConfidence.color, border:`1px solid ${dataConfidence.color}44` }}>
              {monthsWithData} month{monthsWithData!==1?"s":""} · {dataConfidence.badge}
            </span>
          </div>

          {patternsStale && hasEnoughData && (
            <div className="rounded-lg px-4 py-3 mb-6 flex items-start gap-3" style={{ background:"#e8a04515", border:"1px solid #e8a04544" }}>
              <span style={{ color:"#e8a045", flexShrink:0 }}>⚠</span>
              <p className="text-xs" style={{ color:"#e8a045" }}>
                <strong>Recommendations need updating.</strong> Patterns were last analysed from {linkedIn.patternsLastAnalyzed} data, but you now have data through {latestDataMonth}.
              </p>
            </div>
          )}

          {/* Trend callouts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="rounded-xl p-5" style={{ background:"var(--card)", border:"1px solid var(--card-border)" }}>
              <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color:"var(--muted)" }}>Volume Trend</p>
              <p className="text-2xl font-bold mb-1" style={{ color:"var(--accent)" }}>↓ 86%</p>
              <p className="text-sm" style={{ color:"var(--foreground)" }}>Peak impressions (Jan) to May</p>
              <p className="text-xs mt-2" style={{ color:"var(--muted)" }}>Reach is declining. Posting cadence has also slowed — Jan had 10 posts vs May&apos;s 3. More posts = more impressions, but engagement rate tells a different story.</p>
            </div>
            <div className="rounded-xl p-5" style={{ background:"var(--card)", border:"1px solid var(--card-border)" }}>
              <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color:"var(--muted)" }}>Engagement Rate Trend</p>
              <p className="text-2xl font-bold mb-1" style={{ color:"#4caf50" }}>↑ 1.5% → 2.2%</p>
              <p className="text-sm" style={{ color:"var(--foreground)" }}>Jan avg → May avg</p>
              <p className="text-xs mt-2" style={{ color:"var(--muted)" }}>Engagement rate is rising even as reach falls. The audience that is seeing posts is resonating more — a signal that content quality and targeting are improving.</p>
            </div>
          </div>

          {/* Day of week + Cadence */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="rounded-xl p-5" style={{ background:"var(--card)", border:"1px solid var(--card-border)" }}>
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color:"var(--muted)" }}>Best Day to Post</h3>
              <p className="text-xs mb-4" style={{ color:"var(--muted)", opacity:0.7 }}>Avg impressions per post by day published</p>
              <div className="space-y-2">
                {dayOfWeekStats.map((d, i) => {
                  const max = dayOfWeekStats[0].avg, isTop = i === 0;
                  return (
                    <div key={d.day} className="flex items-center gap-3">
                      <span className="text-xs w-7 text-right flex-shrink-0 font-medium" style={{ color:isTop?"var(--foreground)":"var(--muted)" }}>{d.day}</span>
                      <div className="flex-1 rounded-full overflow-hidden" style={{ height:8, background:"var(--background)" }}>
                        <div className="h-full rounded-full" style={{ width:`${(d.avg/max)*100}%`, background:isTop?"var(--accent)":"#3c6978" }} />
                      </div>
                      <span className="text-xs w-10 text-right flex-shrink-0" style={{ color:isTop?"var(--accent)":"var(--muted)" }}>{fmt(d.avg)}</span>
                      <span className="text-xs w-12 flex-shrink-0" style={{ color:"var(--muted)", opacity:0.55 }}>({d.posts}p)</span>
                    </div>
                  );
                })}
              </div>
              {hasEnoughData && bestDay && secondDay ? (
                <p className="text-xs mt-4" style={{ color:"var(--muted)", opacity:0.7 }}>
                  {bestDay.day} averages {fmt(bestDay.avg)} impressions vs {secondDay.day}&apos;s {fmt(secondDay.avg)} — a {Math.round((bestDay.avg/secondDay.avg-1)*100)}% difference.
                </p>
              ) : (
                <p className="text-xs mt-4" style={{ color:"var(--muted)", opacity:0.7 }}>Day-of-week recommendations will appear after 3 months of data.</p>
              )}
            </div>

            <div className="rounded-xl p-5" style={{ background:"var(--card)", border:"1px solid var(--card-border)" }}>
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color:"var(--muted)" }}>Posting Cadence</h3>
              <p className="text-xs mb-4" style={{ color:"var(--muted)", opacity:0.7 }}>Posts per month · dashed = Jan benchmark (10)</p>
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={cadenceData} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                  <XAxis dataKey="month" tick={TICK} axisLine={false} tickLine={false} />
                  <YAxis tick={TICK} axisLine={false} tickLine={false} domain={[0,14]} />
                  <Tooltip content={<CustomTooltip />} />
                  <ReferenceLine y={10} stroke="var(--accent)" strokeDasharray="4 4" strokeOpacity={0.6} />
                  <Bar dataKey="Posts" fill="#3c6978" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
              <p className="text-xs mt-2" style={{ color:"var(--muted)", opacity:0.7 }}>At Jan&apos;s cadence (10/mo), monthly impressions were 5,200. At Apr&apos;s cadence (5/mo) they dropped to 1,425.</p>
            </div>
          </div>

          {/* Top performers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="rounded-xl p-5" style={{ background:"var(--card)", border:"1px solid var(--card-border)" }}>
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color:"var(--muted)" }}>Top 5 by Reach</h3>
              <table className="w-full text-sm">
                <thead><tr style={{ borderBottom:"1px solid var(--card-border)" }}>
                  <th className="text-left pb-2 text-xs font-medium" style={{ color:"var(--muted)" }}>Post</th>
                  <th className="text-right pb-2 text-xs font-medium" style={{ color:"var(--muted)" }}>Imp.</th>
                </tr></thead>
                <tbody>
                  {topByImpressions.map((p, i) => (
                    <tr key={i} style={{ borderBottom:i<4?"1px solid var(--card-border)":"none" }}>
                      <td className="py-2 pr-3 text-xs">
                        <span style={{ color:"var(--foreground)" }}>{p.excerpt.slice(0,42)}…</span>
                        <span className="block text-xs" style={{ color:"var(--muted)", opacity:0.6 }}>{p.date}</span>
                      </td>
                      <td className="py-2 text-right font-semibold text-xs whitespace-nowrap" style={{ color:"var(--accent)" }}>{fmt(p.impressions)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl p-5" style={{ background:"var(--card)", border:"1px solid var(--card-border)" }}>
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color:"var(--muted)" }}>Top 5 by Engagement Rate</h3>
              <p className="text-xs mb-4" style={{ color:"var(--muted)", opacity:0.7 }}>Posts with ≥100 impressions</p>
              <table className="w-full text-sm">
                <thead><tr style={{ borderBottom:"1px solid var(--card-border)" }}>
                  <th className="text-left pb-2 text-xs font-medium" style={{ color:"var(--muted)" }}>Post</th>
                  <th className="text-right pb-2 text-xs font-medium" style={{ color:"var(--muted)" }}>Eng%</th>
                </tr></thead>
                <tbody>
                  {topByEngRate.map((p, i) => (
                    <tr key={i} style={{ borderBottom:i<4?"1px solid var(--card-border)":"none" }}>
                      <td className="py-2 pr-3 text-xs">
                        <span style={{ color:"var(--foreground)" }}>{p.excerpt.slice(0,42)}…</span>
                        <span className="block text-xs" style={{ color:"var(--muted)", opacity:0.6 }}>{p.date}</span>
                      </td>
                      <td className="py-2 text-right font-semibold text-xs whitespace-nowrap" style={{ color:"#4caf50" }}>{pct(p.rate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Follower growth */}
          <div className="rounded-xl p-6 mb-6" style={{ background:"var(--card)", border:"1px solid var(--card-border)" }}>
            <h3 className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color:"var(--muted)" }}>What Drives Follower Growth?</h3>
            <p className="text-xs mb-4" style={{ color:"var(--muted)", opacity:0.7 }}>Reach (impressions) drives new followers — not engagement rate. Jan had the most new followers despite a lower engagement rate than later months.</p>
            <table className="w-full text-sm mb-4">
              <thead><tr style={{ borderBottom:"1px solid var(--card-border)" }}>
                <th className="text-left pb-2 text-xs font-medium uppercase tracking-wider" style={{ color:"var(--muted)" }}>Month</th>
                <th className="text-right pb-2 text-xs font-medium uppercase tracking-wider" style={{ color:"var(--muted)" }}>Impressions</th>
                <th className="text-right pb-2 text-xs font-medium uppercase tracking-wider" style={{ color:"var(--muted)" }}>Eng Rate</th>
                <th className="text-right pb-2 text-xs font-medium uppercase tracking-wider" style={{ color:"#4caf50" }}>New Followers</th>
              </tr></thead>
              <tbody>
                {[...followerGrowthData].sort((a,b)=>b["New Followers"]-a["New Followers"]).map((m,i,arr)=>(
                  <tr key={m.month} style={{ borderBottom:i<arr.length-1?"1px solid var(--card-border)":"none" }}>
                    <td className="py-2 text-xs font-medium" style={{ color:"var(--foreground)" }}>{m.month}</td>
                    <td className="py-2 text-right text-xs" style={{ color:"var(--muted)" }}>{fmt(m.impressions)}</td>
                    <td className="py-2 text-right text-xs" style={{ color:"var(--muted)" }}>{pct(m.engRate)}</td>
                    <td className="py-2 text-right text-xs font-semibold" style={{ color:"#4caf50" }}>{m["New Followers"]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {hasEnoughData && (
              <p className="text-xs p-3 rounded-lg" style={{ background:"var(--background)", color:"var(--muted)", border:"1px solid var(--card-border)" }}>
                <strong style={{ color:"var(--foreground)" }}>Implication:</strong> If growing your audience is the goal, posting more (reach) matters more than optimising for engagement rate. The highest engagement-rate month (May, 2.2%) added only 3 followers. The highest-impression month (Jan) added 31.
              </p>
            )}
          </div>

          {/* Content patterns */}
          <div className="rounded-xl p-6 mb-6" style={{ background:"var(--card)", border:"1px solid var(--card-border)" }}>
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color:"var(--muted)" }}>Content Patterns · Jan – May 2026</h3>
              <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ background:`${dataConfidence.color}22`, color:dataConfidence.color, border:`1px solid ${dataConfidence.color}44` }}>
                {dataConfidence.badge}
              </span>
            </div>
            {dataConfidence.qualifier && <p className="text-xs mb-5" style={{ color:"var(--muted)", opacity:0.7 }}>{dataConfidence.qualifier}</p>}
            {hasEnoughData && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs font-semibold mb-3 flex items-center gap-2" style={{ color:"#4caf50" }}><span>✓</span> What&apos;s {dataConfidence.patternLabel}</p>
                    <ul className="space-y-2.5">
                      {linkedIn.patterns.working.map((item,i)=>(
                        <li key={i} className="text-xs" style={{ color:"var(--foreground)" }}>
                          <span className="font-semibold">{item.label}</span><span style={{ color:"var(--muted)" }}> — {item.note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold mb-3 flex items-center gap-2" style={{ color:"var(--accent)" }}><span>✗</span> What&apos;s {dataConfidence.antiLabel}</p>
                    <ul className="space-y-2.5">
                      {linkedIn.patterns.notWorking.map((item,i)=>(
                        <li key={i} className="text-xs" style={{ color:"var(--foreground)" }}>
                          <span className="font-semibold">{item.label}</span><span style={{ color:"var(--muted)" }}> — {item.note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                {zeroEngPosts.length > 0 && (
                  <div className="mt-6 pt-5" style={{ borderTop:"1px solid var(--card-border)" }}>
                    <p className="text-xs font-semibold mb-2 flex items-center gap-2" style={{ color:"var(--accent)" }}><span>⚠</span> Zero-engagement posts ({zeroEngPosts.length})</p>
                    <p className="text-xs mb-3" style={{ color:"var(--muted)" }}>These posts reached people but got no reactions, comments, or shares — worth reviewing the hook and framing.</p>
                    <div className="space-y-1.5">
                      {zeroEngPosts.map((p,i)=>(
                        <div key={i} className="flex items-center justify-between gap-3 text-xs py-1.5 px-2 rounded" style={{ background:"var(--background)" }}>
                          <span className="flex-1 min-w-0 truncate" style={{ color:"var(--muted)" }}>{p.excerpt}…</span>
                          <span className="flex-shrink-0 font-medium" style={{ color:"var(--muted)" }}>{p.date} · {fmt(p.impressions)} imp</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Performance learnings */}
        <div className="rounded-xl p-6" style={{ background:"var(--card)", border:"1px solid var(--card-border)" }}>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color:"var(--muted)" }}>Performance Learnings</h3>
              <p className="text-xs mt-0.5" style={{ color:"var(--muted)", opacity:0.7 }}>Copy into your Monday posting skill to update future posts with the latest data signals</p>
            </div>
            <button onClick={handleCopyPrompt} className="px-3 py-1.5 rounded text-xs font-semibold transition-colors"
              style={{ background:promptCopied?"#4caf5022":"var(--background)", color:promptCopied?"#4caf50":"var(--muted)", border:`1px solid ${promptCopied?"#4caf50":"var(--card-border)"}` }}>
              {promptCopied?"✓ Copied":"Copy learnings"}
            </button>
          </div>
          <pre className="text-xs rounded-lg p-4 overflow-x-auto whitespace-pre-wrap leading-relaxed"
            style={{ background:"var(--background)", color:"var(--muted)", border:"1px solid var(--card-border)", fontFamily:"ui-monospace, monospace" }}>
            {buildLearnings(linkedIn.patterns, linkedIn.months, linkedIn.posts, monthsWithData, dataConfidence.badge, dayOfWeekStats)}
          </pre>
        </div>

        {/* Reshare candidates */}
        {(() => {
          const pending = reshareCandidates.filter(p => !repostedUrls.has(p.url));
          const done    = reshareCandidates.filter(p =>  repostedUrls.has(p.url));
          return (
            <div>
              <div className="flex items-end justify-between mb-1 flex-wrap gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color:"var(--muted)" }}>Reshare Candidates</h2>
                {done.length > 0 && <span className="text-xs" style={{ color:"var(--muted)", opacity:0.6 }}>{done.length} reposted · {pending.length} remaining</span>}
              </div>
              <p className="text-xs mb-4" style={{ color:"var(--muted)", opacity:0.7 }}>Top 10% posts by impressions published more than 3 months ago — old enough to reshare or rewrite</p>
              {reshareCandidates.length === 0 ? (
                <div className="rounded-xl p-8 flex flex-col items-center justify-center gap-2 text-center" style={{ background:"var(--card)", border:"2px dashed var(--card-border)" }}>
                  <p className="text-sm font-semibold" style={{ color:"var(--foreground)" }}>No candidates yet</p>
                  <p className="text-xs max-w-sm" style={{ color:"var(--muted)" }}>Top-performing posts will appear here once they are more than 3 months old.</p>
                </div>
              ) : (
                <div className="rounded-xl p-6" style={{ background:"var(--card)", border:"1px solid var(--card-border)" }}>
                  <table className="w-full text-sm">
                    <thead><tr style={{ borderBottom:"1px solid var(--card-border)" }}>
                      <th className="text-left pb-2 font-medium text-xs uppercase tracking-wider" style={{ color:"var(--muted)" }}>Date</th>
                      <th className="text-left pb-2 font-medium text-xs uppercase tracking-wider" style={{ color:"var(--muted)" }}>Post</th>
                      <th className="text-right pb-2 font-medium text-xs uppercase tracking-wider" style={{ color:"var(--muted)" }}>Impressions</th>
                      <th className="text-right pb-2 font-medium text-xs uppercase tracking-wider" style={{ color:"var(--muted)" }}>Eng %</th>
                      <th className="text-right pb-2 font-medium text-xs uppercase tracking-wider" style={{ color:"var(--muted)" }}>Age</th>
                      <th className="pb-2" />
                    </tr></thead>
                    <tbody>
                      {pending.map((p,i)=>(
                        <tr key={p.url} style={{ borderBottom:i<pending.length-1||done.length>0?"1px solid var(--card-border)":"none" }}>
                          <td className="py-2.5 pr-3 text-xs whitespace-nowrap" style={{ color:"var(--muted)" }}>{p.date}</td>
                          <td className="py-2.5 pr-3 text-xs" style={{ color:"var(--foreground)" }}>{p.excerpt}…</td>
                          <td className="py-2.5 text-right font-semibold text-xs whitespace-nowrap" style={{ color:"var(--accent)" }}>{fmt(p.impressions)}</td>
                          <td className="py-2.5 text-right text-xs" style={{ color:"var(--muted)" }}>{p.impressions>0?pct((p.engagements/p.impressions)*100):"—"}</td>
                          <td className="py-2.5 text-right text-xs whitespace-nowrap" style={{ color:"var(--muted)" }}>{p.monthsAgo}mo ago</td>
                          <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                            <button onClick={()=>markReposted(p.url)} className="text-xs px-2 py-1 rounded font-medium"
                              style={{ background:"var(--background)", color:"var(--muted)", border:"1px solid var(--card-border)" }}>Mark reposted</button>
                          </td>
                        </tr>
                      ))}
                      {done.map((p,i)=>(
                        <tr key={p.url} style={{ opacity:0.45, borderBottom:i<done.length-1?"1px solid var(--card-border)":"none" }}>
                          <td className="py-2.5 pr-3 text-xs whitespace-nowrap" style={{ color:"var(--muted)" }}>{p.date}</td>
                          <td className="py-2.5 pr-3 text-xs" style={{ color:"var(--muted)", textDecoration:"line-through" }}>{p.excerpt}…</td>
                          <td className="py-2.5 text-right text-xs whitespace-nowrap" style={{ color:"var(--muted)" }}>{fmt(p.impressions)}</td>
                          <td className="py-2.5 text-right text-xs" style={{ color:"var(--muted)" }}>{p.impressions>0?pct((p.engagements/p.impressions)*100):"—"}</td>
                          <td className="py-2.5 text-right text-xs whitespace-nowrap" style={{ color:"var(--muted)" }}>{p.monthsAgo}mo ago</td>
                          <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                            <button onClick={()=>unmarkReposted(p.url)} className="text-xs px-2 py-1 rounded font-medium"
                              style={{ background:"transparent", color:"var(--muted)", border:"1px solid transparent", opacity:0.7 }}>Undo</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })()}

      </div>
    </TabLayout>
  );
}
