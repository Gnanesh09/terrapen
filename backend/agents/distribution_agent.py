from models.article import Article


class DistributionAgent:
    name = "distribution"

    def format_web(self, article: Article) -> dict:
        return {"headline": article.headline, "body": article.body_long,
                "summary": article.body_short, "tags": article.tags}

    def format_whatsapp(self, article: Article) -> str:
        bullets = "\n".join([f"* {b}" for b in article.body_bullets[:3]])
        return f"*{article.headline}*\n\n{bullets}\n\n_ZOOFLY News_"

    def format_twitter(self, article: Article) -> list[str]:
        tweets = [f"THREAD: {article.headline}"]
        for i, b in enumerate(article.body_bullets[:4], 1):
            tweets.append(f"{i}/ {b}")
        return tweets