from langchain_openai import AzureChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from models.cognition import CognitionState
from core.config import get_settings
from core.exceptions import RSEExtractionFailed

settings = get_settings()

EXTRACTION_PROMPT = """You are the RSE Extractor. Convert this content brief into a structured CognitionState JSON.
This is extracted ONCE and reused by all downstream agents as stable context.

Content Brief:
{brief}

Return ONLY valid JSON, no markdown:
{
  "goal": "core content objective in one clear sentence",
  "constraints": ["list of hard rules"],
  "assumptions": ["list of inferred context"],
  "audience_profile": {"type": "...", "knowledge_level": "beginner|intermediate|expert", "interests": ["..."]},
  "tone_profile": {"formality": "formal|neutral|casual", "voice": "active|passive", "style": "informative|analytical|storytelling"},
  "compliance_rules": ["active compliance constraints based on domain"],
  "open_questions": ["unresolved ambiguities"]
}"""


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
        llm = _get_llm()
        chain = ChatPromptTemplate.from_template(EXTRACTION_PROMPT) | llm | JsonOutputParser()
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
