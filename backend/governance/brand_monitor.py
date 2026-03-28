from governance.rules_engine import check_banned_words
from models.compliance import ComplianceFlag, FlagSeverity


class BrandMonitor:
    def scan(self, content: str, pipeline_id: str) -> list[ComplianceFlag]:
        return [
            ComplianceFlag(
                original_text=word,
                flagged_reason=f"Banned phrase detected: '{word}'",
                suggested_replacement="[Replace with compliant alternative]",
                severity=FlagSeverity.HIGH,
                rule_id="BRAND_001",
            )
            for word in check_banned_words(content)
        ]


brand_monitor = BrandMonitor()