import React, { useState, useEffect } from 'react';
import { songService } from '../services/api';
import SongCard from '../components/SongCard';
import { Search as SearchIcon, Music } from 'lucide-react';

const Search = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (query) {
        setIsLoading(true);
        try {
          const res = await songService.search(query);
          setResults(res.data);
        } catch (error) {
          console.error('Search error:', error);
        } finally {
          setIsLoading(false);
        }
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  return (
    <div className="flex-1 overflow-y-auto h-full p-8 space-y-12">
      <div className="max-w-2xl mx-auto">
        <div className="relative group">
          <SearchIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors" size={24} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="What do you want to listen to?"
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-6 pl-16 pr-8 text-xl text-white focus:outline-none focus:ring-2 focus:ring-primary/50 focus:bg-white/10 transition-all shadow-2xl"
          />
        </div>
      </div>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-white">
          {query ? `Search results for "${query}"` : 'Browse all'}
        </h2>
        
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="glass-card aspect-[4/5] animate-pulse"></div>
            ))}
          </div>
        ) : results.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {results.map((song, i) => (
              <SongCard key={song.id} song={song} index={i} playlist={results} />
            ))}
          </div>
        ) : query ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500">
            <Music size={64} className="mb-4 opacity-20" />
            <p className="text-xl">No songs found matching your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['Pop', 'Rock', 'Jazz', 'Hip Hop', 'Electronic', 'Lofi', 'Country', 'Classical'].map(genre => (
              <div 
                key={genre}
                onClick={() => setQuery(genre)}
                className="glass-card h-32 flex items-center justify-center cursor-pointer hover:bg-white/10 transition-all group overflow-hidden relative"
              >
                <div className="absolute inset-0 bg-neon-gradient opacity-0 group-hover:opacity-20 transition-opacity"></div>
                <span className="text-xl font-bold text-white group-hover:scale-110 transition-transform">{genre}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Search;
