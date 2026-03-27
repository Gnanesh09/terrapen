from agents.base_agent import BaseAgent
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from models.article import Article, LocalizedVersion
from rse.engine import update_state

LOCALIZATION_PROMPT = """{rse_context}

Translate and culturally adapt this article to {language_name}.
Do NOT translate literally. Use culturally appropriate financial/news terminology.
Add local context where it helps the reader.

HEADLINE: {headline}
BODY: {body}
SUMMARY: {summary}
BULLETS:
{bullets}

Return ONLY valid JSON:
{{
  "title": "localized headline",
  "body": "full localized body text",
  "summary": "localized 200-word summary",
  "bullets": ["bullet 1", "bullet 2", "bullet 3", "bullet 4", "bullet 5"]
}}
"""

LANGUAGE_NAMES = {
    "hi": "Hindi",
    "ta": "Tamil",
    "te": "Telugu",
    "bn": "Bengali",
    "mr": "Marathi",
    "en": "English",
}


class LocalizationAgent(BaseAgent):
    name = "localization"

    async def run(self, pipeline_id: str, article: Article, languages: list[str]) -> Article:
        state = await self.get_context(pipeline_id)
        chain = (
            ChatPromptTemplate.from_template(LOCALIZATION_PROMPT)
            | self.get_llm(temperature=0.3)
            | JsonOutputParser()
        )

        for lang in languages:
            if lang == "en":
                continue
            lang_name = LANGUAGE_NAMES.get(lang, lang)
            try:
                result = await chain.ainvoke({
                    "rse_context": self.build_rse_context(state),
                    "language_name": lang_name,
                    "headline": article.headline,
                    "body": article.body_long,
                    "summary": article.body_short,
                    "bullets": "\n".join([f"- {b}" for b in article.body_bullets]),
                })
                article.localized_versions[lang] = LocalizedVersion(
                    language=lang,
                    title=result.get("title", article.headline),
                    body=result.get("body", article.body_long),
                    summary=result.get("summary", article.body_short),
                    bullets=result.get("bullets", article.body_bullets),
                )
            except Exception as e:
                print(f"Localization failed for {lang}: {e}")
                continue

        await update_state(pipeline_id, "localization", {}, delta_text=str(languages))
        return article
