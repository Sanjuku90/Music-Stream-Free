import { Layout } from "@/components/Layout";
import { useSongs } from "@/hooks/use-songs";
import { SongCard } from "@/components/SongCard";
import { Loader2 } from "lucide-react";

export default function Home() {
  const { data: songs, isLoading } = useSongs();

  // Mock "Recently Added" - just slicing the array for now
  const recentSongs = songs?.slice(0, 5) || [];
  const featuredSongs = songs?.slice(5) || [];

  return (
    <Layout>
      <div className="p-8 space-y-10 max-w-7xl mx-auto">
        
        {/* Hero Welcome */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary to-purple-600 p-10 shadow-2xl">
          <div className="relative z-10">
            <h1 className="text-5xl font-extrabold text-white mb-4 tracking-tight">Discover New Music</h1>
            <p className="text-white/80 text-lg max-w-xl mb-6">
              Stream the best royalty-free tracks directly in your browser. Create playlists and enjoy the vibe.
            </p>
          </div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
        </section>

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Recently Added Section */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Recently Added</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {recentSongs.map((song) => (
                  <SongCard key={song.id} song={song} playlistContext={recentSongs} />
                ))}
              </div>
            </section>

            {/* Featured Section */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Featured Tracks</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {featuredSongs.map((song) => (
                  <SongCard key={song.id} song={song} playlistContext={featuredSongs} />
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </Layout>
  );
}
