import React, { useState } from 'react';
import { usePlayer } from '@/lib/PlayerContext';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Repeat, Repeat1, ListMusic, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import QueuePanel from './QueuePanel';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePlaylistContext } from '@/components/layout/AppLayout';

function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function PlayerBar() {
  const {
    currentSong, isPlaying, currentTime, duration,
    volume, loopMode,
    togglePlay, nextTrack, prevTrack, seekTo, setVolume, cycleLoopMode
  } = usePlayer();
  const { playlists, addSongToPlaylist } = usePlaylistContext();
  const [showQueue, setShowQueue] = useState(false);
  const [showVolume, setShowVolume] = useState(false);

  const loopIcon = loopMode === 'track' ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />;
  const loopActive = loopMode !== 'off';

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <>
      <AnimatePresence>
        {showQueue && <QueuePanel onClose={() => setShowQueue(false)} />}
      </AnimatePresence>

      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-0 left-0 right-0 z-50 glass-strong glow-purple pb-safe"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        {/* Progress bar - clickable thin bar at top */}
        <div
          className="w-full h-1 bg-muted cursor-pointer group relative"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const pct = (e.clientX - rect.left) / rect.width;
            seekTo(pct * duration);
          }}
        >
          <div
            className="h-full bg-primary transition-all duration-100 relative"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity glow-purple-sm" />
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-3 gap-4 max-w-screen-2xl mx-auto">
          {/* Song info */}
          <div className="flex items-center gap-3 min-w-0 flex-1 max-w-[30%]">
            {currentSong ? (
              <motion.div
                key={currentSong.id}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex items-center gap-3 min-w-0"
              >
                <img
                  src={currentSong.cover}
                  alt={currentSong.title}
                  className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                  loading="lazy"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground truncate">{currentSong.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{currentSong.artist}</p>
                </div>
                {playlists.length > 0 && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="p-1.5 text-muted-foreground hover:text-primary transition-colors flex-shrink-0" title="Add to playlist">
                        <Plus className="w-4 h-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" side="top" className="bg-popover border-border">
                      {playlists.map(pl => (
                        <DropdownMenuItem key={pl.id} onClick={() => addSongToPlaylist(pl.id, currentSong.id)}>
                          <Plus className="w-4 h-4 mr-2" /> {pl.name}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </motion.div>
            ) : (
              <p className="text-sm text-muted-foreground">No song playing</p>
            )}
          </div>

          {/* Controls */}
          <div className="flex flex-col items-center gap-1 flex-1">
            <div className="flex items-center gap-4">
              <button onClick={prevTrack} className="text-muted-foreground hover:text-foreground transition-colors">
                <SkipBack className="w-5 h-5" />
              </button>
              <button
                onClick={togglePlay}
                className="w-10 h-10 rounded-full bg-primary flex items-center justify-center hover:scale-105 transition-transform glow-purple-sm"
              >
                {isPlaying ? <Pause className="w-5 h-5 text-primary-foreground" /> : <Play className="w-5 h-5 text-primary-foreground ml-0.5" />}
              </button>
              <button onClick={nextTrack} className="text-muted-foreground hover:text-foreground transition-colors">
                <SkipForward className="w-5 h-5" />
              </button>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground w-full max-w-sm">
              <span className="w-10 text-right">{formatTime(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={duration || 0}
                value={currentTime}
                onChange={(e) => seekTo(Number(e.target.value))}
                className="flex-1 h-1"
              />
              <span className="w-10">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2 flex-1 justify-end max-w-[30%]">
            <button
              onClick={cycleLoopMode}
              className={`p-2 rounded-lg transition-colors ${loopActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
              title={`Loop: ${loopMode}`}
            >
              {loopIcon}
            </button>

            <div className="relative hidden sm:block"
              onMouseEnter={() => setShowVolume(true)}
              onMouseLeave={() => setShowVolume(false)}
            >
              <button
                className="p-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              {showVolume && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 p-3 glass rounded-lg">
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    className="w-24 h-1"
                    style={{ writingMode: 'horizontal-tb' }}
                  />
                </div>
              )}
            </div>

            <button
              onClick={() => setShowQueue(prev => !prev)}
              className={`p-2 rounded-lg transition-colors ${showQueue ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <ListMusic className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </>
  );
}