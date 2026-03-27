from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum
from datetime import datetime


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
    topic: str = Field(..., min_length=10, description="What to write about — be specific")
    tone: ContentTone = ContentTone.NEUTRAL
    audience: TargetAudience = TargetAudience.GENERAL_PUBLIC
    channels: List[str] = Field(default=["web"], description="e.g. web, whatsapp, twitter, email, or custom adapter name")
    languages: List[str] = Field(default=["en"], description="ISO codes: en, hi, ta, te, bn, mr")
    word_count: int = Field(default=600, ge=100, le=5000)
    compliance_domain: str = Field(default="general", description="sebi | healthcare | finance | general")
    category: str = Field(default="general", description="markets | economy | tech | finance | world | general")
    raw_data: Optional[str] = Field(default=None, description="Paste raw report/data to transform into article")
    custom_instructions: Optional[str] = None
