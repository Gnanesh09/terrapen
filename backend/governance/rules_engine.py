RULES: dict[str, list[str]] = {
    "sebi": [
        "Do not use guaranteed returns or risk-free for investments",
        "Do not make specific price targets without citing a registered analyst",
        "Do not use will definitely, certain to rise or fall for stock predictions",
        "Include risk disclaimer for any investment recommendation",
        "Do not name specific stocks as buy without SEBI-registered analyst disclosure",
    ],
    "healthcare": [
        "Do not provide specific medical diagnoses",
        "Do not recommend specific drugs or dosages without prescription",
        "Always recommend consulting a qualified physician",
        "Do not make absolute cure claims",
    ],
    "finance": [
        "All financial figures must cite their source",
        "Do not project specific ROI without caveats",
        "Include standard financial disclaimer",
        "Do not guarantee future performance",
    ],
    "general": [
        "Do not make unverified factual claims",
        "Avoid defamatory language about individuals or companies",
        "Maintain professional and neutral tone",
        "Avoid sensationalist or clickbait language",
        "Avoid gender, caste, or religious bias",
    ],
}

BANNED_WORDS: list[str] = [
    "guaranteed returns", "risk-free investment", "100% returns",
    "get rich quick", "certain profit", "no risk", "definitely will rise",
    "guaranteed profit", "double your money",
]


def get_rules_for_domain(domain: str) -> list[str]:
    base = RULES.get("general", [])
    domain_rules = RULES.get(domain.lower(), [])
    return base + domain_rules


def check_banned_words(text: str) -> list[str]:
    text_lower = text.lower()
    return [w for w in BANNED_WORDS if w in text_lower]
