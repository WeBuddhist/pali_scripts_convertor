#!/usr/bin/env python3
"""Prepare external research references in an explicitly chosen cache directory.

Python standard library only. Example:
    python3 scripts/prepare-validation-data.py --cache-dir /tmp/pali-vi-reference-cache
    python3 scripts/prepare-validation-data.py --cache-dir /tmp/pali-vi-reference-cache --offline

The source branches can change. Keep the cache and its URL/SHA-256 manifest to
repeat an evaluation of the same snapshot. No reference data belongs in the
package; this script refuses a cache directory inside the package tree.
"""

import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import sqlite3
import sys
import tempfile
import unicodedata
import urllib.request
from datetime import datetime, timezone
from html.parser import HTMLParser


PACKAGE_ROOT = Path(__file__).resolve().parents[1]
MANIFEST_NAME = "validation-manifest.json"
DOWNLOAD_LIMIT = 64 * 1024 * 1024
SOURCES = (
    {
        "id": "palidict-lite",
        "filename": "palidict_lite.db",
        "url": "https://raw.githubusercontent.com/babyskill/palidict/main/data/lite_final.db",
    },
    {
        "id": "bilara-dn1",
        "filename": "dn1_root-pli-ms.json",
        "url": "https://raw.githubusercontent.com/suttacentral/bilara-data/published/root/pli/ms/sutta/dn/dn1_root-pli-ms.json",
        "basket": "Sutta",
    },
    {
        "id": "bilara-bhikkhu-patimokkha",
        "filename": "pli-tv-bu-pm_root-pli-ms.json",
        "url": "https://raw.githubusercontent.com/suttacentral/bilara-data/published/root/pli/ms/vinaya/pli-tv-bu-pm_root-pli-ms.json",
        "basket": "Vinaya",
    },
    {
        "id": "bilara-dhammasangani-1.1",
        "filename": "ds1.1_root-pli-ms.json",
        "url": "https://raw.githubusercontent.com/suttacentral/bilara-data/published/root/pli/ms/abhidhamma/ds/ds1/ds1.1_root-pli-ms.json",
        "basket": "Abhidhamma",
    },
    {
        "id": "kinh-pali-content-1",
        "filename": "chant_reference.json",
        "url": "https://raw.githubusercontent.com/kinh-pali/kinh-pali.github.io/main/content-1.json",
        "kind": "Vietnamese-chant-reference",
    },
)


def utc_now():
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def file_digest(path):
    digest = hashlib.sha256()
    size = 0
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
            size += len(chunk)
    return {"sha256": digest.hexdigest(), "sizeBytes": size}


def read_json(path):
    try:
        return json.loads(path.read_text(encoding="utf-8-sig"))
    except (UnicodeError, json.JSONDecodeError) as error:
        raise ValueError("Invalid UTF-8 JSON in " + path.name) from error


def atomic_json(path, value):
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent,
                                         prefix=path.name + ".", suffix=".tmp", delete=False) as handle:
            temporary = Path(handle.name)
            json.dump(value, handle, ensure_ascii=False, indent=2)
            handle.write("\n")
        os.replace(temporary, path)
    finally:
        if temporary is not None and temporary.exists():
            temporary.unlink()


def download(url, target):
    temporary = None
    try:
        request = urllib.request.Request(url, headers={"User-Agent": "pali-vietnamese-validation/0.1"})
        with urllib.request.urlopen(request, timeout=30) as response:
            if not response.geturl().startswith("https://"):
                raise ValueError("Refusing a non-HTTPS reference redirect")
            with tempfile.NamedTemporaryFile(mode="wb", dir=target.parent,
                                             prefix=target.name + ".", suffix=".tmp", delete=False) as handle:
                temporary = Path(handle.name)
                size = 0
                while True:
                    chunk = response.read(1024 * 1024)
                    if not chunk:
                        break
                    size += len(chunk)
                    if size > DOWNLOAD_LIMIT:
                        raise ValueError("Reference download exceeds the 64 MiB size limit")
                    handle.write(chunk)
                if size == 0:
                    raise ValueError("Reference download is empty")
            resolved_url = response.geturl()
        os.replace(temporary, target)
        return resolved_url
    finally:
        if temporary is not None and temporary.exists():
            temporary.unlink()


def normalize_pali(text):
    return unicodedata.normalize("NFC", text).lower().replace("ṁ", "ṃ").strip()


