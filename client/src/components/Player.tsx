import { useState, useRef, useEffect } from "react";
import { usePlayerStore } from "@/lib/playerStore";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Maximize2, Repeat, Shuffle } from "lucide-react";
import { cn } from "@/lib/utils";

export function Player() {
  const { currentSong, isPlaying, pause, resume, playNext, playPrev, volume, setVolume } = usePlayerStore();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => {
          pause();
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentSong]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress(audioRef.current.currentTime);
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleEnded = () => {
    playNext();
  };

  const handleSeek = (value: number[]) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value[0];
      setProgress(value[0]);
    }
  };

  const formatTime = (time: number) => {
    if (!time || isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  if (!currentSong) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 h-28 md:h-24 bg-background/95 backdrop-blur-xl border-t border-white/5 px-2 md:px-4 z-[100] flex flex-col justify-center">
      <audio
        ref={audioRef}
        src={currentSong.audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      {/* Progress Bar for Mobile (Top of Player) */}
      <div className="absolute top-0 left-0 right-0 md:hidden">
        <Slider
          value={[progress]}
          max={duration || 100}
          step={0.1}
          onValueChange={handleSeek}
          className="w-full h-1"
        />
      </div>

      <div className="flex items-center justify-between w-full max-w-screen-2xl mx-auto h-full gap-2">
        {/* Left: Song Info */}
        <div className="flex items-center w-auto md:w-[30%] min-w-0 max-w-[50%] md:max-w-none">
          <div className="w-12 h-12 md:w-14 md:h-14 rounded-md overflow-hidden bg-secondary mr-2 md:mr-4 shadow-lg shrink-0">
            {currentSong.coverUrl && (
              <img src={currentSong.coverUrl} alt={currentSong.title} className="w-full h-full object-cover" />
            )}
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="font-semibold text-xs md:text-sm truncate">{currentSong.title}</span>
            <span className="text-[10px] md:text-xs text-muted-foreground truncate">{currentSong.artist}</span>
          </div>
        </div>

        {/* Center: Controls */}
        <div className="flex flex-col items-center flex-1 md:max-w-[40%]">
          <div className="flex items-center gap-4 md:gap-6">
            <button className="hidden md:block text-muted-foreground hover:text-primary transition-colors">
              <Shuffle className="w-4 h-4" />
            </button>
            <button onClick={playPrev} className="text-foreground hover:text-primary transition-colors">
              <SkipBack className="w-5 h-5" />
            </button>
            <button 
              onClick={() => isPlaying ? pause() : resume()}
              className="w-10 h-10 md:w-8 md:h-8 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform shrink-0"
            >
              {isPlaying ? <Pause className="w-5 h-5 md:w-4 md:h-4 fill-current" /> : <Play className="w-5 h-5 md:w-4 md:h-4 fill-current ml-0.5" />}
            </button>
            <button onClick={playNext} className="text-foreground hover:text-primary transition-colors">
              <SkipForward className="w-5 h-5" />
            </button>
            <button className="hidden md:block text-muted-foreground hover:text-primary transition-colors">
              <Repeat className="w-4 h-4" />
            </button>
          </div>
          
          <div className="hidden md:flex w-full items-center gap-2 text-xs text-muted-foreground font-medium mt-2">
            <span className="w-10 text-right">{formatTime(progress)}</span>
            <Slider
              value={[progress]}
              max={duration || 100}
              step={1}
              onValueChange={handleSeek}
              className="w-full cursor-pointer"
            />
            <span className="w-10">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Right: Volume (Desktop Only) */}
        <div className="hidden md:flex items-center justify-end w-[30%] min-w-[150px] gap-2">
          <button onClick={() => setVolume(volume === 0 ? 1 : 0)} className="text-muted-foreground hover:text-foreground transition-colors">
            {volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <Slider
            value={[volume]}
            max={1}
            step={0.01}
            onValueChange={(val) => setVolume(val[0])}
            className="w-24"
          />
        </div>
      </div>
    </div>
  );
}
