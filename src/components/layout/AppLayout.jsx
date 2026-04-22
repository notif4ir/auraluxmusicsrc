import React, { useState, useEffect, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import PlayerBar from '../player/PlayerBar';
import CreatePlaylistModal from '../playlist/CreatePlaylistModal';
import { getAllPlaylists, savePlaylist } from '@/lib/indexedDB';
import { toast } from 'sonner';

export const PlaylistContext = React.createContext(null);

export function usePlaylistContext() {
  const ctx = React.useContext(PlaylistContext);
  if (!ctx) throw new Error('usePlaylistContext must be used within AppLayout');
  return ctx;
}

export default function AppLayout() {
  const [playlists, setPlaylists] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const refreshPlaylists = useCallback(async () => {
    const data = await getAllPlaylists();
    setPlaylists(data);
  }, []);

  useEffect(() => {
    refreshPlaylists();
  }, []);

  const createPlaylist = async (name) => {
    const pl = {
      id: crypto.randomUUID(),
      name,
      cover: '',
      songs: [],
      created: Date.now(),
    };
    await savePlaylist(pl);
    await refreshPlaylists();
    toast.success(`Playlist "${name}" created`);
  };

  const addSongToPlaylist = async (playlistId, songId) => {
    const pl = playlists.find(p => p.id === playlistId);
    if (!pl) return;
    if (pl.songs.includes(songId)) {
      toast.info('Song already in playlist');
      return;
    }
    pl.songs.push(songId);
    await savePlaylist(pl);
    await refreshPlaylists();
    toast.success(`Added to "${pl.name}"`);
  };

  return (
    <PlaylistContext.Provider value={{ playlists, refreshPlaylists, addSongToPlaylist }}>
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar playlists={playlists} onCreatePlaylist={() => setShowCreateModal(true)} />
        <main className="flex-1 overflow-y-auto pb-[160px] md:pb-[100px]">
          <Outlet />
        </main>
      </div>
      <MobileNav />
      <PlayerBar />
      <CreatePlaylistModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={createPlaylist}
      />
    </PlaylistContext.Provider>
  );
}