class PlainText(HTMLParser):
    """Keep text data, decode character references, and turn br into newlines."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []

    def handle_data(self, data):
        self.parts.append(data)

    def handle_starttag(self, tag, attrs):
        if tag.lower() == "br":
            self.parts.append("\n")


def plain_text(value):
    if not isinstance(value, str):
        raise ValueError("A reference text field is not a string")
    parser = PlainText()
    parser.feed(value)
    parser.close()
    return "".join(parser.parts)


def dictionary_rows(database):
    rows = []
    total = 0
    # Read-only URI: evaluation preparation must never update the reference DB.
    connection = sqlite3.connect(database.resolve().as_uri() + "?mode=ro", uri=True)
    try:
        query = """SELECT h.id, h.lemma_1, h.lemma_2, p.syllables, p.vi
                   FROM headwords h JOIN pronunciation p ON p.entry_id = h.id
                   ORDER BY h.id"""
        for entry_id, lemma_1, lemma_2, syllables, vi in connection.execute(query):
            total += 1
            if not isinstance(syllables, str) or not isinstance(vi, str) or not vi.strip():
                continue
            source = lemma_2 or re.sub(r"\s+\d+(?:\.\d+)*$", "", lemma_1 or "")
            if not isinstance(source, str) or not source.strip():
                continue
            source = normalize_pali(source)
            if source != normalize_pali(syllables.replace("-", "")):
                continue
            rows.append({"id": entry_id, "source": source,
                         "reference": vi, "referenceSyllables": syllables})
    finally:
        connection.close()
    return rows, {"joinedRows": total, "selectedRows": len(rows),
                  "uniqueSourceForms": len({row["source"] for row in rows})}


def corpus_rows(cache, source_records):
    corpora = []
    counts = []
    for spec, record in zip(SOURCES[1:], source_records[1:]):
        data = read_json(cache / spec["filename"])
        corpus = {"name": spec["filename"], "sha256": record["sha256"]}
        if "basket" in spec:
            if not isinstance(data, dict):
                raise ValueError("Expected a Bilara segment object in " + spec["filename"])
            corpus["basket"] = spec["basket"]
            segments = [{"id": key, "text": plain_text(text)} for key, text in data.items()]
        else:
            if not isinstance(data, list):
                raise ValueError("Expected a chant entry array")
            corpus["kind"] = spec["kind"]
            segments = []
            for index, entry in enumerate(data):
                if not isinstance(entry, dict):
                    raise ValueError("A chant entry is not an object")
                pronunciation = entry.get("pronunciation")
                # Exclude entries with readings embedded in mixed explanatory
                # prose. Only an explicit, nonempty pronunciation field qualifies.
                if isinstance(pronunciation, str) and pronunciation.strip():
                    segments.append({"id": str(index), "text": plain_text(entry.get("original"))})
        corpus["segments"] = segments
        corpora.append(corpus)
        counts.append({"name": spec["filename"], "segments": len(segments)})
    return corpora, counts


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--cache-dir", required=True, type=Path,
                        help="External cache directory; must be outside this package")
    parser.add_argument("--offline", action="store_true", help="Use existing cache files only; never download")
    parser.add_argument("--refresh", action="store_true", help="Replace cached sources with current upstream copies")
    args = parser.parse_args()
    if args.offline and args.refresh:
        parser.error("--offline and --refresh cannot be combined")
    cache = args.cache_dir.expanduser().resolve()
    if cache == PACKAGE_ROOT or PACKAGE_ROOT in cache.parents:
        parser.error("Choose a cache outside the package; external reference data must not be bundled")
    cache.mkdir(parents=True, exist_ok=True)
    manifest_path = cache / MANIFEST_NAME
    previous = read_json(manifest_path) if manifest_path.exists() else {}
    if not isinstance(previous, dict):
        raise ValueError("Invalid validation manifest")
    prior_records = {entry["filename"]: entry for entry in previous.get("sources", [])}
    now = utc_now()
    records = []
    for spec in SOURCES:
        target = cache / spec["filename"]
        prior = prior_records.get(spec["filename"])
        refreshed = args.refresh or not target.exists()
        if refreshed:
            if args.offline:
                raise ValueError("Offline cache is missing " + spec["filename"])
            resolved_url = download(spec["url"], target)
        else:
            resolved_url = (prior or {}).get("resolvedUrl", spec["url"])
        digest = file_digest(target)
        if prior and not refreshed:
            if prior.get("url") != spec["url"] or prior.get("sha256") != digest["sha256"]:
                raise ValueError("Cached source differs from its manifest: " + spec["filename"])
        records.append({"id": spec["id"], "filename": spec["filename"],
                        "url": spec["url"], "resolvedUrl": resolved_url, **digest,
                        "snapshotRecordedAt": now if refreshed or not prior else prior.get("snapshotRecordedAt", now),
                        "origin": "downloaded" if refreshed else (prior or {}).get("origin", "existing-cache")})
    dictionary, dictionary_counts = dictionary_rows(cache / SOURCES[0]["filename"])
    corpora, corpus_counts = corpus_rows(cache, records)
    exports = []
    for filename, value in (("dictionary_comparison_input.json", dictionary),
                            ("corpus_comparison_input.json", corpora)):
        target = cache / filename
        atomic_json(target, value)
        exports.append({"filename": filename, **file_digest(target)})
    manifest = {
        "schemaVersion": 1,
        "preparedAt": now,
        "purpose": "Research references for processing and convention compatibility; not pronunciation accuracy",
        "sources": records,
        "exports": exports,
        "selection": {
            "dictionary": "NFC/lowercase/ṁ→ṃ lemma_2, or lemma_1 without trailing sense numbers, must equal syllables with hyphens removed; vi must be nonempty",
            "chant": "Only entries with a separate nonempty pronunciation field; export plain original text",
            "html": "HTMLParser text data; character references decoded; br becomes newline",
        },
        "counts": {"dictionary": dictionary_counts, "corpora": corpus_counts},
        "redistribution": "External references are cached separately and are not licensed by the package's code license",
    }
    atomic_json(manifest_path, manifest)
    print(json.dumps({"cacheDir": str(cache), "manifest": MANIFEST_NAME,
                      "counts": manifest["counts"]}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, sqlite3.Error) as error:
        print(json.dumps({"error": str(error)}, ensure_ascii=False), file=sys.stderr)
        sys.exit(1)
