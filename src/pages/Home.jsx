import React from 'react';
import { usePlayer } from '@/lib/PlayerContext';
import { usePlaylistContext } from '@/components/layout/AppLayout';
import SongCard from '@/components/songs/SongCard';
import PlaylistCard from '@/components/playlist/PlaylistCard';
import { Play, Sparkles, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  const { songs, playAll } = usePlayer();
  const { playlists, addSongToPlaylist } = usePlaylistContext();

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl p-8 md:p-12 mb-10 glass"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-accent/10" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="text-xs font-semibold text-primary uppercase tracking-widest">Your Music</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold text-foreground mb-3 tracking-tight">
            Welcome to <span className="text-primary">Auralux</span>
          </h1>
          <p className="text-muted-foreground text-sm md:text-base max-w-lg mb-6">
            Dive into a universe of sound. Play, explore, and create your perfect playlists.
          </p>
          <button
            onClick={() => playAll(songs)}
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-semibold text-sm hover:scale-105 transition-transform glow-purple-sm"
          >
            <Play className="w-4 h-4" />
            Play All
          </button>
        </div>
      </motion.div>