import React, { useEffect, useState } from 'react';
import { songService, recommendationService } from '../services/api';
import SongCard from '../components/SongCard';
import useStore from '../store/useStore';
import { motion } from 'framer-motion';
import { RefreshCw, Sparkles, TrendingUp, Music, Trophy, Star, Zap } from 'lucide-react';
import NotificationToast from '../components/NotificationToast';

const Dashboard = () => {
  const { user, xp, level } = useStore();
  const [trending, setTrending] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [moodPicks, setMoodPicks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [recMode, setRecMode] = useState('hybrid');

  const nextLevelXP = level * 100;
  const currentXP = xp % 100;
  const progressPercent = (currentXP / 100) * 100;

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [trendingRes, recRes, moodRes] = await Promise.all([
        songService.getTrending(),
        recommendationService.get(recMode, 8),
        recommendationService.getMood('happy', 6)
      ]);
      setTrending(trendingRes.data);
      setRecommended(recRes.data);
      setMoodPicks(moodRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [recMode]);

  const refreshRecs = () => fetchData();

  return (
    <div className="flex-1 overflow-y-auto h-full p-8 space-y-12 relative">
      <NotificationToast />

      {/* Gamified Header */}
      <section className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 mb-8">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, type: "spring" }}
        >
          <h1 className="text-5xl font-black text-white mb-2 tracking-tight">
            Good Evening, <span className="neon-text drop-shadow-[0_0_15px_rgba(139,92,246,0.6)]">{user?.username || 'User'}</span> 👋
          </h1>
          <p className="text-gray-400 font-bold text-lg">Your musical evolution is in progress.</p>
        </motion.div>
        
        {/* Level & XP Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="glass-card p-6 min-w-[320px] border-neon-purple/30 relative overflow-hidden group hover:scale-[1.02] transition-transform shadow-2xl"
        >
          {/* Background Glow */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-neon-purple opacity-20 blur-3xl group-hover:opacity-40 transition-opacity"></div>
          
          <div className="flex items-center justify-between mb-4 relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-neon-gradient rounded-xl flex items-center justify-center shadow-neon-glow">
                <Trophy className="text-white" size={24} />
              </div>
              <div>
                <h3 className="text-white font-black text-xl uppercase tracking-widest">Level {level}</h3>
                <p className="text-neon-blue text-xs font-bold uppercase tracking-tighter">{xp} Total XP</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-yellow-400">
              <Star size={16} fill="currentColor" />
              <span className="font-black">PRO</span>
            </div>
          </div>

          <div className="relative h-4 bg-white/5 rounded-full overflow-hidden border border-white/10 p-[2px]">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 1.5, ease: "circOut" }}
              className="h-full bg-neon-gradient rounded-full shadow-neon-glow relative"
            >
              <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
            </motion.div>
          </div>
          
          <div className="flex justify-between mt-2 text-[10px] font-black uppercase tracking-widest text-gray-500">
            <span>{currentXP} XP</span>
            <span>{100 - currentXP} XP TO LEVEL {level + 1}</span>
          </div>
        </motion.div>
      </section>

      {/* Recommended Section with Cool Mode Switcher */}
      <section className="space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
              <Sparkles className="text-yellow-400" size={24} />
            </div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tight">Recommended for You</h2>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex bg-white/5 p-1.5 rounded-2xl border border-white/10 shadow-inner">
              {['Hybrid', 'Collaborative', 'Content'].map((mode) => (
                <button
                  key={mode}
                  onClick={() => setRecMode(mode.toLowerCase())}
                  className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-500 ${
                    recMode === mode.toLowerCase() 
                      ? 'bg-neon-gradient text-white shadow-neon-glow scale-105' 
                      : 'text-gray-500 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
            <motion.button 
              whileHover={{ rotate: 180, scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={refreshRecs}
              className="w-12 h-12 glass-button rounded-full flex items-center justify-center transition-all shadow-xl"
            >
              <RefreshCw size={22} className="text-neon-purple" />
            </motion.button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading ? (
            Array(8).fill(0).map((_, i) => (
              <div key={i} className="glass-card aspect-[4/5] animate-pulse"></div>
            ))
          ) : (
            recommended.map((song, i) => (
              <SongCard key={song.id} song={song} index={i} playlist={recommended} />
            ))
          )}
        </div>
      </section>

      {/* Trending Section */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <TrendingUp className="text-green-400" size={24} />
          <h2 className="text-2xl font-bold text-white">Trending Now</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {trending.map((song, i) => (
            <SongCard key={song.id} song={song} index={i} playlist={trending} />
          ))}
        </div>
      </section>

      {/* Mood Section */}
      <section className="space-y-6 pb-24">
        <div className="flex items-center gap-3">
          <Music className="text-blue-400" size={24} />
          <h2 className="text-2xl font-bold text-white">Based on Your Mood</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {moodPicks.map((song, i) => (
            <SongCard key={song.id} song={song} index={i} playlist={moodPicks} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
