#!/usr/bin/env python3
"""Give every course page the same header, footer, colours and fonts as the articles.

Courses are built in their own repositories and copied to public/lessons/<slug>/
with a plain stylesheet and no way back to the site. This script adds the site's
chrome to each page. The theme script, the fonts and the toggle come from
apply-article-chrome.py, and the pages link the articles' own stylesheet, so
lessons and articles cannot drift apart. public/lessons/_lesson.css holds only
what a lesson has and an article has not (quizzes, exercises, rule boxes).

It also ends each lesson with links to its neighbours, as the articles do.

Idempotent. Run it every time a course has been copied in:

    python3 scripts/apply-lesson-chrome.py          # apply
    python3 scripts/apply-lesson-chrome.py --check  # report, change nothing
"""

from __future__ import annotations

import re
import runpy
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LESSONS = ROOT / "public" / "lessons"
ARTICLE = runpy.run_path(str(Path(__file__).with_name("apply-article-chrome.py")))

HEAD = "\n".join([
    "<!-- site:head -->",
    ARTICLE["THEME_META"],
    ARTICLE["THEME_SCRIPT"],
    ARTICLE["FONTS"],
    ARTICLE["STYLESHEET"],
    '<link rel="stylesheet" href="/lessons/_lesson.css">',
    ARTICLE["ARTICLE_SCRIPT"],
    "<!-- /site:head -->",
]) + "\n"

HEADER = """<!-- site:header -->
<header class="site-header">
<div class="inner">
<a class="mark" href="/" aria-label="Matt Karimov, home page">MK</a>
<a class="name" href="/">Matt Karimov</a>
<a class="nav" href="/">Home</a>
<a class="nav" href="/lessons">All courses</a>
{toggle}
</div>
</header>
<!-- /site:header -->
""".format(toggle=ARTICLE["TOGGLE"])

FOOTER = """<!-- site:footer -->
{top}
{footer}
<!-- /site:footer -->
""".format(
    top=ARTICLE["TO_TOP"],
    footer=ARTICLE["FOOTER"].replace(
        '<a href="/writing">All writing</a>',
        '<a href="/lessons">All courses</a>\n<span class="sep" aria-hidden="true">&middot;</span>\n'
        '<a href="/writing">All writing</a>',
    ),
)

ADDED_RE = re.compile(r"<!-- site:(\w+) -->.*?<!-- /site:\1 -->\n?", re.DOTALL)
BODY_RE = re.compile(r"<body[^>]*>\n?")
# the course's own one-line link to the next lesson, replaced by the cards
NEXT_RE = re.compile(r'<p>Next: <a href="\d{4}-[^"]*">[^<]*</a>\.</p>\n?')
H1_RE = re.compile(r"<h1>(.*?)</h1>", re.DOTALL)


def neighbours(page: Path) -> str:
    """Cards for the previous and the next lesson, and the way back to the course."""
    lessons = sorted(page.parent.glob("*.html"))
    i = lessons.index(page)
    cards = []
    for label, j in (("Previous", i - 1), ("Next", i + 1)):
        if 0 <= j < len(lessons):
            title = H1_RE.search(lessons[j].read_text(encoding="utf-8")).group(1).strip()
            cards.append(
                f'<a class="more-card" href="{lessons[j].name}">'
                f'<span class="more-label">{label}</span>'
                f'<span class="more-title">{j + 1}. {title}</span></a>'
            )
    return (
        '<!-- site:more -->\n<nav class="more" aria-label="More lessons">\n'
        '<p class="more-heading">More lessons</p>\n'
        '<div class="more-cards">\n' + "\n".join(cards) + "\n</div>\n"
        f'<a class="more-all" href="../index.html">All {len(lessons)} lessons in this course</a>\n'
        "</nav>\n<!-- /site:more -->\n"
    )


def transform(html: str, page: Path) -> str:
    html = ADDED_RE.sub("", html)
    for tag in ("</head>", "<body", "</main>", "</body>"):
        if html.count(tag) != 1:
            raise ValueError(f"{page}: expected exactly one {tag}")
    if page.parent.name == "lessons":
        html = NEXT_RE.sub("", html)
        html = html.replace("</main>", neighbours(page) + "</main>")
    html = html.replace("</head>", HEAD + "</head>")
    html = BODY_RE.sub(lambda _: '<body id="top">\n' + HEADER, html)
    return html.replace("</main>\n", "</main>\n" + FOOTER)


def main() -> int:
    check = "--check" in sys.argv
    pages = sorted(LESSONS.glob("*/**/*.html"))
    if not pages:
        print("no lessons found", file=sys.stderr)
        return 1
    changed = 0
    for page in pages:
        before = page.read_text(encoding="utf-8")
        after = transform(before, page)
        if before != after:
            changed += 1
            print(f"  {'WOULD FIX' if check else 'updated'}  {page.relative_to(LESSONS)}")
            if not check:
                page.write_text(after, encoding="utf-8")
    print(f"{len(pages)} lesson page(s), {changed} changed")
    return 1 if check and changed else 0


if __name__ == "__main__":
    raise SystemExit(main())
