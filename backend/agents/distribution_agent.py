from models.article import Article


class DistributionAgent:
    """Formats article for each channel. Actual API calls handled by adapters."""
    name = "distribution"

    def format_web(self, article: Article) -> dict:
        return {
            "type": "web_article",
            "headline": article.headline,
            "body": article.body_long,
            "summary": article.body_short,
            "tags": article.tags,
            "author": article.author,
            "category": article.category,
        }

    def format_whatsapp(self, article: Article) -> str:
        bullets = "\n".join([f"* {b}" for b in article.body_bullets[:3]])
        return f"*{article.headline}*\n\n{bullets}\n\n_By ZOOFLY News_"

    def format_twitter_thread(self, article: Article) -> list[str]:
        tweets = [f"THREAD: {article.headline}"]
        for i, b in enumerate(article.body_bullets[:4], 1):
            tweets.append(f"{i}/ {b}")
        hashtags = " ".join([f"#{t.replace(' ', '')}" for t in article.tags[:3]])
        tweets.append(f"Read full story. {hashtags}")
        return tweets

    def format_email(self, article: Article) -> dict:
        return {
            "subject": article.headline,
            "preview": article.body_short[:150],
            "html_body": f"<h1>{article.headline}</h1><p>{article.body_short}</p>",
        }
