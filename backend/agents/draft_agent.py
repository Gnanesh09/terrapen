from agents.base_agent import BaseAgent
from langchain_core.prompts import ChatPromptTemplate
from models.article import Article
from rse.engine import update_state


DRAFT_PROMPT = """{rse_context}

NEW INPUT (delta only):
Topic: {topic}
Word Count: {word_count}
Category: {category}
Raw Data: {raw_data}

Write a high-quality news article. Use EXACTLY this format with these exact section markers:

HEADLINE: [headline here]

BODY:
[full article body here — {word_count} words]

SUMMARY: [2-3 sentence summary of the article]

BULLETS:
- [key point 1]
- [key point 2]
- [key point 3]
- [key point 4]
- [key point 5]

TAGS: tag1, tag2, tag3, tag4

Important: Each section MUST start on its own line with the exact marker above.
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
        chain = (
            ChatPromptTemplate.from_template(DRAFT_PROMPT)
            | self.get_llm(temperature=0.6)
        )
        response = await chain.ainvoke({
            "rse_context": self.build_rse_context(state),
            "topic": topic,
            "word_count": word_count,
            "category": category,
            "raw_data": raw_data or "None provided",
        })

        # Debug log — remove after confirming fix
        print("=== DRAFT RAW (first 300 chars) ===")
        print(response.content[:300])
        print("===================================")

        parsed = self._parse(response.content)

        # Safety fallbacks — never allow empty fields
        if not parsed["headline"]:
            parsed["headline"] = f"{topic[:80]} — Market Update"
        if not parsed["body"]:
            parsed["body"] = response.content  # use raw if parse fails
        if not parsed["summary"]:
            parsed["summary"] = parsed["body"][:300]
        if not parsed["bullets"]:
            parsed["bullets"] = [
                "Market update published",
                "See full article for details",
            ]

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
        result = {
            "headline": "",
            "body": "",
            "summary": "",
            "bullets": [],
            "tags": [],
        }

        # Section markers in order
        MARKERS = ["HEADLINE:", "BODY:", "SUMMARY:", "BULLETS:", "TAGS:"]

        current_section = None
        section_lines: dict[str, list] = {
            "body": [],
            "summary": [],
            "bullets": [],
        }

        for line in content.strip().split("\n"):
            stripped = line.strip()

            # Check if this line is a section marker
            matched_marker = None
            for marker in MARKERS:
                if stripped.upper().startswith(marker):
                    matched_marker = marker
                    break

            if matched_marker == "HEADLINE:":
                result["headline"] = stripped[len("HEADLINE:"):].strip()
                current_section = None

            elif matched_marker == "BODY:":
                current_section = "body"
                # inline content after BODY: (rare but handle it)
                inline = stripped[len("BODY:"):].strip()
                if inline:
                    section_lines["body"].append(inline)

            elif matched_marker == "SUMMARY:":
                current_section = "summary"
                inline = stripped[len("SUMMARY:"):].strip()
                if inline:
                    section_lines["summary"].append(inline)

            elif matched_marker == "BULLETS:":
                current_section = "bullets"

            elif matched_marker == "TAGS:":
                current_section = None
                tags_raw = stripped[len("TAGS:"):].strip()
                result["tags"] = [
                    t.strip() for t in tags_raw.split(",") if t.strip()
                ]

            else:
                # Accumulate content under current section
                if current_section == "body":
                    section_lines["body"].append(line)
                elif current_section == "summary":
                    if stripped:  # skip blank lines in summary
                        section_lines["summary"].append(stripped)
                elif current_section == "bullets":
                    if stripped.startswith("- "):
                        result["bullets"].append(stripped[2:].strip())
                    elif stripped.startswith("•"):
                        result["bullets"].append(stripped[1:].strip())
                    elif stripped and not stripped.startswith("-"):
                        # numbered bullets like "1. point"
                        import re
                        m = re.match(r"^\d+[\.\)]\s+(.+)", stripped)
                        if m:
                            result["bullets"].append(m.group(1).strip())

        result["body"] = "\n".join(section_lines["body"]).strip()
        result["summary"] = " ".join(section_lines["summary"]).strip()

        return result