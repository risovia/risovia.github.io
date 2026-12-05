"""Check the rendered Risovia site without external dependencies."""

from html.parser import HTMLParser
import json
from pathlib import Path
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree

SITE = Path("_site")
DOMAIN = "https://risovia.github.io"
DEMO = "https://t.me/meetlytestingbot"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.lang = ""
        self.headings = 0
        self.ids = set()
        self.canonicals = []
        self.alternates = {}
        self.meta = {}
        self.links = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            assert attrs["id"] not in self.ids, (self.path, attrs["id"])
            self.ids.add(attrs["id"])
        if tag == "html":
            self.lang = attrs["lang"]
        if tag == "h1":
            self.headings += 1
        if tag == "meta":
            key = attrs.get("name") or attrs.get("property")
            if key:
                assert key not in self.meta, (self.path, key)
                self.meta[key] = attrs["content"]
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonicals.append(attrs["href"])
        if tag == "link" and attrs.get("hreflang"):
            assert attrs["hreflang"] not in self.alternates, self.path
            self.alternates[attrs["hreflang"]] = attrs["href"]
        if tag in {"a", "link"} and attrs.get("href"):
            self.links.append(attrs["href"])
        if tag in {"img", "script"} and attrs.get("src"):
            self.links.append(attrs["src"])
        if tag == "img":
            assert "alt" in attrs, self.path


def route(path):
    name = path.relative_to(SITE).as_posix()
    return "/" + name.removesuffix("index.html")


pages = {route(path): Page(path) for path in SITE.rglob("*.html")}
expected = {
    "/", "/it/", "/en/", "/404.html",
    "/it/come-funziona/", "/en/how-it-works/",
    "/it/casi-d-uso/", "/en/use-cases/",
    "/it/guida/", "/en/guide/",
    "/it/demo/", "/en/demo/",
}
assert pages.keys() == expected, pages.keys()

for url, page in pages.items():
    language = "en" if url.startswith("/en/") else "it"
    assert page.lang == language, (url, page.lang)
    assert page.headings == 1, url
    assert page.canonicals == [DOMAIN + url], (url, page.canonicals)
    assert page.meta["description"], url
    assert page.meta["og:locale"] == {"it": "it_IT", "en": "en_GB"}[language], url
    assert page.meta["og:image"] == DOMAIN + "/assets/brand/social.png", url
    assert page.meta["twitter:image"] == page.meta["og:image"], url
    assert "noindex" in page.meta.get("robots", "") if url == "/404.html" else "noindex" not in page.meta.get("robots", ""), url
    if url != "/404.html":
        assert {"it", "en"} <= page.alternates.keys(), (url, page.alternates)
    else:
        assert not page.alternates
    for alt in page.alternates.values():
        assert alt.startswith(DOMAIN), alt
        assert DOMAIN + url in pages[urlsplit(alt).path].alternates.values(), (url, alt)
    for link in page.links:
        parsed = urlsplit(link)
        if parsed.netloc and parsed.netloc != urlsplit(DOMAIN).netloc:
            continue
        path = unquote(parsed.path) or url
        assert path in pages or (SITE / path.lstrip("/")).is_file(), (url, link)
        if parsed.fragment and path in pages:
            assert parsed.fragment in pages[path].ids, (url, link)

for url in ("/it/demo/", "/en/demo/"):
    assert DEMO in pages[url].links, url

sitemap = ElementTree.parse(SITE / "sitemap.xml")
entries = {element.text for element in sitemap.findall(".//{*}loc")}
assert entries == {DOMAIN + url for url in expected - {"/404.html"}}, entries
assert "Sitemap: " + DOMAIN + "/sitemap.xml" in (SITE / "robots.txt").read_text(encoding="utf-8")
print(json.dumps({"pages": len(pages), "sitemap_entries": len(entries), "errors": []}))
