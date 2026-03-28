from fastapi import APIRouter
from models.distribution import CustomEndpoint
from adapters import register_custom_endpoint, get_adapter, BUILT_IN

router = APIRouter(prefix="/adapters", tags=["6. Adapters"])


@router.post("/")
async def register(endpoint: CustomEndpoint):
    await register_custom_endpoint(endpoint)
    return {"message": f"Adapter '{endpoint.name}' registered", "channel": endpoint.name}


@router.get("/")
async def list_adapters():
    return {"built_in": list(BUILT_IN.keys())}


@router.get("/{channel}")
async def check_adapter(channel: str):
    adapter = await get_adapter(channel)
    return {"channel": channel, "available": adapter is not None,
            "type": "built-in" if channel in BUILT_IN else "custom"}