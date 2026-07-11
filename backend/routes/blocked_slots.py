from fastapi import APIRouter, HTTPException
from typing import List
import sys
sys.path.append('/app/backend')
from models.blocked_slot import BlockedSlot, BlockedSlotCreate
import os

router = APIRouter(prefix="/blocked-slots", tags=["blocked-slots"])

def get_db():
    from motor.motor_asyncio import AsyncIOMotorClient
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    return client[os.environ['DB_NAME']]

@router.post("", response_model=BlockedSlot)
async def create_blocked_slots(blocked_input: BlockedSlotCreate):
    """Block slots for maintenance (admin only)"""
    db = get_db()
    
    # Check if already exists for this date
    existing = await db.blocked_slots.find_one({'date': blocked_input.date})
    
    if existing:
        # Update existing
        result = await db.blocked_slots.update_one(
            {'date': blocked_input.date},
            {'$set': {'slot_ids': blocked_input.slot_ids, 'reason': blocked_input.reason}}
        )
        return BlockedSlot(**existing)
    else:
        # Create new
        blocked = BlockedSlot(**blocked_input.dict())
        result = await db.blocked_slots.insert_one(blocked.dict())
        return blocked

@router.get("/{date}")
async def get_blocked_slots(date: str):
    """Get blocked slots for a specific date"""
    db = get_db()
    blocked = await db.blocked_slots.find_one({'date': date})
    
    if not blocked:
        return {'date': date, 'slot_ids': []}
    
    return {'date': date, 'slot_ids': blocked['slot_ids'], 'reason': blocked.get('reason', '')}

@router.delete("/{date}")
async def delete_blocked_slots(date: str):
    """Remove blocked slots for a date"""
    db = get_db()
    result = await db.blocked_slots.delete_one({'date': date})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="No blocked slots found for this date")
    
    return {'message': 'Blocked slots removed successfully'}