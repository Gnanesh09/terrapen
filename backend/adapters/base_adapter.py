from abc import ABC, abstractmethod
from models.article import Article
from models.distribution import PublishResult, PublishStatus
import httpx


class BaseAdapter(ABC):
    channel_name: str = "base"

    @abstractmethod
    def transform(self, article: Article, language: str = "en") -> dict:
        pass

    async def publish(self, article: Article, endpoint: str,
                      headers: dict = {}, language: str = "en") -> PublishResult:
        payload = self.transform(article, language)
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                r = await client.post(endpoint, json=payload, headers=headers)
                return PublishResult(
                    channel=self.channel_name,
                    status=PublishStatus.SUCCESS if r.status_code < 300 else PublishStatus.FAILED,
                    response_code=r.status_code,
                    published_url=r.headers.get("Location"),
                )
        except Exception as e:
            return PublishResult(channel=self.channel_name,
                                 status=PublishStatus.FAILED, error_message=str(e))