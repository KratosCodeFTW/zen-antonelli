"""Apex Sports Arena backend API tests — bookings, contact, availability."""
import os
import pytest
import requests
from datetime import datetime, timedelta

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL") or "https://zen-antonelli-5.preview.emergentagent.com"
API = f"{BASE_URL.rstrip('/')}/api"

VALID_UTR = "TESTUTR123456"


def _future_date(days_ahead=30, weekend=False):
    d = datetime.utcnow().date() + timedelta(days=days_ahead)
    while (d.weekday() in [5, 6]) != weekend:
        d += timedelta(days=1)
    return d.isoformat()


@pytest.fixture(scope="module")
def created_ids():
    return []


# ---------- Health ----------
def test_root():
    r = requests.get(f"{API}/")
    assert r.status_code == 200
    assert "message" in r.json()


# ---------- Availability ----------
def test_availability_new_date_returns_empty():
    date = _future_date(60)
    r = requests.get(f"{API}/bookings/availability/{date}")
    assert r.status_code == 200
    data = r.json()
    assert data["date"] == date
    assert isinstance(data["unavailable_slots"], list)
    assert data["unavailable_slots"] == []
    assert data["total_bookings"] == 0


# ---------- UTR requirement (new) ----------
def test_create_booking_missing_utr_returns_400():
    payload = {
        "customer_name": "TEST_NoUTR",
        "customer_phone": "+919876543210",
        "booking_date": _future_date(80),
        "slots": [{"slot_id": 110, "time": "10-11", "type": "morning", "price": 700}],
        "total_amount": 700,
        "advance_paid": 210,
    }
    r = requests.post(f"{API}/bookings", json=payload)
    assert r.status_code == 400
    assert "utr" in r.json()["detail"].lower() or "transaction" in r.json()["detail"].lower()


def test_create_booking_short_utr_returns_400():
    payload = {
        "customer_name": "TEST_ShortUTR",
        "customer_phone": "+919876543210",
        "booking_date": _future_date(81),
        "slots": [{"slot_id": 111, "time": "10-11", "type": "morning", "price": 700}],
        "total_amount": 700,
        "advance_paid": 210,
        "utr_number": "12345",  # 5 chars, < 6
    }
    r = requests.post(f"{API}/bookings", json=payload)
    assert r.status_code == 400


# ---------- Booking creation & persistence ----------
def test_create_booking_and_verify(created_ids):
    date = _future_date(45, weekend=False)
    payload = {
        "customer_name": "TEST_John Doe",
        "customer_phone": "+919876543210",
        "booking_date": date,
        "slots": [{"slot_id": 100, "time": "10:00-11:00", "type": "morning", "price": 700}],
        "total_amount": 700,
        "advance_paid": 210,
        "utr_number": VALID_UTR,
        "special_notes": "test"
    }
    r = requests.post(f"{API}/bookings", json=payload)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["booking_id"].startswith("APX")
    assert data["remaining_amount"] == 490
    assert data["is_weekend"] is False
    assert data["status"] == "confirmed"
    assert data["payment_status"] == "pending_verification"
    assert data["whatsapp_sent"] is False
    assert data["utr_number"] == VALID_UTR
    created_ids.append((data["booking_id"], date, 100))

    r2 = requests.get(f"{API}/bookings/{data['booking_id']}")
    assert r2.status_code == 200
    assert r2.json()["customer_name"] == "TEST_John Doe"

    # Availability check — pending_verification slot IS unavailable
    r3 = requests.get(f"{API}/bookings/availability/{date}")
    assert 100 in r3.json()["unavailable_slots"]


def test_duplicate_booking_returns_409(created_ids):
    if not created_ids:
        pytest.skip("Requires created booking")
    _, date, slot_id = created_ids[0]
    payload = {
        "customer_name": "TEST_Dup",
        "customer_phone": "+919876543211",
        "booking_date": date,
        "slots": [{"slot_id": slot_id, "time": "10:00-11:00", "type": "morning", "price": 700}],
        "total_amount": 700,
        "advance_paid": 210,
        "utr_number": VALID_UTR,
    }
    r = requests.post(f"{API}/bookings", json=payload)
    assert r.status_code == 409


def test_weekend_booking_flag():
    date = _future_date(30, weekend=True)
    payload = {
        "customer_name": "TEST_Weekend",
        "customer_phone": "+919876543212",
        "booking_date": date,
        "slots": [{"slot_id": 210, "time": "20:00-21:00", "type": "night", "price": 1000}],
        "total_amount": 1000,
        "advance_paid": 300,
        "utr_number": VALID_UTR,
    }
    r = requests.post(f"{API}/bookings", json=payload)
    assert r.status_code == 200
    assert r.json()["is_weekend"] is True


def test_invalid_name_rejected():
    r = requests.post(f"{API}/bookings", json={
        "customer_name": "A",
        "customer_phone": "+919876543210",
        "booking_date": _future_date(90),
        "slots": [{"slot_id": 999, "time": "1", "type": "morning", "price": 700}],
        "total_amount": 700, "advance_paid": 210,
        "utr_number": VALID_UTR,
    })
    assert r.status_code == 400


def test_invalid_phone_rejected():
    r = requests.post(f"{API}/bookings", json={
        "customer_name": "TEST_Name",
        "customer_phone": "123",
        "booking_date": _future_date(91),
        "slots": [{"slot_id": 998, "time": "1", "type": "morning", "price": 700}],
        "total_amount": 700, "advance_paid": 210,
        "utr_number": VALID_UTR,
    })
    assert r.status_code == 400


def test_empty_slots_rejected():
    r = requests.post(f"{API}/bookings", json={
        "customer_name": "TEST_Name",
        "customer_phone": "+919876543210",
        "booking_date": _future_date(92),
        "slots": [],
        "total_amount": 0, "advance_paid": 0,
        "utr_number": VALID_UTR,
    })
    assert r.status_code == 400


# ---------- Cancellation restores availability ----------
def test_cancel_booking_frees_slot(created_ids):
    if not created_ids:
        pytest.skip("Requires created booking")
    booking_id, date, slot_id = created_ids[0]
    r = requests.delete(f"{API}/bookings/{booking_id}")
    assert r.status_code == 200

    r2 = requests.get(f"{API}/bookings/availability/{date}")
    assert slot_id not in r2.json()["unavailable_slots"]


def test_cancel_nonexistent_booking():
    r = requests.delete(f"{API}/bookings/APX-does-not-exist")
    assert r.status_code == 404


# ---------- Contact ----------
def test_contact_create_success():
    r = requests.post(f"{API}/contact", json={
        "name": "TEST_Contact",
        "phone": "+919876543210",
        "subject": "Testing",
        "message": "This is a test message from backend_test"
    })
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["status"] == "new"
    assert data["name"] == "TEST_Contact"


def test_contact_validation_short_message():
    r = requests.post(f"{API}/contact", json={
        "name": "TEST_Name",
        "phone": "+919876543210",
        "message": "hi"
    })
    assert r.status_code == 400


def test_contact_validation_short_name():
    r = requests.post(f"{API}/contact", json={
        "name": "A",
        "phone": "+919876543210",
        "message": "valid message here"
    })
    assert r.status_code == 400
