"""Tests for auth, admin endpoints (approve/reject/notified), uploads, recurring bookings."""
import os
import io
import subprocess
import pytest
import requests
from datetime import datetime, timedelta

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL") or "https://zen-antonelli-5.preview.emergentagent.com"
API = f"{BASE_URL.rstrip('/')}/api"

VALID_UTR = "TESTUTR987654"


def _future_date(days_ahead=30, weekend=False):
    d = datetime.utcnow().date() + timedelta(days=days_ahead)
    while (d.weekday() in [5, 6]) != weekend:
        d += timedelta(days=1)
    return d.isoformat()


def _mongosh_insert_admin(label):
    js = (
        "db = db.getSiblingDB('test_database');"
        f"var uid = 'admin-{label}-' + Date.now();"
        f"var token = '{label}_session_' + Date.now();"
        f"db.admin_users.insertOne({{user_id: uid, email: 'admin.{label}@apex.com', name: '{label} Admin', picture: '', is_admin: true, created_at: new Date().toISOString()}});"
        "db.admin_sessions.insertOne({user_id: uid, session_token: token, expires_at: new Date(Date.now() + 7*24*60*60*1000).toISOString(), created_at: new Date().toISOString()});"
        "print('TOKEN=' + token);"
    )
    out = subprocess.check_output(["mongosh", "--quiet", "--eval", js], text=True)
    for line in out.splitlines():
        if line.startswith("TOKEN="):
            return line.split("=", 1)[1].strip()
    pytest.skip("Could not create admin session")


@pytest.fixture(scope="module")
def admin_token():
    return _mongosh_insert_admin("pytest")


@pytest.fixture(scope="module")
def admin_token2():
    return _mongosh_insert_admin("pytest2")


def _auth_headers(token):
    return {"Authorization": f"Bearer {token}"}


# ---------- Auth ----------
def test_auth_me_without_cookie_returns_401():
    r = requests.get(f"{API}/auth/me")
    assert r.status_code == 401


def test_admin_bookings_without_auth_returns_401():
    r = requests.get(f"{API}/admin/bookings")
    assert r.status_code == 401


def test_auth_me_with_valid_token(admin_token):
    r = requests.get(f"{API}/auth/me", headers=_auth_headers(admin_token))
    assert r.status_code == 200
    assert r.json()["email"] == "admin.pytest@apex.com"


def test_auth_session_missing_header():
    r = requests.post(f"{API}/auth/session")
    assert r.status_code == 400


# ---------- Admin list / stats ----------
def test_admin_list_bookings(admin_token2):
    r = requests.get(f"{API}/admin/bookings", headers=_auth_headers(admin_token2))
    assert r.status_code == 200
    assert isinstance(r.json(), list)


def test_admin_stats(admin_token2):
    r = requests.get(f"{API}/admin/stats", headers=_auth_headers(admin_token2))
    assert r.status_code == 200
    data = r.json()
    for key in ["total_bookings", "today_bookings", "today_revenue", "pending_payments", "total_contacts"]:
        assert key in data


def test_admin_contacts(admin_token2):
    r = requests.get(f"{API}/admin/contacts", headers=_auth_headers(admin_token2))
    assert r.status_code == 200
    assert isinstance(r.json(), list)


# ---------- New: approve / reject / notified ----------
def _create_booking(slot_id, date=None, utr=VALID_UTR):
    date = date or _future_date(60 + slot_id % 30, weekend=False)
    payload = {
        "customer_name": "TEST_NewFlow",
        "customer_phone": "+919000012345",
        "booking_date": date,
        "slots": [{"slot_id": slot_id, "time": "10-11", "type": "morning", "price": 700}],
        "total_amount": 700,
        "advance_paid": 210,
        "utr_number": utr,
    }
    r = requests.post(f"{API}/bookings", json=payload)
    assert r.status_code == 200, r.text
    return r.json(), date


def test_admin_approve_sets_verified(admin_token2):
    booking, _ = _create_booking(601)
    bid = booking["booking_id"]
    assert booking["payment_status"] == "pending_verification"

    r = requests.patch(f"{API}/admin/bookings/{bid}/approve", headers=_auth_headers(admin_token2))
    assert r.status_code == 200
    assert r.json()["payment_status"] == "verified"

    # Verify persisted
    r2 = requests.get(f"{API}/bookings/{bid}")
    assert r2.json()["payment_status"] == "verified"


def test_admin_approve_twice_returns_400(admin_token2):
    booking, _ = _create_booking(602)
    bid = booking["booking_id"]
    r1 = requests.patch(f"{API}/admin/bookings/{bid}/approve", headers=_auth_headers(admin_token2))
    assert r1.status_code == 200
    r2 = requests.patch(f"{API}/admin/bookings/{bid}/approve", headers=_auth_headers(admin_token2))
    assert r2.status_code == 400


def test_admin_approve_without_auth():
    booking, _ = _create_booking(603)
    r = requests.patch(f"{API}/admin/bookings/{booking['booking_id']}/approve")
    assert r.status_code == 401


