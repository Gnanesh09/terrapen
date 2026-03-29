from pipeline.state import PipelineState, AgentEvent
from datetime import datetime, timezone
from langchain_openai import AzureChatOpenAI
from langchain_core.messages import HumanMessage
import json
import os 


def _event(agent, status, message):
    return AgentEvent(
        agent=agent, status=status, message=message,
        timestamp=datetime.now(timezone.utc).isoformat()
    )

async def translator_node(state: PipelineState) -> dict:
    llm     = AzureChatOpenAI(
        azure_deployment=os.getenv("AZURE_OPENAI_DEPLOYMENT"),
        azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT"),
        api_key=os.getenv("AZURE_OPENAI_API_KEY"),
        api_version=os.getenv("AZURE_OPENAI_API_VERSION"),
        temperature=0.3
    )
    article = state["article"]
    langs   = state.get("target_languages", ["hi"])
    events  = [_event("translator", "running",
                      f"Translating to: {', '.join(langs)}...")]

    localized = {}
    for lang in langs:
        # Emit per-language event so UI updates live
        events.append(_event("translator", "running",
                             f"Translating to {lang}..."))

        prompt = f"""Translate this article to language code: {lang}

Headline: {article.get('headline')}
Body: {article.get('body_long')}
Summary: {article.get('body_short')}
Bullets: {json.dumps(article.get('body_bullets', []))}

Return JSON only:
{{
  "language": "{lang}",
  "title": "...",
  "body": "...",
  "summary": "...",
  "bullets": ["...", "..."]
}}"""

        import re
        r     = await llm.ainvoke([HumanMessage(content=prompt)])
        match = re.search(r'\{.*\}', r.content, re.DOTALL)
        if match:
            localized[lang] = json.loads(match.group())
            events.append(_event("translator", "running",
                                 f"✅ {lang} done"))

    events.append(_event("translator", "done", "All translations complete ✅"))

    article_with_locale = {**article, "localized_versions": localized}

    return {
        "article":      article_with_locale,
        "translated":   localized,
        "events":       events,
        "current_step": "compliance",
        "status":       "running"
    }