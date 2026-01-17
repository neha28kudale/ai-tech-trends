from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import feedparser
from datetime import datetime

app = FastAPI()

users = {}
content_db = []

class User(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

RSS_FEEDS = {
    "ai-feed": "https://export.arxiv.org/rss/cs.AI",
    "articles": "https://feeds.feedburner.com/venturebeat"
}

@app.post("/api/users/")
async def signup(user: User):
    print(f"SIGNUP ATTEMPT: {user.email}")  # DEBUG
    if user.email in users:
        raise HTTPException(400, "Email exists")
    users[user.email] = user.password
    print(f"SUCCESS: Created {user.email}")  # DEBUG
    return {"message": "User created!"}

@app.post("/token")
async def login(email: str, password: str):
    print(f"LOGIN ATTEMPT: {email}")  # DEBUG
    if email in users and users[email] == password:
        return {"access_token": "fake-token", "token_type": "bearer"}
    raise HTTPException(400, "Wrong credentials")

@app.get("/api/content/{category}")
async def get_content(category: str):
    feed = feedparser.parse(RSS_FEEDS.get(category, RSS_FEEDS["ai-feed"]))
    return {
        "contents": [{
            "title": entry.title,
            "link": entry.link, 
            "summary": entry.summary[:200] + "...",
            "category": category
        } for entry in feed.entries[:10]],
        "stats": {"new_today": len(feed.entries)}
    }

print("🚀 Backend starting...")
