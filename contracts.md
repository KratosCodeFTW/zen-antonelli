# API Contracts - Apex Sports Arena Backend

## Overview
Backend implementation for sports facility booking system with MongoDB database.

## Database Models

### 1. Booking Model
```python
{
    _id: ObjectId,
    booking_id: String (unique),
    customer_name: String,
    customer_phone: String,
    booking_date: Date,
    slots: Array[{
        slot_id: Number,
        time: String,
        type: String (morning/night),
        price: Number
    }],
    total_amount: Number,
    advance_paid: Number,
    remaining_amount: Number,
    payment_status: String (pending/paid/completed),
    special_notes: String,
    status: String (confirmed/cancelled),
    is_weekend: Boolean,
    created_at: DateTime,
    updated_at: DateTime
}
```

### 2. Contact Model
```python
{
    _id: ObjectId,
    name: String,
    phone: String,
    subject: String,
    message: String,
    status: String (new/read/responded),
    created_at: DateTime
}
```

### 3. BlockedSlots Model (for admin)
```python
{
    _id: ObjectId,
    date: Date,
    slot_ids: Array[Number],
    reason: String,
    created_at: DateTime
}
```

## API Endpoints

### Bookings

**POST /api/bookings**
- Create new booking
- Request Body:
```json
{
    "customer_name": "string",
    "customer_phone": "string",
    "booking_date": "2026-06-25",
    "slots": [
        {
            "slot_id": 15,
            "time": "07:00 AM - 08:00 AM",
            "type": "morning",
            "price": 700
        }
    ],
    "total_amount": 700,
    "advance_paid": 210,
    "special_notes": "string"
}
```
- Response: Booking object with booking_id

**GET /api/bookings**
- Get all bookings (for admin)
- Query params: date (optional), status (optional)
- Response: Array of bookings

**GET /api/bookings/{booking_id}**
- Get specific booking
- Response: Booking object

**GET /api/bookings/availability/{date}**
- Get available slots for a date
- Response: Array of available slot IDs

**DELETE /api/bookings/{booking_id}**
- Cancel booking
- Response: Success message

### Contact

**POST /api/contact**
- Submit contact form
- Request Body:
```json
{
    "name": "string",
    "phone": "string",
    "subject": "string",
    "message": "string"
}
```
- Response: Success message

**GET /api/contact**
- Get all contact messages (admin only)
- Response: Array of contact messages

### Blocked Slots

**POST /api/blocked-slots**
- Block slots for maintenance (admin only)
- Request Body:
```json
{
    "date": "2026-06-25",
    "slot_ids": [1, 2, 3],
    "reason": "Maintenance"
}
```

**GET /api/blocked-slots/{date}**
- Get blocked slots for a date
- Response: Array of slot IDs

## Mock Data Currently in Frontend

Located in `/app/frontend/src/mock.js`:
- timeSlots array (24 slots)
- testimonials
- stats
- galleryImages

## Frontend Integration Steps

1. Replace mock booking submission with API call to POST /api/bookings
2. Fetch availability from GET /api/bookings/availability/{date} before showing slots
3. Replace mock contact form with API call to POST /api/contact
4. Mark booked slots as unavailable based on API response

## Backend Implementation Priority

1. ✅ Create MongoDB models
2. ✅ Implement booking endpoints
3. ✅ Implement availability check
4. ✅ Implement contact form endpoint
5. ✅ Add CORS headers
6. ✅ Test with frontend

## Notes

- All prices calculated based on weekday/weekend logic
- Morning slots: 7am-5pm
- Night slots: 5pm-7am
- 30% advance payment required
- Mock payment with QR code (UPI: bharathuvaraj85@okicici)
