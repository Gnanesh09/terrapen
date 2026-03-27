from agents.base_agent import BaseAgent
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from models.analytics import ContentInsight
from models.article import Article
from rse.engine import update_state

ANALYTICS_PROMPT = """{rse_context}

Predict engagement for this content (delta):
Headline: {headline}
Tags: {tags}
Category: {category}
Target Channels: {channels}

Return ONLY valid JSON:
{{
  "recommended_publish_time": "09:00 IST",
  "predicted_ctr": {{"web": 0.05, "whatsapp": 0.12, "twitter": 0.03, "email": 0.08}},
  "recommended_channels": ["web", "whatsapp"],
  "audience_fit_score": 0.82,
  "seo_score": 0.75,
  "trending_tags": ["rbi", "repo rate", "home loans"],
  "insight_summary": "This article on RBI rate cuts is highly relevant to retail investors. Best published on weekday mornings when financial news consumption peaks."
}}
"""


class AnalyticsAgent(BaseAgent):
    name = "analytics"

    async def run(self, pipeline_id: str, article: Article) -> ContentInsight:
        state = await self.get_context(pipeline_id)
        chain = (
            ChatPromptTemplate.from_template(ANALYTICS_PROMPT)
            | self.get_llm(temperature=0.2)
            | JsonOutputParser()
        )
        result = await chain.ainvoke({
            "rse_context": self.build_rse_context(state),
            "headline": article.headline,
            "tags": ", ".join(article.tags),
            "category": article.category,
            "channels": ", ".join(state.channels),
        })
        await update_state(pipeline_id, "analytics", {}, delta_text=article.headline)
        return ContentInsight(pipeline_id=pipeline_id, **result)
