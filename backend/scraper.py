import feedparser
import aiohttp
from bs4 import BeautifulSoup
import asyncio
from datetime import datetime

RSS_FEEDS = {
    "ai-feed": ["http://export.arxiv.org/rss/cs.AI", "https://hnrss.org/front?point=100"],
    "articles": ["https://feeds.feedburner.com/venturebeat"],
    "papers": ["http://arxiv.org/rss/cs.LG"],
    "repos": ["https://github.com/trending/javascript/weekly.atom"]  # GitHub RSS
}

async def scrape_content(session, url):
    async with session.get(url) as resp:
        soup = BeautifulSoup(await resp.text(), 'html.parser')
        return soup.get_text()[:200]

async def fetch_rss(category):
    feed = feedparser.parse(RSS_FEEDS.get(category, []))
    contents = []
    async with aiohttp.ClientSession() as session:
        for entry in feed.entries[:10]:
            summary = await scrape_content(session, entry.link)
            contents.append({
                "title": entry.title,
                "link": entry.link,
                "summary": summary,
                "category": category,
                "pub_date": datetime.now(),
                "source": entry.get('source', 'RSS')
            })
    return contents
