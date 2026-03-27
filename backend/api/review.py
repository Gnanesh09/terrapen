from fastapi import APIRouter
from models.compliance import HumanGateDecision
from pipeline.human_gate import process_gate_decision

router = APIRouter(prefix="/review", tags=["3. Human Gate"])

@router.post("/", summary="Human gate: accept | reject | modify")
async def submit_review(decision: HumanGateDecision):
    """
    Gates:
    - gate: 'compliance' → after compliance flags reviewed
    - gate: 'publish_approval' → final approval before publishing

    Decisions:
    - accept → pipeline continues
    - reject → pipeline stopped
    - modify → your text replaces AI output, RSE state updated, pipeline continues
    """
    return await process_gate_decision(decision)
