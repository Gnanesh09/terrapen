from core.database import get_db
from models.cognition import CognitionState, CognitionDelta
from datetime import datetime
import copy

_COL = "cognition_states"


async def save_state(state: CognitionState) -> str:
    db = get_db()
    doc = state.model_dump(mode="json")
    doc["_id"] = state.pipeline_id
    await db[_COL].replace_one({"_id": state.pipeline_id}, doc, upsert=True)
    return state.pipeline_id


async def get_state(pipeline_id: str) -> CognitionState | None:
    db = get_db()
    doc = await db[_COL].find_one({"_id": pipeline_id})
    if not doc:
        return None
    doc.pop("_id", None)
    doc.pop("pipeline_id", None)          # ← THIS is the fix — remove it before unpacking
    return CognitionState(pipeline_id=pipeline_id, **doc)


async def apply_delta(pipeline_id: str, delta: CognitionDelta) -> CognitionState:
    state = await get_state(pipeline_id)
    if not state:
        raise ValueError(f"CognitionState not found: {pipeline_id}")
    checkpoint = {
        "version": state.version,
        "step": delta.step,
        "snapshot": copy.deepcopy(state.model_dump(mode="json"))
    }
    state.checkpoints.append(checkpoint)
    for key, value in delta.delta_content.items():
        if hasattr(state, key) and key not in ("pipeline_id", "version", "checkpoints"):
            setattr(state, key, value)
    state.version += 1
    state.updated_at = datetime.utcnow()
    state.token_count += delta.delta_tokens
    await save_state(state)
    return state


async def rollback_state(pipeline_id: str, to_version: int) -> CognitionState:
    state = await get_state(pipeline_id)
    if not state:
        raise ValueError(f"Pipeline {pipeline_id} not found")
    for cp in reversed(state.checkpoints):
        if cp["version"] == to_version:
            snap = cp["snapshot"]
            snap.pop("_id", None)
            snap.pop("pipeline_id", None)   # ← same fix here too
            rolled = CognitionState(pipeline_id=pipeline_id, **snap)
            await save_state(rolled)
            return rolled
    raise ValueError(f"Checkpoint v{to_version} not found")