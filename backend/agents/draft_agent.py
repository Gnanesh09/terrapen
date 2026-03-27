from agents.base_agent import BaseAgent
from langchain_core.prompts import ChatPromptTemplate
from models.article import Article
from rse.engine import update_state

DRAFT_PROMPT = """{rse_context}

NEW INPUT (delta only):
Topic: {topic}
Word Count Target: {word_count}
Category: {category}
Raw Data/Source Material: {raw_data}

Write a high-quality news article. Respond in EXACTLY this format:

HEADLINE: [compelling headline here]
BODY:
[full article body, {word_count} words, multiple paragraphs]
SUMMARY: [200-word summary]
BULLETS:
- [key point 1]
- [key point 2]
- [key point 3]
- [key point 4]
- [key point 5]
TAGS: [tag1, tag2, tag3, tag4]
"""


class DraftAgent(BaseAgent):
    name = "draft"

    async def run(
        self,
        pipeline_id: str,
        topic: str,
        word_count: int,
        raw_data: str = "",
        category: str = "general",
    ) -> Article:
        state = await self.get_context(pipeline_id)
        rse_ctx = self.build_rse_context(state)

        chain = ChatPromptTemplate.from_template(DRAFT_PROMPT) | self.get_llm(temperature=0.6)
        response = await chain.ainvoke({
            "rse_context": rse_ctx,
            "topic": topic,
            "word_count": word_count,
            "category": category,
            "raw_data": raw_data or "None provided",
        })

        parsed = self._parse(response.content)
        await update_state(pipeline_id, "draft", {}, delta_text=topic)

        return Article(
            pipeline_id=pipeline_id,
            headline=parsed["headline"],
            body_long=parsed["body"],
            body_short=parsed["summary"],
            body_bullets=parsed["bullets"],
            tags=parsed["tags"],
            category=category,
        )

    def _parse(self, content: str) -> dict:
        result = {"headline": "", "body": "", "summary": "", "bullets": [], "tags": []}
        current = None
        body_lines, summary_lines = [], []

        for line in content.strip().split("\n"):
            if line.startswith("HEADLINE:"):
                result["headline"] = line.replace("HEADLINE:", "").strip()
            elif line.startswith("BODY:"):
                current = "body"
            elif line.startswith("SUMMARY:"):
                current = "summary"
                val = line.replace("SUMMARY:", "").strip()
                if val:
                    summary_lines.append(val)
            elif line.startswith("BULLETS:"):
                current = "bullets"
            elif line.startswith("TAGS:"):
                current = None
                result["tags"] = [t.strip() for t in line.replace("TAGS:", "").split(",") if t.strip()]
            elif current == "body":
                body_lines.append(line)
            elif current == "summary" and not line.startswith(("BULLETS:", "TAGS:")):
                summary_lines.append(line.strip())
            elif current == "bullets" and line.startswith("- "):
                result["bullets"].append(line[2:].strip())

        result["body"] = "\n".join(body_lines).strip()
        result["summary"] = " ".join(summary_lines).strip()
        return result
