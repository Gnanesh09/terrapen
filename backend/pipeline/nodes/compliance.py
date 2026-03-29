from langgraph.types import interrupt
from pipeline.state import PipelineState, AgentEvent
from datetime import datetime, timezone
from governance.brand_monitor import brand_monitor


def _event(agent, status, message):
    return AgentEvent(
        agent=agent, status=status, message=message,
        timestamp=datetime.now(timezone.utc).isoformat()
    )


async def compliance_node(state: PipelineState) -> dict:
    article = state["article"]
    events  = [_event("compliance", "running", "Running brand & compliance checks...")]

    flags = brand_monitor.scan(
        article.get("body_long", ""),
        state["pipeline_id"]
    )

    if flags:
        flag_summary = ", ".join([f.reason for f in flags])
        events.append(_event("compliance", "interrupted",
                             f"⚠️ {len(flags)} flag(s) found — awaiting review"))

        # ← HUMAN IN THE LOOP GATE 2
        human_decision = interrupt({
            "gate":    "compliance_review",
            "flags":   [f.model_dump(mode="json") for f in flags],
            "article": article,
            "message": f"Compliance found {len(flags)} issue(s). Override or reject?"
        })

        if isinstance(human_decision, dict) and human_decision.get("action") == "reject":
            return {
                "events": events + [_event("compliance", "done", "❌ Rejected by reviewer")],
                "status": "failed",
                "current_step": "compliance"
            }

    events.append(_event("compliance", "done", "Compliance passed ✅"))

    return {
        "events":             events,
        "compliance_approved": True,
        "current_step":       "completed",
        "status":             "completed"
    }