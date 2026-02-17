import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Player } from "./Player";
import { usePlayerStore } from "@/lib/playerStore";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { currentSong } = usePlayerStore();

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans">
      <Sidebar />
      <main className="flex-1 relative flex flex-col min-w-0 bg-gradient-to-b from-[#1E1E24] to-background">
        {/* Scrollable content area */}
        <div className={cn("flex-1 overflow-y-auto scroll-smooth", currentSong && "pb-24")}>
          {children}
        </div>
      </main>
      <Player />
    </div>
  );
}
