from fastapi import APIRouter
from pipeline.orchestrator import get_pipeline

router = APIRouter(prefix="/analytics", tags=["5. Analytics"])


@router.get("/{pipeline_id}")
async def get_analytics(pipeline_id: str):
    state = await get_pipeline(pipeline_id)
    if not state:
        return {"error": "Pipeline not found"}
    return {"insight": state.get("insight"), "token_summary": state.get("token_summary")}