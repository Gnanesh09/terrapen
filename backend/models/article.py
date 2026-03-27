from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from datetime import datetime
from enum import Enum


class ArticleStatus(str, Enum):
    DRAFT = "draft"
    COMPLIANCE_PENDING = "compliance_pending"
    COMPLIANCE_APPROVED = "compliance_approved"
    LOCALIZATION_DONE = "localization_done"
    PUBLISHED = "published"
    REJECTED = "rejected"


class LocalizedVersion(BaseModel):
    language: str
    title: str
    body: str
    summary: str
    bullets: List[str] = []
    translated_at: datetime = Field(default_factory=datetime.utcnow)


class Article(BaseModel):
    pipeline_id: str
    headline: str
    body_long: str
    body_short: str
    body_bullets: List[str] = []
    tags: List[str] = []
    category: str = "general"
    author: str = "ZOOFLY AI"
    status: ArticleStatus = ArticleStatus.DRAFT
    localized_versions: Dict[str, LocalizedVersion] = {}
    compliance_approved: bool = False
    human_approved: bool = False
    published_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
