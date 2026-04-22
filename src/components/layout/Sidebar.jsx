import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Library, Plus, Music } from 'lucide-react';
import { motion } from 'framer-motion';

const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/search', label: 'Search', icon: Search },
  { path: '/library', label: 'Library', icon: Library },
];

export default function Sidebar({ playlists, onCreatePlaylist }) {
  const location = useLocation();

  return (
    <aside className="hidden md:flex flex-col w-56 flex-shrink-0 glass-strong h-full overflow-hidden">
      {/* Logo */}
      <div className="p-5 pb-2">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center glow-purple-sm">
            <Music className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold text-foreground tracking-tight">Auralux</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="px-3 py-4 space-y-1">
        {NAV_ITEMS.map(item => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium ${
                active
                  ? 'bg-primary/15 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Playlists */}
      <div className="flex-1 overflow-hidden flex flex-col px-3 pt-2">
        <div className="flex items-center justify-between mb-2 px-1">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Playlists</span>
          <button
            onClick={onCreatePlaylist}
            className="p-1 text-muted-foreground hover:text-primary transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto space-y-0.5">
          {playlists.map(pl => (
            <Link
              key={pl.id}
              to={`/playlist/${pl.id}`}
              className={`block px-3 py-2 rounded-lg text-sm truncate transition-all ${
                location.pathname === `/playlist/${pl.id}`
                  ? 'bg-primary/15 text-primary font-medium'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
              }`}
            >
              {pl.name}
            </Link>
          ))}
          {playlists.length === 0 && (
            <p className="text-xs text-muted-foreground px-3 py-2">No playlists yet</p>
          )}
        </div>
      </div>
    </aside>
  );
}