import pandas as pd
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MinMaxScaler
try:
    from surprise import Dataset, Reader, SVD
    from surprise.model_selection import train_test_split
    SURPRISE_AVAILABLE = True
except ImportError:
    SURPRISE_AVAILABLE = False
from sqlalchemy.orm import Session
from backend.models.models import Song, User, Rating
import joblib
import os

class RecommendationEngine:
    def __init__(self, db: Session):
        self.db = db
        self.songs_df = None
        self.ratings_df = None
        self.content_matrix = None
        self.svd_model = None

    def load_data(self):
        # Load songs into DataFrame
        songs = self.db.query(Song).all()
        if not songs:
            return False
            
        self.songs_df = pd.DataFrame([{
            'id': s.id,
            'title': s.title,
            'artist': s.artist,
            'genre': s.genre,
            'tempo': s.tempo,
            'energy': s.energy,
            'danceability': s.danceability,
            'valence': s.valence,
            'acousticness': s.acousticness
        } for s in songs])

        # Load ratings into DataFrame
        ratings = self.db.query(Rating).all()
        if ratings:
            self.ratings_df = pd.DataFrame([{
                'user_id': r.user_id,
                'song_id': r.song_id,
                'rating': r.rating
            } for r in ratings])
        else:
            self.ratings_df = pd.DataFrame(columns=['user_id', 'song_id', 'rating'])

        return True

    def build_content_model(self):
        if self.songs_df is None or self.songs_df.empty:
            return
            
        # Features for similarity
        features = ['tempo', 'energy', 'danceability', 'valence', 'acousticness']
        
        # Scale numerical features
        scaler = MinMaxScaler()
        scaled_features = scaler.fit_transform(self.songs_df[features])
        
        # One-hot encode genres
        genres_encoded = pd.get_dummies(self.songs_df['genre'], prefix='genre')
        
        # Combine features
        combined_features = np.hstack([scaled_features, genres_encoded.values])
        
        # Compute cosine similarity
        self.content_matrix = cosine_similarity(combined_features)

    def build_collaborative_model(self):
        if not SURPRISE_AVAILABLE:
            print("Surprise library not available. Skipping collaborative model.")
            return

        if self.ratings_df is None or self.ratings_df.empty or len(self.ratings_df) < 5:
            return
            
        # Prepare data for Surprise
        reader = Reader(rating_scale=(1, 5))
        data = Dataset.load_from_df(self.ratings_df[['user_id', 'song_id', 'rating']], reader)
        
        # Train SVD model
        trainset = data.build_full_trainset()
        self.svd_model = SVD()
        self.svd_model.fit(trainset)

    def get_content_recommendations(self, song_id, n=10):
        if self.content_matrix is None:
            self.build_content_model()
            
        idx = self.songs_df[self.songs_df['id'] == song_id].index[0]
        sim_scores = list(enumerate(self.content_matrix[idx]))
        sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)
        
        # Skip the song itself (index 0)
        sim_scores = sim_scores[1:n+1]
        song_indices = [i[0] for i in sim_scores]
        
        return self.songs_df.iloc[song_indices]['id'].tolist()

    def get_collaborative_recommendations(self, user_id, n=10):
        if not SURPRISE_AVAILABLE or self.svd_model is None:
            # Fallback to content-based or trending if collab is not available
            user = self.db.query(User).filter(User.id == user_id).first()
            if user and user.liked_songs:
                return self.get_content_recommendations(user.liked_songs[-1].id, n=n)
            return self.songs_df.sample(min(n, len(self.songs_df)))['id'].tolist()
            
        # Get all song IDs
        all_song_ids = self.songs_df['id'].unique()
        
        # Predict ratings for all songs the user hasn't rated yet
        user_rated_songs = self.ratings_df[self.ratings_df['user_id'] == user_id]['song_id'].tolist()
        songs_to_predict = [sid for sid in all_song_ids if sid not in user_rated_songs]
        
        predictions = [self.svd_model.predict(user_id, sid) for sid in songs_to_predict]
        predictions.sort(key=lambda x: x.est, reverse=True)
        
        return [p.iid for p in predictions[:n]]

    def get_hybrid_recommendations(self, user_id, n=10):
        # 50/50 mix of collaborative and content-based from liked songs
        collab_recs = self.get_collaborative_recommendations(user_id, n=n)
        
        # Get liked songs
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user or not user.liked_songs:
            return collab_recs if collab_recs else self.songs_df.sample(min(n, len(self.songs_df)))['id'].tolist()
            
        # Get content-based from last liked song
        last_liked_song = user.liked_songs[-1]
        content_recs = self.get_content_recommendations(last_liked_song.id, n=n)
        
        # Mix them
        hybrid = list(set(collab_recs[:n//2] + content_recs[:n//2]))
        
        # Fill if needed
        if len(hybrid) < n:
            remaining = [sid for sid in (collab_recs + content_recs) if sid not in hybrid]
            hybrid.extend(remaining[:n - len(hybrid)])
            
        return hybrid

    def get_mood_recommendations(self, mood, n=10):
        # mood can be: 'happy', 'sad', 'energetic', 'calm'
        if self.songs_df is None:
            self.load_data()
            
        df = self.songs_df.copy()
        
        if mood == 'happy':
            # High valence, high energy
            df['mood_score'] = df['valence'] * 0.7 + df['energy'] * 0.3
        elif mood == 'sad':
            # Low valence, low energy
            df['mood_score'] = (1 - df['valence']) * 0.7 + (1 - df['energy']) * 0.3
        elif mood == 'energetic':
            # High energy, high danceability
            df['mood_score'] = df['energy'] * 0.7 + df['danceability'] * 0.3
        elif mood == 'calm':
            # Low energy, high acousticness
            df['mood_score'] = (1 - df['energy']) * 0.7 + df['acousticness'] * 0.3
        else:
            return df.sample(n)['id'].tolist()
            
        return df.sort_values(by='mood_score', ascending=False).head(n)['id'].tolist()
