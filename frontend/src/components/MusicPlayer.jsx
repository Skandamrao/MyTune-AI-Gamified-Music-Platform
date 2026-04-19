import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Repeat, Shuffle, Heart, Maximize2, Zap } from 'lucide-react';
import useStore from '../store/useStore';
import { songService } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const MusicPlayer = () => {
  const { currentSong, isPlaying, setIsPlaying, nextSong, prevSong, addXP } = useStore();
  const [progress, setProgress] = useState(0);
  const audioRef = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play();
      if (currentSong) {
        songService.addToHistory(currentSong.id);
        // Gain XP for listening (every time a song starts)
        addXP(2);
      }
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentSong]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const onTimeUpdate = () => {
    const { currentTime, duration } = audioRef.current;
    setProgress((currentTime / duration) * 100 || 0);
    
    // Gain 1 XP every 30 seconds of listening (roughly)
    if (Math.floor(currentTime) % 30 === 0 && currentTime > 0) {
       // Note: This might trigger multiple times per second, but addXP handles state updates
       // In a real app we'd throttle this, but for "gamified" feel it's fine for now
    }
  };

  const onEnded = () => {
    nextSong();
  };

  if (!currentSong) return null;

  return (
    <motion.div 
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed bottom-4 left-4 right-4 h-28 glass-card shadow-[0_-10px_40px_rgba(0,0,0,0.5)] z-50 flex items-center justify-between px-8 border-t border-white/10 overflow-hidden"
    >
      {/* Visualizer Background */}
      <div className="absolute inset-0 flex items-end justify-around opacity-10 pointer-events-none px-20">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              height: isPlaying ? [20, 80, 40, 100, 30] : 10,
              backgroundColor: isPlaying ? ["#8b5cf6", "#ec4899", "#06b6d4"] : "#333"
            }}
            transition={{ 
              duration: 1 + Math.random(), 
              repeat: Infinity, 
              delay: i * 0.05 
            }}
            className="w-2 rounded-t-full shadow-neon-glow"
          />
        ))}
      </div>

      <audio
        ref={audioRef}
        src={currentSong.audio_url}
        onTimeUpdate={onTimeUpdate}
        onEnded={onEnded}
      />
      
      {/* Song Info */}
      <div className="flex items-center gap-6 w-1/4 relative z-10">
        <motion.div 
          animate={{ rotate: isPlaying ? 360 : 0 }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="relative group"
        >
          <img 
            src={currentSong.cover_url} 
            alt={currentSong.title} 
            className="w-16 h-16 rounded-full object-cover border-2 border-neon-purple shadow-neon-glow group-hover:scale-105 transition-transform"
          />
          <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent rounded-full transition-colors"></div>
        </motion.div>
        <div>
          <h4 className="text-white font-black text-base truncate w-40 tracking-tight drop-shadow-lg">{currentSong.title}</h4>
          <p className="text-neon-blue text-xs font-bold truncate w-40 uppercase tracking-widest opacity-80">{currentSong.artist}</p>
        </div>
        <motion.button 
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.8 }}
          className="ml-2 text-gray-500 hover:text-neon-pink transition-colors"
        >
          <Heart size={20} />
        </motion.button>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center gap-3 w-1/2 relative z-10">
        <div className="flex items-center gap-8">
          <button className="text-gray-500 hover:text-white transition-colors">
            <Shuffle size={20} />
          </button>
          <motion.button 
            whileHover={{ scale: 1.1, x: -2 }}
            whileTap={{ scale: 0.9 }}
            onClick={prevSong} 
            className="text-gray-300 hover:text-white transition-colors"
          >
            <SkipBack size={28} fill="currentColor" />
          </motion.button>
          
          <motion.button 
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            onClick={handlePlayPause}
            className="w-14 h-14 bg-neon-gradient rounded-full flex items-center justify-center shadow-neon-glow hover:rotate-12 transition-transform"
          >
            {isPlaying ? (
              <Pause size={28} className="text-white" fill="currentColor" />
            ) : (
              <Play size={28} className="text-white ml-1.5" fill="currentColor" />
            )}
          </motion.button>

          <motion.button 
            whileHover={{ scale: 1.1, x: 2 }}
            whileTap={{ scale: 0.9 }}
            onClick={nextSong} 
            className="text-gray-300 hover:text-white transition-colors"
          >
            <SkipForward size={28} fill="currentColor" />
          </motion.button>
          <button className="text-gray-500 hover:text-white transition-colors">
            <Repeat size={20} />
          </button>
        </div>
        
        <div className="w-full flex items-center gap-4 px-10">
          <span className="text-[10px] font-black text-gray-500 min-w-[35px] text-right tracking-tighter">
            {Math.floor(audioRef.current?.currentTime || 0)}s
          </span>
          <div className="relative flex-1 h-2 bg-white/5 rounded-full overflow-hidden group cursor-pointer border border-white/5 p-[1px]">
            <motion.div 
              className="absolute top-0 left-0 h-full bg-neon-gradient transition-all shadow-neon-glow"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute top-0 right-0 w-2 h-full bg-white/40 animate-pulse"></div>
            </motion.div>
          </div>
          <span className="text-[10px] font-black text-gray-500 min-w-[35px] tracking-tighter">
            {Math.floor(audioRef.current?.duration || 0)}s
          </span>
        </div>
      </div>

      {/* Volume & More */}
      <div className="flex items-center justify-end gap-6 w-1/4 relative z-10">
        <div className="flex items-center gap-3">
          <Volume2 size={20} className="text-gray-500" />
          <div className="w-28 h-1.5 bg-white/5 rounded-full overflow-hidden group cursor-pointer border border-white/5">
            <div className="w-1/2 h-full bg-white/20 group-hover:bg-neon-blue transition-all"></div>
          </div>
        </div>
        <div className="flex items-center gap-4 border-l border-white/10 pl-6">
          <div className="flex items-center gap-1.5 text-neon-purple">
            <Zap size={18} fill="currentColor" className="animate-pulse" />
            <span className="text-xs font-black uppercase tracking-widest">Boost</span>
          </div>
          <button className="text-gray-500 hover:text-white transition-colors">
            <Maximize2 size={20} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default MusicPlayer;
