import { Link, useLocation } from "wouter";
import { Home, Search, Library, LogIn, LogOut, Music2, User } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { usePlaylists } from "@/hooks/use-playlists";
import { cn } from "@/lib/utils";
import { CreatePlaylistDialog } from "./CreatePlaylistDialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout, isAuthenticated } = useAuth();
  const { data: playlists } = usePlaylists();

  const isActive = (path: string) => location === path;

  return (
    <div className="w-64 h-full bg-black/40 flex flex-col border-r border-white/5">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-8 text-primary font-bold text-2xl font-display tracking-tight">
          <Music2 className="w-8 h-8 fill-primary" />
          <span>Stream</span>
        </div>

        <nav className="space-y-1">
          <Link href="/" className={cn(
              "flex items-center px-4 py-3 rounded-md transition-all font-medium text-sm group",
              isActive("/") 
                ? "bg-white/10 text-white" 
                : "text-muted-foreground hover:text-white hover:bg-white/5"
            )}>
              <Home className={cn("w-5 h-5 mr-3 transition-colors", isActive("/") ? "text-primary" : "text-muted-foreground group-hover:text-white")} />
              Home
          </Link>
          <Link href="/search" className={cn(
              "flex items-center px-4 py-3 rounded-md transition-all font-medium text-sm group",
              isActive("/search") 
                ? "bg-white/10 text-white" 
                : "text-muted-foreground hover:text-white hover:bg-white/5"
            )}>
              <Search className={cn("w-5 h-5 mr-3 transition-colors", isActive("/search") ? "text-primary" : "text-muted-foreground group-hover:text-white")} />
              Search
          </Link>
          <Link href="/library" className={cn(
              "flex items-center px-4 py-3 rounded-md transition-all font-medium text-sm group",
              isActive("/library") 
                ? "bg-white/10 text-white" 
                : "text-muted-foreground hover:text-white hover:bg-white/5"
            )}>
              <Library className={cn("w-5 h-5 mr-3 transition-colors", isActive("/library") ? "text-primary" : "text-muted-foreground group-hover:text-white")} />
              Your Library
          </Link>
        </nav>
      </div>

      <div className="px-6 flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Playlists</h3>
        </div>
        
        {isAuthenticated ? (
          <>
            <CreatePlaylistDialog />
            <ScrollArea className="flex-1 mt-2 -mx-4 px-4">
              <div className="space-y-1 pb-4">
                {playlists?.map((playlist) => (
                  <Link key={playlist.id} href={`/playlist/${playlist.id}`} className={cn(
                      "block px-4 py-2 rounded-md text-sm truncate transition-colors",
                      isActive(`/playlist/${playlist.id}`)
                        ? "text-white bg-white/5"
                        : "text-muted-foreground hover:text-white hover:bg-white/5"
                    )}>
                      {playlist.name}
                  </Link>
                ))}
                {playlists?.length === 0 && (
                  <div className="px-4 py-2 text-xs text-muted-foreground/50">
                    No playlists yet.
                  </div>
                )}
              </div>
            </ScrollArea>
          </>
        ) : (
          <div className="bg-secondary/30 p-4 rounded-lg text-center mt-2">
            <p className="text-sm text-muted-foreground mb-3">Log in to create and save playlists</p>
            <Link href="/api/login" className="inline-block px-4 py-2 bg-white text-black text-sm font-bold rounded-full hover:scale-105 transition-transform">
                Log In
            </Link>
          </div>
        )}
      </div>

      <div className="p-6 border-t border-white/5 bg-black/20">
        {isAuthenticated ? (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold overflow-hidden">
              {user?.profileImageUrl ? (
                <img src={user.profileImageUrl} alt={user.firstName || "User"} className="w-full h-full object-cover" />
              ) : (
                <User className="w-5 h-5" />
              )}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium truncate text-white">
                {user?.firstName || "User"}
              </p>
              <button 
                onClick={() => logout()}
                className="text-xs text-muted-foreground hover:text-red-400 flex items-center gap-1 transition-colors mt-0.5"
              >
                <LogOut className="w-3 h-3" /> Log out
              </button>
            </div>
          </div>
        ) : (
          <Link href="/api/login" className="flex items-center text-muted-foreground hover:text-white transition-colors">
              <LogIn className="w-5 h-5 mr-3" />
              <span className="font-medium">Log In</span>
          </Link>
        )}
      </div>
    </div>
  );
}
