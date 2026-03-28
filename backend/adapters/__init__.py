from adapters.wordpress_adapter import WordPressAdapter
from adapters.whatsapp_adapter import WhatsAppAdapter
from adapters.twitter_adapter import TwitterAdapter
from adapters.email_adapter import EmailAdapter
from adapters.custom_adapter import CustomAdapter
from adapters.base_adapter import BaseAdapter
from models.distribution import CustomEndpoint
from core.database import get_db

BUILT_IN: dict[str, BaseAdapter] = {
    "wordpress": WordPressAdapter(),
    "whatsapp": WhatsAppAdapter(),
    "twitter": TwitterAdapter(),
    "email": EmailAdapter(),
}


async def get_adapter(channel: str) -> BaseAdapter | None:
    if channel in BUILT_IN:
        return BUILT_IN[channel]
    db = get_db()
    doc = await db["custom_endpoints"].find_one({"name": channel})
    if doc:
        doc.pop("_id", None)
        return CustomAdapter(CustomEndpoint(**doc))
    return None


async def register_custom_endpoint(ep: CustomEndpoint):
    db = get_db()
    doc = ep.model_dump(mode="json")
    doc["_id"] = ep.name
    await db["custom_endpoints"].replace_one({"_id": ep.name}, doc, upsert=True)