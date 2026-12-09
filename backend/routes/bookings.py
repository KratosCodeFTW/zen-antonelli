from fastapi import APIRouter, HTTPException
from typing import List, Optional
from datetime import datetime
import sys
sys.path.append('/app/backend')
from models.booking import Booking, BookingCreate
import os

router = APIRouter(prefix="/bookings", tags=["bookings"])

from database import get_db

def serialize_booking(booking_dict):
    """Convert datetime fields to ISO strings for MongoDB storage"""
    if isinstance(booking_dict.get('created_at'), datetime):
        booking_dict['created_at'] = booking_dict['created_at'].isoformat()
    if isinstance(booking_dict.get('updated_at'), datetime):
        booking_dict['updated_at'] = booking_dict['updated_at'].isoformat()
    return booking_dict

def deserialize_booking(doc):
    """Convert MongoDB doc to Booking model, removing _id and parsing dates"""
    if '_id' in doc:
        del doc['_id']
    if isinstance(doc.get('created_at'), str):
        doc['created_at'] = datetime.fromisoformat(doc['created_at'])
    if isinstance(doc.get('updated_at'), str):
        doc['updated_at'] = datetime.fromisoformat(doc['updated_at'])
    return doc

@router.post("", response_model=Booking)
async def create_booking(booking_input: BookingCreate):
    """Create a new booking with duplicate slot prevention"""
    db = get_db()
    
    # Parse date and check if weekend
    booking_date = datetime.fromisoformat(booking_input.booking_date)
    is_weekend = booking_date.weekday() in [5, 6]  # Saturday = 5, Sunday = 6
    
    # Validate slots are not empty
    if not booking_input.slots or len(booking_input.slots) == 0:
        raise HTTPException(status_code=400, detail="At least one slot must be selected")
    
    # Check for duplicate slots (concurrency safety)
    # Any confirmed booking (regardless of payment_status) reserves the slot,
    # EXCEPT rejected ones (admin rejected the payment → slot is free)
    existing_bookings = await db.bookings.find({
        'booking_date': booking_input.booking_date,
        'status': 'confirmed',
        'payment_status': {'$ne': 'rejected'},
    }).to_list(1000)
    
    # Collect already booked slot IDs
    already_booked = set()
    for booking in existing_bookings:
        for slot in booking['slots']:
            already_booked.add(slot['slot_id'])
    
    # Check if any requested slot is already booked
    requested_slot_ids = [s.slot_id for s in booking_input.slots]
    conflicts = [sid for sid in requested_slot_ids if sid in already_booked]
    
    if conflicts:
        raise HTTPException(
            status_code=409,
            detail=f"Slots already booked: {conflicts}. Please refresh and select different slots."
        )
    
    # Check blocked slots
    blocked = await db.blocked_slots.find_one({'date': booking_input.booking_date})
    if blocked:
        blocked_ids = blocked.get('slot_ids', [])
        conflicts = [sid for sid in requested_slot_ids if sid in blocked_ids]
        if conflicts:
            raise HTTPException(
                status_code=409,
                detail=f"Slots not available: {conflicts}"
            )
    
    # Validate phone number
    if not booking_input.customer_phone or len(booking_input.customer_phone) < 10:
        raise HTTPException(status_code=400, detail="Valid phone number is required")
    
    # Validate name
    if not booking_input.customer_name or len(booking_input.customer_name.strip()) < 2:
        raise HTTPException(status_code=400, detail="Valid customer name is required")
    
    # Require UTR (transaction ID) for payment verification
    if not booking_input.utr_number or len(booking_input.utr_number.strip()) < 6:
        raise HTTPException(status_code=400, detail="UPI transaction ID (UTR) is required — at least 6 characters")
    
    # Calculate remaining amount
    remaining_amount = booking_input.total_amount - booking_input.advance_paid
    
    # Create booking object
    booking_dict = booking_input.dict()
    booking_dict['remaining_amount'] = remaining_amount
    booking_dict['is_weekend'] = is_weekend
    
    booking = Booking(**booking_dict)
    
    # Insert into database - serialize datetime
    doc = serialize_booking(booking.dict())
    result = await db.bookings.insert_one(doc)
    
    if not result.inserted_id:
        raise HTTPException(status_code=500, detail="Failed to create booking")
    
    return booking

@router.get("", response_model=List[Booking])
async def get_bookings(date: Optional[str] = None, status: Optional[str] = None):
    """Get all bookings with optional filters"""
    db = get_db()
    query = {}
    
    if date:
        query['booking_date'] = date
    
    if status:
        query['status'] = status
    
    bookings = await db.bookings.find(query).to_list(1000)
    return [Booking(**deserialize_booking(booking)) for booking in bookings]

@router.get("/availability/{date}")
async def get_availability(date: str):
    """Get available slots for a specific date. Active (non-rejected) bookings reserve slots."""
    db = get_db()
    
    # Get all active bookings for this date (confirmed status, not rejected payment)
    bookings = await db.bookings.find({
        'booking_date': date,
        'status': 'confirmed',
        'payment_status': {'$ne': 'rejected'},
    }).to_list(1000)
    
    # Get blocked slots
    blocked = await db.blocked_slots.find_one({'date': date})
    blocked_slot_ids = blocked['slot_ids'] if blocked else []
    
    # Collect booked slot IDs
    booked_slot_ids = []
    for booking in bookings:
        for slot in booking['slots']:
            booked_slot_ids.append(slot['slot_id'])
    
    # Combine blocked and booked
    unavailable_slots = list(set(booked_slot_ids + blocked_slot_ids))
    
    return {
        'date': date,
        'unavailable_slots': unavailable_slots,
        'total_bookings': len(bookings)
    }

