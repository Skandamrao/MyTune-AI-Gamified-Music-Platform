from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Table
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from backend.database.database import Base

# Association table for Likes
likes_table = Table(
    'likes',
    Base.metadata,
    Column('user_id', Integer, ForeignKey('users.id')),
    Column('song_id', Integer, ForeignKey('songs.id'))
)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    ratings = relationship("Rating", back_populates="user")
    liked_songs = relationship("Song", secondary=likes_table, back_populates="liked_by")
    history = relationship("ListenHistory", back_populates="user")

class Song(Base):
    __tablename__ = "songs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    artist = Column(String, index=True)
    album = Column(String)
    genre = Column(String)
    cover_url = Column(String)
    audio_url = Column(String)
    
    # Audio Features (for Content-Based filtering)
    tempo = Column(Float)
    energy = Column(Float)
    danceability = Column(Float)
    valence = Column(Float)
    acousticness = Column(Float)

    # Relationships
    ratings = relationship("Rating", back_populates="song")
    liked_by = relationship("User", secondary=likes_table, back_populates="liked_songs")
    history = relationship("ListenHistory", back_populates="song")

class Rating(Base):
    __tablename__ = "ratings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    song_id = Column(Integer, ForeignKey("songs.id"))
    rating = Column(Float)  # 1-5 scale
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="ratings")
    song = relationship("Song", back_populates="ratings")

class ListenHistory(Base):
    __tablename__ = "history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    song_id = Column(Integer, ForeignKey("songs.id"))
    played_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="history")
    song = relationship("Song", back_populates="history")
