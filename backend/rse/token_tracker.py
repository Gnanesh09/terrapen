import tiktoken
from typing import Dict

_encoder = tiktoken.get_encoding("cl100k_base")


class TokenTracker:
    def __init__(self, pipeline_id: str):
        self.pipeline_id = pipeline_id
        self.baseline_tokens: Dict[str, int] = {}
        self.rse_tokens: Dict[str, int] = {}

    def count(self, text: str) -> int:
        return len(_encoder.encode(str(text)))

    def record_baseline(self, step: str, full_context: str):
        self.baseline_tokens[step] = self.count(full_context)

    def record_rse(self, step: str, delta_only: str):
        self.rse_tokens[step] = self.count(delta_only)

    def summary(self) -> dict:
        total_b = sum(self.baseline_tokens.values())
        total_r = sum(self.rse_tokens.values())
        reduction = round((1 - total_r / max(total_b, 1)) * 100, 1)
        cost_per_1k = 0.01
        return {
            "pipeline_id": self.pipeline_id,
            "baseline_total_tokens": total_b,
            "rse_total_tokens": total_r,
            "reduction_percent": reduction,
            "cost_baseline_usd": round(total_b / 1000 * cost_per_1k, 5),
            "cost_rse_usd": round(total_r / 1000 * cost_per_1k, 5),
            "cost_saved_usd": round((total_b - total_r) / 1000 * cost_per_1k, 5),
            "per_step_baseline": self.baseline_tokens,
            "per_step_rse": self.rse_tokens,
        }
