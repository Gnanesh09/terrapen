from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from pipeline.graph import get_compiled_graph
from pipeline.state import PipelineState
from datetime import datetime, timezone
import asyncio, uuid
from langgraph.types import Command

router = APIRouter(prefix="/workspace", tags=["5. Workspace"])

@router.post("/start")
async def start_pipeline(body: dict):
    pipeline_id = str(uuid.uuid4())
    initial_state: PipelineState = {
        "pipeline_id":        pipeline_id,
        "topic":              body["topic"],
        "category":           body.get("category", "markets"),
        "language":           "en",
        "target_languages":   body.get("languages", ["hi"]),
        "user_injections":    [],
        "research_data":      None,
        "article":            None,
        "translated":         None,
        "compliance_result":  None,
        "events":             [],
        "writer_approved":    False,
        "compliance_approved": False,
        "status":             "running",
        "current_step":       "researcher",
        "created_at":         datetime.now(timezone.utc).isoformat(),
        "updated_at":         datetime.now(timezone.utc).isoformat(),
    }
    config = {"configurable": {"thread_id": pipeline_id}}
    # Save initial state to checkpoint
    graph = get_compiled_graph()
    asyncio.create_task(_run_graph(initial_state, config))
    return {"pipeline_id": pipeline_id}


async def _run_graph(state, config):
    graph = get_compiled_graph()
    try:
        async for _ in graph.astream(state, config=config):
            pass
    except Exception as e:
        import traceback
        print("❌ GRAPH ERROR:", traceback.format_exc())

async def _run_graph(state, config):
    graph = get_compiled_graph()
    try:
        async for _ in graph.astream(state, config=config):
            pass
    except Exception as e:
        import traceback
        print("❌ GRAPH ERROR:", traceback.format_exc())
@router.websocket("/ws/{pipeline_id}")
async def pipeline_ws(websocket: WebSocket, pipeline_id: str):
    await websocket.accept()
    config = {"configurable": {"thread_id": pipeline_id}}

    try:
        graph = get_compiled_graph()

        async for event in graph.astream_events(
            None,           # None = resume existing thread
            config=config,
            version="v2"
        ):
            event_type = event["event"]
            node_name  = event.get("name", "")

            # Node started
            if event_type == "on_chain_start" and node_name in ("researcher", "writer", "translator", "compliance"):
                await websocket.send_json({
                    "type": "event",
                    "data": {
                        "agent":     node_name,
                        "status":    "running",
                        "message":   f"{node_name.capitalize()} started...",
                        "timestamp": datetime.now(timezone.utc).isoformat()
                    }
                })

            # Node finished
            elif event_type == "on_chain_end" and node_name in ("researcher", "writer", "translator", "compliance"):
                output = event["data"].get("output", {})
                events = output.get("events", []) if isinstance(output, dict) else []
                # Send all events from this node
                for evt in events:
                    await websocket.send_json({"type": "event", "data": evt})

            # Interrupt hit
            elif event_type == "on_chain_stream":
                chunk = event["data"].get("chunk", {})
                if isinstance(chunk, dict) and "__interrupt__" in chunk:
                    interrupts = chunk["__interrupt__"]
                    for i in interrupts:
                        await websocket.send_json({
                            "type": "interrupt",
                            "data": i.value
                        })

        # Pipeline completed
        snapshot = await graph.aget_state(config)
        state    = snapshot.values if snapshot else {}
        await websocket.send_json({
            "type":    "done",
            "status":  state.get("status", "completed"),
            "article": state.get("article")
        })

    except WebSocketDisconnect:
        pass
    except Exception as e:
        import traceback
        print("❌ WS ERROR:", traceback.format_exc())
        try:
            await websocket.close()
        except:
            pass

@router.post("/{pipeline_id}/approve")
async def approve_gate(pipeline_id: str, body: dict = {}):
    feedback = body.get("feedback")
    action   = body.get("action", "approve")

    if action == "reject":
        resume_value = {"action": "reject"}
    elif feedback:
        resume_value = {"feedback": feedback}  # ← writer gets this
    else:
        resume_value = True                     # ← clean approve

    asyncio.create_task(_resume_graph(pipeline_id, resume_value))
    return {"status": "resumed", "pipeline_id": pipeline_id}
async def _resume_graph(pipeline_id: str, resume_value):
    graph  = get_compiled_graph()
    config = {"configurable": {"thread_id": pipeline_id}}
    try:
        async for _ in graph.astream(
            Command(resume=resume_value),
            config=config
        ):
            pass
    except Exception as e:
        import traceback
        print("❌ RESUME ERROR:", traceback.format_exc())

@router.post("/{pipeline_id}/inject")
async def inject_prompt(pipeline_id: str, body: dict):
    graph  = get_compiled_graph()
    config = {"configurable": {"thread_id": pipeline_id}}
    await graph.aupdate_state(
        config,
        {"user_injections": [body["message"]]}
    )
    return {"status": "injected", "message": body["message"]}


@router.get("/{pipeline_id}/state")
async def get_state(pipeline_id: str):
    graph    = get_compiled_graph()
    config   = {"configurable": {"thread_id": pipeline_id}}
    snapshot = await graph.aget_state(config)
    if not snapshot:
        return {"error": "Pipeline not found"}

    state = snapshot.values
    return {
        "pipeline_id":  pipeline_id,
        "current_step": state.get("current_step"),
        "status":       state.get("status"),
        "events":       state.get("events", []),
        "article":      state.get("article"),
        "interrupted":  bool(
            snapshot.tasks and any(t.interrupts for t in snapshot.tasks)
        )
    }