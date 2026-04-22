import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlayer } from '@/lib/PlayerContext';
import { usePlaylistContext } from '@/components/layout/AppLayout';
import { getPlaylist, savePlaylist, deletePlaylist } from '@/lib/indexedDB';
import SongRow from '@/components/songs/SongRow';
import CreatePlaylistModal from '@/components/playlist/CreatePlaylistModal';
import { Play, Pencil, Trash2, ArrowLeft, Music, Shuffle } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function PlaylistDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const playlistId = window.location.pathname.split('/playlist/')[1];
  const navigate = useNavigate();
  const { songs, playAll } = usePlayer();
  const { playlists, refreshPlaylists, addSongToPlaylist } = usePlaylistContext();

  const [playlist, setPlaylist] = useState(null);
  const [showRename, setShowRename] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    if (playlistId) {
      getPlaylist(playlistId).then(pl => setPlaylist(pl));
    }
  }, [playlistId, playlists]);

  const playlistSongs = useMemo(() => {
    if (!playlist) return [];
    return playlist.songs.map(id => songs.find(s => s.id === id)).filter(Boolean);
  }, [playlist, songs]);

  const handlePlayAll = () => {
    if (playlistSongs.length > 0) playAll(playlistSongs);
  };

  const handleShuffle = () => {
    if (playlistSongs.length > 0) {
      const shuffled = [...playlistSongs].sort(() => Math.random() - 0.5);
      playAll(shuffled);
    }
  };

  const handleRemoveSong = async (songId) => {
    const updated = { ...playlist, songs: playlist.songs.filter(id => id !== songId) };
    await savePlaylist(updated);
    setPlaylist(updated);
    await refreshPlaylists();
    toast.success('Song removed');
  };

  const handleRename = async (name) => {
    const updated = { ...playlist, name };
    await savePlaylist(updated);
    setPlaylist(updated);
    await refreshPlaylists();
    toast.success('Playlist renamed');
  };

  const handleDelete = async () => {
    await deletePlaylist(playlistId);
    await refreshPlaylists();
    toast.success('Playlist deleted');
    navigate('/library');
  };

  if (!playlist) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const coverSongs = playlistSongs.slice(0, 4);

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start gap-6 mb-8">
          <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-xl overflow-hidden flex-shrink-0 glow-purple-sm">
            {playlist.cover ? (
              <img src={playlist.cover} alt="" className="w-full h-full object-cover" />
            ) : coverSongs.length >= 4 ? (
              <div className="grid grid-cols-2 w-full h-full">
                {coverSongs.map((s, i) => (
                  <img key={i} src={s.cover} alt="" className="w-full h-full object-cover" />
                ))}
              </div>
            ) : coverSongs.length > 0 ? (
              <img src={coverSongs[0].cover} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-muted flex items-center justify-center">
                <Music className="w-16 h-16 text-muted-foreground" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-xs text-primary font-semibold uppercase tracking-widest mb-1">Playlist</p>
            <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2 tracking-tight">{playlist.name}</h1>
            <p className="text-sm text-muted-foreground mb-5">{playlistSongs.length} songs</p>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={handlePlayAll}
                disabled={playlistSongs.length === 0}
                className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:scale-105 transition-transform disabled:opacity-40 disabled:cursor-not-allowed glow-purple-sm"
              >
                <Play className="w-4 h-4" />
                Play All
              </button>
              <button
                onClick={handleShuffle}
                disabled={playlistSongs.length === 0}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-secondary text-secondary-foreground text-sm font-medium hover:bg-secondary/80 transition-colors disabled:opacity-40"
              >
                <Shuffle className="w-4 h-4" />
                Shuffle
              </button>
              <button
                onClick={() => setShowRename(true)}
                className="p-2.5 rounded-full bg-secondary text-muted-foreground hover:text-foreground transition-colors"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowDelete(true)}
                className="p-2.5 rounded-full bg-secondary text-muted-foreground hover:text-destructive transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Songs */}
        <div className="space-y-1">
          {playlistSongs.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No songs in this playlist yet</p>
          ) : (
            playlistSongs.map((song, idx) => (
              <SongRow
                key={song.id}
                song={song}
                index={idx}
                songList={playlistSongs}
                onRemove={handleRemoveSong}
                playlists={playlists}
                onAddToPlaylist={addSongToPlaylist}
              />
            ))
          )}
        </div>
      </motion.div>

      <CreatePlaylistModal
        open={showRename}
        onClose={() => setShowRename(false)}
        onSubmit={handleRename}
        initialName={playlist.name}
        title="Rename Playlist"
      />

      <AlertDialog open={showDelete} onOpenChange={setShowDelete}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Playlist</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{playlist.name}&quot;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}