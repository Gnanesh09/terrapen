from governance.rules_engine import check_banned_words
from models.compliance import ComplianceFlag, FlagSeverity


class BrandMonitor:
    """Real-time brand governance. Runs on ALL outbound content before publish."""

    def scan(self, content: str, pipeline_id: str) -> list[ComplianceFlag]:
        flags = []
        for word in check_banned_words(content):
            flags.append(ComplianceFlag(
                original_text=word,
                flagged_reason=f"Banned brand/regulatory phrase detected: '{word}'",
                suggested_replacement="[Replace with compliant alternative]",
                severity=FlagSeverity.HIGH,
                rule_id="BRAND_BANNED_001",
            ))
        return flags


brand_monitor = BrandMonitor()
