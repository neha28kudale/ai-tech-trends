from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class Content(BaseModel):
    title: str
    link: str
    summary: str
    category: str  # ai-feed, articles, papers, videos
    pub_date: datetime
    source: str

class User(BaseModel):
    email: str
    password: str  # hashed

class Token(BaseModel):
    access_token: str
    token_type: str
