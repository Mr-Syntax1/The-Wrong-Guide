"use client";

import { forwardRef, useState, useRef, useEffect, useCallback, type VideoHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Play, Pause, Fullscreen, Volume2, VolumeX, SkipBack, SkipForward, ExternalLink } from "lucide-react";

interface VideoPlayerProps
  extends Omit<
    VideoHTMLAttributes<HTMLVideoElement>,
    "controls" | "onPlay" | "onPause" | "onEnded" | "onTimeUpdate" | "onLoadedMetadata"
  > {
  src: string;
  poster: string;
  title: string;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  className?: string;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  onTimeUpdate?: (currentTime: number) => void;
  onLoadedMetadata?: (duration: number) => void;
}

export const VideoPlayer = forwardRef<HTMLVideoElement, VideoPlayerProps>(
  (
    {
      src,
      poster,
      title,
      autoPlay = false,
      muted = true,
      loop = false,
      className,
      onPlay,
      onPause,
      onEnded,
      onTimeUpdate,
      onLoadedMetadata,
      ...props
    },
    ref
  ) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [showControls, setShowControls] = useState(false);
    const [isMuted, setIsMuted] = useState(muted);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);

    const getVideoElement = useCallback(() => {
      return (ref as React.RefObject<HTMLVideoElement>)?.current || videoRef.current;
    }, [ref]);

    useEffect(() => {
      const videoElement = getVideoElement();
      if (videoElement) {
        videoElement.muted = muted;
        videoElement.loop = loop;
      }
    }, [muted, loop, getVideoElement]);

    const handlePlayPause = useCallback(() => {
      const videoElement = getVideoElement();
      if (videoElement) {
        if (isPlaying) {
          videoElement.pause();
        } else {
          videoElement.play();
        }
      }
    }, [getVideoElement, isPlaying]);

    const handleMuteToggle = useCallback(() => {
      const videoElement = getVideoElement();
      if (videoElement) {
        videoElement.muted = !isMuted;
        setIsMuted(!isMuted);
      }
    }, [getVideoElement, isMuted]);

    const handleFullscreen = useCallback(() => {
      const videoElement = getVideoElement();
      if (!videoElement) return;
      if (document.fullscreenElement) {
        document.exitFullscreen?.();
      } else {
        videoElement.requestFullscreen?.();
      }
    }, [getVideoElement]);

    const handleTimeUpdate = useCallback(() => {
      const videoElement = getVideoElement();
      if (videoElement) {
        setProgress((videoElement.currentTime / videoElement.duration) * 100);
        setCurrentTime(videoElement.currentTime);
        onTimeUpdate?.(videoElement.currentTime);
      }
    }, [getVideoElement, onTimeUpdate]);

    const handleLoadedMetadata = useCallback(() => {
      const videoElement = getVideoElement();
      if (videoElement) {
        setDuration(videoElement.duration);
        onLoadedMetadata?.(videoElement.duration);
      }
    }, [getVideoElement, onLoadedMetadata]);

    const handleSeek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
      const videoElement = getVideoElement();
      if (videoElement) {
        const rect = e.currentTarget.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        videoElement.currentTime = pos * videoElement.duration;
      }
    }, [getVideoElement]);

    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
      const videoElement = getVideoElement();
      if (!videoElement) return;
      switch (e.key) {
        case " ":
        case "k":
          e.preventDefault();
          handlePlayPause();
          break;
        case "m":
          handleMuteToggle();
          break;
        case "f":
          handleFullscreen();
          break;
        case "ArrowLeft":
          videoElement.currentTime = Math.max(0, videoElement.currentTime - 10);
          break;
        case "ArrowRight":
          videoElement.currentTime = Math.min(duration, videoElement.currentTime + 10);
          break;
        case "ArrowUp":
          e.preventDefault();
          videoElement.volume = Math.min(1, videoElement.volume + 0.1);
          break;
        case "ArrowDown":
          e.preventDefault();
          videoElement.volume = Math.max(0, videoElement.volume - 0.1);
          break;
      }
    }, [getVideoElement, handlePlayPause, handleMuteToggle, handleFullscreen, duration]);

    const resetControlsTimeout = useCallback(() => {
      setShowControls(true);
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
      controlsTimeoutRef.current = setTimeout(() => setShowControls(false), 3000);
    }, []);

    const formatTime = useCallback((time: number) => {
      const mins = Math.floor(time / 60);
      const secs = Math.floor(time % 60);
      return `${mins}:${secs.toString().padStart(2, "0")}`;
    }, []);

    return (
      <div
        className={cn("relative bg-bg-primary rounded-base overflow-hidden", className)}
        onMouseEnter={resetControlsTimeout}
        onMouseLeave={() => setShowControls(false)}
        onMouseMove={resetControlsTimeout}
        onTouchStart={resetControlsTimeout}
        role="region"
        aria-label={title}
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        <video
          ref={ref}
          src={src}
          poster={poster}
          autoPlay={autoPlay}
          muted={muted}
          loop={loop}
          playsInline
          preload="metadata"
          onPlay={() => {
            setIsPlaying(true);
            onPlay?.();
          }}
          onPause={() => {
            setIsPlaying(false);
            onPause?.();
          }}
          onEnded={() => {
            setIsPlaying(false);
            onEnded?.();
          }}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          {...props}
        />

        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center",
            "transition-opacity duration-300",
            showControls || isPlaying ? "opacity-100" : "opacity-0 pointer-events-none"
          )}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-bg-primary/90 via-transparent to-transparent z-10" />

          <button
            className="z-20 p-4 rounded-full bg-bg-primary/80 backdrop-blur-sm text-fg-primary hover:bg-accent-red hover:text-fg-primary transition-all duration-300 cursor-pointer"
            onClick={handlePlayPause}
            aria-label={isPlaying ? "Pause" : "Play"}
            aria-pressed={isPlaying}
          >
            {isPlaying ? (
              <Pause className="w-8 h-8" aria-hidden="true" />
            ) : (
              <Play className="w-8 h-8 ml-1" aria-hidden="true" />
            )}
          </button>
        </div>

        <div
          className={cn(
            "absolute bottom-0 left-0 right-0 z-20 p-4 bg-gradient-to-t from-bg-primary/95 to-transparent",
            "transition-transform duration-300",
            showControls || isPlaying ? "translate-y-0" : "translate-y-full"
          )}
        >
          <div className="flex items-center gap-4">
            <button
              className="p-2 text-fg-primary hover:text-accent-red transition-colors"
              onClick={() => {
                const videoElement = getVideoElement();
                if (videoElement) videoElement.currentTime = Math.max(0, videoElement.currentTime - 10);
              }}
              aria-label="Rewind 10 seconds"
            >
              <SkipBack className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="flex-1 h-1.5 bg-border-primary rounded-full cursor-pointer relative" onClick={handleSeek}>
              <div
                className="h-full bg-accent-red rounded-full transition-all duration-100"
                style={{ width: `${progress}%` }}
                role="slider"
                aria-label="Video progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
              />
            </div>

            <span className="text-fg-tertiary text-xs font-mono w-20 text-right">
              {formatTime(currentTime)}
            </span>
            <span className="text-fg-tertiary text-xs font-mono text-center">/</span>
            <span className="text-fg-tertiary text-xs font-mono w-20">
              {formatTime(duration)}
            </span>

            <button
              className="p-2 text-fg-primary hover:text-accent-red transition-colors"
              onClick={() => {
                const videoElement = getVideoElement();
                if (videoElement) videoElement.currentTime = Math.min(duration, videoElement.currentTime + 10);
              }}
              aria-label="Forward 10 seconds"
            >
              <SkipForward className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              className="p-2 text-fg-primary hover:text-accent-red transition-colors"
              onClick={handleMuteToggle}
              aria-label={isMuted ? "Unmute" : "Mute"}
              aria-pressed={isMuted}
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Volume2 className="w-5 h-5" aria-hidden="true" />
              )}
            </button>

            <button
              className="p-2 text-fg-primary hover:text-accent-red transition-colors ml-auto"
              onClick={handleFullscreen}
              aria-label="Toggle fullscreen"
            >
              <Fullscreen className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    );
  }
);

