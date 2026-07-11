from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
import uuid

class ContactCreate(BaseModel):
    name: str
    phone: str
    subject: Optional[str] = ""
    message: str

class Contact(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    subject: Optional[str] = ""
    message: str
    status: str = "new"  # new, read, responded
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }