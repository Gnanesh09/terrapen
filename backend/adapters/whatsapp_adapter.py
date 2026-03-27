from adapters.base_adapter import BaseAdapter
from models.article import Article


class WhatsAppAdapter(BaseAdapter):
    channel_name = "whatsapp"

    def transform(self, article: Article, language: str = "en") -> dict:
        if language != "en" and language in article.localized_versions:
            loc = article.localized_versions[language]
            headline, bullets = loc.title, loc.bullets
        else:
            headline, bullets = article.headline, article.body_bullets
        bullet_text = "\n".join([f"- {b}" for b in bullets[:3]])
        message = f"*{headline}*\n\n{bullet_text}\n\n_ZOOFLY News_"
        return {
            "messaging_product": "whatsapp",
            "type": "text",
            "text": {"body": message},
        }
