#!/usr/bin/env python3
"""Sync and verify reviewed portfolio_knowledge entries in Google Cloud Firestore (metaventions-portfolio-db)."""
from __future__ import annotations

import argparse
import importlib.util
import json
import os
import subprocess
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_PROJECT = os.environ.get("PORTFOLIO_FIRESTORE_PROJECT", "metaventions-portfolio-db")
DEFAULT_ACCOUNT = os.environ.get("PORTFOLIO_GOOGLE_MAC_ACCOUNT", "dico.angelo97@gmail.com")


def load_reviewed_pack() -> list[dict]:
    spec = importlib.util.spec_from_file_location("pk", str(ROOT / "scripts/portfolio-knowledge.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.reviewed_pack()


def mint_token(project: str, account: str) -> str:
    sa = f"portfolio-runtime@{project}.iam.gserviceaccount.com"
    return subprocess.check_output(
        [
            "gcloud",
            f"--account={account}",
            f"--project={project}",
            f"--impersonate-service-account={sa}",
            "--quiet",
            "--verbosity=error",
            "auth",
            "print-access-token",
            "--lifetime=1800s",
        ],
        text=True,
    ).strip()


def to_fs_val(value):
    if value is None:
        return {"nullValue": None}
    if isinstance(value, bool):
        return {"booleanValue": value}
    if isinstance(value, int):
        return {"integerValue": str(value)}
    if isinstance(value, float):
        return {"doubleValue": value}
    if isinstance(value, str):
        return {"stringValue": value}
    if isinstance(value, list):
        return {"arrayValue": {"values": [to_fs_val(x) for x in value]}}
    if isinstance(value, dict):
        return {"mapValue": {"fields": {str(k): to_fs_val(v) for k, v in value.items()}}}
    return {"stringValue": str(value)}


def from_fs_val(val: dict):
    if "stringValue" in val:
        return val["stringValue"]
    if "integerValue" in val:
        return int(val["integerValue"])
    if "doubleValue" in val:
        return val["doubleValue"]
    if "booleanValue" in val:
        return val["booleanValue"]
    if "nullValue" in val:
        return None
    if "timestampValue" in val:
        return val["timestampValue"]
    if "arrayValue" in val:
        return [from_fs_val(x) for x in val["arrayValue"].get("values", [])]
    if "mapValue" in val:
        return {k: from_fs_val(v) for k, v in val["mapValue"].get("fields", {}).items()}
    return None


def fetch_remote(project: str, token: str) -> dict[str, dict]:
    req = urllib.request.Request(
        f"https://firestore.googleapis.com/v1/projects/{project}/databases/(default)/documents/portfolio_knowledge?pageSize=200",
        headers={"Authorization": f"Bearer {token}"},
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        payload = json.loads(resp.read().decode())
    out = {}
    for doc in payload.get("documents", []):
        fields = {k: from_fs_val(v) for k, v in doc.get("fields", {}).items()}
        slug = fields.get("slug") or doc["name"].rsplit("/", 1)[-1]
        out[slug] = fields
    return out


def apply_pack(project: str, token: str, entries: list[dict]) -> int:
    writes = []
    for entry in entries:
        doc_fields = {
            "slug": entry["slug"],
            "title": entry["title"],
            "category": entry["category"],
            "content": entry["content"],
            "summary": entry.get("summary"),
            "source_refs": entry["source_refs"],
            "content_hash": entry["content_hash"],
            "reviewed_at": entry["reviewed_at"],
            "review_after": entry["review_after"],
            "visibility": entry["visibility"],
            "status": entry["status"],
            "revision": entry.get("revision", 1),
        }
        writes.append(
            {
                "update": {
                    "name": f"projects/{project}/databases/(default)/documents/portfolio_knowledge/{entry['slug']}",
                    "fields": {k: to_fs_val(v) for k, v in doc_fields.items()},
                }
            }
        )
    req = urllib.request.Request(
        f"https://firestore.googleapis.com/v1/projects/{project}/databases/(default)/documents:commit",
        data=json.dumps({"writes": writes}).encode(),
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        res = json.loads(resp.read().decode())
    return len(res.get("writeResults", []))


def main() -> None:
    parser = argparse.ArgumentParser(description="Sync reviewed portfolio_knowledge entries to Google Firestore")
    parser.add_argument("action", choices=["verify", "apply"])
    parser.add_argument("--project", default=DEFAULT_PROJECT)
    parser.add_argument("--account", default=DEFAULT_ACCOUNT)
    args = parser.parse_args()

    entries = load_reviewed_pack()
    token = mint_token(args.project, args.account)

    if args.action == "apply":
        count = apply_pack(args.project, token, entries)
        print(f"Applied {count} reviewed entries to {args.project}/portfolio_knowledge")

    remote = fetch_remote(args.project, token)
    mismatches = []
    for entry in entries:
        doc = remote.get(entry["slug"])
        if not doc:
            mismatches.append(f"MISSING {entry['slug']}")
        elif doc.get("content_hash") != entry["content_hash"] or doc.get("reviewed_at") != entry["reviewed_at"]:
            mismatches.append(f"DRIFT {entry['slug']}")
    extra = sorted(set(remote) - {e["slug"] for e in entries})
    if extra:
        mismatches.append(f"EXTRA {extra}")
    if mismatches:
        raise SystemExit("Verification failed: " + "; ".join(mismatches))
    print(f"Verified {len(entries)}/{len(entries)} reviewed entries in Google Firestore ({args.project})")


if __name__ == "__main__":
    main()
