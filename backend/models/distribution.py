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
    """
    User-defined publish endpoint.
    payload_template supports {{placeholders}}: {{title}}, {{body}}, {{summary}}, {{tags}}, {{author}}, {{language}}
    """
    name: str = Field(..., description="Unique channel name e.g. ndtv_cms, my_website")
    url: str = Field(..., description="Full API endpoint URL")
    method: str = "POST"
    headers: Dict[str, str] = {}
    payload_template: Dict[str, Any] = Field(
        default={},
        description="Use {{title}}, {{body}}, {{summary}}, {{tags}}, {{author}} as placeholders"
    )
    auth_type: str = Field(default="none", description="none | bearer | api_key | basic")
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
