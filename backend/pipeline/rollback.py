from rse.state_store import rollback_state
from pipeline.orchestrator import get_pipeline, _save


async def rollback_pipeline(pipeline_id: str, to_version: int) -> dict:
    state = await get_pipeline(pipeline_id)
    rolled = await rollback_state(pipeline_id, to_version)
    state["status"] = "running"
    state["current_step"] = f"rolled_back_to_v{to_version}"
    state["error"] = None
    await _save(state)
    return {
        "pipeline_id": pipeline_id,
        "rolled_back_to_version": to_version,
        "cognition_version": rolled.version,
    }