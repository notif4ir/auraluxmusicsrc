import React, { useState } from 'react';
import { usePlayer } from '@/lib/PlayerContext';
import { usePlaylistContext } from '@/components/layout/AppLayout';
import PlaylistCard from '@/components/playlist/PlaylistCard';
import CreatePlaylistModal from '@/components/playlist/CreatePlaylistModal';
import { Plus, Library as LibraryIcon } from 'lucide-react';
import { savePlaylist } from '@/lib/indexedDB';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function Library() {
  const { songs } = usePlayer();
  const { playlists, refreshPlaylists } = usePlaylistContext();
  const [showCreate, setShowCreate] = useState(false);

  const handleCreate = async (name) => {
    const pl = { id: crypto.randomUUID(), name, cover: '', songs: [], created: Date.now() };
    await savePlaylist(pl);
    await refreshPlaylists();
    toast.success(`Playlist "${name}" created`);
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <LibraryIcon className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Your Library</h1>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Playlist
          </button>
        </div>
      </motion.div>

      {playlists.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-4">
            <LibraryIcon className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No playlists yet</h3>
          <p className="text-muted-foreground text-sm mb-4">Create your first playlist to get started</p>
          <button
            onClick={() => setShowCreate(true)}
            className="px-6 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:scale-105 transition-transform"
          >
            Create Playlist
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {playlists.map(pl => (
            <PlaylistCard key={pl.id} playlist={pl} songs={songs} />
          ))}
        </div>
      )}

      <CreatePlaylistModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={handleCreate}
      />
    </div>
  );
}