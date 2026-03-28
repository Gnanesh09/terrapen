from fastapi import APIRouter
from models.brief import ContentBriefInput
from pipeline.orchestrator import create_pipeline, run_draft_step

router = APIRouter(prefix="/brief", tags=["1. Brief"])


@router.post("/")
async def submit_brief(brief: ContentBriefInput):
    pipeline_id = await create_pipeline(brief)
    state = await run_draft_step(pipeline_id)
    return {
        "pipeline_id": pipeline_id,
        "status": state["status"],
        "current_step": state["current_step"],
        "headline": state["article"]["headline"] if state.get("article") else None,
        "error": state.get("error"),
        "next_step": f"POST /pipeline/{pipeline_id}/compliance",
    }