import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, Library, Heart, ListMusic, LogOut, Settings } from 'lucide-react';
import useStore from '../store/useStore';

const Sidebar = () => {
  const logout = useStore((state) => state.logout);

  const navItems = [
    { name: 'Home', icon: Home, path: '/' },
    { name: 'Search', icon: Search, path: '/search' },
    { name: 'Your Library', icon: Library, path: '/library' },
    { name: 'Liked Songs', icon: Heart, path: '/liked' },
  ];

  return (
    <div className="w-64 h-full glass-card flex flex-col p-6 m-2">
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="w-10 h-10 bg-neon-gradient rounded-xl shadow-neon-glow flex items-center justify-center">
          <ListMusic className="text-white" size={24} />
        </div>
        <h1 className="text-xl font-bold neon-text">MyTune</h1>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${
                isActive 
                  ? 'bg-white/10 text-white neon-border' 
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <item.icon size={20} />
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-2 border-t border-white/10 pt-6">
        <button className="flex items-center gap-4 px-4 py-3 w-full text-gray-400 hover:text-white transition-colors">
          <Settings size={20} />
          <span className="font-medium">Settings</span>
        </button>
        <button 
          onClick={logout}
          className="flex items-center gap-4 px-4 py-3 w-full text-red-400 hover:text-red-300 transition-colors"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
