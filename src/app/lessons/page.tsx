import type { Metadata } from 'next';
import { Github } from 'lucide-react';
import { SiteFooter } from '@/components/site-footer';
import { SubpageHeader } from '@/components/subpage-header';
import { SITE_URL } from '@/lib/site';

// Courses are static HTML under public/lessons/<slug>/, built in a separate
// private repo with Claude Code's /teach skill. Only lessons, review and
// reference pages are copied here; learning records stay private.
const courses = [
  {
    href: '/lessons/regression-pack/index.html',
    practice: 'https://github.com/mattkari/test-automation-courses/tree/main/regression-pack/practice',
    title: 'Shaping a regression pack',
    summary:
      'Fourteen short lessons on what to keep, cut and run from an existing regression suite. Area tags and an area map, a high-risk core, a run selected from the change ticket, a gate that proves it ran, cuts that a person approves, triage of a red run, and a measured look at what the selection missed. The pipeline ran on GitHub Actions.',
    stack: ['Playwright for Java', 'Cucumber 7 on JUnit 5', 'Python 3', 'Maven', 'GitHub Actions'],
    lessons: 14,
  },
  {
    href: '/lessons/sit-sanity-pack/index.html',
    practice: 'https://github.com/mattkari/test-automation-courses/tree/main/sit-sanity-pack/practice',
    title: 'Designing a SIT sanity pack',
    summary:
      'Seventeen short lessons on choosing and building the check that runs after every test-environment deployment. Risk scoring, selection criteria, finding the pack in an existing suite, business assertions, flaky tests, Cucumber tags and hooks, Playwright traces, and a two-stage gate in GitLab CI. Each claim is checked against its source.',
    stack: ['Playwright for Java', 'Cucumber 7 on JUnit 5', 'PicoContainer', 'Maven', 'GitLab CI'],
    lessons: 17,
  },
  {
    href: '/lessons/python-for-java-testers/index.html',
    practice: 'https://github.com/mattkari/test-automation-courses/tree/main/python-for-java-testers/practice',
    title: 'Python for Java testers',
    summary:
      'Twelve short lessons from your first line of Python to pytest in GitLab CI, with Java and Python side by side. Types, functions, classes, modules, uv, exceptions, files and JSON, HTTP with requests, then pytest asserts, fixtures, conftest and markers. The exercises form a game that runs real pytest in your browser.',
    stack: ['Python 3.13', 'pytest', 'requests', 'uv', 'GitLab CI'],
    lessons: 12,
  },
  {
    href: '/lessons/promptfoo-llm-evals/index.html',
    practice: 'https://github.com/mattkari/test-automation-courses/tree/main/promptfoo-llm-evals/practice',
    title: 'Testing LLM applications with Promptfoo',
    summary:
      'Ten short lessons on evaluating and red-teaming an LLM app, with no Python. Golden datasets, deterministic and model-graded checks, RAG metrics, testing the judge, evals in CI, and attacks mapped to the OWASP Top 10 for LLM applications. Each lesson ends with a config you can run.',
    stack: ['Promptfoo', 'YAML', 'Ollama (local models)', 'GitLab CI', 'OWASP GenAI'],
    lessons: 10,
  },
  {
    href: '/lessons/playwright-java-standards/index.html',
    practice: 'https://github.com/mattkari/test-automation-courses/tree/main/playwright-java-standards/practice',
    title: 'Coding standards for Playwright for Java',
    summary:
      'Twelve short lessons. Each ends with one rule for a team coding standards document, backed by an official source, with a quiz and a rule to write yourself.',
    stack: ['Playwright for Java', 'Cucumber 7 on JUnit 5', 'PicoContainer', 'Maven', 'GitLab CI'],
    lessons: 12,
  },
];

const description =
  'Short courses on test automation and AI quality by Matt Karimov, each grounded in official sources.';

export const metadata: Metadata = {
  title: 'Lessons | Matt Karimov',
  description,
  alternates: { canonical: `${SITE_URL}/lessons` },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/lessons`,
    title: 'Lessons | Matt Karimov',
    description,
    locale: 'en_GB',
    images: [{ url: `${SITE_URL}/og/default.png`, width: 1200, height: 630, alt: 'Matt Karimov — answers that show their evidence' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lessons | Matt Karimov',
    description,
    images: [`${SITE_URL}/og/default.png`],
  },
};

export default function LessonsPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-page">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 h-[30rem] w-[30rem] rounded-full bg-glow-a/20 blur-3xl" />
        <div className="absolute -right-32 top-1/2 h-[26rem] w-[26rem] rounded-full bg-glow-b/10 blur-3xl" />
      </div>

      <SubpageHeader back={{ href: '/', label: 'Home' }} />

      <main className="relative mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <p className="mb-4 text-xs font-medium uppercase tracking-[0.35em] text-kicker">Courses</p>
        <h1 className="font-display text-4xl leading-tight text-ink sm:text-6xl">
          Lessons <span className="italic text-ink-muted">for test engineers</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-body">
          Short courses on test automation and AI quality. I designed and reviewed each course with
          Claude Code; every rule and claim links to the official source it comes from. The runnable
          exercises are on GitHub.
        </p>

        <ul className="mt-12 space-y-6">
          {courses.map((course) => (
            <li key={course.href} className="relative">
              <a
                href={course.href}
                className="block rounded-2xl border border-input bg-surface/60 p-6 transition-colors hover:border-brand/50"
              >
                <p className="text-xs uppercase tracking-[0.2em] text-ink-muted">{course.lessons} lessons</p>
                <h2 className="mt-2 font-display text-2xl text-ink">{course.title}</h2>
                <p className="mt-3 leading-relaxed text-ink-body">{course.summary}</p>
                <p className="mt-4 text-sm text-ink-muted">{course.stack.join(' · ')}</p>
                <p className="mt-4 text-sm font-medium text-brand">Start the course →</p>
              </a>
              <a
                href={course.practice}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex min-h-11 items-center gap-2 px-6 text-sm text-ink-muted transition-colors hover:text-brand"
              >
                <Github size={15} aria-hidden="true" /> Practice exercises on GitHub
              </a>
            </li>
          ))}
        </ul>
      </main>

      <SiteFooter />
    </div>
  );
}
