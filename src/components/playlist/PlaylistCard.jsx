import React from 'react';
import { Play, Music } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function PlaylistCard({ playlist, songs }) {
  const coverSongs = playlist.songs
    .map(id => songs.find(s => s.id === id))
    .filter(Boolean)
    .slice(0, 4);

  return (
    <Link to={`/playlist/${playlist.id}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -4 }}
        className="group rounded-xl p-3 bg-secondary/30 hover:bg-secondary/60 border border-transparent hover:border-primary/20 transition-all duration-300 cursor-pointer"
      >
        <div className="relative rounded-lg overflow-hidden mb-3 aspect-square">
          {playlist.cover ? (
            <img src={playlist.cover} alt="" className="w-full h-full object-cover" loading="lazy" />
          ) : coverSongs.length >= 4 ? (
            <div className="grid grid-cols-2 w-full h-full">
              {coverSongs.map((s, i) => (
                <img key={i} src={s.cover} alt="" className="w-full h-full object-cover" loading="lazy" />
              ))}
            </div>
          ) : coverSongs.length > 0 ? (
            <img src={coverSongs[0].cover} alt="" className="w-full h-full object-cover" loading="lazy" />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <Music className="w-12 h-12 text-muted-foreground" />
            </div>
          )}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100 transition-all duration-300 glow-purple-sm">
              <Play className="w-5 h-5 text-primary-foreground ml-0.5" />
            </div>
          </div>
        </div>
        <p className="text-sm font-semibold text-foreground truncate">{playlist.name}</p>
        <p className="text-xs text-muted-foreground">{playlist.songs.length} songs</p>
      </motion.div>
    </Link>
  );
}