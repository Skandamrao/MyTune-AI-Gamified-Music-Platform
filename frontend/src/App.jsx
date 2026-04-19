import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import MusicPlayer from './components/MusicPlayer';
import Dashboard from './pages/Dashboard';
import SearchPage from './pages/Search';
import Auth from './pages/Auth';
import useStore from './store/useStore';
import { Search, Bell, User } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const ProtectedRoute = ({ children }) => {
  const token = useStore((state) => state.token);
  return token ? children : <Navigate to="/login" />;
};

const Layout = ({ children }) => {
  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Background Gradient */}
      <div className="fixed inset-0 bg-neon-gradient opacity-5 pointer-events-none"></div>
      
      <Sidebar />
      
      <div className="flex-1 flex flex-col min-w-0">
        {/* Navbar */}
        <header className="h-20 flex items-center justify-between px-10 glass-card m-2 border-white/5 shadow-lg">
          <div className="relative w-1/3 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-hover:text-primary transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="Search artists, songs, genres..." 
              className="w-full bg-white/5 border border-white/10 rounded-full py-2.5 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 focus:bg-white/10 transition-all"
            />
          </div>
          
          <div className="flex items-center gap-6">
            <button className="text-gray-400 hover:text-white transition-colors relative">
              <Bell size={22} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full animate-pulse shadow-neon-glow"></span>
            </button>
            <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center cursor-pointer hover:bg-white/10 transition-colors shadow-lg">
              <User size={20} className="text-primary" />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-hidden">
          {children}
        </main>
      </div>

      <MusicPlayer />
    </div>
  );
};

const PageWrapper = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, x: 20, filter: "blur(10px)" }}
    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
    exit={{ opacity: 0, x: -20, filter: "blur(10px)" }}
    transition={{ duration: 0.4, ease: "circOut" }}
    className="h-full"
  >
    {children}
  </motion.div>
);

const AnimatedRoutes = () => {
  const location = useLocation();
  const token = useStore((state) => state.token);

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/login" element={!token ? <Auth type="login" /> : <Navigate to="/" />} />
        <Route path="/signup" element={!token ? <Auth type="signup" /> : <Navigate to="/" />} />
        
        <Route path="/" element={
          <ProtectedRoute>
            <Layout>
              <PageWrapper>
                <Dashboard />
              </PageWrapper>
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/search" element={
          <ProtectedRoute>
            <Layout>
              <PageWrapper>
                <SearchPage />
              </PageWrapper>
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <Router>
      <AnimatedRoutes />
    </Router>
  );
}

export default App;
