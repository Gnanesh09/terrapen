from langgraph.types import interrupt
from pipeline.state import PipelineState, AgentEvent
from datetime import datetime, timezone
from langchain_openai import AzureChatOpenAI
from langchain_core.messages import HumanMessage
import os

def _event(agent, status, message):
    return AgentEvent(
        agent=agent, status=status, message=message,
        timestamp=datetime.now(timezone.utc).isoformat()
    )


async def writer_node(state: PipelineState) -> dict:
    llm = AzureChatOpenAI(
    azure_deployment=os.getenv("AZURE_OPENAI_DEPLOYMENT"),
    azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT"),
    api_key=os.getenv("AZURE_OPENAI_API_KEY"),
    api_version=os.getenv("AZURE_OPENAI_API_VERSION"),
    temperature=0.3
)

    injections = state.get("user_injections", [])
    injection_text = (
        "\n\nUser steering instructions (MUST follow):\n" + "\n".join(injections)
        if injections else ""
    )

    prompt = f"""You are a professional financial news writer for ZOOFLY INK.

Using the research below, write a complete news article.

Research:
{state['research_data']}
{injection_text}

Return a JSON object with these exact keys:
{{
  "headline": "...",
  "body_long": "...",   
  "body_short": "...",  
  "body_bullets": ["...", "...", "..."],
  "tags": ["...", "..."],
  "category": "{state['category']}"
}}
"""

    events = [_event("writer", "running", "Writing article draft...")]
    response = await llm.ainvoke([HumanMessage(content=prompt)])

    import json, re
    raw = response.content
    match = re.search(r'\{.*\}', raw, re.DOTALL)
    article = json.loads(match.group()) if match else {"headline": raw, "body_long": raw}

    article["author"]     = "ZOOFLY AI"
    article["category"]   = state["category"]
    article["created_at"] = datetime.now(timezone.utc).isoformat()

    events.append(_event("writer", "interrupted",
                         "Draft ready — awaiting human approval ⏸"))

    # ← HUMAN IN THE LOOP GATE 1
    # Pipeline pauses here. Resumes only after POST /pipeline/{id}/approve
    human_feedback = interrupt({
    "gate":    "writer_review",
    "article": article,
    "message": "Writer finished. Review and approve to continue."
})

    # If reviewer gave feedback, regenerate once
    if isinstance(human_feedback, dict) and human_feedback.get("feedback"):
        feedback = human_feedback["feedback"]
        events.append(_event("writer", "running",
                            f"Revising: {feedback}"))

        revision_prompt = f"""Revise this article based on reviewer feedback.

    Original article:
    {json.dumps(article, indent=2)}

    Reviewer feedback:
    {feedback}

    Return the same JSON structure with revisions applied.
    """
        r2 = await llm.ainvoke([HumanMessage(content=revision_prompt)])
        m2 = re.search(r'\{.*\}', r2.content, re.DOTALL)
        if m2:
            article = json.loads(m2.group())
            article["author"]   = "ZOOFLY AI"
            article["category"] = state["category"]

    events.append(_event("writer", "done", "Article approved ✅"))

    return {
        "article":        article,
        "events":         events,
        "current_step":   "translator",
        "writer_approved": True,
        "status":         "running"
    }