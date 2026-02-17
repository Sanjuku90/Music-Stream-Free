import { Play } from "lucide-react";
import { type Song } from "@shared/schema";
import { usePlayerStore } from "@/lib/playerStore";
import { cn } from "@/lib/utils";

interface SongCardProps {
  song: Song;
  playlistContext?: Song[];
}

export function SongCard({ song, playlistContext }: SongCardProps) {
  const { play, currentSong, isPlaying, setQueue } = usePlayerStore();
  const isCurrent = currentSong?.id === song.id;

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (playlistContext) {
      setQueue(playlistContext);
    }
    play(song);
  };

  return (
    <div 
      className="group relative p-4 rounded-xl bg-card/40 hover:bg-card/80 border border-white/5 hover:border-white/10 transition-all duration-300 cursor-pointer"
      onClick={handlePlay}
    >
      <div className="relative aspect-square mb-4 rounded-lg overflow-hidden shadow-lg bg-black/20">
        {song.coverUrl ? (
          <img 
            src={song.coverUrl} 
            alt={song.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center text-white/20">
            <span className="text-4xl font-bold">♪</span>
          </div>
        )}
        
        {/* Play Button Overlay */}
        <div className={cn(
          "absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-[2px]",
          isCurrent && isPlaying && "opacity-100"
        )}>
          <button 
            className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-xl shadow-primary/20 transform hover:scale-110 active:scale-95 transition-all"
            onClick={handlePlay}
          >
            {isCurrent && isPlaying ? (
              <div className="flex gap-1 h-4 items-end">
                <div className="w-1 bg-white animate-[music-bar_1s_ease-in-out_infinite]" />
                <div className="w-1 bg-white animate-[music-bar_1s_ease-in-out_infinite_0.2s]" />
                <div className="w-1 bg-white animate-[music-bar_1s_ease-in-out_infinite_0.4s]" />
              </div>
            ) : (
              <Play className="w-5 h-5 ml-1 fill-current" />
            )}
          </button>
        </div>
      </div>

      <h3 className={cn("font-semibold truncate", isCurrent ? "text-primary" : "text-foreground")}>
        {song.title}
      </h3>
      <p className="text-sm text-muted-foreground truncate mt-1">
        {song.artist}
      </p>
    </div>
  );
}
