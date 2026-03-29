from typing import TypedDict, Optional, Annotated
from datetime import datetime
import operator


class AgentEvent(TypedDict):
    agent: str
    status: str        # "running" | "done" | "waiting" | "interrupted"
    message: str
    timestamp: str


class PipelineState(TypedDict):
    # Core identifiers
    pipeline_id:        str
    topic:              str
    category:           str
    language:           str
    target_languages:   list[str]

    # User steering — injected mid-run
    user_injections:    Annotated[list[str], operator.add]

    # Agent outputs
    research_data:      Optional[str]
    article:            Optional[dict]
    translated:         Optional[dict]
    compliance_result:  Optional[dict]

    # Live event log — append-only
    events:             Annotated[list[AgentEvent], operator.add]

    # Gate flags — set by human approval
    writer_approved:    bool
    compliance_approved: bool

    # Meta
    status:             str   # "running" | "interrupted" | "completed" | "failed"
    current_step:       str
    created_at:         str
    updated_at:         str