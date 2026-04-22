import React from 'react';
import { usePlayer } from '@/lib/PlayerContext';
import { Play, Pause, X, MoreHorizontal, Plus } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function SongRow({ song, index, songList, onRemove, playlists, onAddToPlaylist, highlight }) {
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
    <div
      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group cursor-pointer ${
        isActive ? 'bg-primary/10' : 'hover:bg-secondary/50'
      }`}
      onClick={handlePlay}
    >
      <div className="w-8 text-center flex-shrink-0">
        {isActive && isPlaying ? (
          <div className="flex gap-0.5 items-end justify-center">
            <div className="w-0.5 h-3 bg-primary animate-pulse rounded-full" />
            <div className="w-0.5 h-2 bg-primary animate-pulse rounded-full" style={{ animationDelay: '0.1s' }} />
            <div className="w-0.5 h-3 bg-primary animate-pulse rounded-full" style={{ animationDelay: '0.2s' }} />
          </div>
        ) : (
          <span className="text-sm text-muted-foreground group-hover:hidden">{index + 1}</span>
        )}
        <button className="hidden group-hover:block text-foreground" onClick={(e) => { e.stopPropagation(); handlePlay(); }}>
          {isActive && isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>
      </div>

      <img src={song.cover} alt="" className="w-10 h-10 rounded-md object-cover flex-shrink-0" loading="lazy" />

      <div className="min-w-0 flex-1">
        {highlight ? (
          <p className="text-sm font-medium truncate" dangerouslySetInnerHTML={{ __html: highlight(song.title) }} />
        ) : (
          <p className={`text-sm font-medium truncate ${isActive ? 'text-primary' : 'text-foreground'}`}>{song.title}</p>
        )}
        {highlight ? (
          <p className="text-xs text-muted-foreground truncate" dangerouslySetInnerHTML={{ __html: highlight(song.artist) }} />
        ) : (
          <p className="text-xs text-muted-foreground truncate">{song.artist}</p>
        )}
      </div>

      <div className="flex items-center gap-1 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
        {onRemove && (
          <button
            onClick={() => onRemove(song.id)}
            className="p-1.5 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-1.5 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity">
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
    </div>
  );
}