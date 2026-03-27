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

router = APIRouter(prefix="/publish", tags=["4. Publish"])


class PublishRequest(BaseModel):
    pipeline_id: str
    channels: List[str]
    language: str = "en"
    endpoint_overrides: Optional[dict] = {}


@router.post("/", summary="Publish to any registered channel")
async def publish(request: PublishRequest):
    """
    ### Publishes to all requested channels.
    Channels can be: `wordpress`, `whatsapp`, `twitter`, `email`, or any custom adapter name.

    ### endpoint_overrides:
    Override URL per channel: `{"wordpress": "https://myblog.com/wp-json/wp/v2/posts"}`

    ### Final brand scan runs automatically before publish.
    """
    state = await get_pipeline(request.pipeline_id)
    if not state or not state.get("article"):
        return {"error": "No article found. Complete the pipeline first."}

    article = Article(**state["article"])

    # Final governance scan
    brand_flags = brand_monitor.scan(article.body_long, request.pipeline_id)
    if brand_flags:
        return {
            "error": "Brand governance blocked publish",
            "flags": [f.model_dump(mode="json") for f in brand_flags],
        }

    job = PublishJob(
        pipeline_id=request.pipeline_id,
        channels=request.channels,
        total_channels=len(request.channels),
    )

    results = []
    for channel in request.channels:
        adapter = await get_adapter(channel)
        if not adapter:
            results.append(PublishResult(
                channel=channel,
                status=PublishStatus.FAILED,
                error_message=f"No adapter registered for: '{channel}'. Register with POST /adapters"
            ))
            continue
        url_override = request.endpoint_overrides.get(channel, "")
        result = await adapter.publish(article, url_override, language=request.language)
        results.append(result)

    job.results = results
    job.success_count = sum(1 for r in results if r.status == PublishStatus.SUCCESS)
    job.failed_count = sum(1 for r in results if r.status == PublishStatus.FAILED)

    db = get_db()
    # Save publish job record
    await db["publish_jobs"].insert_one(job.model_dump(mode="json"))

    # Save to published_articles for the React frontend
    article.status = ArticleStatus.PUBLISHED
    article.published_at = datetime.utcnow()
    article_doc = article.model_dump(mode="json")
    article_doc["_id"] = request.pipeline_id
    article_doc["published_at"] = datetime.utcnow().isoformat()
    await db["published_articles"].replace_one(
        {"_id": request.pipeline_id}, article_doc, upsert=True
    )

    state["status"] = "completed"
    state["current_step"] = "published"
    await _save(state)

    return {
        "pipeline_id": request.pipeline_id,
        "total_channels": job.total_channels,
        "success_count": job.success_count,
        "failed_count": job.failed_count,
        "results": [r.model_dump(mode="json") for r in results],
        "published_at": datetime.utcnow().isoformat(),
    }


@router.get("/articles", summary="Get all published articles (React frontend uses this)")
async def get_articles(limit: int = 20, category: Optional[str] = None):
    db = get_db()
    query = {}
    if category:
        query["category"] = category
    cursor = db["published_articles"].find(query).sort("published_at", -1).limit(limit)
    articles = []
    async for doc in cursor:
        doc["id"] = str(doc.pop("_id"))
        articles.append(doc)
    return {"articles": articles, "total": len(articles)}


@router.get("/articles/{pipeline_id}", summary="Get single published article")
async def get_article(pipeline_id: str):
    db = get_db()
    doc = await db["published_articles"].find_one({"_id": pipeline_id})
    if not doc:
        return {"error": "Article not found"}
    doc["id"] = str(doc.pop("_id"))
    return doc