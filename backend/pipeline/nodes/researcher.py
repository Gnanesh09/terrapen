from pipeline.state import PipelineState, AgentEvent
from datetime import datetime, timezone
from langchain_openai import AzureChatOpenAI
from langchain_core.messages import HumanMessage
import os 

def _event(agent: str, status: str, message: str) -> AgentEvent:
    return AgentEvent(
        agent=agent,
        status=status,
        message=message,
        timestamp=datetime.now(timezone.utc).isoformat()
    )


async def researcher_node(state: PipelineState) -> dict:
    llm = AzureChatOpenAI(
    azure_deployment=os.getenv("AZURE_OPENAI_DEPLOYMENT"),
    azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT"),
    api_key=os.getenv("AZURE_OPENAI_API_KEY"),
    api_version=os.getenv("AZURE_OPENAI_API_VERSION"),
    temperature=0.3
)

    injections = state.get("user_injections", [])
    injection_text = (
        f"\n\nAdditional user instructions:\n" + "\n".join(injections)
        if injections else ""
    )

    prompt = f"""You are a financial news researcher.
Research the following topic thoroughly and return structured key facts, 
data points, statistics, and source context.

Topic: {state['topic']}
Category: {state['category']}
{injection_text}

Return a detailed research summary with:
- Key facts and numbers
- Market context
- Relevant background
- Any notable quotes or data points
"""

    events = [_event("researcher", "running", f"Researching: {state['topic']}")]

    response = await llm.ainvoke([HumanMessage(content=prompt)])
    research_data = response.content

    events.append(_event("researcher", "done", "Research complete ✅"))

    return {
        "research_data": research_data,
        "events": events,
        "current_step": "writer",
        "status": "running"
    }