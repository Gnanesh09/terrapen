RULES: dict[str, list[str]] = {
    "sebi": [
        "Do not use guaranteed returns or risk-free for investments",
        "Do not make specific price targets without citing a registered analyst",
        "Do not use will definitely or certain to rise or fall for stocks",
        "Include risk disclaimer for any investment recommendation",
        "Do not name specific stocks as buy without SEBI analyst disclosure",
    ],
    "healthcare": [
        "Do not provide specific medical diagnoses",
        "Do not recommend specific drugs or dosages",
        "Always recommend consulting a qualified physician",
        "Do not make absolute cure claims",
    ],
    "finance": [
        "All financial figures must cite their source",
        "Do not project specific ROI without caveats",
        "Include standard financial disclaimer",
    ],
    "general": [
        "Do not make unverified factual claims",
        "Avoid defamatory language",
        "Maintain professional neutral tone",
        "Avoid sensationalist or clickbait language",
    ],
}

BANNED_WORDS = [
    "guaranteed returns", "risk-free investment", "100% returns",
    "get rich quick", "certain profit", "no risk", "definitely will rise",
    "guaranteed profit", "double your money",
]


def get_rules_for_domain(domain: str) -> list[str]:
    return RULES.get("general", []) + RULES.get(domain.lower(), [])


def check_banned_words(text: str) -> list[str]:
    return [w for w in BANNED_WORDS if w in text.lower()]