import React, { useState } from 'react';
import { usePlayer } from '@/lib/PlayerContext';
import { Play, Pause, Plus, MoreHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function SongCard({ song, songList, playlists, onAddToPlaylist }) {
  const { playSong, currentSong, isPlaying, togglePlay, addToQueue } = usePlayer();
  const isActive = currentSong?.id === song.id;

  const handlePlay = () => {
    if (isActive) {
      togglePlay();
    } else {
      playSong(song, songList);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`group relative rounded-xl p-3 transition-all duration-300 cursor-pointer ${
        isActive ? 'bg-primary/10 border border-primary/20' : 'bg-secondary/30 hover:bg-secondary/60 border border-transparent'
      }`}
    >
      <div className="relative overflow-hidden rounded-lg mb-3">
        <img
          src={song.cover}
          alt={song.title}
          className="w-full aspect-square object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 flex items-center justify-center">
          <button
            onClick={handlePlay}
            className="w-12 h-12 rounded-full bg-primary flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300 glow-purple-sm"
          >
            {isActive && isPlaying ? (
              <Pause className="w-5 h-5 text-primary-foreground" />
            ) : (
              <Play className="w-5 h-5 text-primary-foreground ml-0.5" />
            )}
          </button>
        </div>
        {isActive && isPlaying && (
          <div className="absolute bottom-2 left-2 flex gap-0.5 items-end">
            <div className="w-1 h-3 bg-primary animate-pulse rounded-full" />
            <div className="w-1 h-2 bg-primary animate-pulse rounded-full" style={{ animationDelay: '0.15s' }} />
            <div className="w-1 h-4 bg-primary animate-pulse rounded-full" style={{ animationDelay: '0.3s' }} />
          </div>
        )}
      </div>

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className={`text-sm font-semibold truncate ${isActive ? 'text-primary' : 'text-foreground'}`}>
            {song.title}
          </p>
          <p className="text-xs text-muted-foreground truncate">{song.artist}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-1 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-popover border-border">
            <DropdownMenuItem onClick={() => addToQueue(song)}>
              <Plus className="w-4 h-4 mr-2" /> Add to Queue
            </DropdownMenuItem>
            {playlists?.map(pl => (
              <DropdownMenuItem key={pl.id} onClick={() => onAddToPlaylist?.(pl.id, song.id)}>
                <Plus className="w-4 h-4 mr-2" /> Add to {pl.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </motion.div>
  );
}