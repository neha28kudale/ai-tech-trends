from celery import Celery
from scraper import fetch_rss
from database import db

celery_app = Celery('tasks', broker=os.getenv('REDIS_URL'))

@celery_app.task
def update_content(category):
    contents = asyncio.run(fetch_rss(category))
    db.content.insert_many(contents)
    return f"Updated {len(contents)} items for {category}"
