from fastapi import APIRouter
from models.brief import ContentBriefInput
from pipeline.orchestrator import create_pipeline, run_draft_step

router = APIRouter(prefix="/brief", tags=["1. Brief"])


@router.post("/", summary="Submit content brief. RSE extracts state. Draft Agent runs.")
async def submit_brief(brief: ContentBriefInput):
    """
    ### What happens:
    1. RSE extracts CognitionState from your brief (ONCE, never repeated)
    2. Draft Agent writes the full article using RSE context + delta only
    3. Returns pipeline_id — use this for all next calls

    ### Next step: `POST /pipeline/{pipeline_id}/compliance`
    """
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