import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { useSongs } from "@/hooks/use-songs";
import { SongRow } from "@/components/SongRow";
import { Input } from "@/components/ui/input";
import { Search as SearchIcon, Loader2 } from "lucide-react";

// Inline debounce for simplicity
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

export default function Search() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 500);
  const { data: songs, isLoading } = useSongs(debouncedQuery);

  return (
    <Layout>
      <div className="p-8 max-w-5xl mx-auto min-h-full">
        <div className="relative mb-8">
          <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input 
            className="pl-12 py-6 text-lg rounded-full bg-secondary/50 border-transparent focus:border-primary focus:bg-secondary transition-all"
            placeholder="What do you want to listen to?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>

        {isLoading ? (
          <div className="flex justify-center pt-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-1">
            {songs && songs.length > 0 ? (
              songs.map((song, idx) => (
                <SongRow 
                  key={song.id} 
                  song={song} 
                  index={idx} 
                  playlistContext={songs} 
                />
              ))
            ) : debouncedQuery ? (
              <div className="text-center pt-20 text-muted-foreground">
                <p>No results found for "{debouncedQuery}"</p>
              </div>
            ) : (
              <div className="text-center pt-20 text-muted-foreground/50">
                <p>Search for songs, artists, or albums</p>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
