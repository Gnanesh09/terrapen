from adapters.base_adapter import BaseAdapter
from models.article import Article


class TwitterAdapter(BaseAdapter):
    channel_name = "twitter"

    def transform(self, article: Article, language: str = "en") -> dict:
        tweets = [f"THREAD: {article.headline}"]
        for i, bullet in enumerate(article.body_bullets[:4], 1):
            tweets.append(f"{i}/ {bullet}")
        hashtags = " ".join([f"#{t.replace(' ', '')}" for t in article.tags[:3]])
        tweets.append(f"Read more. {hashtags}")
        return {"tweets": tweets}
