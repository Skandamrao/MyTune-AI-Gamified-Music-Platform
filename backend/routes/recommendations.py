from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from backend.database.database import get_db
from backend.models.models import User, Song
from backend.auth.auth import get_current_user
from backend.recommender.engine import RecommendationEngine
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()

class SongOut(BaseModel):
    id: int
    title: str
    artist: str
    album: str
    genre: str
    cover_url: str
    audio_url: str
    tempo: float
    energy: float
    danceability: float
    valence: float
    acousticness: float
    is_liked: Optional[bool] = False

    class Config:
        orm_mode = True

@router.get("/", response_model=List[SongOut])
async def get_recommendations(
    mode: str = Query("hybrid", regex="^(content|collaborative|hybrid)$"),
    n: int = 10,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    engine = RecommendationEngine(db)
    if not engine.load_data():
        return []
        
    if mode == "content":
        # Get recommendations based on last liked song
        if not current_user.liked_songs:
            # Cold start: trending
            return db.query(Song).limit(n).all()
        last_liked = current_user.liked_songs[-1]
        song_ids = engine.get_content_recommendations(last_liked.id, n=n)
    elif mode == "collaborative":
        song_ids = engine.get_collaborative_recommendations(current_user.id, n=n)
    else:  # hybrid
        song_ids = engine.get_hybrid_recommendations(current_user.id, n=n)
        
    recommended_songs = db.query(Song).filter(Song.id.in_(song_ids)).all()
    
    # Sort to match song_ids order
    song_map = {s.id: s for s in recommended_songs}
    sorted_songs = [song_map[sid] for sid in song_ids if sid in song_map]
    
    for song in sorted_songs:
        song.is_liked = current_user in song.liked_by
    return sorted_songs

@router.get("/mood/{mood}", response_model=List[SongOut])
async def get_mood_recommendations(
    mood: str,
    n: int = 10,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    engine = RecommendationEngine(db)
    if not engine.load_data():
        return []
        
    song_ids = engine.get_mood_recommendations(mood, n=n)
    mood_songs = db.query(Song).filter(Song.id.in_(song_ids)).all()
    
    # Sort to match song_ids order
    song_map = {s.id: s for s in mood_songs}
    sorted_songs = [song_map[sid] for sid in song_ids if sid in song_map]

    for song in sorted_songs:
        if current_user:
            song.is_liked = current_user in song.liked_by
    return sorted_songs

@router.get("/similar/{song_id}", response_model=List[SongOut])
async def get_similar_songs(
    song_id: int,
    n: int = 5,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    engine = RecommendationEngine(db)
    if not engine.load_data():
        return []
        
    song_ids = engine.get_content_recommendations(song_id, n=n)
    similar_songs = db.query(Song).filter(Song.id.in_(song_ids)).all()
    
    # Sort to match song_ids order
    song_map = {s.id: s for s in similar_songs}
    sorted_songs = [song_map[sid] for sid in song_ids if sid in song_map]

    for song in sorted_songs:
        if current_user:
            song.is_liked = current_user in song.liked_by
    return sorted_songs
