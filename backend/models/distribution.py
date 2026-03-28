from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime
from enum import Enum


class PublishStatus(str, Enum):
    PENDING = "pending"
    SUCCESS = "success"
    FAILED = "failed"
    SKIPPED = "skipped"


class CustomEndpoint(BaseModel):
    name: str
    url: str
    method: str = "POST"
    headers: Dict[str, str] = {}
    payload_template: Dict[str, Any] = {}
    auth_type: str = "none"
    auth_value: Optional[str] = None


class PublishResult(BaseModel):
    channel: str
    status: PublishStatus = PublishStatus.PENDING
    response_code: Optional[int] = None
    published_url: Optional[str] = None
    error_message: Optional[str] = None
    published_at: datetime = Field(default_factory=datetime.utcnow)


class PublishJob(BaseModel):
    pipeline_id: str
    channels: List[str]
    results: List[PublishResult] = []
    total_channels: int = 0
    success_count: int = 0
    failed_count: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)