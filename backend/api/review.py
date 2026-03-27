from fastapi import APIRouter
from models.compliance import HumanGateDecision
from pipeline.human_gate import process_gate_decision

router = APIRouter(prefix="/review", tags=["3. Human Gate"])


@router.post("/", summary="Human gate decision: accept | reject | modify")
async def submit_review(decision: HumanGateDecision):
    """
    ### Gates:
    - `compliance` — after compliance flags reviewed
    - `publish_approval` — final gate before publishing

    ### Decisions:
    - `accept` — pipeline continues as-is
    - `reject` — pipeline stopped permanently
    - `modify` — your text in `modifications` replaces AI body, RSE state delta-updated, pipeline continues

    ### Example body:
    ```json
    {
      "pipeline_id": "uuid-here",
      "gate": "compliance",
      "decision": "accept",
      "reviewer": "editor_name"
    }
    ```
    """
    return await process_gate_decision(decision)