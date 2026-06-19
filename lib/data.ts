// Illustrative demo data — all figures are fictional examples.

export type ContentPattern   = { label: string; note: string };
export type NewsletterIssue  = { date: string; subject: string; subscribers: number; openRate: number; clickRate: number; newSubscribers: number };
export type NewsletterMonth  = { month: string; issuesSent: number; endSubscribers: number; avgOpenRate: number; avgClickRate: number; newSubscribers: number };
export type LinkedInMonth    = { month: string; impressions: number; engagements: number; newFollowers: number };
export type LinkedInPost     = { date: string; excerpt: string; url: string; impressions: number; engagements: number };

// ── FY GOALS ─────────────────────────────────────────────────────────────────

export const fyGoals = {
  linkedIn: {
    fyStart: "Apr 2026",
    fyEnd:   "Mar 2027",
    startFollowers:  3148,
    targetFollowers: 3500,
  },
  newsletter: {
    fyStart:            "Mar 2026",
    fyEnd:              "Mar 2027",
    startSubscribers:   247,
    targetSubscribers:  1000,
    sponsorshipTrigger: 600,
  },
};

// ── LINKEDIN ──────────────────────────────────────────────────────────────────

export const linkedIn = {
  totalFollowers: 3241,
  patternsLastAnalyzed: "May 2026",
  months: [
    { month: "Jan 2026", impressions: 5200, engagements:  76, newFollowers: 31 },
    { month: "Feb 2026", impressions: 4187, engagements:  52, newFollowers: 24 },
    { month: "Mar 2026", impressions: 3120, engagements:  41, newFollowers: 18 },
    { month: "Apr 2026", impressions: 1425, engagements:  24, newFollowers:  8 },
    { month: "May 2026", impressions:  744, engagements:  16, newFollowers:  3 },
  ] as LinkedInMonth[],
  posts: [
    // January — 10 posts
    { date: "7 Jan 2026",  impressions: 842, engagements: 12, excerpt: "The most common mistake I see in B2B content is",           url: "#post-1"  },
    { date: "9 Jan 2026",  impressions: 613, engagements:  8, excerpt: "Most companies think they have a content problem",           url: "#post-2"  },
    { date: "13 Jan 2026", impressions: 389, engagements:  5, excerpt: "I've been thinking about what makes a brief genuinely good", url: "#post-3"  },
    { date: "15 Jan 2026", impressions: 497, engagements:  4, excerpt: "After reviewing 40 marketing plans this quarter",            url: "#post-4"  },
    { date: "17 Jan 2026", impressions: 356, engagements:  0, excerpt: "Most brand guidelines are written for lawyers, not writers",  url: "#post-5"  },
    { date: "20 Jan 2026", impressions: 412, engagements:  6, excerpt: "The best marketing teams I've worked with all share one",    url: "#post-6"  },
    { date: "22 Jan 2026", impressions: 278, engagements:  3, excerpt: "Every time content underperforms, the instinct is",          url: "#post-7"  },
    { date: "24 Jan 2026", impressions: 531, engagements:  9, excerpt: "Three years ago I thought being prolific was the answer",    url: "#post-8"  },
    { date: "27 Jan 2026", impressions: 346, engagements:  4, excerpt: "The hardest thing about running a small agency is",          url: "#post-9"  },
    { date: "30 Jan 2026", impressions: 936, engagements: 25, excerpt: "I asked 200 B2B buyers how they actually found their",       url: "#post-10" },
    // February — 8 posts
    { date: "3 Feb 2026",  impressions: 712, engagements:  8, excerpt: "Something I've noticed about companies that grow without",   url: "#post-11" },
    { date: "5 Feb 2026",  impressions: 423, engagements:  5, excerpt: "The reason most content audits fail isn't the audit itself",  url: "#post-12" },
    { date: "10 Feb 2026", impressions: 634, engagements: 11, excerpt: "Most LinkedIn advice focuses on hooks. Mine doesn't",        url: "#post-13" },
    { date: "12 Feb 2026", impressions: 287, engagements:  3, excerpt: "Clarity and confidence aren't the same thing in a pitch",    url: "#post-14" },
    { date: "14 Feb 2026", impressions: 516, engagements:  6, excerpt: "I turned down a retainer last month. Here's why",            url: "#post-15" },
    { date: "18 Feb 2026", impressions: 867, engagements: 14, excerpt: "One uncomfortable truth about content ROI that nobody",      url: "#post-16" },
    { date: "21 Feb 2026", impressions: 341, engagements:  0, excerpt: "Most organisations treat content like a cost centre",        url: "#post-17" },
    { date: "27 Feb 2026", impressions: 407, engagements:  5, excerpt: "I've been watching how AI is changing content buying",       url: "#post-18" },
    // March — 7 posts
    { date: "3 Mar 2026",  impressions: 754, engagements: 13, excerpt: "The brief that changes everything isn't a brief at all",     url: "#post-19" },
    { date: "6 Mar 2026",  impressions: 289, engagements:  2, excerpt: "In the future, content won't be measured by the article",    url: "#post-20" },
    { date: "10 Mar 2026", impressions: 456, engagements:  7, excerpt: "Why I stopped counting my LinkedIn followers two years",     url: "#post-21" },
    { date: "13 Mar 2026", impressions: 612, engagements:  9, excerpt: "One of the most underrated skills in marketing is the",      url: "#post-22" },
    { date: "17 Mar 2026", impressions: 324, engagements:  4, excerpt: "Most brands have a positioning problem they can't see",      url: "#post-23" },
    { date: "20 Mar 2026", impressions: 487, engagements:  6, excerpt: "The customer who stayed for three years didn't stay",        url: "#post-24" },
    { date: "27 Mar 2026", impressions: 198, engagements:  0, excerpt: "B2B buyers aren't the same as they were in 2020",            url: "#post-25" },
    // April — 5 posts
    { date: "1 Apr 2026",  impressions: 392, engagements:  7, excerpt: "The best strategy memo I ever read was exactly one page",    url: "#post-26" },
    { date: "7 Apr 2026",  impressions: 267, engagements:  5, excerpt: "Most content performance reviews ask the wrong question",    url: "#post-27" },
    { date: "14 Apr 2026", impressions: 183, engagements:  3, excerpt: "Why AI won't replace content strategy — but will make",      url: "#post-28" },
    { date: "22 Apr 2026", impressions: 441, engagements:  8, excerpt: "Authority compounds slowly, then suddenly",                  url: "#post-29" },
    { date: "28 Apr 2026", impressions: 142, engagements:  1, excerpt: "Around 70% of buying decisions are made before the first",   url: "#post-30" },
    // May — 3 posts
    { date: "5 May 2026",  impressions: 347, engagements:  7, excerpt: "The most common thing I hear from marketing directors",      url: "#post-31" },
    { date: "12 May 2026", impressions: 214, engagements:  5, excerpt: "Three years of running a small content agency taught me",    url: "#post-32" },
    { date: "19 May 2026", impressions: 183, engagements:  4, excerpt: "I've noticed something about the briefs that actually work",  url: "#post-33" },
  ] as LinkedInPost[],
  patterns: {
    working: [
      { label: 'Personal "I" openers',        note: '"I\'ve been running this for three years..." — draws the reader in and consistently outperforms other openers' },
      { label: '"Most X don\'t Y" reframes',  note: 'Challenges expectations; high reach when the reframe is specific and non-obvious' },
      { label: 'Specific data points',        note: '"I asked 200 B2B buyers..." performed 3× above average — credibility anchored in your own research' },
      { label: 'Pop culture / story openers', note: 'Narrative framing cuts through the feed; story-led posts outperform abstract observations' },
      { label: 'Contrarian takes on advice',  note: 'Disagreeing with common advice consistently drives engagement when backed with a clear reason' },
    ] as ContentPattern[],
    notWorking: [
      { label: 'Speculative/future framing', note: '"In the future, content will..." — 3 of the 5 lowest-impression posts used this opener' },
      { label: 'Stats as the hook',          note: 'Leading with data kills narrative drive; save statistics for the body' },
      { label: 'Vague broad observations',   note: '"Most brands have a visibility problem" — no tension, no stakes, no reason to keep reading' },
      { label: 'Low posting cadence',        note: 'Dropping from 10 to 3 posts per month directly correlates with reach falling 86%' },
    ] as ContentPattern[],
  },
};

