import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useAuth } from "./use-auth";
import type { CreatePlaylistInput } from "@shared/routes";

export function usePlaylists() {
  const { isAuthenticated } = useAuth();
  
  return useQuery({
    queryKey: [api.playlists.list.path],
    queryFn: async () => {
      const res = await fetch(api.playlists.list.path, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch playlists");
      return api.playlists.list.responses[200].parse(await res.json());
    },
    enabled: isAuthenticated,
  });
}

export function usePlaylist(id: number) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: [api.playlists.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.playlists.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 401) return null;
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch playlist");
      return api.playlists.get.responses[200].parse(await res.json());
    },
    enabled: !!id && isAuthenticated,
  });
}

export function useCreatePlaylist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreatePlaylistInput) => {
      const res = await fetch(api.playlists.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create playlist");
      return api.playlists.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.playlists.list.path] });
    },
  });
}

export function useDeletePlaylist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.playlists.delete.path, { id });
      const res = await fetch(url, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete playlist");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.playlists.list.path] });
    },
  });
}

export function useAddSongToPlaylist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ playlistId, songId }: { playlistId: number; songId: number }) => {
      const url = buildUrl(api.playlists.addSong.path, { id: playlistId });
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ songId }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to add song");
      return api.playlists.addSong.responses[201].parse(await res.json());
    },
    onSuccess: (_, { playlistId }) => {
      queryClient.invalidateQueries({ queryKey: [api.playlists.get.path, playlistId] });
    },
  });
}

export function useRemoveSongFromPlaylist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ playlistId, songId }: { playlistId: number; songId: number }) => {
      const url = buildUrl(api.playlists.removeSong.path, { id: playlistId, songId });
      const res = await fetch(url, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to remove song");
    },
    onSuccess: (_, { playlistId }) => {
      queryClient.invalidateQueries({ queryKey: [api.playlists.get.path, playlistId] });
    },
  });
}
