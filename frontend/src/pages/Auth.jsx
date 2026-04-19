import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api';
import useStore from '../store/useStore';
import { motion } from 'framer-motion';
import { Mail, Lock, User, ListMusic } from 'lucide-react';

const Auth = ({ type = 'login' }) => {
  const navigate = useNavigate();
  const setUser = useStore((state) => state.setUser);
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const response = type === 'login' 
        ? await authService.login(formData)
        : await authService.register(formData);
      
      setUser(response.data.user, response.data.access_token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-neon-gradient opacity-10 blur-[100px] pointer-events-none"></div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-4xl flex glass-card overflow-hidden min-h-[600px] shadow-2xl border-white/10"
      >
        {/* Left Side: Visuals */}
        <div className="hidden lg:flex w-1/2 bg-neon-gradient p-12 flex-col justify-between relative overflow-hidden">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]"></div>
          <div className="relative z-10">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center mb-6">
              <ListMusic className="text-white" size={28} />
            </div>
            <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
              Welcome to <br /> 
              <span className="text-white/80">MyTune</span>
            </h1>
            <p className="text-white/60 text-lg max-w-sm">
              AI-powered music recommendations tailored specifically to your unique taste.
            </p>
          </div>
          
          <div className="relative z-10 mt-auto">
            <div className="flex -space-x-3 mb-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-primary bg-white/10 backdrop-blur-md overflow-hidden">
                  <img src={`https://i.pravatar.cc/100?u=${i}`} alt="user" />
                </div>
              ))}
              <div className="w-10 h-10 rounded-full border-2 border-primary bg-white/20 backdrop-blur-md flex items-center justify-center text-white text-xs font-bold">
                +1k
              </div>
            </div>
            <p className="text-white/60 text-sm font-medium">Join 1,000+ music lovers already on board.</p>
          </div>
          
          {/* Animated Background Element */}
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -bottom-20 -right-20 w-80 h-80 border-[40px] border-white/5 rounded-full"
          />
        </div>

        {/* Right Side: Form */}
        <div className="w-full lg:w-1/2 p-12 flex flex-col justify-center bg-white/[0.02]">
          <div className="max-w-md mx-auto w-full">
            <h2 className="text-3xl font-bold text-white mb-2">
              {type === 'login' ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="text-gray-400 mb-8">
              {type === 'login' ? 'Enter your details to access your account' : 'Sign up to start your musical journey'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Username</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input
                    type="text"
                    required
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    placeholder="Enter your username"
                  />
                </div>
              </div>

              {type === 'signup' && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                      placeholder="name@example.com"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {error && <p className="text-red-400 text-sm font-medium">{error}</p>}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-neon-gradient text-white font-bold py-3 rounded-xl shadow-neon-glow hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
              >
                {isLoading ? 'Processing...' : type === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <div className="mt-8 text-center text-gray-400">
              {type === 'login' ? (
                <>
                  Don't have an account?{' '}
                  <Link to="/signup" className="text-primary hover:underline font-semibold">Sign Up</Link>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <Link to="/login" className="text-primary hover:underline font-semibold">Sign In</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Auth;
