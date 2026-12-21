"""Export the full Kaizentrix Django website into a static bundle for GitHub Pages.

Keeps the original Django backend untouched for local development & Render.
Usage:
    python export_static.py                 # builds into ./_site with prefix /kgs_website
    PAGES_BASE=/ python export_static.py    # builds with root prefix /
"""

import os
import re
import shutil
from pathlib import Path

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "kaizentrix_site.settings")

import django  # noqa: E402

django.setup()

from django.test import Client  # noqa: E402

BASE_DIR = Path(__file__).resolve().parent
OUT_DIR = BASE_DIR / "_site"
PAGES_BASE = os.environ.get("PAGES_BASE", "/kgs_website").rstrip("/")

ROUTES = [
    ("/", "index.html"),
    ("/services/", "services/index.html"),
    ("/products/", "products/index.html"),
    ("/projects/", "projects/index.html"),
    ("/internships/", "internships/index.html"),
    ("/about/", "about/index.html"),
    ("/blog/", "blog/index.html"),
    ("/blog/ai-agents-in-production/", "blog/ai-agents-in-production/index.html"),
    ("/blog/ai-assisted-software-development/", "blog/ai-assisted-software-development/index.html"),
    ("/blog/cloud-cost-control-reliability/", "blog/cloud-cost-control-reliability/index.html"),
    ("/blog/cloud-security-workload-identities/", "blog/cloud-security-workload-identities/index.html"),
    ("/contact/", "contact/index.html"),
    ("/book-consultation/", "book-consultation/index.html"),
]

# Static-hosting notice + direct email/WhatsApp fallback for forms on GitHub Pages
STATIC_FORM_SCRIPT = """
<script>
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let note = form.querySelector(".kx-static-notice");
      if (!note) {
        note = document.createElement("div");
        note.className = "kx-static-notice mt-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-900 leading-relaxed";
        form.appendChild(note);
      }
      note.innerHTML =
        "<strong>Static preview mode:</strong> To send your inquiry directly to our team right now, email " +
        '<a href="mailto:enquiry@kaizentrixglobal.com" class="font-bold underline">enquiry@kaizentrixglobal.com</a> ' +
        'or <a href="https://wa.me/919187980031" target="_blank" rel="noopener noreferrer" class="font-bold underline">chat on WhatsApp</a>.';
    });
  });
});
</script>
"""


def rewrite_paths(html: str, prefix: str) -> str:
    if not prefix:
        return html

    def sub_attr(match: re.Match) -> str:
        attr = match.group(1)
        path = match.group(2)
        # Skip protocol-relative, already-prefixed, or external URLs
        if path.startswith("//") or path.startswith(f"{prefix}/") or path == prefix:
            return match.group(0)
        return f'{attr}="{prefix}{path}"'

    # Rewrite root-relative href="/..." src="/..." action="/..."
    return re.sub(r'\b(href|src|action)="(/[^"]*)"', sub_attr, html)


def build() -> None:
    if OUT_DIR.exists():
        shutil.rmtree(OUT_DIR)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    # Copy static assets
    shutil.copytree(BASE_DIR / "static", OUT_DIR / "static")

    # Prevent GitHub Pages Jekyll from ignoring anything
    (OUT_DIR / ".nojekyll").write_text("", encoding="utf-8")

    client = Client(SERVER_NAME="127.0.0.1")

    for route, rel_file in ROUTES:
        resp = client.get(route)
        if resp.status_code != 200:
            raise RuntimeError(f"Route {route} returned HTTP {resp.status_code}")

        html = resp.content.decode("utf-8")
        html = rewrite_paths(html, PAGES_BASE)

        # Inject graceful static form handler before closing </body>
        if "</body>" in html:
            html = html.replace("</body>", f"{STATIC_FORM_SCRIPT}</body>", 1)

        dest = OUT_DIR / rel_file
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(html, encoding="utf-8")
        print(f"Exported {route} -> {dest.relative_to(OUT_DIR)}")

    # Add clean 404.html pointing back to homepage
    home_html = (OUT_DIR / "index.html").read_text(encoding="utf-8")
    (OUT_DIR / "404.html").write_text(home_html, encoding="utf-8")
    print(f"Done! Static bundle built at {OUT_DIR} with base prefix '{PAGES_BASE}'")


if __name__ == "__main__":
    build()
