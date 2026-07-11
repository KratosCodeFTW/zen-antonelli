from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import uuid

class SlotDetail(BaseModel):
    slot_id: int
    time: str
    type: str  # morning or night
    price: int

class BookingCreate(BaseModel):
    customer_name: str
    customer_phone: str
    booking_date: str  # ISO date string
    slots: List[SlotDetail]
    total_amount: int
    advance_paid: int
    special_notes: Optional[str] = ""

class Booking(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    booking_id: str = Field(default_factory=lambda: f"APX{datetime.now().strftime('%Y%m%d')}{str(uuid.uuid4())[:8].upper()}")
    customer_name: str
    customer_phone: str
    booking_date: str
    slots: List[SlotDetail]
    total_amount: int
    advance_paid: int
    remaining_amount: int
    payment_status: str = "pending"  # pending, paid, completed
    special_notes: Optional[str] = ""
    status: str = "confirmed"  # confirmed, cancelled
    is_weekend: bool
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }