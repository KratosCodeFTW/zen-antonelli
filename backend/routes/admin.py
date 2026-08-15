"""Admin-protected routes for managing bookings."""
from fastapi import APIRouter, HTTPException, Request, Depends
from typing import Optional, List
from datetime import datetime, timezone
import sys
sys.path.append('/app/backend')
from database import get_db
from routes.auth import get_current_user

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/bookings")
async def admin_list_bookings(
    request: Request,
    date: Optional[str] = None,
    status: Optional[str] = None,
    payment_status: Optional[str] = None,
):
    """List all bookings (admin only)."""
    await get_current_user(request)  # auth check
    db = get_db()
    query = {}
    if date:
        query['booking_date'] = date
    if status:
        query['status'] = status
    if payment_status:
        query['payment_status'] = payment_status

    docs = await db.bookings.find(query, {'_id': 0}).sort('created_at', -1).to_list(1000)
    return docs


@router.patch("/bookings/{booking_id}/payment")
async def admin_update_payment_status(booking_id: str, payment_status: str, request: Request):
    """Update payment status: pending / paid / completed / refunded."""
    await get_current_user(request)
    if payment_status not in ['pending', 'paid', 'completed', 'refunded']:
        raise HTTPException(status_code=400, detail="Invalid payment status")
    db = get_db()
    result = await db.bookings.update_one(
        {'booking_id': booking_id},
        {'$set': {
            'payment_status': payment_status,
            'updated_at': datetime.now(timezone.utc).isoformat(),
        }}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Booking not found")
    return {'message': 'Payment status updated', 'booking_id': booking_id, 'payment_status': payment_status}


@router.patch("/bookings/{booking_id}/cancel")
async def admin_cancel_booking(booking_id: str, request: Request):
    """Cancel a booking (admin)."""
    await get_current_user(request)
    db = get_db()
    result = await db.bookings.update_one(
        {'booking_id': booking_id, 'status': {'$ne': 'cancelled'}},
        {'$set': {
            'status': 'cancelled',
            'updated_at': datetime.now(timezone.utc).isoformat(),
        }}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Booking not found or already cancelled")
    return {'message': 'Booking cancelled', 'booking_id': booking_id}


@router.get("/stats")
async def admin_stats(request: Request):
    """Dashboard statistics."""
    await get_current_user(request)
    db = get_db()
    today = datetime.now(timezone.utc).strftime('%Y-%m-%d')

    total = await db.bookings.count_documents({'status': 'confirmed'})
    today_bookings = await db.bookings.count_documents({
        'booking_date': today,
        'status': 'confirmed'
    })
    pending_payments = await db.bookings.count_documents({
        'payment_status': 'pending',
        'status': 'confirmed'
    })
    contacts = await db.contacts.count_documents({})

    # Today revenue
    pipeline = [
        {'$match': {'booking_date': today, 'status': 'confirmed'}},
        {'$group': {'_id': None, 'total': {'$sum': '$total_amount'}, 'paid': {'$sum': '$advance_paid'}}},
    ]
    revenue_docs = await db.bookings.aggregate(pipeline).to_list(1)
    today_revenue = revenue_docs[0]['total'] if revenue_docs else 0
    today_paid = revenue_docs[0]['paid'] if revenue_docs else 0

    return {
        'total_bookings': total,
        'today_bookings': today_bookings,
        'today_revenue': today_revenue,
        'today_paid': today_paid,
        'pending_payments': pending_payments,
        'total_contacts': contacts,
    }


@router.get("/contacts")
async def admin_list_contacts(request: Request):
    """List all contact messages."""
    await get_current_user(request)
    db = get_db()
    docs = await db.contacts.find({}, {'_id': 0}).sort('created_at', -1).to_list(1000)
    return docs
