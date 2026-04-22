import React, { useState, useMemo } from 'react';
import { usePlayer } from '@/lib/PlayerContext';
import { usePlaylistContext } from '@/components/layout/AppLayout';
import SongRow from '@/components/songs/SongRow';
import { Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { debounce } from 'lodash';

export default function SearchPage() {
  const { songs } = usePlayer();
  const { playlists, addSongToPlaylist } = usePlaylistContext();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  const handleSearch = useMemo(
    () => debounce((val) => setDebouncedQuery(val), 200),
    []
  );

  const onChange = (e) => {
    setQuery(e.target.value);
    handleSearch(e.target.value);
  };

  const results = useMemo(() => {
    if (!debouncedQuery.trim()) return songs;
    const q = debouncedQuery.toLowerCase();
    return songs.filter(s =>
      s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q)
    );
  }, [debouncedQuery, songs]);

  const highlight = (text) => {
    if (!debouncedQuery.trim()) return text;
    const regex = new RegExp(`(${debouncedQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.replace(regex, '<span class="text-primary font-semibold">$1</span>');
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-foreground mb-6">Search</h1>
        <div className="relative mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search songs, artists..."
            value={query}
            onChange={onChange}
            className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-secondary border border-border focus:border-primary focus:outline-none text-foreground placeholder-muted-foreground transition-colors text-sm"
          />
        </div>
      </motion.div>

      <div className="space-y-1">
        {results.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">No songs found</p>
        ) : (
          results.map((song, idx) => (
            <SongRow
              key={song.id}
              song={song}
              index={idx}
              songList={results}
              highlight={highlight}
              playlists={playlists}
              onAddToPlaylist={addSongToPlaylist}
            />
          ))
        )}
      </div>
    </div>
  );
}