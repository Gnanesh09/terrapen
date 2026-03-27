from motor.motor_asyncio import AsyncIOMotorClient
from core.config import get_settings

settings = get_settings()
_client: AsyncIOMotorClient = None


async def connect_db():
    global _client
    _client = AsyncIOMotorClient(settings.mongodb_url)
    # Verify connection
    await _client.admin.command("ping")
    print("✅ MongoDB Atlas connected")


async def close_db():
    global _client
    if _client:
        _client.close()
        print("🔌 MongoDB disconnected")


def get_db():
    return _client[settings.mongodb_db]
