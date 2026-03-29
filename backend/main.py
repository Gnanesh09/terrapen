from dotenv import load_dotenv
load_dotenv() 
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
from api.workspace import router as workspace_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    yield
    await close_db()

app = FastAPI(
    title="ZOOFLY Content OS — Backend API",
    description="""
## The Cursor for Enterprise Content Operations

5-agent AI pipeline powered by the Reasoning State Engine (RSE).

### Full Postman Test Flow:
1. `POST /brief` → get pipeline_id
2. `POST /pipeline/{id}/compliance` → check flags
3. `POST /review` → accept/reject/modify
4. `GET /pipeline/{id}/tokens` → see 80% token savings
5. `POST /adapters` → register any publish endpoint
6. `POST /publish` → publish to all channels
7. `GET /publish/articles` → frontend fetches published articles
    """,
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])

app.include_router(brief_router)
app.include_router(pipeline_router)
app.include_router(review_router)
app.include_router(publish_router)
app.include_router(analytics_router)
app.include_router(adapters_router)
app.include_router(workspace_router)
@app.get("/", tags=["Health"])
async def root():
    return {"service": "ZOOFLY Content OS", "version": "1.0.0",
            "docs": "/docs", "status": "running"}

@app.get("/health", tags=["Health"])
async def health():
    return {"status": "healthy"}
