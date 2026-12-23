#!/usr/bin/env python3
"""Build the BTS RankWatch docs site from the markdown in this folder.

Hand-rolled on purpose: no dependencies, dark BTS skin, sidebar nav.
Usage: python3 build.py [output-dir]   (default: ./site)
"""
import html
import re
import sys
from pathlib import Path

PAGES = [
    ("getting-started", "Getting Started"),
    ("projects", "Projects"),
    ("keyword-research", "Keyword Research"),
    ("rank-tracking", "Rank Tracking"),
    ("competitors", "Competitors"),
    ("backlinks", "Backlinks"),
    ("domain-overview", "Domain Overview"),
    ("site-audit", "Site Audit"),
    ("ai-visibility", "AI Visibility"),
    ("reports", "Reports & AI Visibility Watch"),
    ("mcp-agent-setup", "MCP & Agent Setup"),
    ("skills", "Agent Skills"),
    ("google-integrations", "Google Integrations"),
    ("data-and-costs", "Data & Costs"),
    ("admin-self-hosting", "Admin & Self-Hosting"),
    ("faq-troubleshooting", "FAQ & Troubleshooting"),
]

CSS = """
:root{--bg:#0a0a0a;--panel:#111;--line:#262626;--text:#f5f5f5;--muted:#a3a3a3;--green:#00e676}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);
font:16px/1.65 -apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif}
a{color:var(--green);text-decoration:none}a:hover{text-decoration:underline}
.wrap{display:flex;min-height:100vh}
nav{width:270px;flex:0 0 270px;border-right:1px solid var(--line);padding:24px 18px;
position:sticky;top:0;height:100vh;overflow:auto;background:var(--panel)}
.brand{font-size:20px;font-weight:700;margin-bottom:4px}.brand b{color:var(--green)}
.sub{color:var(--muted);font-size:13px;margin-bottom:18px}
nav a{display:block;color:var(--muted);padding:6px 10px;border-radius:8px;font-size:14.5px}
nav a:hover{color:var(--text);text-decoration:none;background:#1a1a1a}
nav a.active{color:#000;background:var(--green);font-weight:600}
#q{width:100%;padding:8px 10px;margin-bottom:14px;background:#000;color:var(--text);
border:1px solid var(--line);border-radius:8px}
main{flex:1;max-width:820px;padding:36px 44px 80px}
h1{font-size:32px;line-height:1.2;margin:0 0 18px}h2{font-size:22px;margin:34px 0 10px}
h3{font-size:17px;margin:26px 0 8px;color:var(--green)}
code{background:#1c1c1c;padding:1px 6px;border-radius:5px;font-size:14px}
pre{background:#111;border:1px solid var(--line);border-radius:10px;padding:14px;overflow:auto}
pre code{background:none;padding:0}
blockquote{border-left:3px solid var(--green);margin:16px 0;padding:2px 16px;color:var(--muted)}
table{border-collapse:collapse;margin:16px 0;width:100%}
th,td{border:1px solid var(--line);padding:8px 12px;text-align:left;font-size:14.5px}
th{background:#161616}
footer{color:var(--muted);font-size:13px;border-top:1px solid var(--line);margin-top:48px;padding-top:16px}
@media(max-width:760px){.wrap{flex-direction:column}nav{width:auto;flex:none;height:auto;position:static}
main{padding:24px 20px 60px}}
"""


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def inline(text):
    text = html.escape(text)
    text = re.sub(r"`([^`]+)`", r"<code>\1</code>", text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<em>\1</em>", text)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', text)
    return text


def md_to_html(md):
    out, lines, i = [], md.splitlines(), 0
    while i < len(lines):
        line = lines[i]
        if line.startswith("```"):
            block = []
            i += 1
            while i < len(lines) and not lines[i].startswith("```"):
                block.append(lines[i]); i += 1
            i += 1
            out.append("<pre><code>" + html.escape("\n".join(block)) + "</code></pre>")
        elif line.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                rows.append([c.strip() for c in lines[i].strip("|").split("|")])
                i += 1
            head, body = rows[0], [r for r in rows[1:] if not set("".join(r)) <= set("-: ")]
            out.append("<table><tr>" + "".join(f"<th>{inline(c)}</th>" for c in head) + "</tr>"
                       + "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>"
                                 for r in body) + "</table>")
        elif re.match(r"#{1,3} ", line):
            level = len(line) - len(line.lstrip("#"))
            text = line[level + 1:].strip()
            out.append(f'<h{level} id="{slug(text)}">{inline(text)}</h{level}>')
            i += 1
        elif line.startswith("> "):
            block = []
            while i < len(lines) and lines[i].startswith(">"):
                block.append(lines[i].lstrip("> ").strip()); i += 1
            out.append("<blockquote>" + inline(" ".join(block)) + "</blockquote>")
        elif re.match(r"[-*] ", line) or re.match(r"\d+\. ", line):
            ordered = bool(re.match(r"\d+\. ", line))
            items = []
            while i < len(lines) and (re.match(r"[-*] ", lines[i]) or re.match(r"\d+\. ", lines[i])):
                items.append(re.sub(r"^([-*]|\d+\.) ", "", lines[i])); i += 1
            tag = "ol" if ordered else "ul"
            out.append(f"<{tag}>" + "".join(f"<li>{inline(x)}</li>" for x in items) + f"</{tag}>")
        elif line.strip() == "":
            i += 1
        else:
            block = [line.strip()]
            i += 1
            while i < len(lines) and lines[i].strip() and not re.match(
                    r"(#{1,3} |[-*] |\d+\. |> |\||```)", lines[i]):
                block.append(lines[i].strip()); i += 1
            out.append("<p>" + inline(" ".join(block)) + "</p>")
    return "\n".join(out)


def page(title, slug_name, body):
    nav = "\n".join(
        f'<a href="{s}.html"{" class=active" if s == slug_name else ""}>{t}</a>'
        for s, t in PAGES)
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} — BTS RankWatch Docs</title><style>{CSS}</style></head>
<body><div class="wrap">
<nav><div class="brand"><b>BTS</b> RankWatch</div>
<div class="sub">Documentation · Business Technology Systems</div>
<input id="q" type="search" placeholder="Filter pages…" aria-label="Filter pages">
<div id="links">{nav}</div></nav>
<main>{body}
<footer>BTS RankWatch by Business Technology Systems — a systems engineering firm.
Support: reggie@btsystems.io</footer></main></div>
<script>
document.getElementById('q').addEventListener('input',function(){{
  var q=this.value.toLowerCase();
  document.querySelectorAll('#links a').forEach(function(a){{
    a.style.display=a.textContent.toLowerCase().includes(q)?'':'none';}});
}});
</script></body></html>"""


def main():
    here = Path(__file__).parent
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else here / "site"
    out.mkdir(parents=True, exist_ok=True)
    for slug_name, title in PAGES:
        md = (here / f"{slug_name}.md").read_text()
        (out / f"{slug_name}.html").write_text(page(title, slug_name, md_to_html(md)))
    first = PAGES[0][0]
    (out / "index.html").write_text(
        f'<!DOCTYPE html><meta http-equiv="refresh" content="0; url={first}.html">')
    print(f"built {len(PAGES)} pages -> {out}")


if __name__ == "__main__":
    main()
