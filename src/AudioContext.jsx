import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { findTrack, tracks } from "./tracks.js";

const AudioContext = createContext(null);

export function AudioProvider({ children }) {
  const audioRef = useRef(null);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [queue, setQueue] = useState(tracks);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState("");
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState("off");
  const [volume, setVolume] = useState(0.8);

  const playTrack = useCallback((track, trackList = tracks) => {
    if (!track) return;
    const activeList = trackList && trackList.length ? trackList : tracks;
    setQueue(activeList);
    setCurrentTrack(track);
    setCurrentTime(0);
    setDuration(0);
    setError("");
    setIsPlaying(true);
  }, []);

  const togglePlay = useCallback(() => {
    if (!currentTrack) {
      playTrack(tracks[0]);
      return;
    }
    setError("");
    setIsPlaying((playing) => !playing);
  }, [currentTrack, playTrack]);

  const nextTrack = useCallback(() => {
    const activeQueue = queue.length ? queue : tracks;
    const currentIndex = activeQueue.findIndex(
      (track) => track.id === currentTrack?.id,
    );
    let nextIndex = currentIndex + 1;
    if (isShuffle && activeQueue.length > 1) {
      do {
        nextIndex = Math.floor(Math.random() * activeQueue.length);
      } while (nextIndex === currentIndex);
    } else if (nextIndex >= activeQueue.length) {
      if (repeatMode === "all") nextIndex = 0;
    }
    if (nextIndex < activeQueue.length) {
      playTrack(activeQueue[nextIndex], activeQueue);
    } else if (repeatMode !== "all") {
      setIsPlaying(false);
    }
  }, [currentTrack, isShuffle, playTrack, queue, repeatMode]);

  const previousTrack = useCallback(() => {
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    const activeQueue = queue.length ? queue : tracks;
    const currentIndex = activeQueue.findIndex(
      (track) => track.id === currentTrack?.id,
    );
    const previousIndex = currentIndex > 0 ? currentIndex - 1 : 0;
    if (activeQueue[previousIndex]) {
      playTrack(activeQueue[previousIndex], activeQueue);
    }
  }, [currentTrack, playTrack, queue]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    audio.src = currentTrack.audio;
    audio.load();
  }, [currentTrack]);

  const isCurrentAudioSource = useCallback(
    (audio) => {
      if (!currentTrack) return false;
      return audio.src === new URL(currentTrack.audio, document.baseURI).href;
    },
    [currentTrack],
  );

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (isPlaying) {
      audio.play().catch(() => {
        setIsPlaying(false);
        setError("Audio couldn't start. Check your connection and try again.");
      });
    } else {
      audio.pause();
    }
  }, [currentTrack, isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.loop = repeatMode === "one";
    }
  }, [repeatMode]);

  const seek = useCallback(
    (time) => {
      if (audioRef.current) {
        const boundedTime = Math.max(0, duration ? Math.min(time, duration) : time);
        audioRef.current.currentTime = boundedTime;
        setCurrentTime(boundedTime);
      }
    },
    [duration],
  );

  const clearError = useCallback(() => setError(""), []);
  const toggleShuffle = useCallback(() => setIsShuffle((value) => !value), []);
  const toggleRepeat = useCallback(() => {
    setRepeatMode((mode) => {
      if (mode === "off") return "all";
      if (mode === "all") return "one";
      return "off";
    });
  }, []);
  const setPlayerVolume = useCallback((value) => {
    setVolume(Math.max(0, Math.min(1, value)));
  }, []);

  const value = useMemo(
    () => ({
      currentTrack,
      queue,
      isPlaying,
      currentTime,
      duration,
      error,
      isShuffle,
      repeatMode,
      volume,
      playTrack,
      togglePlay,
      nextTrack,
      previousTrack,
      seek,
      clearError,
      toggleShuffle,
      toggleRepeat,
      setPlayerVolume,
    }),
    [
      currentTrack,
      queue,
      isPlaying,
      currentTime,
      duration,
      error,
      isShuffle,
      repeatMode,
      volume,
      playTrack,
      togglePlay,
      nextTrack,
      previousTrack,
      seek,
      clearError,
      toggleShuffle,
      toggleRepeat,
      setPlayerVolume,
    ],
  );

  return (
    <AudioContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(event) => {
          const audio = event.currentTarget;
          const time = audio.currentTime;
          if (isCurrentAudioSource(audio) && Number.isFinite(time)) {
            setCurrentTime(duration ? Math.min(time, duration) : time);
          }
        }}
        onLoadedMetadata={(event) => {
          const audio = event.currentTarget;
          const mediaDuration = audio.duration;
          if (isCurrentAudioSource(audio)) {
            setDuration(Number.isFinite(mediaDuration) && mediaDuration > 0 ? mediaDuration : 0);
          }
        }}
        onDurationChange={(event) => {
          const audio = event.currentTarget;
          const mediaDuration = audio.duration;
          if (isCurrentAudioSource(audio)) {
            setDuration(Number.isFinite(mediaDuration) && mediaDuration > 0 ? mediaDuration : 0);
          }
        }}
        onEnded={nextTrack}
        onError={() => {
          if (currentTrack) {
            setIsPlaying(false);
            setError(`Couldn't load “${findTrack(currentTrack.id)?.title ?? "this track"}”.`);
          }
        }}
        aria-label="Audio player"
      />
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error("useAudio must be used inside an AudioProvider.");
  }
  return context;
}
