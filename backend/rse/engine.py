from rse.extractor import extract_cognition_state
from rse.state_store import save_state, get_state, apply_delta
from rse.token_tracker import TokenTracker
from models.cognition import CognitionState, CognitionDelta
from models.brief import ContentBriefInput

_trackers: dict[str, TokenTracker] = {}


async def initialize_pipeline(pipeline_id: str, brief: ContentBriefInput) -> CognitionState:
    brief_text = (
        f"Topic: {brief.topic}\n"
        f"Tone: {brief.tone}\n"
        f"Audience: {brief.audience}\n"
        f"Word Count: {brief.word_count}\n"
        f"Compliance Domain: {brief.compliance_domain}\n"
        f"Category: {brief.category}\n"
        f"Custom Instructions: {brief.custom_instructions or 'None'}\n"
        f"Raw Data: {'Provided' if brief.raw_data else 'None'}"
    )
    state = await extract_cognition_state(brief_text, pipeline_id, brief.channels, brief.languages)
    await save_state(state)
    tracker = TokenTracker(pipeline_id)
    tracker.record_rse("extraction", brief_text)
    tracker.record_baseline("extraction", brief_text * 3)
    _trackers[pipeline_id] = tracker
    return state


async def get_tracker(pipeline_id: str) -> TokenTracker:
    if pipeline_id not in _trackers:
        _trackers[pipeline_id] = TokenTracker(pipeline_id)
    return _trackers[pipeline_id]


async def update_state(
    pipeline_id: str,
    step: str,
    delta_content: dict,
    delta_text: str = "",
) -> CognitionState:
    tracker = await get_tracker(pipeline_id)
    tracker.record_rse(step, delta_text)
    tracker.record_baseline(step, delta_text * 4)
    delta = CognitionDelta(
        pipeline_id=pipeline_id,
        step=step,
        delta_content=delta_content,
        delta_tokens=tracker.rse_tokens.get(step, 0),
    )
    return await apply_delta(pipeline_id, delta)