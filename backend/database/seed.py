import sys
import os
from sqlalchemy.orm import Session
from backend.database.database import SessionLocal, engine, Base
from backend.models.models import Song, User, Rating
from backend.auth.auth import get_password_hash
import random

# Add parent directory to path to allow imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def seed_data():
    # Create tables
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    # Clear existing data for a fresh start
    print("Clearing existing data...")
    db.query(Rating).delete()
    db.query(Song).delete()
    db.query(User).delete()
    db.commit()

    # Seed a default user
    print("Seeding default user...")
    default_user = User(
        username="user123",
        email="user@mytune.com",
        hashed_password=get_password_hash("password123")
    )
    db.add(default_user)
    db.commit()

    # Sample song data
    sample_songs = [
        # Pop
        {"title": "Blinding Lights", "artist": "The Weeknd", "album": "After Hours", "genre": "Pop", 
         "cover_url": "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=400&h=400&fit=crop", 
         "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
         "tempo": 171.0, "energy": 0.73, "danceability": 0.51, "valence": 0.33, "acousticness": 0.001},
        
        {"title": "Levitating", "artist": "Dua Lipa", "album": "Future Nostalgia", "genre": "Pop", 
         "cover_url": "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=400&h=400&fit=crop", 
         "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
         "tempo": 103.0, "energy": 0.82, "danceability": 0.70, "valence": 0.91, "acousticness": 0.008},

        # Rock
        {"title": "Bohemian Rhapsody", "artist": "Queen", "album": "A Night at the Opera", "genre": "Rock", 
         "cover_url": "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop", 
         "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
         "tempo": 143.0, "energy": 0.40, "danceability": 0.39, "valence": 0.22, "acousticness": 0.27},

        # Hip Hop
        {"title": "God's Plan", "artist": "Drake", "album": "Scorpion", "genre": "Hip Hop", 
         "cover_url": "https://images.unsplash.com/photo-1459749411177-042180ce673c?w=400&h=400&fit=crop", 
         "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
         "tempo": 77.0, "energy": 0.45, "danceability": 0.75, "valence": 0.35, "acousticness": 0.03},

        # Electronic
        {"title": "Get Lucky", "artist": "Daft Punk", "album": "Random Access Memories", "genre": "Electronic", 
         "cover_url": "https://images.unsplash.com/photo-1514525253361-bee8718a300a?w=400&h=400&fit=crop", 
         "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
         "tempo": 116.0, "energy": 0.81, "danceability": 0.79, "valence": 0.67, "acousticness": 0.04},
         
        # Jazz
        {"title": "Fly Me To The Moon", "artist": "Frank Sinatra", "album": "It Might as Well Be Swing", "genre": "Jazz", 
         "cover_url": "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&h=400&fit=crop", 
         "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
         "tempo": 119.0, "energy": 0.25, "danceability": 0.60, "valence": 0.50, "acousticness": 0.70},
         
        # Lo-fi
        {"title": "Chill Study Beats", "artist": "Lofi Girl", "album": "Study Session", "genre": "Lofi", 
         "cover_url": "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=400&h=400&fit=crop", 
         "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
         "tempo": 80.0, "energy": 0.20, "danceability": 0.40, "valence": 0.30, "acousticness": 0.80},

        # Add more variety
        {"title": "Shape of You", "artist": "Ed Sheeran", "album": "Divide", "genre": "Pop", 
         "cover_url": "https://images.unsplash.com/photo-1453090927415-5f45085b65c0?w=400&h=400&fit=crop", 
         "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
         "tempo": 96.0, "energy": 0.65, "danceability": 0.82, "valence": 0.93, "acousticness": 0.58},
         
        {"title": "Thunderstruck", "artist": "AC/DC", "album": "The Razors Edge", "genre": "Rock", 
         "cover_url": "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=400&h=400&fit=crop", 
         "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
         "tempo": 133.0, "energy": 0.89, "danceability": 0.50, "valence": 0.28, "acousticness": 0.001},
         
        {"title": "Starboy", "artist": "The Weeknd", "album": "Starboy", "genre": "Pop", 
         "cover_url": "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&h=400&fit=crop", 
         "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
         "tempo": 186.0, "energy": 0.59, "danceability": 0.68, "valence": 0.49, "acousticness": 0.14},
    ]

    for song_data in sample_songs:
        song = Song(**song_data)
        db.add(song)
    
    db.commit()
    print(f"Seeded {len(sample_songs)} songs.")
    db.close()

if __name__ == "__main__":
    seed_data()
