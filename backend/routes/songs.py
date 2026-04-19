from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from backend.database.database import get_db
from backend.models.models import User, Song, Rating, ListenHistory
from backend.auth.auth import get_current_user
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

class RatingCreate(BaseModel):
    song_id: int
    rating: float

@router.get("/", response_model=List[SongOut])
async def get_songs(
    skip: int = 0, 
    limit: int = 20, 
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    songs = db.query(Song).offset(skip).limit(limit).all()
    
    # Check if user has liked each song
    for song in songs:
        if current_user:
            song.is_liked = current_user in song.liked_by
    return songs

@router.get("/search", response_model=List[SongOut])
async def search_songs(
    q: str = Query(..., min_length=1), 
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    search_filter = or_(
        Song.title.ilike(f"%{q}%"),
        Song.artist.ilike(f"%{q}%"),
        Song.genre.ilike(f"%{q}%"),
        Song.album.ilike(f"%{q}%")
    )
    songs = db.query(Song).filter(search_filter).limit(10).all()
    
    for song in songs:
        if current_user:
            song.is_liked = current_user in song.liked_by
    return songs

@router.post("/like/{song_id}")
async def like_song(song_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    song = db.query(Song).filter(Song.id == song_id).first()
    if not song:
        raise HTTPException(status_code=404, detail="Song not found")
    
    if song in current_user.liked_songs:
        current_user.liked_songs.remove(song)
        message = "Song unliked"
    else:
        current_user.liked_songs.append(song)
        message = "Song liked"
    
    db.commit()
    return {"message": message}

@router.post("/rate")
async def rate_song(rating_data: RatingCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    song = db.query(Song).filter(Song.id == rating_data.song_id).first()
    if not song:
        raise HTTPException(status_code=404, detail="Song not found")
    
    # Check if rating already exists
    existing_rating = db.query(Rating).filter(
        Rating.user_id == current_user.id, 
        Rating.song_id == rating_data.song_id
    ).first()
    
    if existing_rating:
        existing_rating.rating = rating_data.rating
    else:
        new_rating = Rating(
            user_id=current_user.id,
            song_id=rating_data.song_id,
            rating=rating_data.rating
        )
        db.add(new_rating)
    
    db.commit()
    return {"message": "Rating saved"}

@router.post("/history/{song_id}")
async def add_to_history(song_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    new_history = ListenHistory(user_id=current_user.id, song_id=song_id)
    db.add(new_history)
    db.commit()
    return {"message": "History updated"}

@router.get("/trending", response_model=List[SongOut])
async def get_trending(db: Session = Depends(get_db), current_user: Optional[User] = Depends(get_current_user)):
    # Trending based on number of likes (simplified)
    from sqlalchemy import func
    trending_songs = (
        db.query(Song)
        .join(Song.liked_by)
        .group_by(Song.id)
        .order_by(func.count(User.id).desc())
        .limit(10)
        .all()
    )
    
    # If not enough trending, fill with random/new songs
    if len(trending_songs) < 5:
        trending_songs = db.query(Song).limit(10).all()

    for song in trending_songs:
        if current_user:
            song.is_liked = current_user in song.liked_by
    return trending_songs
