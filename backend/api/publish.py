from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional
from pipeline.orchestrator import get_pipeline, _save
from models.article import Article, ArticleStatus
from models.distribution import PublishJob, PublishResult, PublishStatus
from adapters import get_adapter
from governance.brand_monitor import brand_monitor
from core.database import get_db
from datetime import datetime
from fastapi import APIRouter, Query
router = APIRouter(prefix="/publish", tags=["4. Publish"])


class PublishRequest(BaseModel):
    pipeline_id: str
    channels: List[str]
    language: str = "en"
    endpoint_overrides: Optional[dict] = {}


@router.post("/")
async def publish(request: PublishRequest):
    state = await get_pipeline(request.pipeline_id)
    if not state or not state.get("article"):
        return {"error": "No article found. Complete the pipeline first."}
    article = Article(**state["article"])
    brand_flags = brand_monitor.scan(article.body_long, request.pipeline_id)
    if brand_flags:
        return {"error": "Brand governance blocked publish",
                "flags": [f.model_dump(mode="json") for f in brand_flags]}
    job = PublishJob(pipeline_id=request.pipeline_id, channels=request.channels,
                     total_channels=len(request.channels))
    results = []
    for channel in request.channels:
        adapter = await get_adapter(channel)
        if not adapter:
            results.append(PublishResult(channel=channel, status=PublishStatus.FAILED,
                                         error_message=f"No adapter for '{channel}'"))
            continue
        url = request.endpoint_overrides.get(channel, "")
        result = await adapter.publish(article, url, language=request.language)
        results.append(result)
    job.results = results
    job.success_count = sum(1 for r in results if r.status == PublishStatus.SUCCESS)
    job.failed_count = sum(1 for r in results if r.status == PublishStatus.FAILED)
    db = get_db()
    await db["publish_jobs"].insert_one(job.model_dump(mode="json"))
    article.status = ArticleStatus.PUBLISHED
    article.published_at = datetime.utcnow()
    article_doc = article.model_dump(mode="json")
    article_doc["_id"] = request.pipeline_id
    article_doc["published_at"] = datetime.utcnow().isoformat()
    await db["articles"].replace_one({"_id": request.pipeline_id}, article_doc, upsert=True)
    state["status"] = "completed"
    state["current_step"] = "published"
    await _save(state)
    return {"pipeline_id": request.pipeline_id, "total_channels": job.total_channels,
            "success_count": job.success_count, "failed_count": job.failed_count,
            "results": [r.model_dump(mode="json") for r in results],
            "published_at": datetime.utcnow().isoformat()}
@router.get("/articles", summary="Get all published articles")
async def get_published_articles(
    limit: int = Query(default=20, le=100),
    category: Optional[str] = None,
    skip: int = 0
):
    db = get_db()
    
    # Don't filter by status — return all articles that exist
    query = {}
    if category:
        query["category"] = category

    cursor = db["articles"].find(query).sort("published_at", -1).skip(skip).limit(limit)
    articles = []
    async for doc in cursor:
        # Normalize ID
        doc["id"] = str(doc.get("pipeline_id") or doc.get("_id", ""))
        doc["published_at"] = doc.get("published_at") or doc.get("created_at", "")
        doc.pop("_id", None)
        articles.append(doc)

    total = await db["articles"].count_documents(query)
    return {"articles": articles, "total": total}

@router.get("/articles/{article_id}", summary="Get single published article")
async def get_single_article(article_id: str):
    db = get_db()
    # Try by pipeline_id first, then by _id
    doc = await db["articles"].find_one({"pipeline_id": article_id})
    if not doc:
        doc = await db["articles"].find_one({"_id": article_id})
    if not doc:
        return {"error": "Article not found"}

    doc["id"] = str(doc.get("pipeline_id") or doc.get("_id", ""))
    doc.pop("_id", None)
    return doc


@router.post("/backfill", summary="Backfill articles from pipelines")
async def backfill_articles():
    """One-time fix: copies all completed pipelines into articles collection"""
    db = get_db()
    pipelines = db["pipelines"].find({"status": "completed"})
    count = 0
    async for p in pipelines:
        if not p.get("article"):
            continue
        article_doc = p["article"]
        pid = p.get("pipeline_id") or str(p.get("_id", ""))
        article_doc["_id"] = pid
        article_doc["pipeline_id"] = pid
        article_doc["id"] = pid
        article_doc["status"] = "published"
        article_doc["published_at"] = (
            p.get("updated_at") or article_doc.get("created_at", "")
        )
        await db["articles"].replace_one(
            {"_id": pid}, article_doc, upsert=True
        )
        count += 1
    return {"backfilled": count}


