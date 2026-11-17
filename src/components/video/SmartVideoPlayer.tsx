import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Maximize,
  ExternalLink,
  VideoOff,
} from 'lucide-react';
import { parseVideoSource } from '../../utils/videoUrlParser';

interface SmartVideoPlayerProps {
  videoUrl?: string | null;
  title?: string;
  posterUrl?: string;
  autoPlay?: boolean;
}

export const SmartVideoPlayer: React.FC<SmartVideoPlayerProps> = ({
  videoUrl,
  title = 'SkillSwap Lesson Video',
  posterUrl,
  autoPlay = false,
}) => {
  const parsed = parseVideoSource(videoUrl);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setVideoError(false);
  }, [videoUrl]);

  const handlePlayPause = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      void videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleSkip = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.min(
        Math.max(0, videoRef.current.currentTime + seconds),
        duration || 0
      );
    }
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  const handleToggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleFullScreen = () => {
    if (videoRef.current?.requestFullscreen) {
      void videoRef.current.requestFullscreen();
    }
  };

  const formatTime = (secs: number) => {
    if (!Number.isFinite(secs)) return '0:00';
    const mins = Math.floor(secs / 60);
    const remainingSecs = Math.floor(secs % 60);
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  if (parsed.provider === 'invalid') {
    return (
      <div className="aspect-video w-full bg-slate-950 flex flex-col items-center justify-center p-6 text-center space-y-2 text-slate-400">
        <VideoOff className="w-8 h-8 text-slate-500" />
        <div className="text-sm font-semibold text-white">No Online Video Link Attached</div>
        <p className="text-xs max-w-sm">
          An administrator can attach a YouTube, Google Drive, Vimeo, Loom, or direct MP4 link for this lesson.
        </p>
      </div>
    );
  }

  // Embedded iframe playback (YouTube / Google Drive / Vimeo / Loom) - Zero Server Load!
  if (parsed.embedUrl) {
    return (
      <div className="relative aspect-video w-full bg-black overflow-hidden">
        <iframe
          key={parsed.embedUrl}
          src={parsed.embedUrl}
          title={title}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }

  // Fallback if direct MP4 URL fails to load cleanly
  if (videoError) {
    return (
      <div className="aspect-video w-full bg-slate-950 flex flex-col items-center justify-center p-6 text-center space-y-3 text-slate-300">
        <VideoOff className="w-8 h-8 text-amber-400" />
        <div className="text-sm font-bold text-white">External Stream Unavailable Inline</div>
        <p className="text-xs text-slate-400 max-w-md">
          The linked cloud video could not be decoded directly in this browser.
        </p>
        {parsed.directUrl && (
          <a
            href={parsed.directUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-full bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <span>Open Video Link</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    );
  }

  // Direct HTML5 Cloud Video Player
  return (
    <div className="relative aspect-video w-full bg-black flex items-center justify-center group overflow-hidden">
      <video
        ref={videoRef}
        src={parsed.directUrl || undefined}
        poster={posterUrl}
        autoPlay={autoPlay}
        playsInline
        onTimeUpdate={() => videoRef.current && setCurrentTime(videoRef.current.currentTime)}
        onLoadedMetadata={() => videoRef.current && setDuration(videoRef.current.duration)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() => setVideoError(true)}
        onClick={handlePlayPause}
        className="w-full h-full object-contain cursor-pointer"
      />

      {/* Custom Video Control Overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 bg-gradient-to-t from-black/90 via-black/45 to-transparent opacity-95 group-hover:opacity-100 transition-opacity space-y-2">
        <input
          type="range"
          min="0"
          max={duration || 100}
          value={currentTime}
          onChange={handleSeek}
          aria-label="Seek video timeline"
          className="w-full h-1.5 bg-slate-700 accent-violet-500 rounded-lg cursor-pointer"
        />

        <div className="flex items-center justify-between text-xs text-white gap-2">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handlePlayPause}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>

            <button
              type="button"
              onClick={() => handleSkip(-10)}
              className="text-slate-300 hover:text-white transition-colors"
              title="Rewind 10s"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleSkip(10)}
              className="text-slate-300 hover:text-white transition-colors"
              title="Forward 10s"
            >
              <RotateCw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              className="text-slate-300 hover:text-white transition-colors"
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <span className="font-mono text-[11px] tabular-nums text-slate-300">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded-full text-[11px] font-semibold">
              {[1, 1.25, 1.5, 2].map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => handleSpeedChange(sp)}
                  className={`px-1.5 py-0.5 rounded ${
                    playbackSpeed === sp ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleFullScreen}
              className="text-slate-300 hover:text-white"
              title="Fullscreen"
            >
              <Maximize className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
