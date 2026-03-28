from fastapi import APIRouter
from pipeline.orchestrator import get_pipeline, run_compliance_step
from pipeline.rollback import rollback_pipeline
from rse.state_store import get_state
from rse.engine import get_tracker

router = APIRouter(prefix="/pipeline", tags=["2. Pipeline"])


@router.get("/{pipeline_id}")
async def get_status(pipeline_id: str):
    state = await get_pipeline(pipeline_id)
    return state if state else {"error": "Pipeline not found"}


@router.get("/{pipeline_id}/article")
async def get_article(pipeline_id: str):
    state = await get_pipeline(pipeline_id)
    return state.get("article") if state else {"error": "Not found"}


@router.get("/{pipeline_id}/cognition")
async def get_cognition(pipeline_id: str):
    state = await get_state(pipeline_id)
    return state.model_dump(mode="json") if state else {"error": "Not found"}


@router.get("/{pipeline_id}/tokens")
async def get_tokens(pipeline_id: str):
    tracker = await get_tracker(pipeline_id)
    return tracker.summary()


@router.post("/{pipeline_id}/compliance")
async def run_compliance(pipeline_id: str):
    state = await run_compliance_step(pipeline_id)
    return {
        "status": state["status"],
        "current_step": state["current_step"],
        "flags_count": len(state["compliance_report"]["flags"]) if state.get("compliance_report") else 0,
        "compliance_report": state.get("compliance_report"),
        "insight": state.get("insight"),
        "token_summary": state.get("token_summary"),
    }


@router.post("/{pipeline_id}/rollback/{version}")
async def rollback(pipeline_id: str, version: int):
    return await rollback_pipeline(pipeline_id, version)