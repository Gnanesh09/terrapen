from langgraph.graph import StateGraph, END
from langgraph.checkpoint.mongodb import MongoDBSaver
from pymongo import MongoClient
from pipeline.state import PipelineState
from pipeline.nodes.researcher import researcher_node
from pipeline.nodes.writer import writer_node
from pipeline.nodes.translator import translator_node
from pipeline.nodes.compliance import compliance_node
import os

MONGO_URI = os.getenv("MONGODB_URL")
DB_NAME   = os.getenv("MONGODB_DB", "zoofly_ink")

# Lazy globals — not built at import time
_client        = None
_checkpointer  = None
_compiled      = None


def build_graph():
    g = StateGraph(PipelineState)
    g.add_node("researcher",  researcher_node)
    g.add_node("writer",      writer_node)
    g.add_node("translator",  translator_node)
    g.add_node("compliance",  compliance_node)
    g.set_entry_point("researcher")
    g.add_edge("researcher",  "writer")
    g.add_edge("writer",      "translator")
    g.add_edge("translator",  "compliance")
    g.add_edge("compliance",  END)
    return g


def get_compiled_graph():
    """Lazy init — only connects to MongoDB on first call"""
    global _client, _checkpointer, _compiled
    if _compiled is None:
        print("🔧 Initializing MongoDB checkpointer...")
        _client       = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
        _checkpointer = MongoDBSaver(_client, db_name=DB_NAME)
        _compiled     = build_graph().compile(
            checkpointer=_checkpointer,
            interrupt_before=["translator"]
        )
        print("✅ Graph compiled and ready")
    return _compiled