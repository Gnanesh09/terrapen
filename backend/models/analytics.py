from pydantic import BaseModel, Field
from typing import Dict, List, Optional
from datetime import datetime


class ContentInsight(BaseModel):
    pipeline_id: str
    recommended_publish_time: str = "09:00 IST"
    predicted_ctr: Dict[str, float] = {}
    recommended_channels: List[str] = []
    audience_fit_score: float = 0.0
    seo_score: Optional[float] = None
    trending_tags: List[str] = []
    insight_summary: str = ""
    generated_at: datetime = Field(default_factory=datetime.utcnow)
