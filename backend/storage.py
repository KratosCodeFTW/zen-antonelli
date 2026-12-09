"""Emergent managed object storage helper for payment-proof screenshots."""
import os
import requests
from typing import Tuple

STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"
APP_NAME = "apex-sports-arena"

_storage_key = None


def init_storage(force: bool = False):
    """Call once at startup. Reuses the session-scoped key."""
    global _storage_key
    if _storage_key and not force:
        return _storage_key
    emergent_key = os.environ.get("EMERGENT_LLM_KEY")
    if not emergent_key:
        raise RuntimeError("EMERGENT_LLM_KEY not set")
    resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": emergent_key}, timeout=30)
    resp.raise_for_status()
    _storage_key = resp.json()["storage_key"]
    return _storage_key


def put_object(path: str, data: bytes, content_type: str) -> dict:
    """Upload bytes. Returns {path, size, etag}. Retries once on 404 (dead key)."""
    key = init_storage()
    url = f"{STORAGE_URL}/objects/{path}"
    try:
        resp = requests.put(url, headers={"X-Storage-Key": key, "Content-Type": content_type}, data=data, timeout=120)
        if resp.status_code == 404:
            key = init_storage(force=True)
            resp = requests.put(url, headers={"X-Storage-Key": key, "Content-Type": content_type}, data=data, timeout=120)
        resp.raise_for_status()
    except requests.HTTPError:
        raise
    return resp.json()


def get_object(path: str) -> Tuple[bytes, str]:
    """Download bytes + content-type."""
    key = init_storage()
    url = f"{STORAGE_URL}/objects/{path}"
    resp = requests.get(url, headers={"X-Storage-Key": key}, timeout=60)
    if resp.status_code == 404:
        # Try reinit once in case key is dead
        try:
            key = init_storage(force=True)
            resp = requests.get(url, headers={"X-Storage-Key": key}, timeout=60)
        except Exception:
            pass
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")
