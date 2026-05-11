"""Wikipedia REST API client for species summaries + thumbnail images."""
from __future__ import annotations

from dataclasses import dataclass

import requests

WIKI_SUMMARY = "https://en.wikipedia.org/api/rest_v1/page/summary/{title}"
HEADERS = {
    "User-Agent": "BioinformaticsSeqAlignmentPlatform/1.0 (educational; contact: divyansh@example.com)",
    "Accept": "application/json",
}

_cache: dict[str, "SpeciesInfo"] = {}


@dataclass
class SpeciesInfo:
    title: str
    extract: str
    thumbnail_url: str | None
    page_url: str | None
    found: bool


def fetch_species(species: str) -> SpeciesInfo:
    if not species:
        return SpeciesInfo("", "", None, None, found=False)
    if species in _cache:
        return _cache[species]
    info = SpeciesInfo(title=species, extract="", thumbnail_url=None, page_url=None, found=False)
    try:
        resp = requests.get(
            WIKI_SUMMARY.format(title=species.replace(" ", "_")),
            headers=HEADERS,
            timeout=4,
        )
        if resp.status_code == 200:
            data = resp.json()
            info = SpeciesInfo(
                title=data.get("title") or species,
                extract=data.get("extract") or "",
                thumbnail_url=(data.get("thumbnail") or {}).get("source"),
                page_url=(data.get("content_urls", {}).get("desktop") or {}).get("page"),
                found=True,
            )
    except Exception:
        pass
    _cache[species] = info
    return info
