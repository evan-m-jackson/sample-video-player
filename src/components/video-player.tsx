import React, { useEffect, useRef, useState, useCallback } from 'react';
import Player from '@vimeo/player';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  RotateCw, 
  SkipForward, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Minimize, 
  Subtitles, 
  Cast,
  Loader2
} from 'lucide-react';

interface VideoPlayerProps {
  /** The Vimeo video URL (e.g., https://vimeo.com/76979871) */
  videoUrl: string;
  /** Callback when the "Next" button is clicked */
  onNext?: () => void;
  /** Optional class name for the wrapper */
  className?: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ 
  videoUrl, 
  onNext,
  className = "" 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const vimeoPlayer = useRef<Player | null>(null);

  // -- State --
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1); // 0 to 1
  const [isMuted, setIsMuted] = useState(false);
  const [videoTitle, setVideoTitle] = useState<string>("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showControls, setShowControls] = useState(true);

  // Helper: Format seconds to MM:SS
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // -- Initialization --
  useEffect(() => {
    if (!playerRef.current) return;

    // Initialize Vimeo Player
    // We set controls: false to hide native Vimeo UI and use our custom overlay
    const player = new Player(playerRef.current, {
      url: videoUrl,
      controls: false, 
      responsive: true,
      autoplay: false,
    });

    vimeoPlayer.current = player;

    // Event Listeners
    player.on('play', () => setIsPlaying(true));
    player.on('pause', () => setIsPlaying(false));
    player.on('timeupdate', (data) => setCurrentTime(data.seconds));
    player.on('loaded', () => {
      setIsLoading(false);
      player.getDuration().then((d) => setDuration(d));
      player.getVideoTitle().then((t) => setVideoTitle(t));
    });
    player.on('volumechange', (data) => setVolume(data.volume));

    return () => {
      player.destroy();
    };
  }, [videoUrl]);

  // -- Handlers --

  const togglePlay = () => {
    if (!vimeoPlayer.current) return;
    if (isPlaying) {
      vimeoPlayer.current.pause();
    } else {
      vimeoPlayer.current.play();
    }
  };

  const skipTime = (seconds: number) => {
    if (!vimeoPlayer.current) return;
    vimeoPlayer.current.getCurrentTime().then((current) => {
      vimeoPlayer.current?.setCurrentTime(current + seconds);
    });
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    vimeoPlayer.current?.setCurrentTime(time);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    vimeoPlayer.current?.setVolume(newVol);
    setIsMuted(newVol === 0);
  };

  const toggleMute = () => {
    if (!vimeoPlayer.current) return;
    if (isMuted) {
      vimeoPlayer.current.setVolume(1);
      setVolume(1);
      setIsMuted(false);
    } else {
      vimeoPlayer.current.setVolume(0);
      setVolume(0);
      setIsMuted(true);
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true));
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false));
    }
  };

  // Simple placeholder for Cast/Subtitles as SDK implementation varies heavily by browser/device capabilities
  const handleGenericClick = (action: string) => {
    console.log(`${action} clicked - functionality requires specific provider implementation`);
  };

  // -- Auto-hide controls logic --
  let controlsTimeout: NodeJS.Timeout;
  const handleMouseMove = () => {
    setShowControls(true);
    clearTimeout(controlsTimeout);
    controlsTimeout = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  return (
    <div 
      ref={containerRef}
      className={`relative group bg-black aspect-video overflow-hidden rounded-lg shadow-xl ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      {/* Vimeo Container */}
      <div ref={playerRef} className="w-full h-full pointer-events-none" />

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-20">
          <Loader2 className="w-10 h-10 text-white animate-spin" />
        </div>
      )}

      {/* UI Overlay */}
      <div 
        className={`absolute inset-0 flex flex-col justify-between transition-opacity duration-300 z-10
          ${showControls ? 'opacity-100' : 'opacity-0 cursor-none'}`}
      >
        {/* Top Bar: Title */}
        <div className="p-4 bg-gradient-to-b from-black/70 to-transparent">
          <h2 className="text-white text-lg font-semibold tracking-wide drop-shadow-md">
            {videoTitle || "Loading Title..."}
          </h2>
        </div>

        {/* Center: Big Play Button (Optional visual cue) */}
        <div 
          className="flex-1 flex items-center justify-center cursor-pointer"
          onClick={togglePlay}
        >
          {!isPlaying && !isLoading && (
            <div className="bg-white/20 p-4 rounded-full backdrop-blur-sm hover:bg-white/30 transition">
              <Play className="w-12 h-12 text-white fill-current" />
            </div>
          )}
        </div>

        {/* Bottom Bar: Controls */}
        <div className="bg-gradient-to-t from-black/80 via-black/40 to-transparent px-4 pb-4 pt-8">
          
          {/* Progress Bar */}
          <div className="relative group/slider w-full h-1 bg-gray-600 rounded cursor-pointer mb-4">
            <div 
              className="absolute top-0 left-0 h-full bg-blue-500 rounded z-10" 
              style={{ width: `${(currentTime / duration) * 100}%` }} 
            />
            <input
              type="range"
              min="0"
              max={duration}
              step="0.1"
              value={currentTime}
              onChange={handleSeek}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
            />
          </div>

          {/* Buttons Row */}
          <div className="flex items-center justify-between text-white">
            
            <div className="flex items-center space-x-4">
              {/* Play / Pause */}
              <button onClick={togglePlay} className="hover:text-blue-400 transition">
                {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
              </button>

              {/* Rewind 10s */}
              <button onClick={() => skipTime(-10)} className="hover:text-blue-400 transition group/tooltip relative">
                <RotateCcw className="w-5 h-5" />
                <span className="text-[10px] absolute -bottom-3 left-1/2 -translate-x-1/2 opacity-0 group-hover/tooltip:opacity-100 transition">-10s</span>
              </button>

              {/* Forward 10s */}
              <button onClick={() => skipTime(10)} className="hover:text-blue-400 transition group/tooltip relative">
                <RotateCw className="w-5 h-5" />
                <span className="text-[10px] absolute -bottom-3 left-1/2 -translate-x-1/2 opacity-0 group-hover/tooltip:opacity-100 transition">+10s</span>
              </button>

              {/* Volume */}
              <div className="flex items-center group/volume">
                <button onClick={toggleMute} className="hover:text-blue-400 transition mr-2">
                  {isMuted || volume === 0 ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                </button>
                <div className="w-0 overflow-hidden group-hover/volume:w-20 transition-all duration-300">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="w-16 h-1 bg-gray-400 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>
              </div>

              {/* Time Display */}
              <span className="text-sm font-medium text-gray-200 ml-2 select-none">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center space-x-4">
              {/* Subtitles (Mock) */}
              <button onClick={() => handleGenericClick('Subtitles')} className="hover:text-blue-400 transition">
                <Subtitles className="w-5 h-5" />
              </button>

              {/* Cast (Mock) */}
              <button onClick={() => handleGenericClick('Cast')} className="hover:text-blue-400 transition">
                <Cast className="w-5 h-5" />
              </button>
              
              {/* Next Button */}
              <button onClick={onNext} className="hover:text-blue-400 transition">
                <SkipForward className="w-6 h-6 fill-current" />
              </button>

              {/* Fullscreen */}
              <button onClick={toggleFullscreen} className="hover:text-blue-400 transition">
                {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};