VideoPlayer.displayName = "VideoPlayer";

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  src: string;
  poster: string;
  title: string;
  autoPlay?: boolean;
}

export function VideoModal({ isOpen, onClose, src, poster, title, autoPlay = true }: VideoModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (isOpen && videoRef.current && autoPlay) {
      videoRef.current.play().catch(() => {});
    } else if (!isOpen && videoRef.current) {
      videoRef.current.pause();
    }
  }, [isOpen, autoPlay]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-bg-primary/95 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
    >
      <div className="relative w-full max-w-5xl h-[80vh] max-h-[80vh] m-4" onClick={(e) => e.stopPropagation()}>
        <h2 id="video-modal-title" className="sr-only">
          {title}
        </h2>
        <VideoPlayer
          ref={videoRef}
          src={src}
          poster={poster}
          title={title}
          autoPlay={autoPlay}
          className="w-full h-full rounded-base"
        />
      </div>
    </div>
  );
}

interface YouTubeModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoId: string;
  title: string;
  watchUrl: string;
  watchLabel: string;
}

interface YouTubePlayerInstance {
  destroy: () => void;
  playVideo: () => void;
  setPlaybackQuality?: (quality: string) => void;
  setPlaybackQualityRange?: (minQuality: string, maxQuality: string) => void;
}

interface YouTubePlayerEvent {
  target: YouTubePlayerInstance;
  data?: number;
}

interface YouTubeNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: YouTubePlayerEvent) => void;
        onStateChange?: (event: YouTubePlayerEvent) => void;
      };
    }
  ) => YouTubePlayerInstance;
}

