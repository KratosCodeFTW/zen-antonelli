from fastapi import APIRouter, HTTPException
from typing import List
import sys
sys.path.append('/app/backend')
from models.contact import Contact, ContactCreate
import os

router = APIRouter(prefix="/contact", tags=["contact"])

def get_db():
    from motor.motor_asyncio import AsyncIOMotorClient
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    return client[os.environ['DB_NAME']]

@router.post("", response_model=Contact)
async def create_contact(contact_input: ContactCreate):
    """Submit a contact form"""
    db = get_db()
    contact = Contact(**contact_input.dict())
    
    # Insert into database
    result = await db.contacts.insert_one(contact.dict())
    
    if not result.inserted_id:
        raise HTTPException(status_code=500, detail="Failed to submit contact form")
    
    return contact

@router.get("", response_model=List[Contact])
async def get_contacts(status: str = None):
    """Get all contact messages (admin only)"""
    db = get_db()
    query = {}
    if status:
        query['status'] = status
    
    contacts = await db.contacts.find(query).sort('created_at', -1).to_list(1000)
    return [Contact(**contact) for contact in contacts]

@router.patch("/{contact_id}/status")
async def update_contact_status(contact_id: str, status: str):
    """Update contact message status"""
    db = get_db()
    result = await db.contacts.update_one(
        {'id': contact_id},
        {'$set': {'status': status}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Contact not found")
    
    return {'message': 'Status updated successfully'}