def test_admin_reject_frees_slots(admin_token2):
    booking, date = _create_booking(604)
    bid = booking["booking_id"]

    # Before reject: slot is in unavailable
    r0 = requests.get(f"{API}/bookings/availability/{date}")
    assert 604 in r0.json()["unavailable_slots"]

    r = requests.patch(
        f"{API}/admin/bookings/{bid}/reject",
        params={"reason": "Invalid UTR"},
        headers=_auth_headers(admin_token2),
    )
    assert r.status_code == 200

    # After reject: slot is FREE
    r2 = requests.get(f"{API}/bookings/availability/{date}")
    assert 604 not in r2.json()["unavailable_slots"]

    # Booking record has rejection_reason + payment_status=rejected
    r3 = requests.get(f"{API}/bookings/{bid}")
    body = r3.json()
    assert body["payment_status"] == "rejected"
    assert body["rejection_reason"] == "Invalid UTR"


def test_admin_notified_once_then_409(admin_token2):
    booking, _ = _create_booking(605)
    bid = booking["booking_id"]
    # approve first to be realistic
    requests.patch(f"{API}/admin/bookings/{bid}/approve", headers=_auth_headers(admin_token2))

    r1 = requests.patch(f"{API}/admin/bookings/{bid}/notified", headers=_auth_headers(admin_token2))
    assert r1.status_code == 200
    r2 = requests.patch(f"{API}/admin/bookings/{bid}/notified", headers=_auth_headers(admin_token2))
    assert r2.status_code == 409


def test_admin_approve_nonexistent(admin_token2):
    r = requests.patch(f"{API}/admin/bookings/APX-NOPE/approve", headers=_auth_headers(admin_token2))
    assert r.status_code == 404


# ---------- Uploads ----------
# A tiny 1x1 PNG
PNG_BYTES = bytes.fromhex(
    "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49"
    "4441547801636000000005000158" + "00" * 300 + "0000000049454e44ae426082"
)


def test_upload_payment_proof_success():
    files = {"file": ("test.png", PNG_BYTES, "image/png")}
    r = requests.post(f"{API}/upload/payment-proof", files=files)
    if r.status_code == 503:
        pytest.skip("Object storage unavailable in env")
    assert r.status_code == 200, r.text
    data = r.json()
    assert "path" in data
    assert data["path"].startswith("apex-sports-arena/payment-proofs/")
    assert data["size"] > 0


def test_upload_payment_proof_rejects_non_image():
    files = {"file": ("bad.txt", b"hello world this is text", "text/plain")}
    r = requests.post(f"{API}/upload/payment-proof", files=files)
    assert r.status_code == 400


def test_upload_payment_proof_rejects_large_file():
    big = b"x" * (6 * 1024 * 1024)
    files = {"file": ("big.png", big, "image/png")}
    r = requests.post(f"{API}/upload/payment-proof", files=files)
    assert r.status_code == 400


def test_get_files_requires_auth():
    r = requests.get(f"{API}/files/apex-sports-arena/payment-proofs/nonexistent.png")
    assert r.status_code == 401


def test_get_files_with_auth_404_for_unknown(admin_token2):
    r = requests.get(
        f"{API}/files/apex-sports-arena/payment-proofs/nonexistent.png",
        headers=_auth_headers(admin_token2),
    )
    assert r.status_code == 404


def test_upload_then_fetch_roundtrip(admin_token2):
    files = {"file": ("test.png", PNG_BYTES, "image/png")}
    up = requests.post(f"{API}/upload/payment-proof", files=files)
    if up.status_code == 503:
        pytest.skip("Object storage unavailable in env")
    assert up.status_code == 200
    path = up.json()["path"]

    r = requests.get(f"{API}/files/{path}", headers=_auth_headers(admin_token2))
    assert r.status_code == 200, r.text
    assert r.headers.get("content-type", "").startswith("image/")
    assert len(r.content) > 0


# ---------- Recurring bookings (now with UTR) ----------
def test_recurring_booking_3_weeks():
    start = datetime.utcnow().date() + timedelta(days=120)
    while start.weekday() != 0:
        start += timedelta(days=1)
    payload = {
        "customer_name": "TEST_Weekly",
        "customer_phone": "+919111111199",
        "start_date": start.isoformat(),
        "weeks": 3,
        "slot_ids": [401, 402],
        "slots_meta": [
            {"slot_id": 401, "time": "05:00 PM - 06:00 PM", "type": "night"},
            {"slot_id": 402, "time": "06:00 PM - 07:00 PM", "type": "night"},
        ],
        "utr_number": VALID_UTR,
    }
    r = requests.post(f"{API}/bookings/recurring", json=payload)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["total_weeks"] == 3
    assert data["confirmed"] == 3
    for res in data["results"]:
        assert res["status"] == "confirmed"
        assert res["total_amount"] == 1800


def test_recurring_weeks_too_high():
    r = requests.post(f"{API}/bookings/recurring", json={
        "customer_name": "TEST_X",
        "customer_phone": "+919876543210",
        "start_date": _future_date(200),
        "weeks": 5,
        "slot_ids": [1],
        "slots_meta": [{"slot_id": 1, "time": "1", "type": "morning"}],
    })
    assert r.status_code == 400


def test_recurring_missing_name():
    r = requests.post(f"{API}/bookings/recurring", json={
        "customer_name": "",
        "customer_phone": "+919876543210",
        "start_date": _future_date(202),
        "weeks": 2,
        "slot_ids": [1],
        "slots_meta": [{"slot_id": 1, "time": "1", "type": "morning"}],
    })
    assert r.status_code == 400
