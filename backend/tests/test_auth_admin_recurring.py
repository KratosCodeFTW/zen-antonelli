"""Tests for new features: auth, admin endpoints, recurring bookings."""
import os
import subprocess
import pytest
import requests
from datetime import datetime, timedelta

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL") or "https://zen-antonelli-5.preview.emergentagent.com"
API = f"{BASE_URL.rstrip('/')}/api"


def _future_date(days_ahead=30, weekend=False):
    d = datetime.utcnow().date() + timedelta(days=days_ahead)
    while (d.weekday() in [5, 6]) != weekend:
        d += timedelta(days=1)
    return d.isoformat()


@pytest.fixture(scope="module")
def admin_token():
    """Insert an admin session directly via mongosh and return token."""
    js = (
        "db = db.getSiblingDB('test_database');"
        "var uid = 'admin-pytest-' + Date.now();"
        "var token = 'pytest_session_' + Date.now();"
        "db.admin_users.insertOne({user_id: uid, email: 'admin.pytest@apex.com', name: 'Pytest Admin', picture: '', is_admin: true, created_at: new Date().toISOString()});"
        "db.admin_sessions.insertOne({user_id: uid, session_token: token, expires_at: new Date(Date.now() + 7*24*60*60*1000).toISOString(), created_at: new Date().toISOString()});"
        "print('TOKEN=' + token);"
    )
    out = subprocess.check_output(["mongosh", "--quiet", "--eval", js], text=True)
    for line in out.splitlines():
        if line.startswith("TOKEN="):
            return line.split("=", 1)[1].strip()
    pytest.skip("Could not create admin session")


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
    data = r.json()
    assert data["email"] == "admin.pytest@apex.com"


def test_auth_session_missing_header():
    r = requests.post(f"{API}/auth/session")
    assert r.status_code == 400


def test_logout(admin_token):
    # Create a throwaway token and log it out
    r = requests.post(f"{API}/auth/logout", headers=_auth_headers(admin_token))
    assert r.status_code == 200


# ---------- Admin endpoints ----------
@pytest.fixture(scope="module")
def admin_token2():
    """Fresh token for admin endpoint tests (previous one is logged out)."""
    js = (
        "db = db.getSiblingDB('test_database');"
        "var uid = 'admin-pytest2-' + Date.now();"
        "var token = 'pytest2_session_' + Date.now();"
        "db.admin_users.insertOne({user_id: uid, email: 'admin.pytest2@apex.com', name: 'Pytest Admin 2', picture: '', is_admin: true, created_at: new Date().toISOString()});"
        "db.admin_sessions.insertOne({user_id: uid, session_token: token, expires_at: new Date(Date.now() + 7*24*60*60*1000).toISOString(), created_at: new Date().toISOString()});"
        "print('TOKEN=' + token);"
    )
    out = subprocess.check_output(["mongosh", "--quiet", "--eval", js], text=True)
    for line in out.splitlines():
        if line.startswith("TOKEN="):
            return line.split("=", 1)[1].strip()
    pytest.skip("Could not create admin session")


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


def test_admin_update_payment_status_and_cancel(admin_token2):
    # First create a booking
    date = _future_date(50, weekend=False)
    payload = {
        "customer_name": "TEST_AdminOps",
        "customer_phone": "+919876543299",
        "booking_date": date,
        "slots": [{"slot_id": 300, "time": "10:00-11:00", "type": "morning", "price": 700}],
        "total_amount": 700,
        "advance_paid": 210,
    }
    r = requests.post(f"{API}/bookings", json=payload)
    assert r.status_code == 200
    booking_id = r.json()["booking_id"]

    # Update payment status
    r2 = requests.patch(
        f"{API}/admin/bookings/{booking_id}/payment",
        params={"payment_status": "paid"},
        headers=_auth_headers(admin_token2),
    )
    assert r2.status_code == 200, r2.text
    assert r2.json()["payment_status"] == "paid"

    # Invalid payment status
    r3 = requests.patch(
        f"{API}/admin/bookings/{booking_id}/payment",
        params={"payment_status": "invalid"},
        headers=_auth_headers(admin_token2),
    )
    assert r3.status_code == 400

    # Cancel booking
    r4 = requests.patch(
        f"{API}/admin/bookings/{booking_id}/cancel",
        headers=_auth_headers(admin_token2),
    )
    assert r4.status_code == 200

    # Verify slot is freed
    r5 = requests.get(f"{API}/bookings/availability/{date}")
    assert 300 not in r5.json()["unavailable_slots"]

    # Cancel again -> 404 (already cancelled)
    r6 = requests.patch(
        f"{API}/admin/bookings/{booking_id}/cancel",
        headers=_auth_headers(admin_token2),
    )
    assert r6.status_code == 404


def test_admin_cancel_nonexistent(admin_token2):
    r = requests.patch(
        f"{API}/admin/bookings/APX-nope/cancel",
        headers=_auth_headers(admin_token2),
    )
    assert r.status_code == 404


# ---------- Recurring bookings ----------
def test_recurring_booking_3_weeks():
    # Use a far future date to avoid conflicts, ensure Monday (weekday)
    start = datetime.utcnow().date() + timedelta(days=120)
    while start.weekday() != 0:  # Monday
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
    }
    r = requests.post(f"{API}/bookings/recurring", json=payload)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["total_weeks"] == 3
    assert data["confirmed"] == 3
    assert data["skipped"] == 0
    assert len(data["results"]) == 3
    for res in data["results"]:
        assert res["status"] == "confirmed"
        assert res["booking_id"].startswith("APX")
        # Weekday night = 900 per slot x2 = 1800
        assert res["total_amount"] == 1800


def test_recurring_skips_conflicts():
    # Book slot 501 on a specific date, then recur across it
    start = datetime.utcnow().date() + timedelta(days=150)
    while start.weekday() != 1:  # Tuesday
        start += timedelta(days=1)

    # Direct booking on week 2 date
    conflict_date = (start + timedelta(weeks=1)).isoformat()
    requests.post(f"{API}/bookings", json={
        "customer_name": "TEST_Blocker",
        "customer_phone": "+919000000001",
        "booking_date": conflict_date,
        "slots": [{"slot_id": 501, "time": "05:00 PM - 06:00 PM", "type": "night", "price": 900}],
        "total_amount": 900, "advance_paid": 270,
    })

    r = requests.post(f"{API}/bookings/recurring", json={
        "customer_name": "TEST_Recurring",
        "customer_phone": "+919111111100",
        "start_date": start.isoformat(),
        "weeks": 3,
        "slot_ids": [501],
        "slots_meta": [{"slot_id": 501, "time": "05:00 PM - 06:00 PM", "type": "night"}],
    })
    assert r.status_code == 200
    data = r.json()
    assert data["confirmed"] == 2
    assert data["skipped"] == 1
    # find the skipped one
    skipped = [r for r in data["results"] if r["status"] == "skipped"]
    assert len(skipped) == 1
    assert skipped[0]["date"] == conflict_date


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


def test_recurring_weeks_too_low():
    r = requests.post(f"{API}/bookings/recurring", json={
        "customer_name": "TEST_X",
        "customer_phone": "+919876543210",
        "start_date": _future_date(201),
        "weeks": 0,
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


def test_recurring_missing_phone():
    r = requests.post(f"{API}/bookings/recurring", json={
        "customer_name": "TEST_Name",
        "customer_phone": "",
        "start_date": _future_date(203),
        "weeks": 2,
        "slot_ids": [1],
        "slots_meta": [{"slot_id": 1, "time": "1", "type": "morning"}],
    })
    assert r.status_code == 400
