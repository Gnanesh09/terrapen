from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum


class ContentTone(str, Enum):
    NEUTRAL = "neutral"
    FORMAL = "formal"
    CONVERSATIONAL = "conversational"
    INVESTIGATIVE = "investigative"


class TargetAudience(str, Enum):
    RETAIL_INVESTOR = "retail_investor"
    INSTITUTIONAL = "institutional"
    GENERAL_PUBLIC = "general_public"
    ENTERPRISE = "enterprise"


class ContentBriefInput(BaseModel):
    title: Optional[str] = None
    topic: str = Field(..., min_length=10, description="What to write about")
    tone: ContentTone = ContentTone.NEUTRAL
    audience: TargetAudience = TargetAudience.GENERAL_PUBLIC
    channels: List[str] = Field(default=["web"])
    languages: List[str] = Field(default=["en"])
    word_count: int = Field(default=600, ge=100, le=5000)
    compliance_domain: str = Field(default="general")
    category: str = Field(default="general")
    raw_data: Optional[str] = None
    custom_instructions: Optional[str] = None