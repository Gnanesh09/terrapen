from adapters.base_adapter import BaseAdapter
from models.article import Article
from models.distribution import CustomEndpoint, PublishResult, PublishStatus
import httpx
import json
import re


class CustomAdapter(BaseAdapter):
    def __init__(self, config: CustomEndpoint):
        self.config = config
        self.channel_name = config.name

    def transform(self, article: Article, language: str = "en") -> dict:
        if language != "en" and language in article.localized_versions:
            loc = article.localized_versions[language]
            data = {"title": loc.title, "body": loc.body, "summary": loc.summary}
        else:
            data = {
                "title": article.headline,
                "body": article.body_long,
                "summary": article.body_short,
            }
        data.update({
            "tags": ", ".join(article.tags),
            "author": article.author,
            "language": language,
            "category": article.category,
        })

        # Build payload by direct dict substitution — NOT string replace on JSON
        # This avoids JSON breaking on newlines/special chars in article body
        def fill_template(obj, data):
            if isinstance(obj, dict):
                return {k: fill_template(v, data) for k, v in obj.items()}
            elif isinstance(obj, list):
                return [fill_template(i, data) for i in obj]
            elif isinstance(obj, str):
                for key, value in data.items():
                    placeholder = "{{" + key + "}}"
                    if obj == placeholder:
                        # Full value replacement — preserves type + special chars
                        return value
                    elif placeholder in obj:
                        obj = obj.replace(placeholder, str(value))
                return obj
            return obj

        return fill_template(self.config.payload_template, data)

    async def publish(
        self,
        article: Article,
        endpoint: str = "",
        headers: dict = {},
        language: str = "en",
    ) -> PublishResult:
        url = endpoint or self.config.url
        hdrs = {**self.config.headers, **headers}
        if self.config.auth_type == "bearer" and self.config.auth_value:
            hdrs["Authorization"] = f"Bearer {self.config.auth_value}"
        elif self.config.auth_type == "api_key" and self.config.auth_value:
            hdrs["X-API-Key"] = self.config.auth_value
        elif self.config.auth_type == "basic" and self.config.auth_value:
            hdrs["Authorization"] = f"Basic {self.config.auth_value}"
        return await super().publish(article, url, hdrs, language)