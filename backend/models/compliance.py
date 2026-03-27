from pydantic import BaseModel, Field
from typing import List, Optional
from enum import Enum
from datetime import datetime


class FlagSeverity(str, Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class ComplianceFlag(BaseModel):
    line_number: Optional[int] = None
    original_text: str
    flagged_reason: str
    suggested_replacement: str
    severity: FlagSeverity = FlagSeverity.MEDIUM
    rule_id: str = "GENERAL_001"


class ComplianceReport(BaseModel):
    pipeline_id: str
    flags: List[ComplianceFlag] = []
    overall_status: str = "pending"   # pending | clean | flagged | approved
    reviewed_by: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


class HumanGateDecision(BaseModel):
    pipeline_id: str
    gate: str = Field(..., description="compliance | publish_approval")
    decision: str = Field(..., description="accept | reject | modify")
    modifications: Optional[str] = Field(default=None, description="New article body if decision=modify")
    reviewer: str = "editor"
