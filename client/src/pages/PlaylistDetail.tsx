import { useRoute } from "wouter";
import { Layout } from "@/components/Layout";
import { usePlaylist, useRemoveSongFromPlaylist, useDeletePlaylist } from "@/hooks/use-playlists";
import { usePlayerStore } from "@/lib/playerStore";
import { SongRow } from "@/components/SongRow";
import { Button } from "@/components/ui/button";
import { Music, Play, Clock, Trash2 } from "lucide-react";
import { Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function PlaylistDetail() {
  const [match, params] = useRoute("/playlist/:id");
  const id = parseInt(params?.id || "0");
  const [, setLocation] = useLocation();
  
  const { data: playlist, isLoading } = usePlaylist(id);
  const { setQueue, play } = usePlayerStore();
  
  const removeSongMutation = useRemoveSongFromPlaylist();
  const deletePlaylistMutation = useDeletePlaylist();

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-full">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!playlist) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-full">
          <h2 className="text-2xl font-bold mb-2">Playlist not found</h2>
          <Button onClick={() => setLocation("/library")}>Back to Library</Button>
        </div>
      </Layout>
    );
  }

  const handlePlayPlaylist = () => {
    if (playlist.songs && playlist.songs.length > 0) {
      setQueue(playlist.songs);
      play(playlist.songs[0]);
    }
  };

  const handleDeletePlaylist = () => {
    deletePlaylistMutation.mutate(id, {
      onSuccess: () => setLocation("/library"),
    });
  };

  return (
    <Layout>
      {/* Header */}
      <div className="flex flex-col md:flex-row items-end gap-6 p-8 bg-gradient-to-b from-primary/20 to-transparent">
        <div className="w-52 h-52 shadow-2xl rounded-lg bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center flex-shrink-0">
           {playlist.coverUrl ? (
             <img src={playlist.coverUrl} alt={playlist.name} className="w-full h-full object-cover rounded-lg" />
           ) : (
             <Music className="w-20 h-20 text-white/20" />
           )}
        </div>
        <div className="flex-1 space-y-4 mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-white/80">Playlist</span>
          <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tighter shadow-sm">
            {playlist.name}
          </h1>
          <p className="text-white/60 text-sm font-medium">
            {playlist.description || "No description"}
          </p>
          <div className="flex items-center gap-2 text-sm text-white/80 font-medium">
            <span>{playlist.songs?.length || 0} songs</span>
          </div>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="px-8 py-6 flex items-center justify-between sticky top-0 bg-background/95 backdrop-blur z-20 border-b border-white/5">
        <div className="flex items-center gap-4">
          <Button 
            size="lg" 
            className="rounded-full w-14 h-14 bg-primary hover:bg-primary/90 shadow-lg hover:scale-105 transition-all"
            onClick={handlePlayPlaylist}
            disabled={!playlist.songs?.length}
          >
            <Play className="w-6 h-6 fill-current ml-1" />
          </Button>
        </div>
        
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-red-500">
              <Trash2 className="w-5 h-5" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="bg-card border-white/10">
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the playlist "{playlist.name}".
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="hover:bg-white/5">Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleDeletePlaylist}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      {/* Songs List */}
      <div className="px-8 pb-12">
        <div className="grid grid-cols-[16px_4fr_3fr_minmax(120px,1fr)] gap-4 px-4 py-2 border-b border-white/10 text-sm text-muted-foreground font-medium mb-4 sticky top-[89px] bg-background/95 z-10 backdrop-blur">
          <span>#</span>
          <span>Title</span>
          <span className="hidden md:block">Album</span>
          <div className="flex justify-end">
            <Clock className="w-4 h-4" />
          </div>
        </div>

        <div className="space-y-1">
          {playlist.songs?.map((song, idx) => (
            <SongRow 
              key={`${song.id}-${idx}`}
              song={song} 
              index={idx} 
              playlistContext={playlist.songs}
              onRemove={() => removeSongMutation.mutate({ playlistId: id, songId: song.id })}
              showCover={true}
            />
          ))}
          {(!playlist.songs || playlist.songs.length === 0) && (
            <div className="text-center py-20 text-muted-foreground">
              <p>This playlist is empty.</p>
              <p className="text-sm mt-2">Go to the Home or Search page to add songs.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
