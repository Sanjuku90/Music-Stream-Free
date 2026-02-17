import { Link } from "wouter";
import { Layout } from "@/components/Layout";
import { usePlaylists } from "@/hooks/use-playlists";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, Music, Plus } from "lucide-react";
import { CreatePlaylistDialog } from "@/components/CreatePlaylistDialog";
import { Button } from "@/components/ui/button";

export default function Library() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { data: playlists, isLoading: playlistsLoading } = usePlaylists();

  if (authLoading) return null;

  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-full text-center p-8">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <Music className="w-12 h-12 text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-4">Your Library awaits</h1>
          <p className="text-muted-foreground max-w-md mb-8">
            Log in to create playlists, save your favorite tracks, and build your personal collection.
          </p>
          <Link href="/api/login">
            <a className="px-8 py-3 bg-white text-black font-bold rounded-full hover:scale-105 transition-transform">
              Log in to Library
            </a>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Your Library</h1>
          <CreatePlaylistDialog />
        </div>

        {playlistsLoading ? (
          <div className="flex justify-center h-64 items-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {/* Create New Card */}
            <div className="group relative aspect-square rounded-xl bg-secondary/30 border-2 border-dashed border-white/10 hover:border-primary/50 hover:bg-secondary/50 transition-all cursor-pointer flex flex-col items-center justify-center text-muted-foreground hover:text-primary">
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 {/* This card is just visual, the real action is in the header button for now, or we wrap this in dialog trigger */}
                 <Plus className="w-12 h-12 mb-2" />
              </div>
              <span className="mt-16 font-medium">Create New</span>
            </div>

            {playlists?.map((playlist) => (
              <Link key={playlist.id} href={`/playlist/${playlist.id}`}>
                <a className="group block p-4 rounded-xl bg-card/40 hover:bg-card/80 border border-white/5 hover:border-white/10 transition-all duration-300">
                  <div className="aspect-square mb-4 rounded-lg bg-gradient-to-br from-gray-800 to-gray-900 shadow-lg flex items-center justify-center overflow-hidden">
                    {playlist.coverUrl ? (
                      <img src={playlist.coverUrl} alt={playlist.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <Music className="w-12 h-12 text-white/20" />
                    )}
                  </div>
                  <h3 className="font-semibold truncate text-foreground group-hover:text-primary transition-colors">
                    {playlist.name}
                  </h3>
                  <p className="text-sm text-muted-foreground truncate mt-1">
                    By You
                  </p>
                </a>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
