from pydantic import BaseModel, Field
from typing import List, Dict, Any
from datetime import datetime


class CognitionState(BaseModel):
    """
    RSE Stable Reasoning State.
    Extracted ONCE from the brief. All agents receive deltas on top of this.
    Never re-sent in full — only the delta goes to each agent.
    """
    pipeline_id: str
    goal: str
    constraints: List[str] = []
    assumptions: List[str] = []
    audience_profile: Dict[str, Any] = {}
    tone_profile: Dict[str, Any] = {}
    compliance_rules: List[str] = []
    open_questions: List[str] = []
    channels: List[str] = []
    languages: List[str] = []
    version: int = 1
    checkpoints: List[Dict[str, Any]] = []
    token_count: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class CognitionDelta(BaseModel):
    """Only the NEW information added at each pipeline step."""
    pipeline_id: str
    step: str
    delta_content: Dict[str, Any] = {}
    delta_tokens: int = 0
