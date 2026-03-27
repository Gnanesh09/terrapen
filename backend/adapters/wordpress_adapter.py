from adapters.base_adapter import BaseAdapter
from models.article import Article


class WordPressAdapter(BaseAdapter):
    channel_name = "wordpress"

    def transform(self, article: Article, language: str = "en") -> dict:
        if language != "en" and language in article.localized_versions:
            loc = article.localized_versions[language]
            title, content = loc.title, loc.body
        else:
            title, content = article.headline, article.body_long
        return {
            "title": title,
            "content": content,
            "status": "publish",
            "tags": article.tags,
            "lang": language,
            "meta": {"author": article.author, "category": article.category},
        }
