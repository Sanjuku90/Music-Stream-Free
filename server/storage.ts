import { db } from "./db";
import {
  songs, playlists, playlistSongs,
  type Song, type InsertSong,
  type Playlist, type InsertPlaylist,
  type PlaylistSong,
  type CreateSongRequest,
  type CreatePlaylistRequest,
} from "@shared/schema";
import { eq, like, desc, and } from "drizzle-orm";
import { authStorage } from "./replit_integrations/auth/storage";

export interface IStorage {
  // Songs
  getSongs(search?: string): Promise<Song[]>;
  getSong(id: number): Promise<Song | undefined>;
  createSong(song: CreateSongRequest): Promise<Song>;
  
  // Playlists
  getPlaylists(userId: string): Promise<Playlist[]>; // Get user's playlists
  getPlaylist(id: number): Promise<Playlist | undefined>;
  createPlaylist(userId: string, playlist: CreatePlaylistRequest): Promise<Playlist>;
  deletePlaylist(id: number): Promise<void>;
  
  // Playlist Songs
  getPlaylistSongs(playlistId: number): Promise<Song[]>;
  addSongToPlaylist(playlistId: number, songId: number): Promise<PlaylistSong>;
  removeSongFromPlaylist(playlistId: number, songId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Songs
  async getSongs(search?: string): Promise<Song[]> {
    if (search) {
      const lowerSearch = `%${search.toLowerCase()}%`;
      return await db.select().from(songs).where(
        like(songs.title, lowerSearch)
      ).orderBy(desc(songs.createdAt));
    }
    return await db.select().from(songs).orderBy(desc(songs.createdAt));
  }

  async getSong(id: number): Promise<Song | undefined> {
    const [song] = await db.select().from(songs).where(eq(songs.id, id));
    return song;
  }

  async createSong(insertSong: CreateSongRequest): Promise<Song> {
    const [song] = await db.insert(songs).values(insertSong).returning();
    return song;
  }

  // Playlists
  async getPlaylists(userId: string): Promise<Playlist[]> {
    return await db.select().from(playlists).where(eq(playlists.userId, userId)).orderBy(desc(playlists.createdAt));
  }

  async getPlaylist(id: number): Promise<Playlist | undefined> {
    const [playlist] = await db.select().from(playlists).where(eq(playlists.id, id));
    return playlist;
  }

  async createPlaylist(userId: string, insertPlaylist: CreatePlaylistRequest): Promise<Playlist> {
    const [playlist] = await db.insert(playlists).values({ ...insertPlaylist, userId }).returning();
    return playlist;
  }

  async deletePlaylist(id: number): Promise<void> {
    await db.delete(playlists).where(eq(playlists.id, id));
  }

  // Playlist Songs
  async getPlaylistSongs(playlistId: number): Promise<Song[]> {
    const results = await db.select({
      song: songs
    })
    .from(playlistSongs)
    .innerJoin(songs, eq(playlistSongs.songId, songs.id))
    .where(eq(playlistSongs.playlistId, playlistId))
    .orderBy(playlistSongs.addedAt);
    
    return results.map(r => r.song);
  }

  async addSongToPlaylist(playlistId: number, songId: number): Promise<PlaylistSong> {
    const [entry] = await db.insert(playlistSongs).values({ playlistId, songId }).returning();
    return entry;
  }

  async removeSongFromPlaylist(playlistId: number, songId: number): Promise<void> {
    await db.delete(playlistSongs).where(
      and(
        eq(playlistSongs.playlistId, playlistId),
        eq(playlistSongs.songId, songId)
      )
    );
  }
}

export const storage = new DatabaseStorage();
