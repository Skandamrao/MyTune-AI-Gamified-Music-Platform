import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, X } from 'lucide-react';
import useStore from '../store/useStore';

const NotificationToast = () => {
  const { notifications, removeNotification } = useStore();

  return (
    <div className="fixed top-24 right-8 z-[100] flex flex-col gap-4">
      <AnimatePresence>
        {notifications.map((notif) => (
          <motion.div
            key={notif.id}
            initial={{ opacity: 0, x: 50, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
            className="glass-card p-4 min-w-[300px] border-neon-purple/50 shadow-neon-glow flex items-center gap-4 relative overflow-hidden group"
          >
            {/* Animated Background Pulse */}
            <div className="absolute inset-0 bg-neon-gradient opacity-10 animate-pulse"></div>
            
            <div className="w-12 h-12 bg-neon-gradient rounded-full flex items-center justify-center shadow-lg relative z-10">
              {notif.type === 'level_up' ? <Trophy className="text-white" size={24} /> : <Star className="text-white" size={24} />}
            </div>
            
            <div className="flex-1 relative z-10">
              <h4 className="text-white font-bold text-lg">Achievement!</h4>
              <p className="text-gray-300 text-sm font-medium">{notif.message}</p>
            </div>

            <button 
              onClick={() => removeNotification(notif.id)}
              className="text-gray-500 hover:text-white transition-colors relative z-10"
            >
              <X size={18} />
            </button>
            
            {/* Progress bar timer */}
            <motion.div 
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{ duration: 5, ease: "linear" }}
              onAnimationComplete={() => removeNotification(notif.id)}
              className="absolute bottom-0 left-0 h-1 bg-neon-purple"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default NotificationToast;
