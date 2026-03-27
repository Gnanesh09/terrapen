from adapters.base_adapter import BaseAdapter
from models.article import Article
from models.distribution import CustomEndpoint, PublishResult, PublishStatus
import httpx
import json


class CustomAdapter(BaseAdapter):
    """
    User-defined adapter for ANY external endpoint.
    Uses {{placeholder}} syntax in payload_template.
    Supported: {{title}}, {{body}}, {{summary}}, {{tags}}, {{author}}, {{language}}
    """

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

        payload_str = json.dumps(self.config.payload_template)
        for key, value in data.items():
            payload_str = payload_str.replace("{{" + key + "}}", str(value))
        return json.loads(payload_str)

    async def publish(
        self, article: Article, endpoint: str = "",
        headers: dict = {}, language: str = "en"
    ) -> PublishResult:
        target_url = endpoint or self.config.url
        target_headers = {**self.config.headers, **headers}

        if self.config.auth_type == "bearer" and self.config.auth_value:
            target_headers["Authorization"] = f"Bearer {self.config.auth_value}"
        elif self.config.auth_type == "api_key" and self.config.auth_value:
            target_headers["X-API-Key"] = self.config.auth_value
        elif self.config.auth_type == "basic" and self.config.auth_value:
            target_headers["Authorization"] = f"Basic {self.config.auth_value}"

        return await super().publish(article, target_url, target_headers, language)
