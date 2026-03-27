from models.compliance import HumanGateDecision
from models.article import Article
from pipeline.orchestrator import get_pipeline, _save, _run_post_compliance
from rse.engine import update_state
from core.exceptions import InvalidGateDecision


async def process_gate_decision(decision: HumanGateDecision) -> dict:
    if decision.decision not in ("accept", "reject", "modify"):
        raise InvalidGateDecision()

    state = await get_pipeline(decision.pipeline_id)

    if decision.decision == "reject":
        state["status"] = "rejected"
        await _save(state)
        return {"status": "rejected", "pipeline_id": decision.pipeline_id}

    if decision.decision == "modify" and decision.modifications:
        article = Article(**state["article"])
        article.body_long = decision.modifications
        state["article"] = article.model_dump(mode="json")
        await update_state(
            decision.pipeline_id,
            f"human_edit_{decision.gate}",
            {},
            delta_text=decision.modifications[:200]
        )

    if decision.gate == "compliance":
        state = await _run_post_compliance(decision.pipeline_id, state)
    elif decision.gate == "publish_approval":
        state["status"] = "ready_to_publish"
        state["current_step"] = "approved"

    await _save(state)
    return {
        "status": state["status"],
        "pipeline_id": decision.pipeline_id,
        "current_step": state["current_step"],
    }