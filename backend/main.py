from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from core.database import connect_db, close_db
from api.brief import router as brief_router
from api.pipeline import router as pipeline_router
from api.review import router as review_router
from api.publish import router as publish_router
from api.analytics import router as analytics_router
from api.adapters import router as adapters_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    yield
    await close_db()


app = FastAPI(
    title="ZOOFLY Content OS",
    description="""
## The Cursor for Enterprise Content Operations

AI-powered 5-agent pipeline: Brief -> Draft -> Compliance -> Localize -> Analytics -> Publish

Powered by the Reasoning State Engine (RSE) -- 70-80% fewer tokens per pipeline run.

---

## Full Postman Test Flow

| Step | Method | Endpoint | Action |
|------|--------|----------|--------|
| 1 | POST | `/brief` | Submit brief. RSE runs. Draft created. Get `pipeline_id` |
| 2 | POST | `/pipeline/{id}/compliance` | Run compliance check |
| 3 | POST | `/review` | Accept / reject / modify |
| 4 | GET | `/pipeline/{id}/tokens` | See token savings |
| 5 | POST | `/adapters` | Register your custom endpoint |
| 6 | POST | `/publish` | Publish to all channels |
| 7 | GET | `/publish/articles` | React frontend fetches this |
    """,
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(brief_router)
app.include_router(pipeline_router)
app.include_router(review_router)
app.include_router(publish_router)
app.include_router(analytics_router)
app.include_router(adapters_router)


@app.get("/", tags=["Health"])
async def root():
    return {
        "service": "ZOOFLY Content OS",
        "version": "1.0.0",
        "docs": "/docs",
        "status": "running",
    }


@app.get("/health", tags=["Health"])
async def health():
    return {"status": "healthy"}