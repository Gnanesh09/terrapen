from fastapi import APIRouter
from models.compliance import HumanGateDecision
from pipeline.human_gate import process_gate_decision

router = APIRouter(prefix="/review", tags=["3. Human Gate"])


@router.post("/")
async def submit_review(decision: HumanGateDecision):
    return await process_gate_decision(decision)