import { Link, useLocation } from "wouter";
import { Home, Search, Library, LogIn, LogOut, Music2, User } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { usePlaylists } from "@/hooks/use-playlists";
import { cn } from "@/lib/utils";
import { CreatePlaylistDialog } from "./CreatePlaylistDialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Sidebar as ShadcnSidebar, 
  SidebarContent, 
  SidebarHeader, 
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton
} from "@/components/ui/sidebar";

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout, isAuthenticated } = useAuth();
  const { data: playlists } = usePlaylists();

  const isActive = (path: string) => location === path;

  return (
    <ShadcnSidebar className="border-r border-white/5">
      <SidebarHeader className="p-6">
        <div className="flex items-center gap-2 text-primary font-bold text-2xl font-display tracking-tight">
          <Music2 className="w-8 h-8 fill-primary" />
          <span>Stream</span>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isActive("/")} tooltip="Home">
                  <Link href="/">
                    <Home />
                    <span>Home</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isActive("/search")} tooltip="Search">
                  <Link href="/search">
                    <Search />
                    <span>Search</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isActive("/library")} tooltip="Your Library">
                  <Link href="/library">
                    <Library />
                    <span>Your Library</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Playlists</SidebarGroupLabel>
          <SidebarGroupContent>
            {isAuthenticated ? (
              <div className="px-2">
                <CreatePlaylistDialog />
                <ScrollArea className="h-[300px] mt-2">
                  <SidebarMenu>
                    {playlists?.map((playlist) => (
                      <SidebarMenuItem key={playlist.id}>
                        <SidebarMenuButton asChild isActive={isActive(`/playlist/${playlist.id}`)}>
                          <Link href={`/playlist/${playlist.id}`}>
                            <span className="truncate">{playlist.name}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                    {playlists?.length === 0 && (
                      <div className="px-4 py-2 text-xs text-muted-foreground/50">
                        No playlists yet.
                      </div>
                    )}
                  </SidebarMenu>
                </ScrollArea>
              </div>
            ) : (
              <div className="bg-secondary/30 p-4 rounded-lg text-center mx-2 mt-2">
                <p className="text-xs text-muted-foreground mb-3">Log in to create and save playlists</p>
                <Link href="/api/login" className="inline-block px-4 py-2 bg-white text-black text-xs font-bold rounded-full hover:scale-105 transition-transform">
                  Log In
                </Link>
              </div>
            )}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-white/5 bg-black/20">
        {isAuthenticated ? (
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold overflow-hidden shrink-0">
              {user?.profileImageUrl ? (
                <img src={user.profileImageUrl} alt={user.firstName || "User"} className="w-full h-full object-cover" />
              ) : (
                <User className="w-4 h-4" />
              )}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-medium truncate text-white">
                {user?.firstName || "User"}
              </p>
              <button 
                onClick={() => logout()}
                className="text-[10px] text-muted-foreground hover:text-red-400 flex items-center gap-1 transition-colors"
              >
                <LogOut className="w-3 h-3" /> Log out
              </button>
            </div>
          </div>
        ) : (
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Log In">
                <Link href="/api/login">
                  <LogIn />
                  <span>Log In</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
      </SidebarFooter>
    </ShadcnSidebar>
  );
}
