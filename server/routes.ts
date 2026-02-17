import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { isAuthenticated } from "./replit_integrations/auth";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // === SONGS ===
  app.get(api.songs.list.path, async (req, res) => {
    const search = req.query.search as string | undefined;
    const songs = await storage.getSongs(search);
    res.json(songs);
  });

  app.get(api.songs.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const song = await storage.getSong(id);
    if (!song) {
      return res.status(404).json({ message: "Song not found" });
    }
    res.json(song);
  });

  // === PLAYLISTS ===
  app.get(api.playlists.list.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub as string;
    const playlists = await storage.getPlaylists(userId);
    res.json(playlists);
  });

  app.get(api.playlists.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const playlist = await storage.getPlaylist(id);
    if (!playlist) {
      return res.status(404).json({ message: "Playlist not found" });
    }
    
    const songs = await storage.getPlaylistSongs(id);
    res.json({ ...playlist, songs });
  });

  app.post(api.playlists.create.path, isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).claims.sub as string;
      const input = api.playlists.create.input.parse(req.body);
      const playlist = await storage.createPlaylist(userId, input);
      res.status(201).json(playlist);
    } catch (error) {
       if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", field: error.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete(api.playlists.delete.path, isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    const userId = (req.user as any).claims.sub as string;
    
    const playlist = await storage.getPlaylist(id);
    if (!playlist) {
      return res.status(404).json({ message: "Playlist not found" });
    }

    if (playlist.userId !== userId) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    await storage.deletePlaylist(id);
    res.status(204).send();
  });

  app.post(api.playlists.addSong.path, isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    const userId = (req.user as any).claims.sub as string;
    const { songId } = req.body;

    const playlist = await storage.getPlaylist(id);
    if (!playlist) {
      return res.status(404).json({ message: "Playlist not found" });
    }

    if (playlist.userId !== userId) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    await storage.addSongToPlaylist(id, songId);
    res.status(201).json({ message: "Song added" });
  });

  app.delete(api.playlists.removeSong.path, isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    const songId = parseInt(req.params.songId);
    const userId = (req.user as any).claims.sub as string;

    const playlist = await storage.getPlaylist(id);
    if (!playlist) {
      return res.status(404).json({ message: "Playlist not found" });
    }

    if (playlist.userId !== userId) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    await storage.removeSongFromPlaylist(id, songId);
    res.status(204).send();
  });
  
  // Seed Database with some free music
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingSongs = await storage.getSongs();
  if (existingSongs.length === 0) {
    console.log("Seeding database with initial songs...");
    const seedSongs = [
      {
        title: "Impact Moderato",
        artist: "Kevin MacLeod",
        album: "Impact",
        coverUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        audioUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Impact%20Moderato.mp3",
        duration: 205
      },
      {
        title: "Wallpaper",
        artist: "Kevin MacLeod",
        album: "Wallpaper",
        coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        audioUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Wallpaper.mp3",
        duration: 219
      },
      {
        title: "Cipher",
        artist: "Kevin MacLeod",
        album: "Cipher",
        coverUrl: "https://images.unsplash.com/photo-1514525253440-b393452e8d26?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        audioUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Cipher.mp3",
        duration: 231
      },
      {
        title: "Monkeys Spinning Monkeys",
        artist: "Kevin MacLeod",
        album: "Oddities",
        coverUrl: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        audioUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Monkeys%20Spinning%20Monkeys.mp3",
        duration: 125
      },
      {
        title: "Local Forecast - Elevator",
        artist: "Kevin MacLeod",
        album: "Disco",
        coverUrl: "https://images.unsplash.com/photo-1621360841013-c768371e93cf?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        audioUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Local%20Forecast%20-%20Elevator.mp3",
        duration: 187
      },
      {
        title: "Scheming Weasel",
        artist: "Kevin MacLeod",
        album: "Oddities",
        coverUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        audioUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Scheming%20Weasel%20Faster.mp3",
        duration: 90
      },
      {
        title: "The Lift",
        artist: "Kevin MacLeod",
        album: "Incompetech",
        coverUrl: "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        audioUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/The%20Lift.mp3",
        duration: 258
      },
      {
        title: "Carefree",
        artist: "Kevin MacLeod",
        album: "Incompetech",
        coverUrl: "https://images.unsplash.com/photo-1459749411177-042180ce673c?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        audioUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Carefree.mp3",
        duration: 182
      },
      {
        title: "Acid Jazz",
        artist: "Kevin MacLeod",
        album: "Jazz",
        coverUrl: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        audioUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Acid%20Jazz.mp3",
        duration: 360
      },
      {
        title: "Sneaky Snitch",
        artist: "Kevin MacLeod",
        album: "Oddities",
        coverUrl: "https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        audioUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Sneaky%20Snitch.mp3",
        duration: 135
      },
      {
        title: "Free Flow",
        artist: "Reveille",
        album: "Soundstripe",
        coverUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        audioUrl: "https://www.soundstripe.com/hubfs/Free%20Flow.mp3",
        duration: 180
      },
      {
        title: "Humblebrag",
        artist: "Neon Beach",
        album: "Soundstripe",
        coverUrl: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        audioUrl: "https://www.soundstripe.com/hubfs/Humblebrag.mp3",
        duration: 210
      },
      {
        title: "Scenery",
        artist: "Reveille",
        album: "Soundstripe",
        coverUrl: "https://images.unsplash.com/photo-1459749411177-042180ce673c?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        audioUrl: "https://www.soundstripe.com/hubfs/Scenery.mp3",
        duration: 240
      },
      {
        title: "Spring Unfolds",
        artist: "Moments",
        album: "Soundstripe",
        coverUrl: "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        audioUrl: "https://www.soundstripe.com/hubfs/Spring%20Unfolds.mp3",
        duration: 195
      },
      {
        title: "Just Look Up",
        artist: "LNDÖ",
        album: "Soundstripe",
        coverUrl: "https://images.unsplash.com/photo-1514525253440-b393452e8d26?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        audioUrl: "https://www.soundstripe.com/hubfs/Just%20Look%20Up.mp3",
        duration: 225
      },
    ];

    for (const song of seedSongs) {
      await storage.createSong(song);
    }
    console.log("Database seeded successfully!");
  }
}
