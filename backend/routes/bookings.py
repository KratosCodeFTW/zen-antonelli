from fastapi import APIRouter, HTTPException
from typing import List, Optional
from datetime import datetime
import sys
sys.path.append('/app/backend')
from models.booking import Booking, BookingCreate
import os

router = APIRouter(prefix="/bookings", tags=["bookings"])

def get_db():
    from motor.motor_asyncio import AsyncIOMotorClient
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    return client[os.environ['DB_NAME']]

@router.post("", response_model=Booking)
async def create_booking(booking_input: BookingCreate):
    """Create a new booking"""
    db = get_db()
    
    # Parse date and check if weekend
    booking_date = datetime.fromisoformat(booking_input.booking_date)
    is_weekend = booking_date.weekday() in [5, 6]  # Saturday = 5, Sunday = 6
    
    # Calculate remaining amount
    remaining_amount = booking_input.total_amount - booking_input.advance_paid
    
    # Create booking object
    booking_dict = booking_input.dict()
    booking_dict['remaining_amount'] = remaining_amount
    booking_dict['is_weekend'] = is_weekend
    
    booking = Booking(**booking_dict)
    
    # Insert into database
    result = await db.bookings.insert_one(booking.dict())
    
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
    return [Booking(**booking) for booking in bookings]

@router.get("/availability/{date}")
async def get_availability(date: str):
    """Get available slots for a specific date"""
    db = get_db()
    
    # Get all bookings for this date
    bookings = await db.bookings.find({
        'booking_date': date,
        'status': 'confirmed'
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
    
    return Booking(**booking)

@router.delete("/{booking_id}")
async def cancel_booking(booking_id: str):
    """Cancel a booking"""
    db = get_db()
    result = await db.bookings.update_one(
        {'booking_id': booking_id},
        {'$set': {
            'status': 'cancelled',
            'updated_at': datetime.utcnow()
        }}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    return {'message': 'Booking cancelled successfully', 'booking_id': booking_id}