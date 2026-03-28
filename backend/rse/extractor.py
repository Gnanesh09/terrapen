from langchain_openai import AzureChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from models.cognition import CognitionState
from core.config import get_settings
from core.exceptions import RSEExtractionFailed

settings = get_settings()

EXTRACTION_PROMPT = """You are the RSE Extractor. Convert this content brief into a CognitionState JSON.
Extracted ONCE. Reused by all downstream agents as stable context.

Content Brief:
{brief}

Return ONLY valid JSON, no markdown, no explanation:
{{
  "goal": "core content objective in one sentence",
  "constraints": ["hard rule 1", "hard rule 2"],
  "assumptions": ["inferred context 1", "inferred context 2"],
  "audience_profile": {{"type": "general_public", "knowledge_level": "intermediate", "interests": ["finance"]}},
  "tone_profile": {{"formality": "neutral", "voice": "active", "style": "informative"}},
  "compliance_rules": ["active compliance constraints based on domain"],
  "open_questions": ["unresolved ambiguities in brief"]
}}"""


def _get_llm():
    return AzureChatOpenAI(
        azure_deployment=settings.azure_openai_deployment,
        azure_endpoint=settings.azure_openai_endpoint,
        api_key=settings.azure_openai_api_key,
        api_version=settings.azure_openai_api_version,
        temperature=0.0,
    )


async def extract_cognition_state(
    brief_text: str,
    pipeline_id: str,
    channels: list,
    languages: list,
) -> CognitionState:
    try:
        chain = ChatPromptTemplate.from_template(EXTRACTION_PROMPT) | _get_llm() | JsonOutputParser()
        extracted = await chain.ainvoke({"brief": brief_text})
        return CognitionState(
            pipeline_id=pipeline_id,
            goal=extracted.get("goal", ""),
            constraints=extracted.get("constraints", []),
            assumptions=extracted.get("assumptions", []),
            audience_profile=extracted.get("audience_profile", {}),
            tone_profile=extracted.get("tone_profile", {}),
            compliance_rules=extracted.get("compliance_rules", []),
            open_questions=extracted.get("open_questions", []),
            channels=channels,
            languages=languages,
        )
    except Exception as e:
        raise RSEExtractionFailed(str(e))