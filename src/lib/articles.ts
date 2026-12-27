// Single source of truth for the Writing section. Add a new article here after
// placing its static HTML at public/articles/<slug>/index.html.
// A short, fixed list. Tags describe one article; topics group several.
export const TOPICS = ['AI agents', 'LLMs and RAG', 'Testing', 'Self-hosting', 'Language'] as const;
export type Topic = (typeof TOPICS)[number];

export type Article = {
  slug: string;
  title: string;
  summary: string;
  date: string; // ISO yyyy-mm-dd
  readingMinutes: number;
  /** One broad subject per article; the archive filters by it. */
  topic: Topic;
  tags: string[];
};

export const articles: Article[] = [
  {
    slug: 'kindle-jailbreak-from-phone',
    title: 'How to Jailbreak an Old Kindle from a Phone: A Raspberry Pi, a Chat and an Agent',
    summary:
      'A Kindle Paperwhite 3 jailbroken and turned into a kitchen dashboard with no laptop: plugged into a Raspberry Pi, directed from a phone through an agent.',
    date: '2026-12-27',
    readingMinutes: 7,
    topic: 'Self-hosting',
    tags: ['Kindle', 'KOReader', 'Raspberry Pi', 'E-ink', 'AI agents'],
  },
  {
    slug: 'real-phone-ui-testing',
    title: 'Testing a Web Page on the Real Phone: What Emulation Missed and How an Agent Reached the Device',
    summary:
      'An emulator found the suspect, not the defect. An agent on a Raspberry Pi paired with a real Android phone, measured its Chrome and tried the fix live.',
    date: '2026-12-27',
    readingMinutes: 9,
    topic: 'Testing',
    tags: ['Mobile testing', 'Android', 'Chrome DevTools', 'AI agents', 'Hermes'],
  },
  {
    slug: 'anatomy-of-a-sanity-scenario',
    title: 'The Anatomy of a Sanity Scenario: What the Sources Settle and What Remains a Team Choice',
    summary:
      'A citable reference for building a sanity pack: thirteen rules (SAN-1 to SAN-13) for one sanity scenario, with a template, a review checklist and a procedure. Each rule shows whether it rests on an official source, research or a team choice.',
    date: '2026-12-26',
    readingMinutes: 20,
    topic: 'Testing',
    tags: ['Sanity testing', 'Cucumber', 'Playwright', 'Test design', 'Research'],
  },
  {
    slug: 'uzbek-j-letter',
    title: 'One Letter, Two Sounds: Does Uzbek Need a Second J?',
    summary:
      "Uzbek writes two different sounds with one letter J, as in jo‘ja and jurnal. Should it have adopted C, as Turkish did? What the phonetics, the alphabet's history and research on spelling say.",
    date: '2026-11-29',
    readingMinutes: 6,
    topic: 'Language',
    tags: ['Uzbek', 'Phonetics', 'Orthography', 'Research'],
  },
  {
    slug: 'tablet-custom-rom-recovery',
    title: 'Recovering a 2015 Galaxy Tab A 9.7 LTE: how to debug a failed custom ROM and return to stock',
    summary:
      'A step-by-step guide to recovering a Samsung tablet after failed custom ROM installs: how to check files and links, read recovery messages, and restore stock firmware with Heimdall.',
    date: '2026-11-21',
    readingMinutes: 8,
    topic: 'Self-hosting',
    tags: ['Android', 'Heimdall', 'Raspberry Pi', 'Debugging'],
  },
  {
    slug: 'workflow-not-agent',
    title: 'Workflow, Not Agent: Building a Source-Grounded Article Writer for a Doctoral Thesis',
    summary:
      'A source-grounded article writer for a doctoral thesis, built as a workflow rather than an agent: why, how, and what its first drafts got wrong.',
    date: '2026-11-15',
    readingMinutes: 10,
    topic: 'LLMs and RAG',
    tags: ['RAG', 'AI agents', 'Claude Code', 'Testing'],
  },
  {
    slug: 'twelve-articles-thirty-seven-tags',
    title: 'Twelve Articles, Thirty-Seven Tags: Auditing a Writing Section Against the Research',
    summary:
      'A personal writing section audited against research on long pages: no contents lists, dead-end endings and 37 tags, fixed and shown before and after.',
    date: '2026-11-15',
    readingMinutes: 6,
    topic: 'Testing',
    tags: ['Web design', 'Accessibility', 'Testing', 'AI agents'],
  },
  {
    slug: 'contrast-audit-that-could-not-fail',
    title: 'A Contrast Audit That Could Not Fail: Testing the Colours of a Small Shop',
    summary:
      "A small shop's colours treated as a test target: the brand brown failed the contrast minimum, and the audit only counted once it was shown to fail.",
    date: '2026-11-14',
    readingMinutes: 5,
    topic: 'Testing',
    tags: ['Accessibility', 'Testing', 'Web design', 'AI agents'],
  },
  {
    slug: 'supervising-an-ai-coding-team',
    title: 'Five People, Five Agents, Twenty-Four Hours: Supervising an AI Coding Team at a Hackathon',
    summary:
      'A five-person hackathon team supervised five AI coding agents for 24 hours: one supervisor, specialised workers, and reviewers who never mark their own work. The constraint was not agent speed but the handoffs between them.',
    date: '2026-11-12',
    readingMinutes: 3,
    topic: 'AI agents',
    tags: ['AI agents', 'Claude Code', 'Code review', 'RAG'],
  },
  {
    slug: 'self-hosted-pi-storefront',
    title: 'The Four-Pound Storefront: Self-Hosting a Shop on a Raspberry Pi, Measured',
    summary:
      'A shop self-hosted on a Raspberry Pi 5, measured: the domain costs £3.97 a year, the whole Pi about £6.82 in electricity, and the real risks sit in availability, shared hosting and neglected updates.',
    date: '2026-11-08',
    readingMinutes: 8,
    topic: 'Self-hosting',
    tags: ['Self-hosting', 'Raspberry Pi', 'Cloudflare', 'Risk'],
  },
  {
    slug: 'pi-shop-hosting-guide',
    title: 'Hosting a Next.js Shop on a Raspberry Pi 5: Docker, Cloudflare Tunnel and WireGuard, Step by Step',
    summary:
      'Step by step: a Next.js shop packaged with Docker, published through a Cloudflare Tunnel with no port opened for the site, and administered from a phone over WireGuard and Termux. Every file is the real one.',
    date: '2026-11-08',
    readingMinutes: 20,
    topic: 'Self-hosting',
    tags: ['Docker', 'Cloudflare Tunnel', 'WireGuard', 'Raspberry Pi'],
  },
  {
    slug: 'auditing-scheduled-ai-jobs',
    title: 'Auditing Eight Scheduled AI Jobs: What Execution Status Does Not Measure',
    summary:
      'Eight scheduled AI jobs on a Raspberry Pi ran 293.71 times a day, and a single job accounted for 98.1 per cent of that. The audit cut the system to 4.71 runs a day, and found that the verification method failed four times before any job did.',
    date: '2026-11-07',
    readingMinutes: 7,
    topic: 'AI agents',
    tags: ['AI agents', 'Automation', 'Observability', 'Decision models'],
  },
  {
    slug: 'gated-rag-test-generation',
    title: 'Two Gates and a Rule: Building a Review-Only RAG Pipeline That Drafts API and UI Tests',
    summary:
      'A LangGraph pipeline that gathers test evidence through local, read-only MCP servers in Docker, puts two human gates around it and blocks generation when evidence is missing. The open questions it writes turned out to be a ready agenda for the business analyst.',
    date: '2026-10-30',
    readingMinutes: 20,
    topic: 'LLMs and RAG',
    tags: ['LangGraph', 'RAG', 'MCP', 'Test automation', 'AI quality'],
  },
  {
    slug: 'uzbek-alphabet-ai-tokens',
    title: "Does Uzbekistan's new alphabet make AI cheaper? I measured it",
    summary:
      "The new 28-letter Uzbek alphabet swaps oʻ, gʻ, sh and ch for ö, ğ, ş and ç. Across seven AI tokenizers the token saving is 0 to 7%, and which apostrophe you type matters as much as the reform. The real gain is one spelling per word.",
    date: '2026-10-27',
    readingMinutes: 5,
    topic: 'LLMs and RAG',
    tags: ['LLM', 'Tokenization', 'Uzbek', 'AI cost'],
  },
  {
    slug: 'supervised-claude-code-sessions',
    title: 'Three Claude Code Sessions, One Orchestrator, One Auditor: My Day-to-Day AI Workflow as a Test Automation Engineer',
    summary:
      'Three parallel Claude Code sessions (a PowerShell orchestrator plus Karate and Playwright specialists), Opus for planning and Sonnet or Haiku for coding, an end-of-day compile into a shared wiki, and Microsoft Copilot as the auditor.',
    date: '2026-10-24',
    readingMinutes: 10,
    topic: 'AI agents',
    tags: ['Claude Code', 'AI workflow', 'Test automation', 'Second brain'],
  },
  {
    slug: 'playwright-java-real-api-traffic',
    title: 'Testing the Screen and the Services Behind It: Real API Traffic in Playwright Java',
    summary:
      'waitForResponse, a NetworkRecorder and ten API + UI patterns against real microservices, organised around three ways of working: seed via API and validate via UI, trigger via UI and capture the call, seed via UI and validate the flow.',
    date: '2026-10-24',
    readingMinutes: 29,
    topic: 'Testing',
    tags: ['Playwright', 'Java', 'API testing', 'Test automation'],
  },
  {
    slug: 'crypto-signal-engine',
    title:
      'I turned my crypto trading bot into a signal engine that cannot trade. Here\'s how it reads BTC, ETH and ADA',
    summary:
      'A read-only signal engine on a Raspberry Pi: indicators, three gates and a condition score, a Telegram bot, live data from 23 Oct 2026, tests that prove it cannot trade, and two bugs found while writing it up.',
    date: '2026-10-23',
    readingMinutes: 11,
    topic: 'Testing',
    tags: ['Python', 'Telegram bot', 'Testing', 'Crypto'],
  },
  {
    slug: 'claude-code-second-brain',
    title:
      'How I built a "second brain" for test automation with Claude Code and Obsidian (and tested it like a QA engineer)',
    summary:
      'A Karpathy-style LLM knowledge base: rough notes compiled into a linked, cited wiki, a guard that stops secrets reaching the model, and the seven QA checks I ran on it.',
    date: '2026-10-22',
    readingMinutes: 20,
    topic: 'LLMs and RAG',
    tags: ['Claude Code', 'Obsidian', 'LLM evaluation', 'Test automation'],
  },
  {
    slug: 'ai-agent-dental-insurance-claim',
    title: 'How I let an AI agent file my dental insurance claim (without giving it my password)',
    summary:
      'Letting a browser agent fill in a claim portal safely: a password vault the agent can use but never read, evidence first, honest classification, and a human on the Submit button.',
    date: '2026-10-18',
    readingMinutes: 8,
    topic: 'AI agents',
    tags: ['AI agents', 'Browser automation', 'Security'],
  },
];

export const sortedArticles = [...articles].sort((a, b) => b.date.localeCompare(a.date));

export function formatDate(iso: string): string {
  return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
