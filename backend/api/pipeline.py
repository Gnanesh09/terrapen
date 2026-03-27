from fastapi import APIRouter
from pipeline.orchestrator import get_pipeline, run_compliance_step
from pipeline.rollback import rollback_pipeline
from rse.state_store import get_state
from rse.engine import get_tracker

router = APIRouter(prefix="/pipeline", tags=["2. Pipeline"])


@router.get("/{pipeline_id}", summary="Get full pipeline state")
async def get_status(pipeline_id: str):
    state = await get_pipeline(pipeline_id)
    return state if state else {"error": "Pipeline not found"}


@router.get("/{pipeline_id}/article", summary="Get generated article only")
async def get_article(pipeline_id: str):
    state = await get_pipeline(pipeline_id)
    if not state:
        return {"error": "Not found"}
    return state.get("article")


@router.get("/{pipeline_id}/cognition", summary="Get RSE CognitionState")
async def get_cognition(pipeline_id: str):
    state = await get_state(pipeline_id)
    return state.model_dump(mode="json") if state else {"error": "Not found"}


@router.get("/{pipeline_id}/tokens", summary="Token savings: baseline vs RSE")
async def get_tokens(pipeline_id: str):
    tracker = await get_tracker(pipeline_id)
    return tracker.summary()


@router.post("/{pipeline_id}/compliance", summary="Run compliance check")
async def run_compliance(pipeline_id: str):
    """
    Runs ComplianceAgent on the draft.
    - If clean: auto-runs Localization + Analytics, status = awaiting_publish_approval
    - If flags: status = awaiting_human, call POST /review to proceed
    """
    state = await run_compliance_step(pipeline_id)
    return {
        "status": state["status"],
        "current_step": state["current_step"],
        "flags_count": len(state["compliance_report"]["flags"]) if state.get("compliance_report") else 0,
        "compliance_report": state.get("compliance_report"),
        "insight": state.get("insight"),
        "token_summary": state.get("token_summary"),
        "next_step": "POST /review (if flags) OR POST /publish (if clean)",
    }


@router.post("/{pipeline_id}/rollback/{version}", summary="Rollback to version N")
async def rollback(pipeline_id: str, version: int):
    return await rollback_pipeline(pipeline_id, version)