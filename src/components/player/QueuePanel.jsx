import React from 'react';
import { usePlayer } from '@/lib/PlayerContext';
import { X, Play, Music } from 'lucide-react';
import { motion } from 'framer-motion';

export default function QueuePanel({ onClose }) {
  const { queue, currentIndex, setCurrentIndex, isPlaying } = usePlayer();

  return (
    <motion.div
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 400, opacity: 0 }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed right-0 top-0 bottom-[85px] w-80 z-40 glass-strong overflow-hidden flex flex-col"
    >
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
          <Music className="w-4 h-4 text-primary" />
          Queue
        </h3>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {queue.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center mt-8">Queue is empty</p>
        ) : (
          queue.map((song, idx) => (
            <button
              key={`${song.id}-${idx}`}
              onClick={() => setCurrentIndex(idx)}
              className={`w-full flex items-center gap-3 p-2.5 rounded-lg transition-all ${
                idx === currentIndex
                  ? 'bg-primary/15 border border-primary/30'
                  : 'hover:bg-secondary/50'
              }`}
            >
              <div className="relative w-10 h-10 flex-shrink-0">
                <img src={song.cover} alt="" className="w-10 h-10 rounded-md object-cover" loading="lazy" />
                {idx === currentIndex && isPlaying && (
                  <div className="absolute inset-0 bg-black/40 rounded-md flex items-center justify-center">
                    <div className="flex gap-0.5 items-end">
                      <div className="w-0.5 h-3 bg-primary animate-pulse rounded-full" />
                      <div className="w-0.5 h-2 bg-primary animate-pulse rounded-full" style={{ animationDelay: '0.1s' }} />
                      <div className="w-0.5 h-4 bg-primary animate-pulse rounded-full" style={{ animationDelay: '0.2s' }} />
                    </div>
                  </div>
                )}
              </div>
              <div className="min-w-0 text-left">
                <p className={`text-sm font-medium truncate ${idx === currentIndex ? 'text-primary' : 'text-foreground'}`}>
                  {song.title}
                </p>
                <p className="text-xs text-muted-foreground truncate">{song.artist}</p>
              </div>
              {idx === currentIndex && (
                <Play className="w-3 h-3 text-primary ml-auto flex-shrink-0" />
              )}
            </button>
          ))
        )}
      </div>
    </motion.div>
  );
}