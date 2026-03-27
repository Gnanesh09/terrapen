from agents.base_agent import BaseAgent
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from models.compliance import ComplianceReport, ComplianceFlag
from models.article import Article
from governance.rules_engine import get_rules_for_domain
from rse.engine import update_state

COMPLIANCE_PROMPT = """{rse_context}

COMPLIANCE DOMAIN: {domain}
ACTIVE RULES:
{rules}

Article to review (delta):
{article_body}

Review for compliance violations. Return ONLY valid JSON:
{{
  "flags": [
    {{
      "line_number": null,
      "original_text": "exact text that violates",
      "flagged_reason": "specific reason why",
      "suggested_replacement": "compliant replacement text",
      "severity": "high",
      "rule_id": "SEBI_001"
    }}
  ],
  "overall_status": "clean"
}}
If no violations found: {{"flags": [], "overall_status": "clean"}}
"""


class ComplianceAgent(BaseAgent):
    name = "compliance"

    async def run(
        self, pipeline_id: str, article: Article, domain: str = "general"
    ) -> ComplianceReport:
        state = await self.get_context(pipeline_id)
        rules = get_rules_for_domain(domain)

        chain = (
            ChatPromptTemplate.from_template(COMPLIANCE_PROMPT)
            | self.get_llm(temperature=0.0)
            | JsonOutputParser()
        )
        result = await chain.ainvoke({
            "rse_context": self.build_rse_context(state),
            "domain": domain,
            "rules": "\n".join([f"- {r}" for r in rules]),
            "article_body": article.body_long,
        })

        flags = []
        for f in result.get("flags", []):
            try:
                flags.append(ComplianceFlag(**f))
            except Exception:
                pass

        await update_state(
            pipeline_id, "compliance", {},
            delta_text=article.body_long[:500]
        )

        return ComplianceReport(
            pipeline_id=pipeline_id,
            flags=flags,
            overall_status=result.get("overall_status", "clean"),
        )
