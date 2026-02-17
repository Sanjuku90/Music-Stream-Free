import { Play, Pause, MoreVertical, Plus, Trash2 } from "lucide-react";
import { type Song } from "@shared/schema";
import { usePlayerStore } from "@/lib/playerStore";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/use-auth";
import { usePlaylists, useAddSongToPlaylist } from "@/hooks/use-playlists";
import { toast } from "@/hooks/use-toast";

interface SongRowProps {
  song: Song;
  index: number;
  playlistContext?: Song[];
  onRemove?: () => void;
  showCover?: boolean;
}

export function SongRow({ song, index, playlistContext, onRemove, showCover = true }: SongRowProps) {
  const { play, pause, currentSong, isPlaying, setQueue } = usePlayerStore();
  const { isAuthenticated } = useAuth();
  const { data: playlists } = usePlaylists();
  const addSongMutation = useAddSongToPlaylist();
  
  const isCurrent = currentSong?.id === song.id;
  const isPlayingCurrent = isCurrent && isPlaying;

  const handlePlay = () => {
    if (isPlayingCurrent) {
      pause();
    } else {
      if (playlistContext) {
        setQueue(playlistContext);
      }
      play(song);
    }
  };

  const handleAddToPlaylist = (playlistId: number) => {
    addSongMutation.mutate({ playlistId, songId: song.id }, {
      onSuccess: () => {
        toast({ title: "Added to playlist", description: `"${song.title}" added successfully.` });
      }
    });
  };

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  return (
    <div 
      className={cn(
        "group flex items-center p-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer border border-transparent",
        isCurrent && "bg-white/5 border-primary/20"
      )}
      onClick={handlePlay}
    >
      <div className="w-8 text-center text-sm text-muted-foreground group-hover:hidden">
        {isCurrent ? (
          <div className="w-3 h-3 mx-auto bg-primary rounded-full animate-pulse" />
        ) : (
          index + 1
        )}
      </div>
      <div className="hidden group-hover:flex w-8 items-center justify-center">
        <button className="text-foreground hover:text-primary transition-colors">
          {isPlayingCurrent ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>
      </div>

      {showCover && (
        <div className="w-10 h-10 ml-4 mr-4 rounded bg-secondary overflow-hidden flex-shrink-0">
          {song.coverUrl && <img src={song.coverUrl} alt="" className="w-full h-full object-cover" />}
        </div>
      )}

      <div className={cn("flex-1 min-w-0 px-4", !showCover && "ml-2")}>
        <div className={cn("font-medium truncate", isCurrent ? "text-primary" : "text-foreground")}>
          {song.title}
        </div>
        <div className="text-sm text-muted-foreground truncate group-hover:text-foreground/80 transition-colors">
          {song.artist}
        </div>
      </div>

      <div className="hidden md:block text-sm text-muted-foreground mr-8 w-40 truncate">
        {song.album || "Single"}
      </div>

      <div className="text-sm text-muted-foreground mr-4 w-12 text-right">
        {formatTime(song.duration || 0)}
      </div>

      <div onClick={(e) => e.stopPropagation()}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-2 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity">
              <MoreVertical className="w-4 h-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 bg-card border-white/10">
            {isAuthenticated && (
              <>
                <DropdownMenuItem className="focus:bg-white/10">
                  <span className="flex items-center w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add to Queue
                  </span>
                </DropdownMenuItem>
                {/* Simple nested list for playlists (shadcn DropdownMenuSub would be better but keeping it simple) */}
                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Add to Playlist</div>
                {playlists?.map(pl => (
                  <DropdownMenuItem 
                    key={pl.id} 
                    onClick={() => handleAddToPlaylist(pl.id)}
                    className="pl-6 focus:bg-white/10 cursor-pointer"
                  >
                    {pl.name}
                  </DropdownMenuItem>
                ))}
                {playlists?.length === 0 && (
                  <div className="px-2 py-1 text-xs text-muted-foreground/50 pl-6">No playlists</div>
                )}
              </>
            )}
            
            {onRemove && (
              <DropdownMenuItem 
                onClick={onRemove}
                className="text-red-400 focus:text-red-400 focus:bg-red-400/10"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Remove from playlist
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