@router.get("/{booking_id}", response_model=Booking)
async def get_booking(booking_id: str):
    """Get a specific booking by ID"""
    db = get_db()
    booking = await db.bookings.find_one({'booking_id': booking_id})
    
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    return Booking(**deserialize_booking(booking))

@router.delete("/{booking_id}")
async def cancel_booking(booking_id: str):
    """Cancel a booking - makes slots available again"""
    db = get_db()
    result = await db.bookings.update_one(
        {'booking_id': booking_id},
        {'$set': {
            'status': 'cancelled',
            'updated_at': datetime.utcnow().isoformat()
        }}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    return {'message': 'Booking cancelled successfully. Slots are now available.', 'booking_id': booking_id}


from pydantic import BaseModel
from typing import List as _List

class RecurringBookingCreate(BaseModel):
    customer_name: str
    customer_phone: str
    start_date: str          # ISO date
    weeks: int               # number of weeks (max 4)
    slot_ids: _List[int]     # slot IDs to repeat weekly
    slots_meta: _List[dict]  # [{slot_id, time, type}] to price correctly
    utr_number: Optional[str] = ""
    payment_screenshot_path: Optional[str] = ""
    special_notes: Optional[str] = ""


def _get_price(slot_type: str, is_weekend: bool) -> int:
    if slot_type == 'morning':
        return 800 if is_weekend else 700
    return 1000 if is_weekend else 900


@router.post("/recurring")
async def create_recurring_booking(payload: RecurringBookingCreate):
    """
    Book the same slot(s) every week for N weeks. Skips weeks where any slot is already booked.
    Returns per-week results.
    """
    db = get_db()

    if payload.weeks < 1 or payload.weeks > 4:
        raise HTTPException(status_code=400, detail="Weeks must be between 1 and 4")
    if not payload.slot_ids:
        raise HTTPException(status_code=400, detail="At least one slot must be selected")
    if not payload.customer_name or len(payload.customer_name.strip()) < 2:
        raise HTTPException(status_code=400, detail="Valid customer name is required")
    if not payload.customer_phone or len(payload.customer_phone) < 10:
        raise HTTPException(status_code=400, detail="Valid phone number is required")

    from datetime import timedelta
    start = datetime.fromisoformat(payload.start_date)
    slot_type_map = {s['slot_id']: s['type'] for s in payload.slots_meta}
    slot_time_map = {s['slot_id']: s['time'] for s in payload.slots_meta}

    results = []
    for w in range(payload.weeks):
        this_date = start + timedelta(weeks=w)
        date_str = this_date.strftime('%Y-%m-%d')
        is_weekend = this_date.weekday() in [5, 6]

        # Check availability
        existing = await db.bookings.find({
            'booking_date': date_str,
            'status': 'confirmed',
            'payment_status': {'$ne': 'rejected'},
        }).to_list(1000)
        taken = set()
        for b in existing:
            for s in b['slots']:
                taken.add(s['slot_id'])
        blocked = await db.blocked_slots.find_one({'date': date_str})
        if blocked:
            for sid in blocked.get('slot_ids', []):
                taken.add(sid)

        conflicts = [sid for sid in payload.slot_ids if sid in taken]
        if conflicts:
            results.append({
                'week': w + 1,
                'date': date_str,
                'status': 'skipped',
                'reason': f'Slots {conflicts} already booked'
            })
            continue

        # Build slots with correct pricing
        slots = []
        total_amount = 0
        for sid in payload.slot_ids:
            slot_type = slot_type_map.get(sid, 'morning')
            price = _get_price(slot_type, is_weekend)
            slots.append({
                'slot_id': sid,
                'time': slot_time_map.get(sid, ''),
                'type': slot_type,
                'price': price,
            })
            total_amount += price

        advance_paid = round(total_amount * 0.3)
        booking = Booking(
            customer_name=payload.customer_name,
            customer_phone=payload.customer_phone,
            booking_date=date_str,
            slots=slots,
            total_amount=total_amount,
            advance_paid=advance_paid,
            remaining_amount=total_amount - advance_paid,
            utr_number=payload.utr_number or "",
            payment_screenshot_path=payload.payment_screenshot_path or "",
            special_notes=payload.special_notes,
            is_weekend=is_weekend,
        )
        doc = serialize_booking(booking.dict())
        await db.bookings.insert_one(doc)
        results.append({
            'week': w + 1,
            'date': date_str,
            'status': 'confirmed',
            'booking_id': booking.booking_id,
            'total_amount': total_amount,
            'advance_paid': advance_paid,
        })

    confirmed_count = sum(1 for r in results if r['status'] == 'confirmed')
    total_advance = sum(r.get('advance_paid', 0) for r in results if r['status'] == 'confirmed')

    return {
        'total_weeks': payload.weeks,
        'confirmed': confirmed_count,
        'skipped': payload.weeks - confirmed_count,
        'total_advance_due': total_advance,
        'results': results,
    }