// ── NEWSLETTER ────────────────────────────────────────────────────────────────

export const newsletter = {
  patternsLastAnalyzed: "Jun 2026" as string | null,
  currentSubscribers: 847,
  months: [
    { month: "Jan 2026", issuesSent: 5, endSubscribers: 312, avgOpenRate: 41.9, avgClickRate:  7.5, newSubscribers:  65 },
    { month: "Feb 2026", issuesSent: 4, endSubscribers: 374, avgOpenRate: 41.5, avgClickRate:  7.1, newSubscribers:  62 },
    { month: "Mar 2026", issuesSent: 4, endSubscribers: 487, avgOpenRate: 43.8, avgClickRate: 10.1, newSubscribers: 113 },
    { month: "Apr 2026", issuesSent: 4, endSubscribers: 608, avgOpenRate: 42.0, avgClickRate: 10.2, newSubscribers: 121 },
    { month: "May 2026", issuesSent: 4, endSubscribers: 732, avgOpenRate: 41.0, avgClickRate: 10.1, newSubscribers: 124 },
    { month: "Jun 2026", issuesSent: 3, endSubscribers: 847, avgOpenRate: 38.9, avgClickRate:  8.7, newSubscribers: 115 },
  ] as NewsletterMonth[],
  issues: [
    // January
    { date: "3 Jan 2026",  subject: "The Three Things I Track Every Sunday Night",                        subscribers: 0, openRate: 41.2, clickRate:  8.1, newSubscribers:  3 },
    { date: "10 Jan 2026", subject: "I Tested 12 AI Writing Tools. Here's What Actually Stayed.",         subscribers: 0, openRate: 43.5, clickRate:  6.8, newSubscribers:  0 },
    { date: "17 Jan 2026", subject: "What My Calendar Reveals About How I Really Work",                   subscribers: 0, openRate: 38.9, clickRate:  7.2, newSubscribers:  0 },
    { date: "24 Jan 2026", subject: "The Honest Case for Boring Systems",                                 subscribers: 0, openRate: 39.6, clickRate:  5.4, newSubscribers:  0 },
    { date: "31 Jan 2026", subject: "Why I Deleted My Second Brain (And What I Built Instead)",           subscribers: 0, openRate: 46.2, clickRate:  9.8, newSubscribers:  0 },
    // February
    { date: "7 Feb 2026",  subject: "The 20-Minute Weekly Review I Actually Stuck With",                  subscribers: 0, openRate: 44.1, clickRate:  9.2, newSubscribers:  2 },
    { date: "14 Feb 2026", subject: "Note-Taking Advice Is Almost All Wrong. Here's What I Do.",          subscribers: 0, openRate: 42.8, clickRate:  7.4, newSubscribers:  0 },
    { date: "21 Feb 2026", subject: "How I Decide What Not to Do This Week",                              subscribers: 0, openRate: 40.3, clickRate:  6.1, newSubscribers:  0 },
    { date: "28 Feb 2026", subject: "The Hidden Cost of Context Switching",                               subscribers: 0, openRate: 38.7, clickRate:  5.8, newSubscribers:  0 },
    // March
    { date: "7 Mar 2026",  subject: "I Let Claude Plan My Week for 30 Days. Here's What Happened.",       subscribers: 0, openRate: 46.8, clickRate: 12.4, newSubscribers: 15 },
    { date: "14 Mar 2026", subject: "The System That Runs My Business When I'm Not Looking",              subscribers: 0, openRate: 44.3, clickRate: 10.2, newSubscribers:  8 },
    { date: "21 Mar 2026", subject: "Why I Stopped Optimising My Morning Routine",                        subscribers: 0, openRate: 42.1, clickRate:  8.6, newSubscribers:  0 },
    { date: "28 Mar 2026", subject: "How to Think About AI Tools Without Getting Overwhelmed",            subscribers: 0, openRate: 41.9, clickRate:  9.1, newSubscribers:  0 },
    // April
    { date: "4 Apr 2026",  subject: "The App That Changed How I Start My Day",                            subscribers: 0, openRate: 43.6, clickRate: 11.8, newSubscribers:  6 },
    { date: "11 Apr 2026", subject: "How I Read 40 Books a Year Without Trying That Hard",                subscribers: 0, openRate: 42.1, clickRate: 10.4, newSubscribers:  0 },
    { date: "18 Apr 2026", subject: "The Async-First Principle I Wish I'd Had From Day One",              subscribers: 0, openRate: 41.3, clickRate:  9.7, newSubscribers:  0 },
    { date: "25 Apr 2026", subject: "Why Capture Isn't the Problem. Processing Is.",                      subscribers: 0, openRate: 40.8, clickRate:  8.9, newSubscribers:  0 },
    // May
    { date: "2 May 2026",  subject: "I Built a Business Dashboard Using AI. Here's What I Found.",        subscribers: 0, openRate: 43.2, clickRate: 14.6, newSubscribers:  1 },
    { date: "9 May 2026",  subject: "The Three Automations That Saved My Week",                           subscribers: 0, openRate: 41.8, clickRate:  9.8, newSubscribers:  0 },
    { date: "16 May 2026", subject: "What a Four-Hour Workday Actually Looks Like",                       subscribers: 0, openRate: 40.2, clickRate:  8.4, newSubscribers:  4 },
    { date: "23 May 2026", subject: "The Truth About Productivity Advice (Most of It Is Wrong)",          subscribers: 0, openRate: 38.9, clickRate:  7.6, newSubscribers:  0 },
    // June
    { date: "6 Jun 2026",  subject: "Why I Rebuilt My AI Stack From Scratch",                             subscribers: 0, openRate: 41.3, clickRate: 11.2, newSubscribers:  1 },
    { date: "13 Jun 2026", subject: "The Shortcut That Costs You Later",                                  subscribers: 0, openRate: 38.4, clickRate:  7.8, newSubscribers:  0 },
    { date: "20 Jun 2026", subject: "Six Months of AI Tools: What I Kept and What I Dropped",            subscribers: 0, openRate: 37.1, clickRate:  7.2, newSubscribers:  0 },
  ] as NewsletterIssue[],
  patterns: {
    working: [
      { label: "Specific tool or process names",  note: "Including a named tool or system in the subject consistently drives higher open rates" },
      { label: "Personal reflection openers",     note: '"I\'ve been thinking about..." and "After X months of..." outperform generic subject lines' },
      { label: "Contrarian system takes",         note: "Challenging widely-held workflow opinions drives more clicks — the more specific the counter-claim, the better" },
      { label: "Numerical specificity",           note: '"3 months", "20 minutes", "12 tools" in the subject signals concrete takeaways and lifts opens' },
    ] as ContentPattern[],
    notWorking: [
      { label: "Vague benefit promises",          note: '"A better way to..." without specifics performs below average — readers want to know what they\'ll get' },
      { label: "Question-format subjects",        note: "Statements consistently outperform questions; readers prefer knowing what's inside, not being asked to guess" },
      { label: "Negative framing",               note: '"Stop doing X" consistently underperforms positive or neutral frames on this list' },
    ] as ContentPattern[],
  },
};
