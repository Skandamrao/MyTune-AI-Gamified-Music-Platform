import React, { useState } from 'react';
import { Play, Pause, Heart, MoreHorizontal, Sparkles } from 'lucide-react';
import useStore from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';

const SongCard = ({ song, index, playlist }) => {
  const { currentSong, isPlaying, playSongFromList, setIsPlaying, addXP } = useStore();
  const [isHovered, setIsHovered] = useState(false);
  const [isLiked, setIsLiked] = useState(song.is_liked || false);
  const [showParticle, setShowParticle] = useState(false);

  const isActive = currentSong?.id === song.id;

  const handlePlay = (e) => {
    e.stopPropagation();
    if (isActive) {
      setIsPlaying(!isPlaying);
    } else {
      playSongFromList(song, index, playlist);
      addXP(5); // Gain 5 XP on play
    }
  };

  const toggleLike = (e) => {
    e.stopPropagation();
    if (!isLiked) {
      addXP(15); // Gain 15 XP on like
      setShowParticle(true);
      setTimeout(() => setShowParticle(false), 1000);
    }
    setIsLiked(!isLiked);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 30, rotateX: 20 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      whileHover={{ 
        scale: 1.05, 
        y: -10, 
        rotateY: 5,
        transition: { type: "spring", stiffness: 300, damping: 20 } 
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative glass-card p-4 transition-all duration-500 hover:bg-white/10 cursor-pointer overflow-hidden border border-white/5 perspective-1000"
    >
      <div className="relative aspect-square mb-4 rounded-xl overflow-hidden shadow-2xl">
        <img 
          src={song.cover_url} 
          alt={song.title} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        
        {/* Play Button Overlay */}
        <AnimatePresence>
          {(isHovered || isActive) && (
            <motion.div
              initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
              animate={{ opacity: 1, backdropFilter: "blur(4px)" }}
              exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
              className="absolute inset-0 bg-black/40 flex items-center justify-center transition-all duration-300"
            >
              <motion.button
                whileHover={{ scale: 1.2, rotate: 15 }}
                whileTap={{ scale: 0.8, rotate: -15 }}
                onClick={handlePlay}
                className="w-16 h-16 bg-neon-gradient rounded-full flex items-center justify-center shadow-neon-glow"
              >
                {isActive && isPlaying ? (
                  <Pause size={32} className="text-white ml-0.5" fill="currentColor" />
                ) : (
                  <Play size={32} className="text-white ml-1.5" fill="currentColor" />
                )}
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Particles on Like */}
        <AnimatePresence>
          {showParticle && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
                  animate={{ 
                    opacity: 0, 
                    scale: 1.5, 
                    x: (Math.random() - 0.5) * 100, 
                    y: (Math.random() - 0.5) * 100 
                  }}
                  transition={{ duration: 0.8 }}
                  className="absolute"
                >
                  <Sparkles className="text-yellow-400" size={20} />
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>

        {/* Animated Waveform for Active Song */}
        {isActive && isPlaying && (
          <div className="absolute bottom-4 left-4 flex items-end gap-1.5 h-10">
            {[1, 2, 3, 4, 5].map((i) => (
              <motion.div
                key={i}
                animate={{ 
                  height: [8, 32, 16, 40, 12],
                  backgroundColor: ["#8b5cf6", "#ec4899", "#06b6d4"]
                }}
                transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.12 }}
                className="w-2 rounded-full shadow-neon-glow"
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-between items-start pr-1 relative z-10">
        <div className="flex-1 min-w-0">
          <h3 className={`font-bold text-lg truncate mb-1 transition-colors ${isActive ? 'text-neon-purple drop-shadow-[0_0_8px_rgba(139,92,246,0.8)]' : 'text-white'}`}>
            {song.title}
          </h3>
          <p className="text-gray-400 text-sm truncate font-semibold group-hover:text-neon-blue transition-colors">
            {song.artist}
          </p>
        </div>
        
        <div className="flex flex-col items-end gap-2">
          <motion.button
            whileHover={{ scale: 1.3 }}
            whileTap={{ scale: 0.7 }}
            onClick={toggleLike}
            className={`transition-all duration-300 ${isLiked ? 'text-neon-pink scale-110' : 'text-gray-400 hover:text-white opacity-0 group-hover:opacity-100'}`}
          >
            <Heart size={22} fill={isLiked ? "currentColor" : "none"} />
          </motion.button>
        </div>
      </div>
      
      {/* Dynamic Background Glow */}
      <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity duration-500 bg-gradient-to-tr from-neon-purple via-transparent to-neon-blue pointer-events-none`}></div>
      
      {/* Neon Ring on Hover */}
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none ring-2 ring-neon-purple/20 blur-[2px]"></div>
    </motion.div>
  );
};

export default SongCard;
