"""Shared database client to avoid connection leaks."""
from motor.motor_asyncio import AsyncIOMotorClient
import os

# Single shared client
_client = None
_db = None

def get_db():
    """Get the shared MongoDB database instance."""
    global _client, _db
    if _client is None:
        mongo_url = os.environ['MONGO_URL']
        _client = AsyncIOMotorClient(mongo_url)
        _db = _client[os.environ['DB_NAME']]
    return _db

def close_db():
    """Close the MongoDB client."""
    global _client, _db
    if _client is not None:
        _client.close()
        _client = None
        _db = None
