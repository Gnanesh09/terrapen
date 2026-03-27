from models.brief import ContentBriefInput
from models.article import Article, ArticleStatus
from agents.draft_agent import DraftAgent
from agents.compliance_agent import ComplianceAgent
from agents.localization_agent import LocalizationAgent
from agents.analytics_agent import AnalyticsAgent
from rse.engine import initialize_pipeline, get_tracker
from core.database import get_db
from datetime import datetime
from typing import Optional
import uuid


async def _save(state: dict):
    db = get_db()
    state["updated_at"] = datetime.utcnow().isoformat()
    await db["pipelines"].replace_one(
        {"_id": state["pipeline_id"]},
        {**state, "_id": state["pipeline_id"]},
        upsert=True
    )


async def get_pipeline(pipeline_id: str) -> Optional[dict]:
    db = get_db()
    doc = await db["pipelines"].find_one({"_id": pipeline_id})
    if doc:
        doc.pop("_id", None)
    return doc


async def create_pipeline(brief: ContentBriefInput) -> str:
    pipeline_id = str(uuid.uuid4())
    state = {
        "pipeline_id": pipeline_id,
        "brief": brief.model_dump(mode="json"),
        "article": None,
        "compliance_report": None,
        "insight": None,
        "current_step": "initialized",
        "status": "running",
        "error": None,
        "token_summary": None,
        "created_at": datetime.utcnow().isoformat(),
    }
    await _save(state)
    await initialize_pipeline(pipeline_id, brief)
    return pipeline_id


async def run_draft_step(pipeline_id: str) -> dict:
    state = await get_pipeline(pipeline_id)
    brief = ContentBriefInput(**state["brief"])
    try:
        agent = DraftAgent()
        article = await agent.run(
            pipeline_id, brief.topic, brief.word_count,
            brief.raw_data or "", brief.category or "general"
        )
        state["article"] = article.model_dump(mode="json")
        state["current_step"] = "draft_complete"
        state["status"] = "awaiting_human"
    except Exception as e:
        state["status"] = "failed"
        state["error"] = str(e)
    await _save(state)
    return state


async def run_compliance_step(pipeline_id: str) -> dict:
    state = await get_pipeline(pipeline_id)
    brief = ContentBriefInput(**state["brief"])
    article = Article(**state["article"])
    try:
        agent = ComplianceAgent()
        report = await agent.run(pipeline_id, article, brief.compliance_domain)
        state["compliance_report"] = report.model_dump(mode="json")
        state["current_step"] = "compliance_complete"
        if report.flags:
            state["status"] = "awaiting_human"
        else:
            state = await _run_post_compliance(pipeline_id, state)
    except Exception as e:
        state["status"] = "failed"
        state["error"] = str(e)
    await _save(state)
    return state


async def _run_post_compliance(pipeline_id: str, state: dict) -> dict:
    brief = ContentBriefInput(**state["brief"])
    article = Article(**state["article"])

    loc_agent = LocalizationAgent()
    article = await loc_agent.run(pipeline_id, article, brief.languages)
    state["article"] = article.model_dump(mode="json")
    state["current_step"] = "localization_complete"

    analytics_agent = AnalyticsAgent()
    insight = await analytics_agent.run(pipeline_id, article)
    state["insight"] = insight.model_dump(mode="json")
    state["current_step"] = "analytics_complete"

    tracker = await get_tracker(pipeline_id)
    state["token_summary"] = tracker.summary()
    state["status"] = "awaiting_publish_approval"
    return state