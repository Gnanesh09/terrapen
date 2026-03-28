from langchain_openai import AzureChatOpenAI
from rse.state_store import get_state
from models.cognition import CognitionState
from core.config import get_settings

settings = get_settings()


class BaseAgent:
    name: str = "base"

    def get_llm(self, temperature: float = 0.3) -> AzureChatOpenAI:
        return AzureChatOpenAI(
            azure_deployment=settings.azure_openai_deployment,
            azure_endpoint=settings.azure_openai_endpoint,
            api_key=settings.azure_openai_api_key,
            api_version=settings.azure_openai_api_version,
            temperature=temperature,
        )

    async def get_context(self, pipeline_id: str) -> CognitionState:
        return await get_state(pipeline_id)

    def build_rse_context(self, state: CognitionState) -> str:
        return (
            f"RSE CONTEXT (stable, extracted once - do not re-derive):\n"
            f"Goal: {state.goal}\n"
            f"Audience: {state.audience_profile}\n"
            f"Tone: {state.tone_profile}\n"
            f"Constraints: {', '.join(state.constraints)}\n"
            f"Compliance Rules: {', '.join(state.compliance_rules)}\n"
        )