declare global {
  interface Window {
    YT?: YouTubeNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let youtubeApiPromise: Promise<YouTubeNamespace> | null = null;

function loadYouTubeApi(): Promise<YouTubeNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;

  youtubeApiPromise = new Promise((resolve) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.();
      resolve(window.YT as YouTubeNamespace);
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return youtubeApiPromise;
}

export function YouTubeModal({ isOpen, onClose, ...props }: YouTubeModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return <YouTubeModalContent onClose={onClose} {...props} />;
}

function YouTubeModalContent({
  onClose,
  videoId,
  title,
  watchUrl,
  watchLabel,
}: Omit<YouTubeModalProps, "isOpen">) {
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayerInstance | null>(null);

  useEffect(() => {
    let cancelled = false;
    let defaultQualityApplied = false;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

    const applyDefaultQuality = (player: YouTubePlayerInstance) => {
      if (defaultQualityApplied) return;
      defaultQualityApplied = true;
      player.setPlaybackQualityRange?.("hd720", "hd720");
      player.setPlaybackQuality?.("hd720");
    };

    loadYouTubeApi().then((YT) => {
      if (cancelled || !playerContainerRef.current) return;

      playerRef.current = new YT.Player(playerContainerRef.current, {
        videoId,
        playerVars: {
          autoplay: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
        },
        events: {
          onReady: (event) => {
            applyDefaultQuality(event.target);
            event.target.playVideo();
            setIsPlayerReady(true);
          },
          onStateChange: (event) => {
            if (event.data === 1) {
              applyDefaultQuality(event.target);
            }
            if (event.data === 1 || event.data === 3) {
              setIsPlayerReady(true);
            }
          },
        },
      });
    });

    fallbackTimer = setTimeout(() => setIsPlayerReady(true), 12000);

    return () => {
      cancelled = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, [videoId]);

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-bg-primary/95 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="youtube-modal-title"
    >
      <div className="relative w-full max-w-5xl h-[80vh] max-h-[80vh] m-4 flex flex-col" onClick={(e) => e.stopPropagation()}>
        <h2 id="youtube-modal-title" className="sr-only">
          {title}
        </h2>
        <div className="relative flex-1 min-h-0 overflow-hidden rounded-base bg-bg-primary">
          <div ref={playerContainerRef} className="absolute inset-0 w-full h-full" />

          <div
            className={cn(
              "absolute inset-0 z-10 flex flex-col justify-between overflow-hidden rounded-base bg-bg-secondary transition-opacity duration-500",
              isPlayerReady ? "pointer-events-none opacity-0" : "opacity-100"
            )}
            aria-hidden={isPlayerReady}
          >
            <div className="flex items-center justify-between p-4 md:p-6">
              <div className="flex items-center gap-3">
                <div className="skeleton-shimmer h-9 w-9 rounded-full bg-accent-red/20" />
                <div className="space-y-2">
                  <div className="skeleton-shimmer h-3 w-32 rounded md:w-48" />
                  <div className="skeleton-shimmer h-2 w-20 rounded md:w-28" />
                </div>
              </div>
              <div className="hidden items-center gap-2 rounded-full border border-border-primary bg-bg-primary/60 px-3 py-1.5 sm:flex">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent-red" />
                <span className="font-mono text-[10px] tracking-widest text-fg-tertiary">LOADING STREAM</span>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-center">
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-fg-primary/10 bg-bg-tertiary/80 backdrop-blur-sm md:h-24 md:w-24">
                <div className="absolute inset-0 animate-spin rounded-full border-2 border-accent-red/20 border-t-accent-red" />
                <Play className="ml-1 h-7 w-7 text-fg-primary/50 md:h-9 md:w-9" aria-hidden="true" />
              </div>
            </div>

            <div className="space-y-3 bg-gradient-to-t from-bg-primary via-bg-primary/70 to-transparent p-4 md:p-6">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-border-primary/60">
                <div className="skeleton-shimmer h-full w-1/3 rounded-full bg-accent-red/40" />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="skeleton-shimmer h-8 w-8 rounded-full bg-bg-tertiary" />
                  <div className="skeleton-shimmer h-8 w-8 rounded-full bg-bg-tertiary" />
                  <div className="skeleton-shimmer h-2.5 w-16 rounded bg-bg-tertiary" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="skeleton-shimmer h-8 w-8 rounded-full bg-bg-tertiary" />
                  <div className="skeleton-shimmer h-8 w-8 rounded-full bg-bg-tertiary" />
                  <div className="skeleton-shimmer h-8 w-8 rounded-full bg-bg-tertiary" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3 flex justify-end">
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-base bg-bg-secondary border border-border-primary text-fg-secondary hover:text-fg-primary hover:border-accent-red/50 transition-colors text-sm font-medium"
          >
            {watchLabel}
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}