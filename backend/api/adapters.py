from fastapi import APIRouter
from models.distribution import CustomEndpoint
from adapters import register_custom_endpoint, get_adapter, BUILT_IN

router = APIRouter(prefix="/adapters", tags=["6. Adapters"])


@router.post("/", summary="Register any custom publish endpoint")
async def register(endpoint: CustomEndpoint):
    """
    ### Register any CMS, webhook, or API as a publish target.

    ### Payload template placeholders:
    `{{title}}`, `{{body}}`, `{{summary}}`, `{{tags}}`, `{{author}}`, `{{language}}`, `{{category}}`

    ### Example:
    ```json
    {
      "name": "my_website",
      "url": "https://mysite.com/api/articles",
      "method": "POST",
      "headers": {"X-API-Key": "secret123"},
      "auth_type": "api_key",
      "auth_value": "secret123",
      "payload_template": {
        "articleTitle": "{{title}}",
        "articleBody": "{{body}}",
        "metaTags": "{{tags}}"
      }
    }
    ```
    """
    await register_custom_endpoint(endpoint)
    return {
        "message": f"Adapter '{endpoint.name}' registered successfully",
        "channel": endpoint.name,
        "use_in_publish": f"Add '{endpoint.name}' to channels array in POST /publish",
    }


@router.get("/", summary="List all available adapters")
async def list_adapters():
    return {
        "built_in": list(BUILT_IN.keys()),
        "custom": "Query MongoDB custom_endpoints collection for user-registered adapters",
    }


@router.get("/{channel}", summary="Check adapter availability")
async def check_adapter(channel: str):
    adapter = await get_adapter(channel)
    return {
        "channel": channel,
        "available": adapter is not None,
        "type": "built-in" if channel in BUILT_IN else "custom",
    }