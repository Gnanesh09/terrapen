from adapters.base_adapter import BaseAdapter
from models.article import Article


class EmailAdapter(BaseAdapter):
    channel_name = "email"

    def transform(self, article: Article, language: str = "en") -> dict:
        if language != "en" and language in article.localized_versions:
            loc = article.localized_versions[language]
            subject, preview = loc.title, loc.summary
        else:
            subject, preview = article.headline, article.body_short
        return {
            "subject": subject,
            "preview_text": preview[:150] if preview else "",
            "html_body": f"<h1>{subject}</h1><p>{preview}</p>",
            "tags": article.tags,
        }
