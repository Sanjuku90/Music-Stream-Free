import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Player } from "./Player";
import { usePlayerStore } from "@/lib/playerStore";
import { cn } from "@/lib/utils";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { currentSong } = usePlayerStore();

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans">
        <Sidebar />
        <SidebarInset className="flex-1 relative flex flex-col min-w-0 bg-gradient-to-b from-[#1E1E24] to-background">
          <header className="flex h-16 shrink-0 items-center gap-2 px-4 md:hidden border-b border-white/5">
            <SidebarTrigger className="-ml-1" />
            <span className="font-bold text-lg text-primary">Stream</span>
          </header>
          {/* Scrollable content area */}
          <div className={cn("flex-1 overflow-y-auto scroll-smooth", currentSong && "pb-32 md:pb-24")}>
            {children}
          </div>
        </SidebarInset>
        <Player />
      </div>
    </SidebarProvider>
  );
}
