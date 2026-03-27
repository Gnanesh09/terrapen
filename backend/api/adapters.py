from fastapi import APIRouter
from models.distribution import CustomEndpoint
from adapters import register_custom_endpoint, get_adapter, BUILT_IN

router = APIRouter(prefix="/adapters", tags=["6. Adapters"])

@router.post("/", summary="Register a custom publish endpoint (any CMS, webhook, API)")
async def register(endpoint: CustomEndpoint):
    """
    payload_template supports {{placeholders}}:
    {{title}}, {{body}}, {{summary}}, {{tags}}, {{author}}, {{language}}

    Example:
    {
      "name": "my_cms",
      "url": "https://mycms.com/api/post",
      "headers": {"Authorization": "Bearer token123"},
      "payload_template": {"articleTitle": "{{title}}", "content": "{{body}}"}
    }
    """
    await register_custom_endpoint(endpoint)
    return {"message": f"Adapter '{endpoint.name}' registered", "channel": endpoint.name}

@router.get("/", summary="List all available adapters")
async def list_adapters():
    return {"built_in": list(BUILT_IN.keys()), "note": "Custom adapters stored in MongoDB"}

@router.get("/{channel}", summary="Check if adapter exists for a channel")
async def check(channel: str):
    adapter = await get_adapter(channel)
    return {"channel": channel, "available": adapter is not None,
            "type": "built-in" if channel in BUILT_IN else "custom"}
