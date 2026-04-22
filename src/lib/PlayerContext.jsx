import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import FALLBACK_SONGS from './songData';

const SONGS_URL = 'https://raw.githubusercontent.com/notif4ir/Auralux/refs/heads/main/songData.js';

async function fetchSongs() {
  const res = await fetch(SONGS_URL);
  const text = await res.text();
  // Parse the JS array out of the module text
  const match = text.match(/const SONGS\s*=\s*(\[[\s\S]*?\]);/);
  if (!match) throw new Error('Could not parse songs');
  // eslint-disable-next-line no-eval
  return eval(match[1]);
}

const PlayerContext = createContext(null);

const LOOP_MODES = ['off', 'playlist', 'track'];

function loadState(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? JSON.parse(val) : fallback;
  } catch { return fallback; }
}

export function PlayerProvider({ children }) {
  const audioRef = useRef(new Audio());
  const [songs, setSongs] = useState(FALLBACK_SONGS);

  useEffect(() => {
    fetchSongs().then(setSongs).catch(() => {/* use fallback */});
  }, []);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(() => loadState('mp_volume', 0.7));
  const [loopMode, setLoopModeState] = useState(() => loadState('mp_loop', 'off'));
  const loopModeRef = useRef(loopMode);
  const [lastPlayedId, setLastPlayedId] = useState(() => loadState('mp_last_song', null));

  const currentSong = currentIndex >= 0 && currentIndex < queue.length ? queue[currentIndex] : null;
  const audio = audioRef.current;

  // Set volume on mount and change
  useEffect(() => {
    audio.volume = volume;
    localStorage.setItem('mp_volume', JSON.stringify(volume));
  }, [volume]);

  useEffect(() => {
    localStorage.setItem('mp_loop', JSON.stringify(loopMode));
    loopModeRef.current = loopMode;
  }, [loopMode]);

  // Persist last played
  useEffect(() => {
    if (currentSong) {
      localStorage.setItem('mp_last_song', JSON.stringify(currentSong.id));
    }
  }, [currentSong]);

  // Audio event listeners
  useEffect(() => {
    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration);
    const handleEnded = () => {
      const mode = loopModeRef.current;
      if (mode === 'track') {
        audio.currentTime = 0;
        audio.play();
      } else if (currentIndex < queue.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else if (mode === 'playlist' && queue.length > 0) {
        setCurrentIndex(0);
      } else {
        setIsPlaying(false);
      }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentIndex, queue.length, loopMode]);

  // Load and play when currentIndex changes
  useEffect(() => {
    if (currentSong) {
      audio.src = currentSong.audio;
      audio.load();
      // Preload next track
      if (currentIndex < queue.length - 1) {
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.href = queue[currentIndex + 1].audio;
        document.head.appendChild(link);
      }
      if (isPlaying) {
        audio.play().catch(() => {});
      }
    }
  }, [currentIndex, currentSong?.id]);

  // Play/pause sync
  useEffect(() => {
    if (!currentSong) return;
    if (isPlaying) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  // Restore last played on mount
  useEffect(() => {
    if (lastPlayedId && queue.length === 0) {
      const song = songs.find(s => s.id === lastPlayedId);
      if (song) {
        setQueue(songs);
        setCurrentIndex(songs.findIndex(s => s.id === lastPlayedId));
      }
    }
  }, []);

  const playSong = useCallback((song, songList) => {
    const list = songList || songs;
    const idx = list.findIndex(s => s.id === song.id);
    setQueue(list);
    setCurrentIndex(idx >= 0 ? idx : 0);
    setIsPlaying(true);
  }, [songs]);

  const playAll = useCallback((songList) => {
    if (songList.length === 0) return;
    setQueue(songList);
    setCurrentIndex(0);
    setIsPlaying(true);
  }, []);

  const togglePlay = useCallback(() => {
    if (!currentSong) {
      if (songs.length > 0) {
        setQueue(songs);
        setCurrentIndex(0);
        setIsPlaying(true);
      }
      return;
    }
    setIsPlaying(prev => !prev);
  }, [currentSong, songs]);

  const nextTrack = useCallback(() => {
    if (currentIndex < queue.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsPlaying(true);
    } else if (loopMode === 'playlist') {
      setCurrentIndex(0);
      setIsPlaying(true);
    }
  }, [currentIndex, queue.length, loopMode]);

  const prevTrack = useCallback(() => {
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
    } else if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setIsPlaying(true);
    }
  }, [currentIndex]);

  const seekTo = useCallback((time) => {
    audio.currentTime = time;
    setCurrentTime(time);
  }, []);

  const setVolume = useCallback((v) => {
    setVolumeState(v);
  }, []);

  const cycleLoopMode = useCallback(() => {
    setLoopModeState(prev => {
      const idx = LOOP_MODES.indexOf(prev);
      return LOOP_MODES[(idx + 1) % LOOP_MODES.length];
    });
  }, []);

  const addToQueue = useCallback((song) => {
    setQueue(prev => [...prev, song]);
  }, []);

  return (
    <PlayerContext.Provider value={{
      songs, queue, setQueue, currentIndex, setCurrentIndex,
      currentSong, isPlaying, currentTime, duration,
      volume, loopMode,
      playSong, playAll, togglePlay, nextTrack, prevTrack,
      seekTo, setVolume, cycleLoopMode, addToQueue,
    }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}